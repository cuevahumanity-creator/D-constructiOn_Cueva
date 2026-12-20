/* D-constructiOn · tráiler · física de sólidos rígidos (CC 3.5).
   Dinámica basada en posiciones (PBD) de cuerpos compuestos de esferas con ajuste de forma rígido (extracción de la
   rotación por cuaterniones, Müller et al. 2016): gravedad, contactos esfera–esfera con tabla hash espacial, colisión con
   cajas orientadas estáticas o cinemáticas (volquete que bascula, tolvas, cintas), rozamiento estático/dinámico, reposo y
   «consumo» (la pieza entra en la trituradora). La simulación es determinista y se hornea una vez al cargar en fotogramas
   clave (posición + cuaternión a 15 Hz); el tráiler solo interpola, así que se puede saltar y rebobinar. */
(function (root) {
  'use strict';
  const T = root.THREE, TR = root.TRAILER;
  const FIS = TR.fisica = {};

  // ---------- cuaterniones y matrices mínimas (arrays planos para ir rápido) ----------
  const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const qnorm = (q) => { const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; q[0] /= l; q[1] /= l; q[2] /= l; q[3] /= l; return q; };
  const qrot = (q, v) => { const [x, y, z, w] = q, ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2];
    return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x]; };
  const qconj = (q) => [-q[0], -q[1], -q[2], q[3]];
  FIS.qrot = qrot; FIS.qmul = qmul;

  /* Mundo. o: { g, dt, iter, friccion }. Los cuerpos y las cajas se declaran y luego FIS.hornear(W, dur) simula. */
  FIS.mundo = function (o = {}) {
    const W = { g: o.g ?? -9.81, dt: o.dt || 1 / 60, iter: o.iter || 3, mu: o.friccion ?? 0.6, cuerpos: [], cajas: [], sueloY: null, consumo: null, reposo: null };
    // cuerpo: esferas en coordenadas locales [x,y,z,r]; pos y quat iniciales del origen visual; aparece en t0
    W.cuerpo = (c) => { const b = { esf: c.esferas, pos: c.pos || [0, 0, 0], q: (c.quat || [0, 0, 0, 1]).slice(), vel: c.vel || [0, 0, 0], giro: c.giro || null, t0: c.t0 || 0, mu: c.friccion ?? W.mu, tipo: c.tipo, dato: c.dato }; W.cuerpos.push(b); return b; };
    // caja orientada: h semilados; pose fija {c, q} o función del tiempo t → { c, q }
    W.caja = (k) => { const fn = typeof k.pose === 'function'; const b = { h: k.h, mov: fn, pose: fn ? k.pose : (() => { const p = { c: k.c, q: k.q || [0, 0, 0, 1] }; return () => p; })(), mu: k.friccion ?? W.mu, rb: Math.hypot(k.h[0], k.h[1], k.h[2]) }; W.cajas.push(b); return b; };
    W.suelo = (y = 0) => { W.sueloY = y; };
    return W;
  };
  const rotv = (q, x, y, z, o) => { const qx = q[0], qy = q[1], qz = q[2], qw = q[3], ix = qw * x + qy * z - qz * y, iy = qw * y + qz * x - qx * z, iz = qw * z + qx * y - qy * x, iw = -qx * x - qy * y - qz * z;
    o[0] = ix * qw - iw * qx - iy * qz + iz * qy; o[1] = iy * qw - iw * qy - iz * qx + ix * qz; o[2] = iz * qw - iw * qz - ix * qy + iy * qx; return o; };

  /* Hornea dur segundos a hz fotogramas por segundo. Devuelve { n, nf, hz, datos: Float32Array(n·nf·8) } con
     [px, py, pz, qx, qy, qz, qw, visible] del origen visual de cada cuerpo. */
  FIS.hornear = function (W, dur, hz = 15) {
    const B = W.cuerpos, nb = B.length; let N = 0; B.forEach(b => { b.i0 = N; N += b.esf.length; });
    const X = new Float64Array(N * 3), P = new Float64Array(N * 3), V = new Float64Array(N * 3), RL = new Float64Array(N * 3), RAD = new Float64Array(N), BOD = new Int32Array(N);
    const Q = new Float64Array(nb * 4), C = new Float64Array(nb * 3), CM = new Float64Array(nb * 3), EST = new Uint8Array(nb), QUI = new Float64Array(nb), MU = new Float64Array(nb), T0 = new Float64Array(nb), COM = new Float64Array(nb).fill(-1);
    const tmp = [0, 0, 0], tmp2 = [0, 0, 0];
    B.forEach((b, k) => { const n = b.esf.length; let cx = 0, cy = 0, cz = 0; b.esf.forEach(e => { cx += e[0] / n; cy += e[1] / n; cz += e[2] / n; }); CM[k * 3] = cx; CM[k * 3 + 1] = cy; CM[k * 3 + 2] = cz;
      qnorm(b.q); Q.set(b.q, k * 4); MU[k] = b.mu; T0[k] = b.t0; rotv(b.q, cx, cy, cz, tmp); C[k * 3] = b.pos[0] + tmp[0]; C[k * 3 + 1] = b.pos[1] + tmp[1]; C[k * 3 + 2] = b.pos[2] + tmp[2];
      b.esf.forEach((e, j) => { const i = b.i0 + j; RL[i * 3] = e[0] - cx; RL[i * 3 + 1] = e[1] - cy; RL[i * 3 + 2] = e[2] - cz; RAD[i] = e[3]; BOD[i] = k; rotv(b.q, RL[i * 3], RL[i * 3 + 1], RL[i * 3 + 2], tmp);
        for (let a = 0; a < 3; a++) { X[i * 3 + a] = P[i * 3 + a] = C[k * 3 + a] + tmp[a]; V[i * 3 + a] = b.vel[a]; }
        if (b.giro) { const g = b.giro; V[i * 3] += g[1] * tmp[2] - g[2] * tmp[1]; V[i * 3 + 1] += g[2] * tmp[0] - g[0] * tmp[2]; V[i * 3 + 2] += g[0] * tmp[1] - g[1] * tmp[0]; } }); });
    const nf = Math.ceil(dur * hz) + 1, D = new Float32Array(nb * nf * 8), dt = W.dt, pasosF = Math.max(1, Math.round(1 / hz / dt));
    let rmax = 0.05; for (let i = 0; i < N; i++) rmax = Math.max(rmax, RAD[i]); const cel = rmax * 2, ic = 1 / cel;
    const TS = 16384, cnt = new Int32Array(TS), ini = new Int32Array(TS + 1), pos = new Int32Array(TS), keys = new Int32Array(N), orden = new Int32Array(N), act = new Int32Array(N);
    const clave = (ix, iy, iz) => (((ix * 73856093) ^ (iy * 19349663) ^ (iz * 83492791)) >>> 0) & (TS - 1);
    const escribir = (f) => { for (let k = 0; k < nb; k++) { const o = (k * nf + f) * 8, q = [Q[k * 4], Q[k * 4 + 1], Q[k * 4 + 2], Q[k * 4 + 3]]; rotv(q, CM[k * 3], CM[k * 3 + 1], CM[k * 3 + 2], tmp);
      D[o] = C[k * 3] - tmp[0]; D[o + 1] = C[k * 3 + 1] - tmp[1]; D[o + 2] = C[k * 3 + 2] - tmp[2]; D[o + 3] = q[0]; D[o + 4] = q[1]; D[o + 5] = q[2]; D[o + 6] = q[3]; D[o + 7] = (EST[k] === 1 || EST[k] === 2) ? 1 : 0; } };
    escribir(0);
    const nk = W.cajas.length, P0 = new Array(nk), P1 = new Array(nk); W.cajas.forEach((k, j) => { if (!k.mov) { P0[j] = P1[j] = k.pose(0); } });
    const qa = [0, 0, 0, 1], A = new Float64Array(9); let PI = new Int32Array(4096), PJ = new Int32Array(4096);
    let t = 0;
    for (let f = 1; f < nf; f++) {
      for (let s = 0; s < pasosF; s++) {
        const t1 = t + dt; W.cajas.forEach((k, j) => { if (k.mov) { P0[j] = k.pose(t); P1[j] = k.pose(t1); } });
        // integración y lista de partículas vivas
        let na = 0;
        for (let k = 0; k < nb; k++) { if (EST[k] === 0 && t1 >= T0[k]) EST[k] = 1; const e = EST[k]; if (e !== 1 && e !== 2) continue; const b = B[k];
          for (let i = b.i0; i < b.i0 + b.esf.length; i++) { if (e === 1) { V[i * 3 + 1] += W.g * dt; P[i * 3] = X[i * 3] + V[i * 3] * dt; P[i * 3 + 1] = X[i * 3 + 1] + V[i * 3 + 1] * dt; P[i * 3 + 2] = X[i * 3 + 2] + V[i * 3 + 2] * dt; } act[na++] = i; } }
        // tabla hash por cubetas (una vez por paso: celda = 2·rmax y vecindad 3×3×3)
        {
          cnt.fill(0); for (let a = 0; a < na; a++) { const i = act[a]; keys[a] = clave(Math.floor(P[i * 3] * ic), Math.floor(P[i * 3 + 1] * ic), Math.floor(P[i * 3 + 2] * ic)); cnt[keys[a]]++; }
          ini[0] = 0; for (let k = 0; k < TS; k++) ini[k + 1] = ini[k] + cnt[k]; pos.set(ini.subarray(0, TS)); for (let a = 0; a < na; a++) orden[pos[keys[a]]++] = a;
        }
        // pares candidatos (una vez por paso; se resuelven en cada iteración)
        let npar = 0;
        for (let a = 0; a < na; a++) { const i = act[a], bi = BOD[i]; if (EST[bi] !== 1) continue; const ra = RAD[i], cx = Math.floor(P[i * 3] * ic), cy = Math.floor(P[i * 3 + 1] * ic), cz = Math.floor(P[i * 3 + 2] * ic);
          for (let ddx = -1; ddx <= 1; ddx++) for (let ddy = -1; ddy <= 1; ddy++) for (let ddz = -1; ddz <= 1; ddz++) { const kk = clave(cx + ddx, cy + ddy, cz + ddz);
            for (let m = ini[kk]; m < ini[kk + 1]; m++) { const bb = orden[m]; if (bb === a) continue; const j = act[bb], bj = BOD[j]; if (bj === bi || (bb < a && EST[bj] === 1)) continue;
              const dx = P[j * 3] - P[i * 3], dy = P[j * 3 + 1] - P[i * 3 + 1], dz = P[j * 3 + 2] - P[i * 3 + 2], rr = ra + RAD[j] + 0.06; if (dx * dx + dy * dy + dz * dz >= rr * rr) continue;
              if (npar >= PI.length) { const n2 = PI.length * 2, a2 = new Int32Array(n2), b2 = new Int32Array(n2); a2.set(PI); b2.set(PJ); PI = a2; PJ = b2; } PI[npar] = i; PJ[npar] = j; npar++; } } }
        for (let it = 0; it < W.iter; it++) {
          for (let q = 0; q < npar; q++) { const i = PI[q], j = PJ[q], bi = BOD[i], bj = BOD[j];
            const dx = P[j * 3] - P[i * 3], dy = P[j * 3 + 1] - P[i * 3 + 1], dz = P[j * 3 + 2] - P[i * 3 + 2], rr = RAD[i] + RAD[j], d2 = dx * dx + dy * dy + dz * dz; if (d2 >= rr * rr || d2 < 1e-12) continue;
            const wa = EST[bi] === 1 ? 1 : 0, wb = EST[bj] === 1 ? 1 : 0, ws = wa + wb, d = Math.sqrt(d2), pen = rr - d; if (!ws) continue;
            const nx = dx / d, ny = dy / d, nz = dz / d, ka = pen * wa / ws, kb = pen * wb / ws;
            P[i * 3] -= nx * ka; P[i * 3 + 1] -= ny * ka; P[i * 3 + 2] -= nz * ka; P[j * 3] += nx * kb; P[j * 3 + 1] += ny * kb; P[j * 3 + 2] += nz * kb;
            if (pen > 0.012) { if (EST[bi] === 2) { EST[bi] = 1; QUI[bi] = 0; } if (EST[bj] === 2) { EST[bj] = 1; QUI[bj] = 0; } } }
          // suelo y cajas
          for (let a = 0; a < na; a++) { const i = act[a], bi = BOD[i]; if (EST[bi] !== 1) continue; const r = RAD[i];
            if (W.sueloY != null && P[i * 3 + 1] - r < W.sueloY) { const pen = W.sueloY - (P[i * 3 + 1] - r); P[i * 3 + 1] += pen; const tx = P[i * 3] - X[i * 3], tz = P[i * 3 + 2] - X[i * 3 + 2], lt = Math.hypot(tx, tz), mu = MU[bi];
              if (lt > 1e-9) { const fr = lt < mu * pen * 1.2 ? 1 : Math.min(1, mu * pen / lt); P[i * 3] -= tx * fr; P[i * 3 + 2] -= tz * fr; } }
            for (let j = 0; j < nk; j++) { const k = W.cajas[j], p1 = P1[j], c1 = p1.c, dxw = P[i * 3] - c1[0], dyw = P[i * 3 + 1] - c1[1], dzw = P[i * 3 + 2] - c1[2]; if (dxw * dxw + dyw * dyw + dzw * dzw > (k.rb + r) * (k.rb + r)) continue;
              const q1 = p1.q; qa[0] = -q1[0]; qa[1] = -q1[1]; qa[2] = -q1[2]; qa[3] = q1[3]; rotv(qa, dxw, dyw, dzw, tmp); const h = k.h;
              const lx = tmp[0], ly = tmp[1], lz = tmp[2], qx = Math.max(-h[0], Math.min(h[0], lx)), qy = Math.max(-h[1], Math.min(h[1], ly)), qz = Math.max(-h[2], Math.min(h[2], lz));
              let nx, ny, nz, pen; const ex = lx - qx, ey = ly - qy, ez = lz - qz, dist = Math.hypot(ex, ey, ez);
              if (dist > 1e-9) { if (dist >= r) continue; nx = ex / dist; ny = ey / dist; nz = ez / dist; pen = r - dist; }
              else { const fx = h[0] - Math.abs(lx), fy = h[1] - Math.abs(ly), fz = h[2] - Math.abs(lz); nx = ny = nz = 0; if (fx <= fy && fx <= fz) { nx = Math.sign(lx) || 1; pen = fx + r; } else if (fy <= fz) { ny = Math.sign(ly) || 1; pen = fy + r; } else { nz = Math.sign(lz) || 1; pen = fz + r; } }
              rotv(q1, nx, ny, nz, tmp2); const wx = tmp2[0], wy = tmp2[1], wz = tmp2[2];
              P[i * 3] += wx * pen; P[i * 3 + 1] += wy * pen; P[i * 3 + 2] += wz * pen;
              let mvx = 0, mvy = 0, mvz = 0;
              if (k.mov) { const p0 = P0[j]; rotv(p0.q, qx, qy, qz, tmp); const ax = p0.c[0] + tmp[0], ay = p0.c[1] + tmp[1], az = p0.c[2] + tmp[2]; rotv(q1, qx, qy, qz, tmp); mvx = c1[0] + tmp[0] - ax; mvy = c1[1] + tmp[1] - ay; mvz = c1[2] + tmp[2] - az; }
              const rx = P[i * 3] - X[i * 3] - mvx, ry = P[i * 3 + 1] - X[i * 3 + 1] - mvy, rz = P[i * 3 + 2] - X[i * 3 + 2] - mvz, dn = rx * wx + ry * wy + rz * wz, tx = rx - dn * wx, ty = ry - dn * wy, tz = rz - dn * wz, lt = Math.hypot(tx, ty, tz), mu = Math.min(MU[bi], k.mu);
              if (lt > 1e-9) { const fr = lt < mu * pen * 1.2 ? 1 : Math.min(1, mu * pen / lt); P[i * 3] -= tx * fr; P[i * 3 + 1] -= ty * fr; P[i * 3 + 2] -= tz * fr; } } }
          // ajuste de forma rígido por cuerpo
          for (let k = 0; k < nb; k++) { if (EST[k] !== 1) continue; const b = B[k], n = b.esf.length, i0 = b.i0; let cx = 0, cy = 0, cz = 0;
            for (let i = i0; i < i0 + n; i++) { cx += P[i * 3]; cy += P[i * 3 + 1]; cz += P[i * 3 + 2]; } cx /= n; cy /= n; cz /= n;
            const q = [Q[k * 4], Q[k * 4 + 1], Q[k * 4 + 2], Q[k * 4 + 3]];
            if (n > 1) { A.fill(0); for (let i = i0; i < i0 + n; i++) { const px = P[i * 3] - cx, py = P[i * 3 + 1] - cy, pz = P[i * 3 + 2] - cz; for (let c = 0; c < 3; c++) { const rc = RL[i * 3 + c]; A[c * 3] += px * rc; A[c * 3 + 1] += py * rc; A[c * 3 + 2] += pz * rc; } }
              for (let itq = 0; itq < 6; itq++) { let ox = 0, oy = 0, oz = 0, dd = 0;
                for (let c = 0; c < 3; c++) { rotv(q, c === 0 ? 1 : 0, c === 1 ? 1 : 0, c === 2 ? 1 : 0, tmp); const ax = A[c * 3], ay = A[c * 3 + 1], az = A[c * 3 + 2]; ox += tmp[1] * az - tmp[2] * ay; oy += tmp[2] * ax - tmp[0] * az; oz += tmp[0] * ay - tmp[1] * ax; dd += tmp[0] * ax + tmp[1] * ay + tmp[2] * az; }
                const sc = 1 / (Math.abs(dd) + 1e-9); ox *= sc; oy *= sc; oz *= sc; const w = Math.hypot(ox, oy, oz); if (w < 1e-7) break; const hh = w / 2, sn = Math.sin(hh) / w;
                const r2 = qmul([ox * sn, oy * sn, oz * sn, Math.cos(hh)], q); q[0] = r2[0]; q[1] = r2[1]; q[2] = r2[2]; q[3] = r2[3]; qnorm(q); }
              Q[k * 4] = q[0]; Q[k * 4 + 1] = q[1]; Q[k * 4 + 2] = q[2]; Q[k * 4 + 3] = q[3]; }
            for (let i = i0; i < i0 + n; i++) { rotv(q, RL[i * 3], RL[i * 3 + 1], RL[i * 3 + 2], tmp); P[i * 3] = cx + tmp[0]; P[i * 3 + 1] = cy + tmp[1]; P[i * 3 + 2] = cz + tmp[2]; }
            C[k * 3] = cx; C[k * 3 + 1] = cy; C[k * 3 + 2] = cz; }
        }
        // velocidades, reposo y consumo
        for (let k = 0; k < nb; k++) { if (EST[k] !== 1) continue; const b = B[k]; let vm = 0;
          for (let i = b.i0; i < b.i0 + b.esf.length; i++) { for (let a = 0; a < 3; a++) { V[i * 3 + a] = (P[i * 3 + a] - X[i * 3 + a]) / dt * 0.996; X[i * 3 + a] = P[i * 3 + a]; } vm = Math.max(vm, Math.abs(V[i * 3]) + Math.abs(V[i * 3 + 1]) + Math.abs(V[i * 3 + 2])); }
          if (W.consumo && W.consumo([C[k * 3], C[k * 3 + 1], C[k * 3 + 2]], t1, b)) { EST[k] = 3; COM[k] = t1; continue; }
          QUI[k] = vm < 0.07 ? QUI[k] + dt : 0; if (QUI[k] > 0.5 && (!W.reposo || W.reposo(t1, b))) { EST[k] = 2; for (let i = b.i0; i < b.i0 + b.esf.length; i++) V[i * 3] = V[i * 3 + 1] = V[i * 3 + 2] = 0; } }
        t = t1;
      }
      escribir(f);
    }
    return { n: nb, nf, hz, datos: D, comido: COM, cuerpos: B.map(b => ({ tipo: b.tipo, t0: b.t0, dato: b.dato })) };
  };

  // interpola el cuerpo i en t (s desde el inicio de la simulación): escribe en obj (Object3D) y devuelve si se ve
  const qa = new T.Quaternion(), qb = new T.Quaternion();
  FIS.pose = function (H, i, t, obj) {
    const u = Math.max(0, Math.min(H.nf - 1.0001, t * H.hz)), f = Math.floor(u), k = u - f, D = H.datos, a = (i * H.nf + f) * 8, b = a + 8;
    obj.position.set(D[a] + (D[b] - D[a]) * k, D[a + 1] + (D[b + 1] - D[a + 1]) * k, D[a + 2] + (D[b + 2] - D[a + 2]) * k);
    qa.set(D[a + 3], D[a + 4], D[a + 5], D[a + 6]); qb.set(D[b + 3], D[b + 4], D[b + 5], D[b + 6]); obj.quaternion.copy(qa).slerp(qb, k);
    return (k < 0.5 ? D[a + 7] : D[b + 7]) > 0.5;
  };
  // esferas de colisión aproximadas por tipo de objeto (coordenadas locales del modelo visual)
  FIS.FORMAS = {
    bala: (() => { const s = []; [-0.33, 0.33].forEach(x => [0.2, 0.55].forEach(y => [-0.26, 0.26].forEach(z => s.push([x, y, z, 0.21])))); return s; })(),
    silla: [[0, 0.44, 0, 0.2], [0, 0.66, -0.2, 0.16], [-0.18, 0.12, 0.15, 0.1], [0.18, 0.12, -0.18, 0.1], [-0.18, 0.12, -0.18, 0.1], [0.18, 0.12, 0.15, 0.1]],
    caja: [[-0.18, 0.15, 0, 0.15], [0.18, 0.15, 0, 0.15]],
    bolsa: [[0, 0.05, 0, 0.1], [0.08, 0.05, 0.05, 0.08]],
    botella: [[0, 0.07, 0, 0.045], [0, 0.2, 0, 0.045]],
    cascote: [[-0.1, 0, 0, 0.14], [0.1, 0.02, 0, 0.13], [0, 0.05, 0.08, 0.11]],
    bloque: [[-0.13, 0, 0, 0.05], [0, 0, 0, 0.05], [0.13, 0, 0, 0.05]],
    segmento: (L, R) => { const s = []; const n = Math.max(2, Math.round(L / R)); for (let i = 0; i < n; i++) s.push([(-L / 2 + R) + (L - 2 * R) * i / (n - 1), 0, 0, R]); return s; }
  };
})(window);
