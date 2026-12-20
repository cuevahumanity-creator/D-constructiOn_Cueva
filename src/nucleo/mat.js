/* Núcleo matemático de la plataforma. Sin dependencias. Funciona en navegador (window.CC) y en Node (module.exports).
   Contiene: PRNG determinista, estadística, SHA-256, cola de prioridad, A* 8-conexo con suavizado,
   grafo de precedencias + CPM, nivelación de recursos, cinemática inversa analítica, perfiles de velocidad,
   colisiones cápsula/caja, perceptrón multicapa y evolución (neuroevolución por algoritmo genético). */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const M = CC.mat = {};

  /* ---------- PRNG determinista (mulberry32) y distribuciones ---------- */
  M.rng = function (seed) {
    let a = (seed >>> 0) || 0x9e3779b9;
    const r = function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.normal = function (mu = 0, sigma = 1) { // Box-Muller
      let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r();
      return mu + sigma * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
    r.range = (a0, b0) => a0 + (b0 - a0) * r();
    r.int = (n) => Math.floor(r() * n);
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    r.triangular = function (a0, c, b0) {
      const u = r(), f = (c - a0) / (b0 - a0);
      return u < f ? a0 + Math.sqrt(u * (b0 - a0) * (c - a0)) : b0 - Math.sqrt((1 - u) * (b0 - a0) * (b0 - c));
    };
    return r;
  };

  M.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  M.lerp = (a, b, t) => a + (b - a) * t;
  M.sum = (arr, f) => arr.reduce((s, x) => s + (f ? f(x) : x), 0);
  M.mean = (arr) => arr.length ? M.sum(arr) / arr.length : 0;
  M.std = (arr) => { const m = M.mean(arr); return Math.sqrt(M.mean(arr.map(x => (x - m) ** 2))); };
  M.quantile = (arr, q) => {
    if (!arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b), p = (s.length - 1) * q, i = Math.floor(p);
    return s[i] + (s[Math.min(i + 1, s.length - 1)] - s[i]) * (p - i);
  };
  M.histograma = (arr, bins, lo, hi) => {
    const h = new Array(bins).fill(0);
    lo = lo ?? Math.min(...arr); hi = hi ?? Math.max(...arr);
    const w = (hi - lo) / bins || 1;
    arr.forEach(x => { h[M.clamp(Math.floor((x - lo) / w), 0, bins - 1)]++; });
    return { h, lo, hi, w };
  };
  M.gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) [a, b] = [b, a % b]; return a; };
  M.lcm = (a, b) => Math.abs(a * b) / M.gcd(a, b);
  M.fmt = (x, d = 0) => (x == null || !isFinite(x)) ? '—' : Number(x).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });

  /* ---------- SHA-256 (FIPS 180-4), síncrono, para la cadena de actas del gemelo ---------- */
  const K256 = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
  M.sha256 = function (str) {
    const bytes = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(str) : Buffer.from(str, 'utf8');
    const l = bytes.length, nb = ((l + 9 + 63) >> 6) << 6, buf = new Uint8Array(nb);
    buf.set(bytes); buf[l] = 0x80;
    const bits = l * 8; const dv = new DataView(buf.buffer);
    dv.setUint32(nb - 4, bits >>> 0); dv.setUint32(nb - 8, Math.floor(bits / 4294967296));
    const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const W = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < nb; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
        const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25), ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K256[i] + W[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22), mj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + mj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    return Array.from(H, x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  };

  /* ---------- Cola de prioridad (montículo binario) ---------- */
  M.Heap = class {
    constructor(cmp) { this.a = []; this.cmp = cmp || ((x, y) => x.f - y.f); }
    get size() { return this.a.length; }
    push(x) { const a = this.a; a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (this.cmp(a[i], a[p]) >= 0) break; [a[i], a[p]] = [a[p], a[i]]; i = p; } }
    pop() {
      const a = this.a, top = a[0], last = a.pop();
      if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && this.cmp(a[l], a[m]) < 0) m = l; if (r < a.length && this.cmp(a[r], a[m]) < 0) m = r; if (m === i) break; [a[i], a[m]] = [a[m], a[i]]; i = m; } }
      return top;
    }
  };

  /* ---------- Rejilla de ocupación, transformada de distancia y A* 8-conexo ---------- */
  // grid: {w,h,cell, occ:Uint8Array}  (1 = bloqueado)
  M.rejilla = (w, h, cell) => ({ w, h, cell, occ: new Uint8Array(w * h) });
  M.distancias = function (g) { // distancia (en celdas) al obstáculo más cercano, chamfer 3-4
    const INF = 1e9, d = new Float32Array(g.w * g.h);
    for (let i = 0; i < d.length; i++) d[i] = g.occ[i] ? 0 : INF;
    const at = (x, y) => d[y * g.w + x];
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      let v = at(x, y);
      if (x > 0) v = Math.min(v, at(x - 1, y) + 1);
      if (y > 0) v = Math.min(v, at(x, y - 1) + 1);
      if (x > 0 && y > 0) v = Math.min(v, at(x - 1, y - 1) + 1.4142);
      if (x < g.w - 1 && y > 0) v = Math.min(v, at(x + 1, y - 1) + 1.4142);
      d[y * g.w + x] = v;
    }
    for (let y = g.h - 1; y >= 0; y--) for (let x = g.w - 1; x >= 0; x--) {
      let v = at(x, y);
      if (x < g.w - 1) v = Math.min(v, at(x + 1, y) + 1);
      if (y < g.h - 1) v = Math.min(v, at(x, y + 1) + 1);
      if (x < g.w - 1 && y < g.h - 1) v = Math.min(v, at(x + 1, y + 1) + 1.4142);
      if (x > 0 && y < g.h - 1) v = Math.min(v, at(x - 1, y + 1) + 1.4142);
      d[y * g.w + x] = v;
    }
    return d;
  };
  // A* con radio del robot (en celdas) usando la transformada de distancias como inflado de obstáculos
  M.astar = function (g, s, t, radio = 0, dist) {
    dist = dist || M.distancias(g);
    const W = g.w, H = g.h, idx = (x, y) => y * W + x;
    const libre = (x, y) => x >= 0 && y >= 0 && x < W && y < H && dist[idx(x, y)] > radio;
    if (!libre(s[0], s[1]) || !libre(t[0], t[1])) return null;
    const gS = new Float32Array(W * H).fill(Infinity), from = new Int32Array(W * H).fill(-1), cerrado = new Uint8Array(W * H);
    const hfun = (x, y) => { const dx = Math.abs(x - t[0]), dy = Math.abs(y - t[1]); return (dx + dy) + (1.4142 - 2) * Math.min(dx, dy); };
    const open = new M.Heap(); const si = idx(s[0], s[1]); gS[si] = 0; open.push({ i: si, f: hfun(s[0], s[1]) });
    const N = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];
    let expandidos = 0;
    while (open.size) {
      const { i } = open.pop(); if (cerrado[i]) continue; cerrado[i] = 1; expandidos++;
      const x = i % W, y = (i / W) | 0;
      if (x === t[0] && y === t[1]) {
        const path = []; let k = i; while (k >= 0) { path.push([k % W, (k / W) | 0]); k = from[k]; }
        path.reverse(); return { path, coste: gS[i], expandidos, suave: M.suavizar(path, libre) };
      }
      for (const [dx, dy, c] of N) {
        const nx = x + dx, ny = y + dy; if (!libre(nx, ny)) continue;
        if (dx && dy && (!libre(x + dx, y) || !libre(x, y + dy))) continue; // sin cortar esquinas
        const ni = idx(nx, ny), prox = 1 + 2 / (1 + dist[ni]); // penaliza pasar pegado a muros
        const ng = gS[i] + c * prox;
        if (ng < gS[ni]) { gS[ni] = ng; from[ni] = i; open.push({ i: ni, f: ng + hfun(nx, ny) }); }
      }
    }
    return null;
  };
  M.lineaLibre = function (a, b, libre) { // Bresenham
    let [x0, y0] = a; const [x1, y1] = b; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy;
    for (;;) { if (!libre(x0, y0)) return false; if (x0 === x1 && y0 === y1) return true; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  };
  M.suavizar = function (path, libre) { // string pulling
    if (path.length < 3) return path.slice();
    const out = [path[0]]; let a = 0;
    while (a < path.length - 1) { let b = path.length - 1; while (b > a + 1 && !M.lineaLibre(path[a], path[b], libre)) b--; out.push(path[b]); a = b; }
    return out;
  };
  M.longitud = (pts) => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; };

  /* ---------- Grafo de precedencias: orden topológico, CPM y nivelación por recursos ---------- */
  // tareas: [{id, dur, pre:[ids], rec:{nombre:cantidad}}]
  M.topo = function (tareas) {
    const porId = new Map(tareas.map(t => [t.id, t])), ind = new Map(tareas.map(t => [t.id, 0])), suc = new Map(tareas.map(t => [t.id, []]));
    tareas.forEach(t => (t.pre || []).forEach(p => { if (porId.has(p)) { ind.set(t.id, ind.get(t.id) + 1); suc.get(p).push(t.id); } }));
    const q = tareas.filter(t => !ind.get(t.id)).map(t => t.id), out = [];
    while (q.length) { const id = q.shift(); out.push(id); suc.get(id).forEach(s => { ind.set(s, ind.get(s) - 1); if (!ind.get(s)) q.push(s); }); }
    if (out.length !== tareas.length) throw new Error('Ciclo en precedencias');
    return { orden: out, suc };
  };
  M.cpm = function (tareas) {
    const { orden, suc } = M.topo(tareas), T = new Map(tareas.map(t => [t.id, t]));
    const ES = {}, EF = {}, LS = {}, LF = {};
    orden.forEach(id => { const t = T.get(id); ES[id] = Math.max(0, ...(t.pre || []).filter(p => T.has(p)).map(p => EF[p])); EF[id] = ES[id] + t.dur; });
    const fin = Math.max(0, ...Object.values(EF));
    orden.slice().reverse().forEach(id => { const s = suc.get(id); LF[id] = s.length ? Math.min(...s.map(x => LS[x])) : fin; LS[id] = LF[id] - T.get(id).dur; });
    const filas = orden.map(id => ({ ...T.get(id), ES: ES[id], EF: EF[id], LS: LS[id], LF: LF[id], holgura: +(LS[id] - ES[id]).toFixed(6), critica: Math.abs(LS[id] - ES[id]) < 1e-6 }));
    return { filas, duracion: fin, critica: filas.filter(f => f.critica).map(f => f.id) };
  };
  // Programación en serie con recursos limitados (SGS serial, prioridad = menor LS)
  M.sgs = function (tareas, capacidad) {
    const c = M.cpm(tareas), prio = new Map(c.filas.map(f => [f.id, f.LS]));
    const T = new Map(tareas.map(t => [t.id, t])), hecho = {}, uso = []; // uso[t] = {rec: n}
    const libre = (t0, dur, rec) => { for (let k = Math.floor(t0); k < Math.ceil(t0 + dur); k++) { const u = uso[k] || {}; for (const r in rec) if ((u[r] || 0) + rec[r] > (capacidad[r] ?? Infinity)) return false; } return true; };
    const ocupar = (t0, dur, rec) => { for (let k = Math.floor(t0); k < Math.ceil(t0 + dur); k++) { const u = uso[k] = uso[k] || {}; for (const r in rec) u[r] = (u[r] || 0) + rec[r]; } };
    const pend = new Set(tareas.map(t => t.id)), plan = [];
    while (pend.size) {
      const elegibles = [...pend].filter(id => (T.get(id).pre || []).every(p => !T.has(p) || hecho[p] != null)).sort((a, b) => prio.get(a) - prio.get(b));
      const id = elegibles[0], t = T.get(id);
      let t0 = Math.max(0, ...(t.pre || []).filter(p => T.has(p)).map(p => hecho[p]));
      let guard = 0; while (!libre(t0, t.dur, t.rec || {}) && guard++ < 100000) t0 += 1;
      ocupar(t0, t.dur, t.rec || {}); hecho[id] = t0 + t.dur; pend.delete(id);
      plan.push({ ...t, inicio: t0, fin: t0 + t.dur });
    }
    return { plan, duracion: Math.max(0, ...plan.map(p => p.fin)), uso, cpm: c };
  };

  /* ---------- Cinemática ---------- */
  // IK analítica de brazo planar de 2 eslabones (L1,L2) para alcanzar (x,y); devuelve codo arriba/abajo
  M.ik2 = function (L1, L2, x, y, codoArriba = true) {
    const d2 = x * x + y * y, d = Math.sqrt(d2);
    const alcanzable = d <= L1 + L2 + 1e-9 && d >= Math.abs(L1 - L2) - 1e-9;
    const c2 = M.clamp((d2 - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1);
    const q2 = (codoArriba ? -1 : 1) * Math.acos(c2);
    const q1 = Math.atan2(y, x) - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2));
    return { q1, q2, alcanzable, d };
  };
  // Brazo antropomórfico 4 GDL (base yaw + hombro + codo + muñeca que mantiene la pinza vertical)
  M.ikBrazo = function (geo, p) { // geo:{h0,L1,L2,L3}; p:{x,y,z} en metros, y = altura
    const yaw = Math.atan2(p.z, p.x), r = Math.hypot(p.x, p.z);
    const wy = p.y + geo.L3 - geo.h0; // la muñeca queda L3 por encima del objetivo (pinza vertical)
    const s = M.ik2(geo.L1, geo.L2, r, wy, true);
    const q3 = -Math.PI / 2 - (s.q1 + s.q2); // orientación absoluta de la pinza = -90°
    return { yaw, q1: s.q1, q2: s.q2, q3, alcanzable: s.alcanzable, r };
  };
  M.fkBrazo = function (geo, q) { // posiciones de las articulaciones para dibujar/verificar
    const c = Math.cos(q.yaw), s = Math.sin(q.yaw);
    const a1 = q.q1, a2 = q.q1 + q.q2, a3 = a2 + q.q3;
    const r1 = geo.L1 * Math.cos(a1), y1 = geo.h0 + geo.L1 * Math.sin(a1);
    const r2 = r1 + geo.L2 * Math.cos(a2), y2 = y1 + geo.L2 * Math.sin(a2);
    const r3 = r2 + geo.L3 * Math.cos(a3), y3 = y2 + geo.L3 * Math.sin(a3);
    const P = (r, y) => ({ x: r * c, y, z: r * s });
    return [P(0, geo.h0), P(r1, y1), P(r2, y2), P(r3, y3)];
  };
  // Perfil trapezoidal (o triangular) de velocidad: posición normalizada s(t) para distancia D, vmax, amax
  M.trapecio = function (D, vmax, amax) {
    const ta = vmax / amax, da = 0.5 * amax * ta * ta;
    if (2 * da >= D) { const t1 = Math.sqrt(D / amax); return { T: 2 * t1, s: t => t < t1 ? 0.5 * amax * t * t : D - 0.5 * amax * (2 * t1 - t) ** 2 }; }
    const tc = (D - 2 * da) / vmax, T = 2 * ta + tc;
    return { T, s: t => t <= 0 ? 0 : t < ta ? 0.5 * amax * t * t : t < ta + tc ? da + vmax * (t - ta) : t < T ? D - 0.5 * amax * (T - t) ** 2 : D };
  };
  // Distancia segmento-segmento 3D (para colisiones cápsula-cápsula)
  M.distSegSeg = function (p1, q1, p2, q2) {
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
    let s, t; const EPS = 1e-12;
    if (a <= EPS && e <= EPS) { s = t = 0; } else if (a <= EPS) { s = 0; t = M.clamp(f / e, 0, 1); } else {
      const c = dot(d1, r); if (e <= EPS) { t = 0; s = M.clamp(-c / a, 0, 1); } else {
        const b = dot(d1, d2), den = a * e - b * b; s = den !== 0 ? M.clamp((b * f - c * e) / den, 0, 1) : 0;
        t = (b * s + f) / e; if (t < 0) { t = 0; s = M.clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; s = M.clamp((b - c) / a, 0, 1); }
      }
    }
    const c1 = [p1[0] + d1[0] * s, p1[1] + d1[1] * s, p1[2] + d1[2] * s], c2 = [p2[0] + d2[0] * t, p2[1] + d2[1] * t, p2[2] + d2[2] * t];
    return Math.hypot(c1[0] - c2[0], c1[1] - c2[1], c1[2] - c2[2]);
  };
  // Distancia punto-caja alineada (AABB) y segmento-caja por muestreo fino
  M.distPuntoCaja = (p, b) => { const dx = Math.max(b.min[0] - p[0], 0, p[0] - b.max[0]), dy = Math.max(b.min[1] - p[1], 0, p[1] - b.max[1]), dz = Math.max(b.min[2] - p[2], 0, p[2] - b.max[2]); return Math.hypot(dx, dy, dz); };
  M.distSegCaja = (a, b, caja, n = 24) => { let m = Infinity; for (let i = 0; i <= n; i++) { const t = i / n; m = Math.min(m, M.distPuntoCaja([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], caja)); } return m; };

  /* ---------- Perceptrón multicapa y neuroevolución ---------- */
  M.MLP = class {
    constructor(capas, pesos, rnd) {
      this.capas = capas; const n = M.MLP.nPesos(capas);
      if (pesos) this.w = Float32Array.from(pesos);
      else { rnd = rnd || M.rng(7); this.w = new Float32Array(n); let o = 0; for (let l = 0; l < capas.length - 1; l++) { const fan = capas[l] + 1, sc = Math.sqrt(2 / fan); for (let k = 0; k < (capas[l] + 1) * capas[l + 1]; k++) this.w[o++] = rnd.normal(0, sc); } }
    }
    static nPesos(c) { let n = 0; for (let l = 0; l < c.length - 1; l++) n += (c[l] + 1) * c[l + 1]; return n; }
    forward(x, traza) {
      let a = Float32Array.from(x), o = 0; const act = traza ? [Array.from(a)] : null;
      for (let l = 0; l < this.capas.length - 1; l++) {
        const nin = this.capas[l], nout = this.capas[l + 1], z = new Float32Array(nout);
        for (let j = 0; j < nout; j++) { let s = this.w[o + nin * nout + j]; for (let i = 0; i < nin; i++) s += a[i] * this.w[o + i * nout + j]; z[j] = l < this.capas.length - 2 ? Math.tanh(s) : s; }
        o += (nin + 1) * nout; a = z; if (act) act.push(Array.from(a));
      }
      return traza ? { y: a, act } : a;
    }
  };
  // Algoritmo genético con elitismo, torneo, cruce uniforme por bloques y mutación gaussiana adaptativa
  M.evolucion = function (opc) {
    const { n, genes, fitness, rnd = M.rng(11), elite = 2, torneo = 3, pmut = 0.08, sigma = 0.25, init } = opc;
    let pob = Array.from({ length: n }, (_, i) => init ? init(i, rnd) : Float32Array.from({ length: genes }, () => rnd.normal(0, 0.6)));
    let gen = 0, historia = [], mejor = null;
    const paso = function () {
      const evals = pob.map(g => ({ g, f: fitness(g) })).sort((a, b) => b.f - a.f);
      if (!mejor || evals[0].f > mejor.f) mejor = { g: evals[0].g.slice(), f: evals[0].f };
      historia.push({ gen, mejor: evals[0].f, media: M.mean(evals.map(e => e.f)), peor: evals[evals.length - 1].f });
      const sel = () => { let b = null; for (let k = 0; k < torneo; k++) { const c = evals[rnd.int(evals.length)]; if (!b || c.f > b.f) b = c; } return b.g; };
      const nueva = evals.slice(0, elite).map(e => e.g.slice());
      const sg = sigma * (0.4 + 0.6 * Math.exp(-gen / 60));
      while (nueva.length < n) {
        const p1 = sel(), p2 = sel(), h = new Float32Array(genes);
        for (let i = 0; i < genes; i++) { h[i] = rnd() < 0.5 ? p1[i] : p2[i]; if (rnd() < pmut) h[i] += rnd.normal(0, sg); }
        nueva.push(h);
      }
      pob = nueva; gen++;
      return { gen, mejor: evals[0], historia };
    };
    return { paso, get gen() { return gen; }, get mejor() { return mejor; }, get historia() { return historia; }, get poblacion() { return pob; } };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
