/* Generador paramétrico de la vivienda Casa Circular iSLAB.
   Huella: celdas de 750 mm (trama iSLAB). Muros PLAEX sobre el perímetro con paso de 203,2 mm.
   Ejes: x este, z sur, y arriba. Cota 0 = cara superior de la matriz. Unidades: metros.
   Todo lo generado es geometría de estudio; ninguna cota es de obra. */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const C = CC.casa = {};
  const U = 0.75, P = 0.2032, IN = 0.0254;
  C.U = U; C.P = P;

  // estancias rectangulares en la trama de 375 mm (metros desde la esquina de la celda 0,0): la huella y los tabiques se derivan
  const E_ = (id, tipo, x, z, w, h, extra) => ({ id, tipo, x, z, w, h, nivel: 0, ...extra });
  C.PRESETS = {
    base: { nombre: 'Caso base Astra-02 · 2 × J8 (36 m²)', aberturas: { 'x:2,8': 'V', 'x:3,8': 'P', 'x:4,8': 'V', 'x:5,8': 'V', 'z:8,3': 'V', 'z:8,4': 'V', 'z:0,3': 'V', 'x:3,0': 'V', 'x:4,0': 'V' },
      estancias: [E_('E1', 'salon', 0, 3, 6, 3), E_('E2', 'dormitorio', 0, 0, 3.75, 3), E_('E3', 'bano', 3.75, 0, 2.25, 1.875), E_('E4', 'paso', 3.75, 1.875, 2.25, 1.125)] },
    vivienda: { nombre: 'Vivienda 2 dormitorios · 7,5 × 6 m (45 m²)', aberturas: { 'x:2,8': 'V', 'x:3,8': 'V', 'x:5,8': 'P', 'x:7,8': 'V', 'x:8,8': 'V', 'z:10,1': 'V', 'z:10,5': 'V', 'z:0,1': 'V', 'z:0,5': 'V', 'x:1,0': 'V', 'x:2,0': 'V', 'x:5,0': 'V', 'x:7,0': 'V', 'x:8,0': 'V' },
      estancias: [E_('E1', 'salon', 0, 3, 7.5, 3), E_('E2', 'dormitorio', 0, 0, 3, 3), E_('E3', 'bano', 3, 0, 1.5, 3), E_('E4', 'dormitorio', 4.5, 0, 3, 3)] },
    ele: { nombre: 'Casa en L · 1 dormitorio + estudio (58,5 m²)', aberturas: { 'x:1,8': 'P', 'x:2,8': 'V', 'z:4,5': 'V', 'z:4,6': 'V', 'x:6,4': 'V', 'x:7,4': 'V', 'x:9,4': 'V', 'x:10,4': 'V', 'z:12,1': 'V', 'z:12,2': 'V', 'x:3,0': 'V', 'x:8,0': 'V', 'z:0,5': 'V' },
      estancias: [E_('E1', 'salon', 0, 0, 6, 3), E_('E2', 'dormitorio', 6, 0, 3, 3), E_('E3', 'bano', 0, 3, 1.5, 3), E_('E4', 'estudio', 1.5, 3, 1.5, 3)] },
    minima: { nombre: 'Módulo mínimo · J4 + J4 (18 m²)', aberturas: { 'x:3,4': 'P', 'x:5,4': 'V', 'x:6,4': 'V', 'z:8,1': 'V', 'x:2,0': 'V' },
      estancias: [E_('E1', 'salon', 0, 0, 4.5, 3), E_('E2', 'bano', 4.5, 0, 1.5, 3)] }
  };
  function rect(i0, j0, i1, j1) { const r = []; for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) r.push(i + ',' + j); return r; }
  C.rect = rect;

  C.disenoInicial = function (preset = 'base') {
    const p = C.PRESETS[preset] || C.PRESETS.base;
    const est = p.estancias.map(e => ({ ...e }));
    return {
      preset, estancias: est, celdas: CC.interior ? CC.interior.derivar({ estancias: est }, 0).celdas : [], aberturas: { ...p.aberturas }, tabiques: [], puertas: null, muebles: null,
      sistema: 'plaex', acero: CC.acero ? { ...CC.acero.DEF } : {}, parcela: null,
      plantas: 1, sotano: false, bloque: 'A1', piel: 'PB12', aislMat: 'PET', aislE: 0.12, relleno: 'PET',
      cubierta: 'casete', forjado: 'casete', clima: 'madrid', trasdosado: true, apoyoAuto: true, cimentacion: 'solera', hSanitario: 2, enano: 600, losa: { tip: 'A', h: 180, arm: 'I', uso: 'vivienda', mat: 'hormigon' }, sueloTecnico: true, amueblar: true, aspecto: CC.pp ? CC.pp.aspectoDefecto() : {}
    };
  };

  /* ---------- Placas J por cambio de monedas en franjas ---------- */
  const LARGOS = { 4: [4, 6, 8, 10, 12], 3: [4, 6, 8, 10, 12], 2: [2, 4, 6, 8, 10, 12] };
  const NOMBRE_J = (w, l) => {
    const L = l * 750, W = w * 750;
    if (w === 2 && l === 2) return 'J1';
    if (w === 2 && l === 4) return 'J2';
    const serie = 'J' + (L / 750 === 4 ? 4 : L / 750);
    const base = { 4: 'J4', 6: 'J6', 8: 'J8', 10: 'J10', 12: 'J12' }[l];
    return W === 3000 ? base : base + (W === 2250 ? '-225' : '-150');
  };
  function monedas(n, opciones) { // mínimo número de piezas que suman exactamente n; si no, máximo cubierto
    const best = new Array(n + 1).fill(Infinity), from = new Array(n + 1).fill(-1); best[0] = 0;
    for (let s = 1; s <= n; s++) for (const c of opciones) if (c <= s && best[s - c] + 1 < best[s]) { best[s] = best[s - c] + 1; from[s] = c; }
    let s = n; while (s > 0 && best[s] === Infinity) s--;
    const out = []; while (s > 0) { out.push(from[s]); s -= from[s]; }
    return out.sort((a, b) => b - a);
  }
  C.teselar = function (celdas, eje) {
    const S = new Set(celdas), libres = new Set(celdas), placas = [];
    const cs = celdas.map(k => k.split(',').map(Number));
    const sw = (a, b) => eje === 'x' ? [a, b] : [b, a]; // (largo, ancho) -> (i,j)
    const A = cs.map(c => eje === 'x' ? c[1] : c[0]), B = cs.map(c => eje === 'x' ? c[0] : c[1]);
    const a0 = Math.min(...A), a1 = Math.max(...A) + 1, b0 = Math.min(...B), b1 = Math.max(...B) + 1;
    // franjas: anchos {4,3,2} por programación dinámica sobre las filas del eje transversal
    const bandas = monedas(a1 - a0, [4, 3, 2]); let a = a0;
    const ocupado = (bb, aa) => { const [i, j] = sw(bb, aa); return libres.has(i + ',' + j); };
    for (const w of bandas.length ? bandas : []) {
      // tramos a lo largo donde las w filas están libres
      let b = b0;
      while (b < b1) {
        let ok = true; for (let k = 0; k < w; k++) if (!ocupado(b, a + k)) ok = false;
        if (!ok) { b++; continue; }
        let e = b; while (e < b1) { let o2 = true; for (let k = 0; k < w; k++) if (!ocupado(e, a + k)) o2 = false; if (!o2) break; e++; }
        const piezas = monedas(e - b, LARGOS[w]); let pos = b;
        for (const l of piezas) {
          const [i, j] = sw(pos, a), [li, lj] = sw(l, w);
          placas.push({ id: NOMBRE_J(w, l), i, j, li, lj });
          for (let x = 0; x < li; x++) for (let y = 0; y < lj; y++) libres.delete((i + x) + ',' + (j + y));
          pos += l;
        }
        b = e;
      }
      a += w;
    }
    // segunda pasada: rellenar huecos con J1/J2 en cualquier orientación
    for (const k of [...libres]) {
      if (!libres.has(k)) continue; const [i, j] = k.split(',').map(Number);
      const prueba = [[4, 2], [2, 4], [2, 2]];
      for (const [li, lj] of prueba) {
        let ok = true; for (let x = 0; x < li && ok; x++) for (let y = 0; y < lj; y++) if (!libres.has((i + x) + ',' + (j + y))) { ok = false; break; }
        if (ok) { placas.push({ id: li * lj === 4 ? 'J1' : 'J2', i, j, li, lj }); for (let x = 0; x < li; x++) for (let y = 0; y < lj; y++) libres.delete((i + x) + ',' + (j + y)); break; }
      }
    }
    return { placas, restos: [...libres], eje, nota: S.size };
  };
  // componente 4-conexo mayor (las celdas unidas solo por una esquina no forman vivienda)
  C.componentePrincipal = function (celdas) {
    const S = new Set(celdas), vistos = new Set(); let mejor = [];
    celdas.forEach(k => {
      if (vistos.has(k)) return; const comp = [], pila = [k]; vistos.add(k);
      while (pila.length) { const c = pila.pop(); comp.push(c); const [i, j] = c.split(',').map(Number); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const n = (i + a) + ',' + (j + b); if (S.has(n) && !vistos.has(n)) { vistos.add(n); pila.push(n); } }); }
      if (comp.length > mejor.length) mejor = comp;
    });
    return mejor;
  };
  // componentes 4-conexos; cuerpos: el mayor y los separados al menos una celda (casas en varios cuerpos unidas por un porche)
  C.componentes = function (celdas) {
    const S = new Set(celdas), vistos = new Set(), out = [];
    celdas.forEach(k => { if (vistos.has(k)) return; const comp = [], pila = [k]; vistos.add(k);
      while (pila.length) { const c = pila.pop(); comp.push(c); const [i, j] = c.split(',').map(Number); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const n = (i + a) + ',' + (j + b); if (S.has(n) && !vistos.has(n)) { vistos.add(n); pila.push(n); } }); }
      out.push(comp); });
    return out.sort((a, b) => b.length - a.length);
  };
  C.cuerpos = function (celdas) {
    const comps = C.componentes(celdas), dentro = new Set(), out = []; let descartadas = 0, n = 0;
    comps.forEach((c, k) => {
      const cerca = k > 0 && c.some(q => { const [i, j] = q.split(',').map(Number); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (dentro.has((i + a) + ',' + (j + b))) return true; return false; });
      if (k > 0 && (c.length < 4 || cerca)) { descartadas += c.length; return; }
      c.forEach(q => { dentro.add(q); out.push(q); }); n++;
    });
    return { celdas: out, n, descartadas };
  };
  C.mejorTeselado = (celdas) => {
    const tx = C.teselar(celdas, 'x'), tz = C.teselar(celdas, 'z');
    const coste = t => t.placas.length + 3 * t.restos.length;
    return coste(tx) <= coste(tz) ? tx : tz;
  };

  /* ---------- Perímetro y aristas ---------- */
  C.aristas = function (celdas) {
    const S = new Set(celdas), out = [];
    const has = (i, j) => S.has(i + ',' + j);
    celdas.forEach(k => {
      const [i, j] = k.split(',').map(Number);
      if (!has(i, j - 1)) out.push({ k: `x:${i},${j}`, eje: 'x', i, j, n: [0, -1] });
      if (!has(i, j + 1)) out.push({ k: `x:${i},${j + 1}`, eje: 'x', i, j: j + 1, n: [0, 1] });
      if (!has(i - 1, j)) out.push({ k: `z:${i},${j}`, eje: 'z', i, j, n: [-1, 0] });
      if (!has(i + 1, j)) out.push({ k: `z:${i + 1},${j}`, eje: 'z', i: i + 1, j, n: [1, 0] });
    });
    return out;
  };
  C.aristasInteriores = function (celdas) {
    const S = new Set(celdas), out = [];
    celdas.forEach(k => { const [i, j] = k.split(',').map(Number);
      if (S.has(i + ',' + (j + 1))) out.push({ k: `x:${i},${j + 1}`, eje: 'x', i, j: j + 1 });
      if (S.has((i + 1) + ',' + j)) out.push({ k: `z:${i + 1},${j}`, eje: 'z', i: i + 1, j }); });
    return out;
  };
  // agrupa aristas perimetrales colineales contiguas con la misma normal en segmentos
  C.segmentos = function (celdas) {
    if (C.agrupar) return C.agrupar(C.aristas(celdas));
    const ar = C.aristas(celdas), grupos = {};
    ar.forEach(a => { const key = a.eje === 'x' ? `x|${a.j}|${a.n[1]}` : `z|${a.i}|${a.n[0]}`; (grupos[key] = grupos[key] || []).push(a); });
    const segs = [];
    Object.values(grupos).forEach(g => {
      g.sort((p, q) => a2(p) - a2(q));
      let cur = null;
      g.forEach(a => { const s = a2(a); if (cur && s === cur.b) { cur.b = s + 1; cur.aristas.push(a); } else { cur = { eje: a.eje, linea: a.eje === 'x' ? a.j : a.i, n: a.n, a: s, b: s + 1, aristas: [a] }; segs.push(cur); } });
    });
    return segs;
    function a2(a) { return a.eje === 'x' ? a.i : a.j; }
  };

  // resta de rectángulos alineados [x0,y0,x1,y1] (troceo en guillotina alrededor de cada hueco)
  C.restar = function (rects, huecos) {
    huecos.forEach(([hx0, hy0, hx1, hy1]) => {
      const out = [];
      rects.forEach(([a0, b0, a1, b1]) => {
        if (hx1 <= a0 || hx0 >= a1 || hy1 <= b0 || hy0 >= b1) { out.push([a0, b0, a1, b1]); return; }
        if (hx0 > a0) out.push([a0, b0, hx0, b1]);
        if (hx1 < a1) out.push([hx1, b0, a1, b1]);
        const ma = Math.max(a0, hx0), mb = Math.min(a1, hx1);
        if (hy0 > b0) out.push([ma, b0, mb, hy0]);
        if (hy1 < b1) out.push([ma, hy1, mb, b1]);
      });
      rects = out.filter(r => r[2] - r[0] > 0.01 && r[3] - r[1] > 0.01);
    });
    return rects;
  };


  /* ---------- Cimentación: forjado sanitario iSLAB sobre muretes PLAEX (lógica de muretes y zapatas de la plataforma PLAEX) ----------
     Cada placa J apoya en sus cuatro bordes sobre muretes de bloque A2 (8") con núcleos rellenos (grout), sobre zapata corrida de
     508 × 254 mm, con varillas ancladas a zapata cada 6 celdas y en extremos. Bordes perimetrales: el murete se retrasa media pieza
     para que su cara exterior enrase con la placa; juntas interiores: el murete se centra en la junta (apoyo de 101,6 mm por placa ≥ 75 mm). */
  C.CIM = { tB: 0.2032, hc: 0.2032, zapataAncho: 0.508, zapataCanto: 0.254, enterradas: 1, apoyoMin: 0.075 };
  C.cimentar = function (d, tes, S, X, Z, add, avisos, hL = 0.18) {
    if (d.cimentacion === 'dados') return C.dados(d, tes, S, X, Z, add, avisos, hL);
    if (d.cimentacion !== 'sanitario' && d.cimentacion !== 'muretes') return { yTerreno: -hL, lineas: [], tipo: 'solera' };
    const K = C.CIM, tB = K.tB, hc = K.hc, nLibre = d.hSanitario || 2, nC = nLibre + K.enterradas;
    const yTop = -hL, yBase = yTop - nC * hc, yTerreno = yTop - nLibre * hc;
    const has = (i, j) => S.has(i + ',' + j);
    // aristas unitarias de borde de placa con su desplazamiento (perimetral hacia dentro, interior centrado)
    const unidades = new Map();
    const push = (eje, linea, u, off) => { const k = eje + '|' + linea + '|' + u; if (!unidades.has(k)) unidades.set(k, { eje, linea, u, off }); };
    tes.placas.forEach(p => {
      for (let i = p.i; i < p.i + p.li; i++) { [p.j, p.j + p.lj].forEach(j => { const a = has(i, j - 1), b = has(i, j); push('x', j, i, a && b ? 0 : b ? tB / 2 : -tB / 2); }); }
      for (let j = p.j; j < p.j + p.lj; j++) { [p.i, p.i + p.li].forEach(i => { const a = has(i - 1, j), b = has(i, j); push('z', i, j, a && b ? 0 : b ? tB / 2 : -tB / 2); }); }
    });
    // fusiona aristas colineales contiguas con el mismo desplazamiento
    const grupos = {}; unidades.forEach(u => { const k = u.eje + '|' + u.linea + '|' + u.off; (grupos[k] = grupos[k] || []).push(u.u); });
    const lineas = [];
    Object.entries(grupos).forEach(([k, us]) => {
      const [eje, linea, off] = k.split('|'); us.sort((a, b) => a - b);
      let a = us[0], prev = us[0];
      for (let q = 1; q <= us.length; q++) { if (q < us.length && us[q] === prev + 1) { prev = us[q]; continue; } lineas.push({ eje, linea: +linea, off: +off, a, b: prev + 1 }); if (q < us.length) { a = us[q]; prev = us[q]; } }
    });
    // eje en coordenadas de mundo y extremos ajustados al eje perpendicular (esquina L o encuentro en T)
    lineas.forEach((l, i) => { l.id = 'MU-' + String(i + 1).padStart(2, '0'); l.c = (l.eje === 'x' ? Z(l.linea) : X(l.linea)) + l.off; l.s0 = l.eje === 'x' ? X(l.a) : Z(l.a); l.s1 = l.eje === 'x' ? X(l.b) : Z(l.b); });
    const perp = (l) => lineas.filter(m => m.eje !== l.eje);
    lineas.forEach(l => {
      ['s0', 's1'].forEach(ex => {
        const s = l[ex];
        const cand = perp(l).filter(m => Math.abs(m.c - s) < tB * 0.75 + 1e-6 && l.c >= m.s0 - tB && l.c <= m.s1 + tB);
        if (!cand.length) { l[ex + 'tipo'] = 'libre'; return; }
        const m = cand[0]; l[ex] = m.c;
        const pasa = l.c > m.s0 + tB && l.c < m.s1 - tB; // el perpendicular continúa: encuentro en T
        l[ex + 'tipo'] = pasa ? 'T' : 'L';
      });
    });
    const P = 0.2032, A2 = 0.4064;
    let nRej = 0;
    lineas.forEach(l => {
      const perimetral = l.off !== 0;
      const world = (s) => l.eje === 'x' ? { x: s, z: l.c, rot: 0 } : { x: l.c, z: s, rot: Math.PI / 2 };
      for (let c = 0; c < nC; c++) {
        const posee = (c % 2 === 0) === (l.eje === 'x');
        const ajuste = (tipo) => tipo === 'T' ? -tB / 2 : tipo === 'L' ? (posee ? tB / 2 : -tB / 2) : 0;
        const a = Math.min(l.s0, l.s1) - ajuste(l.s0 <= l.s1 ? l.s0tipo : l.s1tipo), b = Math.max(l.s0, l.s1) + ajuste(l.s0 <= l.s1 ? l.s1tipo : l.s0tipo);
        const L = b - a, nP = Math.floor(L / P + 1e-6), gap = L - nP * P;
        let pos = a + gap / 2, rest = nP; const lista = [];
        if (!posee && l.s0tipo !== 'L' && l.s1tipo !== 'L' && rest % 2 === 0 && rest >= 2 && c % 2) { lista.push(1); rest -= 1; } // matajunta en tramos sin esquina
        while (rest >= 2) { lista.push(2); rest -= 2; } if (rest === 1) lista.push(1);
        let k = 0;
        lista.forEach(nc => {
          const largo = nc * P, sc = pos + largo / 2, w = world(sc);
          const rejilla = perimetral && c === K.enterradas && nc === 2 && k % 6 === 3; // ventilación de la cámara cada ~2,4 m
          add({ tipo: rejilla ? 'REJ' : (nc === 2 ? 'A2' : 'C2'), fam: rejilla ? 'lab' : 'plaex', fase: -1, nivel: -1, muro: l.id, hilada: c, murete: true, grout: !rejilla,
            x: w.x, y: yBase + (c + 0.5) * hc, z: w.z, sx: largo, sy: hc, sz: tB, rot: w.rot });
          if (rejilla) nRej++;
          pos += largo; k++;
        });
      }
      // zapata corrida y varillas
      const s0 = Math.min(l.s0, l.s1) - tB / 2, s1 = Math.max(l.s0, l.s1) + tB / 2, wz = world((s0 + s1) / 2);
      add({ tipo: 'ZAP', fam: 'cim', fase: -2, nivel: -1, muro: l.id, x: wz.x, y: yBase - K.zapataCanto / 2, z: wz.z, sx: s1 - s0 + (K.zapataAncho - tB), sy: K.zapataCanto, sz: K.zapataAncho, rot: wz.rot, volumen: (s1 - s0 + K.zapataAncho - tB) * K.zapataAncho * K.zapataCanto });
      const L = Math.abs(l.s1 - l.s0), nV = Math.max(2, Math.ceil(L / (6 * P)) + 1);
      for (let v = 0; v < nV; v++) { const s = Math.min(l.s0, l.s1) + P / 2 + (L - P) * v / (nV - 1), w = world(s); add({ tipo: 'VAR', fam: 'plaex', fase: -0.5, nivel: -1, muro: l.id, x: w.x, y: (yBase + yTop) / 2, z: w.z, sx: 0.016, sy: yTop - yBase - 0.02, sz: 0.016, rot: 0 }); }
    });
    // garantía de no interpenetración: en cada hilada se descarta el bloque que solape a otro ya colocado (esquinas cóncavas)
    const porHilada = {}; let quitados = 0;
    const rect = (p) => { const r = Math.abs(Math.sin(p.rot || 0)) > 0.5, hx = (r ? p.sz : p.sx) / 2, hz = (r ? p.sx : p.sz) / 2; return [p.x - hx, p.z - hz, p.x + hx, p.z + hz]; };
    add.piezas.filter(p => p.murete).forEach(p => {
      const lst = porHilada[p.hilada] = porHilada[p.hilada] || [], r = rect(p);
      if (lst.some(q => Math.min(r[2], q[2]) - Math.max(r[0], q[0]) > 0.003 && Math.min(r[3], q[3]) - Math.max(r[1], q[1]) > 0.003)) { p.descartada = true; quitados++; } else lst.push(r);
    });
    if (quitados) { const keep = add.piezas.filter(p => !p.descartada); add.piezas.length = 0; keep.forEach(p => add.piezas.push(p)); }
    avisos.push({ sev: 'media', txt: `Forjado sanitario: ${lineas.length} muretes PLAEX de ${nC} hiladas A2 (${nLibre} sobre rasante, cámara de ${Math.round(nLibre * hc * 1000)} mm) con ${nRej} rejillas de ventilación${quitados ? ` (${quitados} bloque(s) retirados en esquinas cóncavas por solape)` : ''}, sobre zapata corrida de 508 × 254 mm. Terreno, drenaje y cálculo de zapata sin resolver.` });
    return { tipo: 'muretes', yTerreno, yBase, yTop, lineas, nLibre, nC, nRej };
  };



  C.SUELO = 0.13; // suelo técnico: PB20 + rastreles 30 + PET 80 (mm aprox.)
  /* ---------- Cimentación i-Slab sobre dados (sanitario/modelo.js) ----------
     Apoyos siempre sobre punto de enlace: esquinas y cada 1.500 mm en juntas y bordes, y puntos interiores de eje de módulo
     hasta que la separación no supere la luz bidireccional orientativa (luzBi). Pila: nivelación 100 · placa CM 740×740×140 ·
     chapa 10 · enano metálico · chapa 10 · holgura 40 · tuerca 24 · placa UH 10 · pieza. */
  C.dados = function (d, tes, S, X, Z, add, avisos, hL) {
    const IS = CC.islab, S2 = IS.SANITARIO, LO = Object.assign({ tip: 'A', h: 180 }, d.losa || {}), enano = d.enano || 600;
    const alt = IS.alturasSanitario(LO.h, enano), yInf = -hL, ySuelo = yInf - (alt.caraInferior - S2.nivelacion) / 1000;
    const paso = Math.max(1.5, Math.min(3.0, IS.luzBi(LO.tip, LO.h).Lmod));
    const pts = new Map(); // clave mundo -> {x,z,taladros}
    tes.placas.forEach(p => {
      const L = p.li * 750, W = p.lj * 750, x0 = X(p.i), z0 = Z(p.j);
      IS.trama(L, W).forEach(t => {
        const enBorde = t.x === 0 || t.x === L || t.y === 0 || t.y === W;
        const enRejilla = Math.abs((t.x / 1000) / paso - Math.round((t.x / 1000) / paso)) < 1e-6 && Math.abs((t.y / 1000) / paso - Math.round((t.y / 1000) / paso)) < 1e-6;
        const esquina = (t.x === 0 || t.x === L) && (t.y === 0 || t.y === W);
        const cada15 = (t.x % 1500 === 0) && (t.y % 1500 === 0);
        if (!(esquina || (enBorde && cada15) || enRejilla)) return;
        const wx = x0 + t.x / 1000, wz = z0 + t.y / 1000, k = wx.toFixed(3) + ',' + wz.toFixed(3);
        const q = pts.get(k) || { x: wx, z: wz, taladros: 0 }; q.taladros += t.taladros.length; pts.set(k, q);
      });
    });
    // agrupación: dados a menos de 0,95 m comparten nivelación y placa CM (zapata combinada); cada punto conserva su enano
    const lista = [...pts.values()], grupo = new Map(); let ng = 0;
    lista.forEach((q, i) => { if (grupo.has(i)) return; const pila = [i]; grupo.set(i, ng); while (pila.length) { const a = pila.pop(); lista.forEach((r, j) => { if (!grupo.has(j) && Math.hypot(r.x - lista[a].x, r.z - lista[a].z) < 0.95) { grupo.set(j, ng); pila.push(j); } }); } ng++; });
    let n = 0, combinadas = 0;
    for (let gI = 0; gI < ng; gI++) {
      const qs = lista.filter((_, i) => grupo.get(i) === gI);
      const xs = qs.map(q => q.x), zs = qs.map(q => q.z), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
      const ex = Math.max(...xs) - Math.min(...xs), ez = Math.max(...zs) - Math.min(...zs); if (qs.length > 1) combinadas++;
      const tal = Math.min(4, Math.max(...qs.map(q => q.taladros))), tipo = qs.length > 1 ? 'combinado' : tal >= 4 ? 'central' : tal === 3 ? 'encuentro' : tal === 2 ? 'lateral' : 'esquina';
      add({ tipo: 'NIV', fam: 'cim', fase: -2, nivel: -1, x: cx, y: ySuelo - S2.nivelacion / 2000, z: cz, sx: 0.9 + ex, sy: S2.nivelacion / 1000, sz: 0.9 + ez, rot: 0, dado: tipo });
      add({ tipo: 'CM', fam: 'cim', fase: -1.5, nivel: -1, x: cx, y: ySuelo + S2.placaCM[2] / 2000, z: cz, sx: 0.74 + ex, sy: S2.placaCM[2] / 1000, sz: 0.74 + ez, rot: 0, dado: tipo });
      qs.forEach(q => {
        const tq = Math.min(4, q.taladros), yE0 = ySuelo + (S2.placaCM[2] + S2.chapaBase) / 1000, hE = enano / 1000;
        add({ tipo: 'ENA', fam: 'cim', fase: -1, nivel: -1, x: q.x, y: yE0 + hE / 2, z: q.z, sx: tq >= 4 ? 0.16 : 0.1, sy: hE, sz: tq >= 4 ? 0.16 : 0.1, rot: 0, dado: tipo, enano: tq >= 4 ? 'L-4 (cruz)' : tq === 2 ? 'L-2 (T)' : 'L' });
        n++;
      });
    }
    avisos.push({ sev: 'media', txt: `Forjado sanitario i-Slab sobre ${n} dados (placa CM 740 × 740 × 140, enano ${enano} mm, cámara ${Math.round(alt.camara)} mm, paso ≤ ${paso.toLocaleString('es-ES')} m por luz bidireccional orientativa${combinadas ? `; ${combinadas} zapatas combinadas por dados a menos de 0,95 m` : ''}). Geotecnia y replanteo sin resolver.` });
    return { tipo: 'dados', yTerreno: ySuelo, n, paso, alturas: alt, lineas: [] };
  };

  /* ---------- Nudos de enlace en seco entre placas (catálogo i-Slab: uniones en esquinas y cada 1,50 m en juntas) ----------
     Taladros Ø32 a ±100 del punto de trama; placa UH-20 (S355, 10 mm) según el número de taladros reunidos; perno M24 8.8 con
     arandela + tuerca + 3 hilos (33 mm) por encima de la cara superior. cara: 'superior' | 'inferior' (sobre el enano). */
  C.enlaces = function (tes, X, Z, hL, yTopLosa, cara, add, nivel) {
    const IS = CC.islab; if (!IS) return { n: 0 };
    const mapa = new Map();
    tes.placas.forEach((p, ip) => {
      const L = p.li * 750, W = p.lj * 750, x0 = X(p.i), z0 = Z(p.j);
      IS.trama(L, W).forEach(t => {
        const enBorde = t.x === 0 || t.x === L || t.y === 0 || t.y === W; if (!enBorde) return;
        if (!((t.x % 1500 === 0) && (t.y % 1500 === 0))) return; // esquinas y cada 1.500 mm
        const wx = x0 + t.x / 1000, wz = z0 + t.y / 1000, k = wx.toFixed(3) + ',' + wz.toFixed(3);
        const q = mapa.get(k) || { x: wx, z: wz, tal: [], placas: new Set() };
        t.taladros.forEach(([a, b]) => q.tal.push([x0 + a / 1000, z0 + b / 1000])); q.placas.add(ip); mapa.set(k, q);
      });
    });
    let n = 0, pernos = 0;
    mapa.forEach(q => {
      if (q.placas.size < 2) return; // solo juntas entre placas
      const nt = Math.min(4, q.tal.length), uh = 'UH' + nt, dim = IS.UNIONES[uh] || [200, 200];
      const xs = q.tal.map(t => t[0]), zs = q.tal.map(t => t[1]);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
      const ex = Math.max(...xs) - Math.min(...xs) + 0.2, ez = Math.max(...zs) - Math.min(...zs) + 0.2;
      const yUH = cara === 'superior' ? yTopLosa + 0.005 : yTopLosa - hL - 0.005;
      add({ tipo: 'UH', fam: 'union', fase: 0.2, nivel, x: cx, y: yUH, z: cz, sx: Math.min(ex, dim[0] / 1000 * 2), sy: 0.010, sz: Math.min(ez, dim[1] / 1000 * 2), rot: 0, uh, taladros: nt, cara });
      q.tal.forEach(([tx, tz]) => { add({ tipo: 'PERNO', fam: 'union', fase: 0.25, nivel, x: tx, y: yTopLosa + (cara === 'superior' ? 0.010 : 0) + 0.0165, z: tz, sx: 0.044, sy: 0.033, sz: 0.044, rot: 0 }); pernos++; });
      n++;
    });
    return { n, pernos };
  };

  /* ---------- Interferencias ----------
     Cajas alineadas (rot 0 o 90°). Prioridad: estructura > carpintería > envolvente (aislamiento > rastrel > piel) > tabique.
     Entre piezas del mismo tipo en una esquina, posee la del muro en x (como el aparejo en hiladas pares).
     La pieza de menor prioridad se acorta por el extremo afectado; si el solape la cubre entera, se retira.
     Exentas: varillas (van dentro de los núcleos), membrana y piezas ocultas. Tolerancia de contacto 2 mm. */
  C.PRIO = (t) => ['POS', 'VPO', 'DAP'].includes(t) ? 9.5 : ['ESZ', 'ESC'].includes(t) ? 6.5 : t === 'ESP' ? 6 : t === 'BAR' ? 4.5 : ['VPR', 'LAM', 'LMV', 'RIE', 'CUB'].includes(t) ? 3.5 : ['TAR', 'RAT', 'PLT', 'PIS'].includes(t) ? 2.5 : C.PRIO0(t);
  C.PRIO0 = (t) => (/^J|RESTO|ZAP|NIV|^CM$|ENA|^HEB$|^VIG$|^PLB$/.test(t) && !/^J-01/.test(t)) ? 10 : ['STU', 'TRK', 'CAB'].includes(t) ? 9 : ['REC', 'VIE'].includes(t) ? 7 : t === 'AIC' ? 5 : ['ARR', 'REM', 'ALB'].includes(t) ? 4 : t === 'PBE' || t === 'PBI' ? 3 : t === 'TRA' ? 1.5 : t === 'UH' || t === 'PERNO' ? 8 : t === 'SUE' ? 2 : ['A1', 'A2', 'A2D', 'C1', 'C2', 'RC1', 'DIN', 'REJ', 'F-01', 'B-01'].includes(t) ? 9 : ['J-01', 'R-01', 'S-01'].includes(t) ? 8 : ['VEN', 'PUE'].includes(t) ? 7 : t === 'AIS' ? 5 : t === 'RAS' ? 4 : /^PB/.test(t) ? 3 : t === 'TAB' ? 1 : 6;
  C.caja = (p) => { const r = Math.abs(Math.sin(p.rot || 0)) > 0.5, hx = (r ? p.sz : p.sx) / 2, hz = (r ? p.sx : p.sz) / 2; return [p.x - hx, p.y - p.sy / 2, p.z - hz, p.x + hx, p.y + p.sy / 2, p.z + hz]; };
  C.solape = (a, b, tol = 0.002) => { const o = [Math.min(a[3], b[3]) - Math.max(a[0], b[0]), Math.min(a[4], b[4]) - Math.max(a[1], b[1]), Math.min(a[5], b[5]) - Math.max(a[2], b[2])]; return o[0] > tol && o[1] > tol && o[2] > tol ? o : null; };
  // contactos previstos en el detalle constructivo (no son interferencias): tuercas y placas de enlace dentro del suelo técnico o bajo carril
  // (el tabique y el suelo técnico se cortan en obra alrededor de un pilar HEB o su placa base: contacto previsto)
  // D-constructiOn: el poste del porche atraviesa la tarima (corte en obra); el peldaño de caracol abraza el mástil; la barandilla se ancla al canto del forjado
  C.CONTACTOS = /^(PERNO\/SUE|SUE\/UH|PERNO\/UH|J-01\/PERNO|J-01\/UH|PERNO\/R-01|R-01\/UH|HEB\/SUE|PLB\/SUE|HEB\/TAB|PLB\/TAB|PERNO\/TRK|TRK\/UH|PERNO\/PLB|PLB\/UH|HEB\/PERNO|HEB\/UH|POS\/RAT|POS\/TAR|PLT\/POS|HEB\/RAT|HEB\/TAR|HEB\/PLT|PLB\/RAT|PLB\/TAR|PLB\/PLT|ESC\/ESP|LAM\/VPR|LAM\/LMV|LMV\/RIE|CUB\/VPR|POS\/VPR|LAM\/POS|DAP\/PLT|DAP\/POS|DAP\/HEB|DAP\/PLB)$/;
  C.contactoPrevisto = (a, b) => C.CONTACTOS.test([a.tipo, b.tipo].sort().join('/'));
  C.resolverInterferencias = function (piezas, pasadas = 4) {
    const exenta = (p) => p.oculto || p.tipo === 'VAR' || p.tipo === 'MEM' || p.inclinada;
    let recortes = 0, eliminadas = 0; const rebajes = new Set();
    const disenado = (a, b) => { // contactos previstos en el detalle constructivo: no son interferencias
      const t = [a.tipo, b.tipo].sort().join('/');
      if (/^(J-01\/PERNO|J-01\/UH|PERNO\/R-01|R-01\/UH)$/.test(t)) { rebajes.add(a.tipo === 'UH' || a.tipo === 'PERNO' ? a.n : b.n); return true; }
      if (C.CONTACTOS.test(t)) return true;
      return false;
    };
    for (let k = 0; k < pasadas; k++) {
      const vivas = piezas.filter(p => !exenta(p) && !p.retirada), H = new Map(), cel = 0.6;
      const claves = (b) => { const out = []; for (let i = Math.floor(b[0] / cel); i <= Math.floor(b[3] / cel); i++) for (let j = Math.floor(b[2] / cel); j <= Math.floor(b[5] / cel); j++) out.push(i + ',' + j); return out; };
      vivas.forEach(p => { p._b = C.caja(p); claves(p._b).forEach(c => (H.get(c) || H.set(c, []).get(c)).push(p)); });
      let cambios = 0;
      const vistos = new Set();
      vivas.forEach(a => claves(a._b).forEach(c => H.get(c).forEach(b => {
        if (a === b || a.retirada || b.retirada) return; const key = a.n < b.n ? a.n + ':' + b.n : b.n + ':' + a.n; if (vistos.has(key)) return; vistos.add(key);
        const o = C.solape(a._b, b._b); if (!o) return; if (disenado(a, b)) return;
        let pa = C.PRIO(a.tipo), pb = C.PRIO(b.tipo);
        if (pa >= 8 && pb >= 8 && !(a.tipo === b.tipo && ['J-01', 'R-01', 'S-01', 'ZAP'].includes(a.tipo))) return; // estructura contra estructura: lo resuelve el aparejo
        let perd = pa < pb ? a : pb < pa ? b : null, gana = perd === a ? b : a;
        if (!perd) { const ra = Math.abs(Math.sin(a.rot || 0)) > 0.5, rb = Math.abs(Math.sin(b.rot || 0)) > 0.5; perd = ra && !rb ? a : rb && !ra ? b : (a.n > b.n ? a : b); gana = perd === a ? b : a; }
        // recorte a lo largo del eje mayor de la pieza perdedora
        const pr = perd._b, gr = gana._b, rot = Math.abs(Math.sin(perd.rot || 0)) > 0.5;
        const ejeL = perd.tipo === 'SUE' ? (o[0] <= o[2] ? 0 : 2) : perd.tipo === 'TAB' ? (perd.sx >= perd.sz ? 0 : 2) : (rot ? 2 : perd.sz > perd.sx + 1e-9 ? 2 : 0); // eje mundial a recortar (el largo real de la pieza)
        const lo = pr[ejeL], hi = pr[ejeL + 3], glo = gr[ejeL], ghi = gr[ejeL + 3];
        let nlo = lo, nhi = hi;
        if (glo <= lo + 1e-6 && ghi < hi) nlo = ghi; else if (ghi >= hi - 1e-6 && glo > lo) nhi = glo; else if (glo <= lo + 1e-6 && ghi >= hi - 1e-6) { perd.retirada = true; eliminadas++; cambios++; return; }
        else { // el ganador queda en medio: se conserva el tramo más largo
          if (glo - lo >= hi - ghi) nhi = glo; else nlo = ghi; }
        if (nhi - nlo < 0.02) { perd.retirada = true; eliminadas++; cambios++; return; }
        const L = nhi - nlo, c = (nlo + nhi) / 2;
        if (ejeL === 0) perd.x = c; else perd.z = c;
        if (perd.tipo === 'TAB' || perd.tipo === 'SUE') { if (ejeL === 0) perd.sx = L; else perd.sz = L; if (perd.tipo === 'TAB') perd.metros = L; } else if (!rot && ejeL === 2) perd.sz = L; else perd.sx = L;
        if (perd.metros != null && perd.tipo !== 'TAB') perd.metros = L;
        perd._b = C.caja(perd); recortes++; cambios++;
      })));
      if (!cambios) break;
    }
    const keep = piezas.filter(p => !p.retirada); piezas.length = 0; keep.forEach(p => piezas.push(p));
    return { recortes, eliminadas, rebajes: rebajes.size };
  };

  /* ---------- Generación ---------- */
  /* ---------- Sistema ligero: pilares y vigas HEB bajo placas i-Slab, fachadas y tabiques de steel frame ----------
     Las placas (forjado y cubierta) apoyan en vigas a lo largo de sus bordes largos y salvan su ancho (≤ 3 m). Las vigas van
     en el eje del muro en el perímetro y en la junta de placas en el interior; pilares en sus extremos y cada ≤ luzViga en una
     junta de placa. Perfiles por cálculo (ELU flexión + flecha L/300 en vigas; pandeo curva c en pilares) salvo elección manual. */
  C.estructuraAcero = function (d, AP, tes, S, LO, cubT, forT, cantoJM, avisos) {
    const AC = CC.acero, IS = CC.islab, eje = tes.eje, has = (i, j) => S.has(i + ',' + j), U2 = U;
    const uds = new Map(); const put = (l, u) => (uds.get(l) || uds.set(l, new Set()).get(l)).add(u);
    const juntas = new Map(); const putJ = (l, u) => (juntas.get(l) || juntas.set(l, new Set()).get(l)).add(u);
    tes.placas.forEach(p => {
      if (eje === 'x') [p.j, p.j + p.lj].forEach(j => { for (let i = p.i; i < p.i + p.li; i++) put(j, i); putJ(j, p.i); putJ(j, p.i + p.li); });
      else [p.i, p.i + p.li].forEach(i => { for (let j = p.j; j < p.j + p.lj; j++) put(i, j); putJ(i, p.j); putJ(i, p.j + p.lj); });
    });
    const lado = (l, u) => { const m = eje === 'x' ? has(u, l - 1) : has(l - 1, u), M2 = eje === 'x' ? has(u, l) : has(l, u); return m && M2 ? 'int' : M2 ? 'ini' : 'fin'; };
    const ancho = (l, u, signo) => { const ps = tes.placas.filter(p => eje === 'x' ? (signo > 0 ? p.j === l : p.j + p.lj === l) && u >= p.i && u < p.i + p.li : (signo > 0 ? p.i === l : p.i + p.li === l) && u >= p.j && u < p.j + p.lj); return ps.length ? Math.max(...ps.map(p => (eje === 'x' ? p.lj : p.li) * U2)) : 0; };
    const segs = [];
    uds.forEach((set, l) => { const us = [...set].sort((a, b) => a - b); let cur = null;
      us.forEach(u => { const s = lado(l, u); if (cur && cur.b === u && cur.st === s) cur.b++; else { cur = { l, a: u, b: u + 1, st: s }; segs.push(cur); } }); });
    const paso = Math.max(1, Math.floor((AP.luzViga || 4.5) / U2 + 1e-9));
    // un pilar de fachada no puede caer dentro de un hueco: se bloquean los nudos contiguos a aristas con abertura
    const bloqueado = (sg, u) => sg.st !== 'int' && [u - 1, u].some(q => eje === 'x' ? d.aberturas['x:' + q + ',' + sg.l] : d.aberturas['z:' + sg.l + ',' + q]);
    segs.forEach(sg => {
      const jn = [...(juntas.get(sg.l) || [])]; const cols = [sg.a]; let cur = sg.a;
      while (cur < sg.b) {
        if (sg.b - cur <= paso) { cols.push(sg.b); break; }
        const libres = (lst) => lst.filter(u => u > cur && u < sg.b && !bloqueado(sg, u));
        let cand = libres(jn.filter(u => u <= cur + paso)); if (!cand.length) cand = libres([...Array(paso).keys()].map(q => cur + 1 + q));
        let nx = cand.length ? Math.max(...cand) : null;
        if (nx == null) { const mas = libres([...Array(sg.b - cur).keys()].map(q => cur + 1 + q)); nx = mas.length ? Math.min(...mas) : sg.b; }
        cols.push(nx); cur = nx;
      }
      sg.cols = [...new Set(cols)]; sg.vanos = sg.cols.slice(1).map((u, k) => (u - sg.cols[k]) * U2);
      let wMenos = 0, wMas = 0; for (let u = sg.a; u < sg.b; u++) { wMenos = Math.max(wMenos, ancho(sg.l, u, -1)); wMas = Math.max(wMas, ancho(sg.l, u, 1)); }
      sg.trib = sg.st === 'int' ? (wMenos + wMas) / 2 : Math.max(wMenos, wMas) / 2 + 0.1;
    });
    // cargas (kN/m²): peso de la placa + 1,0 de acabados/aislamiento; cubierta: nieve o mantenimiento; forjado: uso 2,0
    const MD = CC.madera, cantoJC = (LO.hc || 160) / 1000, madera = AP.portico === 'madera' && !!MD;
    const gPlaca = (t) => t === 'J' ? IS.autopeso(LO.tip, LO.h) : t === 'JC' ? cantoJC * MD.CLT.rho * 9.81 / 1000 : AC.placaMetalica(6000, 3000, Math.round(cantoJM * 1000), 'forjado').kgM2 * 9.81 / 1000;
    const sk = (CC.datos.CLIMAS[d.clima] || { sk: 0.6 }).sk;
    const niveles = d.plantas >= 2 ? 2 : 1;
    const cargas = [{ nombre: 'cubierta', g: gPlaca(cubT) + 1.0, q: Math.max(sk, 1.0) }];
    if (niveles > 1) cargas.unshift({ nombre: 'forjado', g: gPlaca(forT) + 1.5, q: 2.0 });
    const checksV = [];
    if (madera) { // pórtico de madera laminada GL24h: una sección de viga y una de pilar para toda la casa (la más exigente)
      let vMax = null;
      segs.forEach(sg => sg.vanos.forEach(L => cargas.forEach(cg => { const qd = (1.35 * cg.g + 1.5 * cg.q) * sg.trib + 0.5, qs = (cg.g + cg.q) * sg.trib + 0.3, gs = cg.g * sg.trib + 0.3;
        const r = MD.elegirViga(L, qd, qs, gs); if (!vMax || MD.VIGAS.findIndex(v => `GL24h ${v[0]}×${v[1]}` === r.perfil) > MD.VIGAS.findIndex(v => `GL24h ${v[0]}×${v[1]}` === vMax.perfil)) vMax = r; checksV.push({ L, qd, qs, gs, carga: cg.nombre, trib: sg.trib }); })));
      checksV.forEach(c => Object.assign(c, MD.compruebaViga(vMax.b * 1000, vMax.h * 1000, c.L, c.qd, c.qs, c.gs)));
      const nodos = new Map();
      segs.forEach(sg => sg.cols.forEach((u, k) => { const key = sg.l + '|' + u + '|' + sg.st; const N = cargas.reduce((a, cg) => a + (1.35 * cg.g + 1.5 * cg.q) * sg.trib * ((sg.vanos[k - 1] || 0) + (sg.vanos[k] || 0)) / 2, 0); nodos.set(key, (nodos.get(key) || 0) + N); }));
      const Nmax = Math.max(10, ...nodos.values()) * 1.15 + niveles * 1.35 * 0.15 * (AP.alto || 2.5);
      const pr = MD.elegirPilar(Nmax, AP.alto || 2.5), chkP = { ...pr, chi: pr.kc, lam: pr.lrel, NbRd: pr.kc * pr.fcd * pr.b * pr.h * 1000 };
      if (checksV.some(c => !c.ok)) avisos.push({ sev: 'alta', txt: `Viga ${vMax.perfil}: hay vanos que no cumplen; reduce la luz entre pilares.` });
      if (!chkP.ok) avisos.push({ sev: 'alta', txt: `Pilar ${pr.perfil}: aprovechamiento ${pr.util.toFixed(2)} > 1.` });
      const luzMaxPlaca = Math.max(...tes.placas.map(p => (eje === 'x' ? p.lj : p.li) * U2));
      return { eje, segs, madera: true, viga: vMax.perfil, vigaH: vMax.h, vigaB: vMax.b, vigaKg: vMax.kg, pilar: pr.perfil, pilarB: Math.max(pr.b, pr.h), pilarKg: pr.kg, pilarSec: [pr.b, pr.h], checksV, chkP, Nmax, cargas,
        luzPlaca: cubT === 'JC' ? MD.LUZ_CLT[Math.round(cantoJC * 1000)] || 4.4 : cubT === 'J' ? (IS.luzUni(LO.tip, LO.h, 'cubierta', LO.arm).Lmod || 3.0) : 3.0, luzMaxPlaca, vigueta: AC.compruebaVigueta(luzMaxPlaca, Math.round(cantoJM * 1000)), nPilares: 0 };
    }
    let vigaIdx = 0; const claves = Object.keys(AC.HEB);
    segs.forEach(sg => sg.vanos.forEach(L => cargas.forEach(cg => {
      const qd = (1.35 * cg.g + 1.5 * cg.q) * sg.trib + 0.7, qs = (cg.g + cg.q) * sg.trib + 0.5;
      const r = AC.elegir('viga', L, qd, qs); vigaIdx = Math.max(vigaIdx, claves.indexOf(r.perfil)); checksV.push({ L, qd, qs, carga: cg.nombre, trib: sg.trib });
    })));
    const viga = AP.viga && AP.viga !== 'auto' ? AP.viga : claves[vigaIdx];
    checksV.forEach(c => Object.assign(c, AC.compruebaViga(viga, c.L, c.qd, c.qs)));
    // pilares: reacción de los vanos contiguos de cada línea que pasa por el pilar, en todas las plantas
    const nodos = new Map();
    segs.forEach(sg => sg.cols.forEach((u, k) => { const key = sg.l + '|' + u + '|' + sg.st; const N = cargas.reduce((a, cg) => a + (1.35 * cg.g + 1.5 * cg.q) * sg.trib * ((sg.vanos[k - 1] || 0) + (sg.vanos[k] || 0)) / 2, 0); nodos.set(key, (nodos.get(key) || 0) + N); }));
    const Nmax = Math.max(10, ...nodos.values()) * 1.15 + niveles * 1.35 * 0.35 * (AP.alto || 2.5); // + cruce de líneas y peso propio
    const pilarR = AC.elegir('pilar', Nmax, AP.alto || 2.5), pilar = AP.pilar && AP.pilar !== 'auto' ? AP.pilar : pilarR.perfil;
    const chkP = AC.compruebaPilar(pilar, Nmax, AP.alto || 2.5);
    const fallo = checksV.filter(c => !c.ok);
    if (fallo.length) avisos.push({ sev: 'alta', txt: `Viga ${viga}: ${fallo.length} vano(s) no cumplen (aprovechamiento máx. ${Math.max(...fallo.map(c => Math.max(c.util, c.flecha / c.lim))).toFixed(2)}). Sube el perfil o reduce la luz entre pilares.` });
    if (!chkP.ok) avisos.push({ sev: 'alta', txt: `Pilar ${pilar}: N = ${chkP.N.toFixed(0)} kN > Nb,Rd = ${chkP.NbRd.toFixed(0)} kN.` });
    const luzMaxPlaca = Math.max(...tes.placas.map(p => (eje === 'x' ? p.lj : p.li) * U2));
    const luzPlaca = cubT === 'J' ? (IS.luzUni(LO.tip, LO.h, 'cubierta', LO.arm).Lmod || 3.0) : cubT === 'JC' ? (MD ? MD.LUZ_CLT[Math.round(cantoJC * 1000)] || 4.4 : 3.0) : (AC.compruebaVigueta(3.0, Math.round(cantoJM * 1000)).ok ? 3.0 : 2.25);
    return { eje, segs, viga, vigaH: AC.HEB[viga].h / 1000, vigaB: AC.HEB[viga].b / 1000, pilar, pilarB: AC.HEB[pilar].b / 1000, checksV, chkP, Nmax, cargas, luzPlaca, luzMaxPlaca,
      vigueta: AC.compruebaVigueta(luzMaxPlaca, Math.round(cantoJM * 1000)), nPilares: 0 };
  };
  // geometría en mundo (requiere dC definitivo): ejes de vigas y posiciones de pilares fusionadas (< 0,3 m)
  C.geoAcero = function (E, X, Z, dC, S) {
    const has = (i, j) => S.has(i + ',' + j), eje = E.eje, vigas = [], pts = [];
    E.segs.forEach(sg => {
      const off = sg.st === 'ini' ? dC : sg.st === 'fin' ? -dC : 0, c = (eje === 'x' ? Z(sg.l) : X(sg.l)) + off;
      const filas = sg.st === 'ini' ? [sg.l] : sg.st === 'fin' ? [sg.l - 1] : [sg.l - 1, sg.l];
      const libre = (u) => filas.every(r => !(eje === 'x' ? has(u, r) : has(r, u)));
      // extremo convexo: el eje del muro perpendicular está dC hacia dentro; cóncavo (la línea sigue como junta interior): dC hacia fuera
      const sigue = (u) => [sg.l - 1, sg.l].every(r => eje === 'x' ? has(u, r) : has(r, u));
      const posS = (u) => { let s = eje === 'x' ? X(u) : Z(u);
        if (u === sg.a) { if (libre(sg.a - 1)) s += dC; else if (sg.st !== 'int' && sigue(sg.a - 1)) s -= dC; else if (sg.st === 'int' && !sigue(sg.a - 1) && !libre(sg.a - 1)) s += dC; }
        if (u === sg.b) { if (libre(sg.b)) s -= dC; else if (sg.st !== 'int' && sigue(sg.b)) s += dC; else if (sg.st === 'int' && !sigue(sg.b) && !libre(sg.b)) s -= dC; }
        return s; };
      const ss = sg.cols.map(posS);
      ss.forEach(s => pts.push({ x: eje === 'x' ? s : c, z: eje === 'x' ? c : s, perim: sg.st !== 'int' }));
      vigas.push({ o: eje, c, s0: ss[0], s1: ss[ss.length - 1], st: sg.st, vanos: sg.vanos });
    });
    const pilares = [];
    pts.sort((a, b) => b.perim - a.perim).forEach(p => { if (!pilares.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 0.3)) pilares.push(p); });
    E.nPilares = pilares.length;
    return { vigas, pilares };
  };
  C.piezasAcero = function (E, nv, k) {
    const { add, yBase, yAsiento, Hmuro, hV } = k, AC = CC.acero, M_ = E.madera, p = M_ ? { b: E.pilarSec[0] * 1000, h: E.pilarSec[1] * 1000, kg: E.pilarKg } : AC.HEB[E.pilar], v = M_ ? { b: E.vigaB * 1000, h: E.vigaH * 1000, kg: E.vigaKg } : AC.HEB[E.viga];
    const yV = yBase + yAsiento + Hmuro, y0 = yBase + (nv === 0 ? 0.02 : 0);
    E.geo.pilares.forEach((q, i) => {
      if (nv === 0) add({ tipo: 'PLB', fam: 'acero', fase: 0.4, nivel: 0, x: q.x, y: 0.01, z: q.z, sx: p.b / 1000 + 0.1, sy: 0.02, sz: p.h / 1000 + 0.1, rot: 0, pilar: i });
      add({ tipo: 'HEB', fam: M_ ? 'madera' : 'acero', madera: M_, fase: 0.5 + nv * 3.4, nivel: nv, x: q.x, y: (y0 + yV) / 2, z: q.z, sx: p.b / 1000, sy: yV - y0, sz: p.h / 1000, rot: 0, perfil: E.pilar, pilar: i, masa: p.kg * (yV - y0) });
    });
    E.geo.vigas.forEach((g, i) => {
      const L = g.s1 - g.s0, sc = (g.s0 + g.s1) / 2;
      add({ tipo: 'VIG', fam: M_ ? 'madera' : 'acero', madera: M_, fase: 0.6 + nv * 3.4, nivel: nv, x: g.o === 'x' ? sc : g.c, y: yV + hV / 2, z: g.o === 'x' ? g.c : sc, sx: L, sy: v.h / 1000, sz: v.b / 1000, rot: g.o === 'x' ? 0 : Math.PI / 2, perfil: E.viga, viga: i, masa: v.kg * L });
    });
  };
  // muro de entramado ligero panelizado (paneles ≤ 3,6 m = 3 tableros de 1.200): canales, montantes, cargaderos, PET entre montantes y tablero PLASTICPeople a dos caras
  C.muroAcero = function (t, muro, k) {
    const { add, world, off, yAsiento, Hmuro, hV, tbA, mont, tW, yEnv, extremos, yH, estr, ox, oz, d } = k;
    const AP = Object.assign({}, CC.acero.DEF, d.acero || {}), bS = 0.045, ancho = 1.2, panel = 3.6;
    const yb = t.y0 + yAsiento, ejeW = t.eje === 'x' ? oz + t.linea : ox + t.linea;
    const sDe = (q) => t.eje === 'x' ? q.x - ox : q.z - oz, dEje = (q) => Math.abs((t.eje === 'x' ? q.z : q.x) - ejeW);
    const cols = t.interior ? [] : estr.geo.pilares.filter(q => dEje(q) < 0.03 && sDe(q) > t.a - 0.3 && sDe(q) < t.b + 0.3).map(q => sDe(q));
    // vigas perpendiculares que terminan sobre este muro: el entramado se interrumpe bajo su apoyo
    const org = t.eje === 'x' ? ox : oz, cruces = t.interior ? [] : estr.geo.vigas.filter(g => g.o !== t.eje && [g.s0, g.s1].some(e => Math.abs(e - ejeW) < mont / 2 + estr.vigaB) && g.c - org > t.a - 0.3 && g.c - org < t.b + 0.3).map(g => g.c - org);
    const conViga = !t.interior && estr.geo.vigas.some(g => g.o === t.eje && Math.abs(g.c - ejeW) < 0.03 && Math.min(g.s1, (t.eje === 'x' ? ox : oz) + t.b) - Math.max(g.s0, (t.eje === 'x' ? ox : oz) + t.a) > 0.3);
    const yTop = yb + Hmuro + (conViga ? 0 : hV), hc = Math.max(estr.pilarB + 0.1, estr.vigaB) / 2 + 0.006; // hueco del entramado en un pilar: placa base y viga que llega
    const [fa, fb] = extremos(t, -mont / 2, mont / 2);
    // juntas de panel: reparto uniforme ≤ 3,6 m, desplazadas fuera de los huecos (el cargadero y el antepecho no cruzan una junta)
    const cortesP = []; let s0p = fa;
    while (fb - s0p > panel + 1e-6) { // reparto equilibrado del resto; si la junta cae en un hueco, retrocede (el panel nunca pasa de 3,6 m)
      let c = s0p + (fb - s0p) / Math.ceil((fb - s0p) / panel - 1e-9);
      t.huecos.forEach(h => { if (c > h.a - 0.12 && c < h.b + 0.12) c = h.a - 0.12; });
      if (c - s0p < 0.6) { const h = t.huecos.find(q => q.b + 0.12 > s0p + 0.6); c = h ? h.b + 0.12 : s0p + panel; }
      cortesP.push(c); s0p = c;
    }
    const nPan = cortesP.length + 1;
    const kit = (s) => `${t.id}-P${cortesP.filter(c => s > c).length}`;
    const huecosM = t.huecos.map(h => ({ ...h, y0: yH(t, h.c0), y1: yH(t, h.c1) }));
    const pz = (s, o) => off(world(s), o);
    const madE = AP.entramado === 'madera' && !!CC.madera; // entramado de madera C24 (mix plástico–madera)
    const caja = (tipo, s0, s1, y0, y1, o, e, extra = {}) => { const w = world((s0 + s1) / 2), p = pz((s0 + s1) / 2, o); if (madE && ['STU', 'TRK', 'CAB'].includes(tipo)) extra = { ...extra, fam: 'madera', madera: true, perfil: 'C24' }; return add({ tipo, fam: extra.fam || 'acero', fase: extra.fase ?? 2, nivel: t.nivel, muro: t.id, x: p.x, y: (y0 + y1) / 2, z: p.z, sx: s1 - s0, sy: y1 - y0, sz: e, rot: w.rot, ...extra }); };
    // canales: inferior (corte en puertas), superior; troceados por paneles y pilares
    const obst = cols.map(s => [s - hc, s + hc]).concat(cruces.map(s => [s - estr.vigaB / 2 - 0.006, s + estr.vigaB / 2 + 0.006]));
    const tramos1D = (a, b, quitar) => { let r = [[a, b]]; quitar.forEach(([p, q]) => { const o = []; r.forEach(([x0, x1]) => { if (q <= x0 || p >= x1) o.push([x0, x1]); else { if (p > x0) o.push([x0, p]); if (q < x1) o.push([q, x1]); } }); r = o; }); return r.filter(([x0, x1]) => x1 - x0 > 0.03); };
    const partir = (rs) => rs.flatMap(([a, b]) => { const cuts = cortesP.filter(c => c > a + 0.01 && c < b - 0.01); const o = []; let s = a; cuts.forEach(c => { o.push([s, c]); s = c; }); o.push([s, b]); return o; });
    partir(tramos1D(fa, fb, obst.concat(huecosM.filter(h => h.tipo === 'P').map(h => [h.a, h.b])))).forEach(([a, b]) => caja('TRK', a, b, yb, yb + 0.03, 0, mont, { base: true, kit: kit((a + b) / 2) }));
    partir(tramos1D(fa, fb, obst)).forEach(([a, b]) => caja('TRK', a, b, yTop - 0.03, yTop, 0, mont, { kit: kit((a + b) / 2) }));
    // montantes: retícula de paso desde el arranque, extremos, dobles en juntas de panel, jambas de hueco; nunca dentro de un pilar
    let pos = [fa + bS / 2, fb - bS / 2]; for (let s = fa + AP.paso; s < fb - bS; s += AP.paso) pos.push(s);
    cortesP.forEach(c => pos.push(c - bS / 2, c + bS / 2));
    const jambas = []; huecosM.forEach(h => { jambas.push(h.a - bS / 2, h.b + bS / 2); });
    pos = pos.filter(s => !huecosM.some(h => s > h.a - bS && s < h.b + bS)).concat(jambas).filter(s => !obst.some(([p, q]) => s > p - bS / 2 - 0.002 && s < q + bS / 2 + 0.002)).sort((a, b) => a - b);
    const montantes = []; pos.forEach(s => { if (!montantes.length || s - montantes[montantes.length - 1] > bS + 0.002) montantes.push(s); });
    montantes.forEach(s => caja('STU', s - bS / 2, s + bS / 2, yb + 0.03, yTop - 0.03, 0, mont, { kit: kit(s) }));
    // huecos: cargadero sobre el hueco, canal de antepecho y montantes cortos (cripples) en la retícula
    huecosM.forEach(h => {
      caja('CAB', h.a, h.b, h.y1, Math.min(h.y1 + 0.2, yTop - 0.03), 0, mont, { kit: kit((h.a + h.b) / 2) });
      if (h.tipo !== 'P') caja('TRK', h.a, h.b, h.y0 - 0.03, h.y0, 0, mont, { kit: kit((h.a + h.b) / 2) });
      for (let s = fa + AP.paso; s < fb; s += AP.paso) if (s > h.a + bS && s < h.b - bS) {
        if (h.y1 + 0.2 < yTop - 0.06) caja('STU', s - bS / 2, s + bS / 2, h.y1 + 0.2, yTop - 0.03, 0, mont, { kit: kit(s), corto: true });
        if (h.tipo !== 'P' && h.y0 - 0.03 > yb + 0.06) caja('STU', s - bS / 2, s + bS / 2, yb + 0.03, h.y0 - 0.03, 0, mont, { kit: kit(s), corto: true });
      }
    });
    // aislamiento PET entre montantes (cada vano), sin invadir huecos, cargaderos ni pilares
    const lim = montantes.map(s => [s - bS / 2, s + bS / 2]).concat(obst).sort((a, b) => a[0] - b[0]);
    const vanos = []; let s0 = fa; lim.forEach(([p, q]) => { if (p - s0 > 0.02) vanos.push([s0, p]); s0 = Math.max(s0, q); }); if (fb - s0 > 0.02) vanos.push([s0, fb]);
    const huecosAis = huecosM.flatMap(h => [[h.a, h.y0 - (h.tipo !== 'P' ? 0.03 : 0), h.b, Math.min(h.y1 + 0.2, yTop)]]);
    vanos.forEach(([a, b]) => C.restar([[a, yb + 0.03, b, yTop - 0.03]], huecosAis).forEach(([a0, b0, a1, b1]) => caja('AIC', a0, a1, b0, b1, 0, mont * 0.98, { fam: 'envolvente', fase: 2.4, kit: kit((a0 + a1) / 2), area: (a1 - a0) * (b1 - b0) })));
    // tableros a dos caras (columnas de 1.200, juntas de 3 mm); el exterior es el acabado de fachada (zona fachada / zócalo)
    const yTopNivel = yb + Hmuro + hV, huecosT = huecosM.map(h => [h.a, h.y0, h.b, h.y1]);
    const tablero = (o1, o2, y0, tipo, zonaFn, fase, kitOn) => {
      const [ta, tb] = extremos(t, o1, o2), nC = Math.max(1, Math.ceil((tb - ta) / ancho - 1e-6)), oc = (o1 + o2) / 2;
      // juntas de tablero: retícula de 1.200 desde el extremo + juntas de panel (mandan; la retícula cercana se descarta)
      const cortes = kitOn ? cortesP.filter(q => q > ta + 0.05 && q < tb - 0.05) : [];
      const lim = [ta, tb].concat(cortes, [...Array(Math.max(0, nC - 1)).keys()].map(c => ta + (c + 1) * ancho).filter(v => v < tb - 0.05 && !cortes.some(q => Math.abs(q - v) < 0.3))).sort((p, q) => p - q);
      const colsT = lim.slice(1).map((b, i) => [lim[i] + (i ? 0.0015 : 0), b - (i < lim.length - 2 ? 0.0015 : 0)]);
      for (const [a, b] of colsT) {
        const H = yTopNivel - y0, nF = Math.floor(H / 2.4 + 1e-6), hr = H - nF * 2.4, filas = [];
        let yy = y0; if (hr > 0.03) { filas.push([yy, yy + hr, true]); yy += hr; } for (let r = 0; r < nF; r++) { filas.push([yy, yy + 2.4, false]); yy += 2.4; }
        filas.forEach(([y1, y2, franja]) => C.restar([[a, y1 + 0.0015, b, y2 - 0.0015]], huecosT).forEach(([a0, b0, a1, b1]) => caja(tipo, a0, a1, b0, b1, oc, o2 - o1, { fam: 'pboard', fase, zona: zonaFn(franja), kit: kitOn ? kit((a0 + a1) / 2) : undefined, area: (a1 - a0) * (b1 - b0) })));
      }
      return [ta, tb];
    };
    if (!t.interior) {
      const [ea, eb] = tablero(tW / 2 - tbA, tW / 2, t.y0 + yEnv, 'PBE', (fr) => fr ? 'zocalo' : 'fachada', 2.6, true);
      tablero(-tW / 2, -tW / 2 + tbA, t.y0 + (k.sueloT ? C.SUELO : yAsiento), 'PBI', () => 'interior', 8.2, false);
      muro.Lext = eb - ea; muro.extA = ea; muro.extB = eb; muro.caraPiel = tW / 2 - tbA;
    }
    muro.oIn = -tW / 2; muro.oOut = tW / 2; muro.oCarp = 0; muro.conViga = conViga; muro.paneles = nPan;
  };

  /* ---------- D-constructiOn · escaleras, barandillas, pórtico de volado y exteriores ----------
     Todas las piezas nuevas se dimensionan con holgura respecto a muros, tabiques y forjado para que el resolvedor no tenga que
     recortarlas: los contactos de detalle (poste que atraviesa la tarima, peldaño de caracol en su mástil) están en C.CONTACTOS. */
  C.agrupar = function (ar) { // aristas unitarias → segmentos colineales contiguos con la misma normal
    const grupos = {};
    ar.forEach(a => { const key = a.eje === 'x' ? `x|${a.j}|${a.n[1]}` : `z|${a.i}|${a.n[0]}`; (grupos[key] = grupos[key] || []).push(a); });
    const segs = [], a2 = (a) => a.eje === 'x' ? a.i : a.j;
    Object.values(grupos).forEach(g => { g.sort((p, q) => a2(p) - a2(q)); let cur = null;
      g.forEach(a => { const s = a2(a); if (cur && s === cur.b) { cur.b = s + 1; cur.aristas.push(a); } else { cur = { eje: a.eje, linea: a.eje === 'x' ? a.j : a.i, n: a.n, a: s, b: s + 1, aristas: [a] }; segs.push(cur); } }); });
    return segs;
  };
  C.celdaInterior = (a) => a.eje === 'x' ? [a.i, a.n[1] === -1 ? a.j : a.j - 1] : [a.n[0] === -1 ? a.i : a.i - 1, a.j];
  C.celdaExterior = (a) => a.eje === 'x' ? [a.i, a.n[1] === -1 ? a.j - 1 : a.j] : [a.n[0] === -1 ? a.i - 1 : a.i, a.j];
  C.rectsDeCeldas = function (celdas) { // rectángulos máximos codiciosos (filas primero)
    const libre = new Set(celdas), out = [];
    while (libre.size) {
      const [i, j] = [...libre].map(k => k.split(',').map(Number)).sort((p, q) => p[1] - q[1] || p[0] - q[0])[0];
      let w = 1; while (libre.has((i + w) + ',' + j)) w++;
      let h = 1; while ([...Array(w).keys()].every(q => libre.has((i + q) + ',' + (j + h)))) h++;
      for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) libre.delete((i + a) + ',' + (j + b));
      out.push({ i, j, w, h });
    }
    return out;
  };
  // exteriores del diseño: lista propia (traductor Nanca) o estancias de tipo exterior
  C.exterioresDe = (d) => (d.exteriores || []).concat((d.estancias || []).filter(e => CC.interior && CC.interior.esExterior(e.tipo)));
  // estructura exterior: madera GL24h, acero o segmento de pala de aerogenerador recuperada (D-constructiOn ◇)
  C.MAT_EXT = {
    madera: { nombre: 'Madera laminada GL24h', fam: 'madera', post: 0.14, viga: [0.14, 0.24] },
    acero: { nombre: 'Acero S275 (tubo y HEB)', fam: 'acero', post: 0.12, viga: [0.12, 0.2] },
    pala: { nombre: 'Perfil de pala de aerogenerador recuperada (GFRP) ◇', fam: 'pala', post: 0.16, viga: [0.16, 0.26] }
  };

  C.escaleras = function (k) {
    const { add, d, ox, oz, U: u, S, ders, pitchNivel, y0suelo, oFac, eTab, avisos, IT, muroInt, oInt } = k, out = [];
    const der = ders[0], der1 = ders[1]; if (!der || !der1) return out;
    const H = pitchNivel, n = Math.max(12, Math.ceil(H / 0.19 - 1e-9)), r = H / n;
    der.est.filter(e => e.tipo === 'escalera' && !e.auto).forEach(e => {
      // holgura por lado (0 oeste, 1 norte, 2 este, 3 sur): fachada, tabique o abierto
      const T2 = IT.T, lado = (q) => { const cel = [];
        if (q === 0 || q === 2) { const a = q === 0 ? Math.round(e.x / T2) - 1 : Math.round((e.x + e.w) / T2); for (let b = Math.round(e.z / T2); b < Math.round((e.z + e.h) / T2); b++) cel.push([a, b]); }
        else { const b = q === 1 ? Math.round(e.z / T2) - 1 : Math.round((e.z + e.h) / T2); for (let a = Math.round(e.x / T2); a < Math.round((e.x + e.w) / T2); a++) cel.push([a, b]); }
        let fac = false, tab = false, abi = false;
        cel.forEach(([a, b]) => { if (!S.has(Math.floor(a / 2) + ',' + Math.floor(b / 2))) { fac = true; return; } const id = der.sub.get(a + ',' + b), o = der.porId.get(id); if (!o) { fac = true; return; } if (IT.abierto(e, o)) abi = true; else tab = true; });
        const linea = q === 0 ? e.x : q === 2 ? e.x + e.w : q === 1 ? e.z : e.z + e.h, ejeM = q % 2 ? 'x' : 'z', a0 = q % 2 ? e.x : e.z, b0 = q % 2 ? e.x + e.w : e.z + e.h;
        const muro = muroInt && [0, 1].some(nv => muroInt(nv, ejeM, linea, a0, b0));
        return fac ? oFac : muro ? oInt : tab ? eTab / 2 + 0.02 : 0.07; };
      const hol = [0, 1, 2, 3].map(lado);
      const ax0 = e.x + hol[0], az0 = e.z + hol[1], ax1 = e.x + e.w - hol[2], az1 = e.z + e.h - hol[3], aw = ax1 - ax0, ah = az1 - az0;
      const largoX = aw >= ah, L = largoX ? aw : ah, A = largoX ? ah : aw;
      const y0 = y0suelo, res = { id: e.id, nombre: e.nombre, rect: [e.x, e.z, e.w, e.h], n, r };
      const g = Math.min(0.28, L / (n - 1));
      if (g >= 0.22 - 1e-6 && A >= 0.8 - 1e-6) { // tramo recto
        const ancho = Math.min(A, 1.1), sube = e.sube || (largoX ? 'E' : 'N');
        const dir = largoX ? (sube === 'O' ? -1 : 1) : (sube === 'S' ? 1 : -1);
        const c0 = largoX ? (az0 + az1) / 2 : (ax0 + ax1) / 2, s0 = dir > 0 ? (largoX ? ax0 : az0) : (largoX ? ax1 : az1);
        for (let q = 0; q < n - 1; q++) {
          const sa = s0 + dir * q * g, sb = sa + dir * (g + (q < n - 2 ? 0.02 : 0)), sm = (sa + sb) / 2, lg = Math.abs(sb - sa), yT = y0 + (q + 1) * r;
          const P = (s, c) => largoX ? { x: ox + s, z: oz + c } : { x: ox + c, z: oz + s };
          const pt = P(sm, c0);
          add({ tipo: 'ESP', fam: 'escalera', fase: 8.3, nivel: 0, x: pt.x, y: yT - 0.02, z: pt.z, sx: largoX ? lg : ancho, sy: 0.04, sz: largoX ? ancho : lg, rot: 0, peldano: q + 1, escalera: e.id });
          const sgm = (s0 + dir * q * g + s0 + dir * (q + 1) * g) / 2, yb = Math.max(y0, yT - 0.04 - 0.24);
          [-1, 1].forEach(sd => { const pz = P(sgm, c0 + sd * (ancho / 2 - 0.03));
            add({ tipo: 'ESZ', fam: 'escalera', fase: 8.25, nivel: 0, x: pz.x, y: (yb + yT - 0.04) / 2, z: pz.z, sx: largoX ? g : 0.05, sy: yT - 0.04 - yb, sz: largoX ? 0.05 : g, rot: 0, escalera: e.id }); });
        }
        const sFin = s0 + dir * (n - 1) * g;
        res.tipo = 'recto'; res.huella = g; res.ancho = ancho; res.llegada = largoX ? (dir > 0 ? 2 : 0) : (dir > 0 ? 3 : 1); res.sFin = sFin; res.largoX = largoX;
      } else if (Math.min(aw, ah) >= 1.3 - 1e-6) { // caracol: cabe en el hueco cuadrado
        const R = Math.min(aw, ah) / 2 - 0.05, cx = (ax0 + ax1) / 2, cz = (az0 + az1) / 2, dth = Math.max(0.22 / (0.62 * R), 0.45), th0 = Math.PI / 2;
        add({ tipo: 'ESC', fam: 'escalera', fase: 8.2, nivel: 0, x: ox + cx, y: (y0 + y0 + H + 0.95) / 2, z: oz + cz, sx: 0.12, sy: H + 0.95, sz: 0.12, rot: 0, escalera: e.id });
        for (let q = 0; q < n - 1; q++) { const th = th0 + q * dth, rm = (R + 0.06) / 2, yT = y0 + (q + 1) * r;
          add({ tipo: 'ESP', fam: 'escalera', fase: 8.3, nivel: 0, x: ox + cx + rm * Math.cos(th), y: yT - 0.02, z: oz + cz + rm * Math.sin(th), sx: R - 0.06, sy: 0.04, sz: Math.min(0.32, 0.66 * R * dth + 0.04), rot: th, peldano: q + 1, escalera: e.id, caracol: true }); }
        const thF = th0 + (n - 2) * dth;
        res.tipo = 'caracol'; res.radio = R; res.huella = 0.62 * R * dth; res.llegada = { x: cx + R * Math.cos(thF + dth), z: cz + R * Math.sin(thF + dth) };
        avisos.push({ sev: 'baja', txt: `${e.nombre}: el hueco de ${e.w.toFixed(2)} × ${e.h.toFixed(2)} m no admite tramo recto (huella ≥ 0,22 m); se resuelve con escalera de caracol de Ø ${(2 * R).toFixed(2)} m ◇ (uso restringido).` });
      } else { avisos.push({ sev: 'alta', txt: `${e.nombre}: no cabe una escalera (${aw.toFixed(2)} × ${ah.toFixed(2)} m libres): amplía la estancia.` }); return; }
      out.push(res);
    });
    return out;
  };

  // barandilla en los bordes de hueco (escalera o doble altura) de planta alta que no tienen tabique ni muro
  C.barandillasHueco = function (k) {
    const { add, ox, oz, U: u, S1, huecosF, Fset, ders, pitchNivel, y0suelo, escs } = k; const der1 = ders[1]; if (!der1 || !huecosF.size) return 0;
    const tabCubre = (a) => der1.tabiques.some(t => { if (a.eje === 'x') return t.o === 'x' && Math.abs(t.linea - a.j * u) < 1e-3 && Math.min(t.b, (a.i + 1) * u) - Math.max(t.a, a.i * u) > u / 2; return t.o === 'z' && Math.abs(t.linea - a.i * u) < 1e-3 && Math.min(t.b, (a.j + 1) * u) - Math.max(t.a, a.j * u) > u / 2; });
    let metros = 0;
    const ar = C.aristas([...huecosF]).filter(a => { const [i, j] = C.celdaExterior(a); const key = i + ',' + j; if (!S1.has(key) || huecosF.has(key)) return false; return !tabCubre(a) && !(k.muroEn && k.muroEn(a)); })
      .filter(a => !escs.some(es => { const [ci, cj] = C.celdaInterior(a), mx = (a.eje === 'x' ? (a.i + 0.5) * u : a.i * u), mz = (a.eje === 'x' ? a.j * u : (a.j + 0.5) * u);
        if (es.tipo === 'recto') { const [ex, ez, ew, eh] = es.rect; if (ci * u < ex - 1e-6 || ci * u >= ex + ew - 1e-6 || cj * u < ez - 1e-6 || cj * u >= ez + eh - 1e-6) return false;
          const lado = a.eje === 'z' ? (a.n[0] === -1 ? 0 : 2) : (a.n[1] === -1 ? 1 : 3); return lado === es.llegada; }
        return es.llegada && Math.hypot(mx - es.llegada.x, mz - es.llegada.z) < 0.8; }));
    const y0 = pitchNivel + y0suelo;
    C.agrupar(ar).forEach(sg => { const L = (sg.b - sg.a) * u - 0.02, sc = (sg.a + sg.b) / 2 * u, nn = sg.eje === 'x' ? sg.n[1] : sg.n[0], lin = sg.linea * u - nn * 0.03;
      add({ tipo: 'BAR', fam: 'exterior', fase: 8.4, nivel: 1, x: sg.eje === 'x' ? ox + sc : ox + lin, y: y0 + 0.5, z: sg.eje === 'x' ? oz + lin : oz + sc, sx: sg.eje === 'x' ? L : 0.04, sy: 1.0, sz: sg.eje === 'x' ? 0.04 : L, rot: 0, metros: L, hueco: true });
      metros += L; });
    return metros;
  };

  // pórtico bajo el forjado que vuela sobre el porche (PLAEX): jácenas en los bordes libres y postes en los nudos sin muro debajo
  C.porticoVolado = function (k) {
    const { add, ox, oz, U: u, S, volado, yFb, mx, avisos } = k; if (!volado.length) return { postes: 0, vigas: 0 };
    const V = new Set(volado), apoyado = (i, j) => [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]].some(([a, b]) => S.has(a + ',' + b));
    const ar = C.aristas(volado).filter(a => { const [i, j] = C.celdaExterior(a); return !S.has(i + ',' + j); });
    const [bv, hv] = mx.viga, ps = mx.post, postes = new Map(); let nV = 0;
    C.agrupar(ar).forEach(sg => {
      const nn = sg.eje === 'x' ? sg.n[1] : sg.n[0], lin = sg.linea * u - nn * (bv / 2 + 0.006), L = (sg.b - sg.a) * u;
      const sc = (sg.a + sg.b) / 2 * u, yv = yFb - hv / 2;
      let s0 = sg.a * u, s1 = sg.b * u; // el borde en x es dueño de la esquina libre: la jácena en z se acorta
      if (sg.eje === 'z') { if (!apoyado(sg.linea, sg.a)) s0 += bv + 0.004; if (!apoyado(sg.linea, sg.b)) s1 -= bv + 0.004; }
      add({ tipo: 'VPO', fam: mx.fam, fase: 3.25, nivel: 0, x: sg.eje === 'x' ? ox + (s0 + s1) / 2 : ox + lin, y: yv, z: sg.eje === 'x' ? oz + lin : oz + (s0 + s1) / 2, sx: sg.eje === 'x' ? s1 - s0 : bv, sy: hv, sz: sg.eje === 'x' ? bv : s1 - s0, rot: 0, portico: true, metros: s1 - s0 }); nV++;
      const nod = []; for (let q = sg.a; q <= sg.b; q++) nod.push(q);
      const sel = nod.filter((q, idx) => idx === 0 || idx === nod.length - 1 || (q - sg.a) % 5 === 0);
      sel.forEach(q => { const ni = sg.eje === 'x' ? q : sg.linea, nj = sg.eje === 'x' ? sg.linea : q; if (apoyado(ni, nj)) return;
        let s = q * u; if (q === sg.a) s += ps / 2 + 0.006; else if (q === sg.b) s -= ps / 2 + 0.006;
        const x = sg.eje === 'x' ? ox + s : ox + sg.linea * u - nn * (ps / 2 + 0.006), z = sg.eje === 'x' ? oz + sg.linea * u - nn * (ps / 2 + 0.006) : oz + s;
        const key = Math.round(x * 10) + '|' + Math.round(z * 10); if (!postes.has(key)) postes.set(key, { x, z }); });
    });
    postes.forEach(p => { const y1 = yFb - hv, y0 = 0;
      add({ tipo: 'POS', fam: mx.fam, fase: 3.2, nivel: 0, x: p.x, y: (y0 + y1) / 2, z: p.z, sx: ps, sy: y1 - y0, sz: ps, rot: 0, portico: true });
      C.dado(add, p.x, p.z); });
    avisos.push({ sev: 'baja', txt: `Pórtico de volado: ${postes.size} poste(s) y ${nV} jácena(s) de ${mx.nombre} bajo el forjado que vuela sobre el porche ◇.` });
    return { postes: postes.size, vigas: nV };
  };

  // tarima de tableros PLASTICPeople sobre rastreles de perfil reciclado y plots regulables
  C.tarima = function (add, r, yTop, yBase, nivel, extra) {
    const [x0, z0, x1, z1] = r, w = x1 - x0, h = z1 - z0; if (w < 0.3 || h < 0.3) return 0;
    const largoX = w >= h, tw = 1.2, tl = 2.4; let n = 0;
    for (let a = x0; a < x1 - 0.05; a += largoX ? tl : tw) for (let b = z0; b < z1 - 0.05; b += largoX ? tw : tl) {
      const a1 = Math.min(x1, a + (largoX ? tl : tw)) - 0.004, b1 = Math.min(z1, b + (largoX ? tw : tl)) - 0.004;
      add({ tipo: 'TAR', fam: 'exterior', fase: 9.15, nivel, x: (a + a1) / 2, y: yTop - 0.0125, z: (b + b1) / 2, sx: a1 - a, sy: 0.025, sz: b1 - b, rot: 0, area: (a1 - a) * (b1 - b), ...extra }); n++;
    }
    const yR1 = yTop - 0.025, yR0 = yTop - 0.075, sep = 0.5, nR = Math.max(2, Math.ceil((largoX ? h : w) / sep) + 1);
    for (let q = 0; q < nR; q++) { const c = (largoX ? z0 : x0) + 0.04 + q * ((largoX ? h : w) - 0.08) / (nR - 1);
      add({ tipo: 'RAT', fam: 'exterior', fase: 9.1, nivel, x: largoX ? (x0 + x1) / 2 : c, y: (yR0 + yR1) / 2, z: largoX ? c : (z0 + z1) / 2, sx: largoX ? w - 0.02 : 0.06, sy: yR1 - yR0, sz: largoX ? 0.06 : h - 0.02, rot: 0, metros: (largoX ? w : h) - 0.02, ...extra });
      if (yR0 - yBase > 0.02) { const L = largoX ? w : h, nP = Math.max(2, Math.ceil(L / 0.8) + 1);
        for (let p = 0; p < nP; p++) { const t = (largoX ? x0 : z0) + 0.08 + p * (L - 0.16) / (nP - 1);
          add({ tipo: 'PLT', fam: 'exterior', fase: 9.05, nivel, x: largoX ? t : c, y: (yBase + yR0) / 2, z: largoX ? c : t, sx: 0.1, sy: yR0 - yBase, sz: 0.1, rot: 0, ...extra }); } } }
    return n;
  };

  // pérgola o cubierta de porche: postes, jácenas en los lados largos, viguetas y tablero de cubierta (porche) o lamas (pérgola)
  C.pergola = function (add, r, yBase, yTopV, nivel, cubierta, mx, extra, postesHechos) {
    const [x0, z0, x1, z1] = r, w = x1 - x0, h = z1 - z0; if (w < 0.8 || h < 0.8) return;
    const largoX = w >= h, L = largoX ? w : h, A = largoX ? h : w, ps = mx.post, [bv, hv] = mx.viga;
    const lados = [(largoX ? z0 : x0) + ps / 2 + 0.02, (largoX ? z1 : x1) - ps / 2 - 0.02], nP = Math.max(2, Math.ceil((L - ps) / 3.75) + 1);
    lados.forEach(c => {
      for (let q = 0; q < nP; q++) { const s = (largoX ? x0 : z0) + ps / 2 + 0.02 + q * (L - ps - 0.04) / (nP - 1), x = largoX ? s : c, z = largoX ? c : s;
        const key = Math.round(x * 10) + '|' + Math.round(z * 10); if (postesHechos.has(key)) continue; postesHechos.add(key);
        add({ tipo: 'POS', fam: mx.fam, fase: 9.2, nivel, x, y: (yBase + yTopV - hv) / 2, z, sx: ps, sy: yTopV - hv - yBase, sz: ps, rot: 0, ...extra });
        if (nivel === 0) C.dado(add, x, z); }
      add({ tipo: 'VPR', fam: mx.fam, fase: 9.25, nivel, x: largoX ? (x0 + x1) / 2 : c, y: yTopV - hv / 2, z: largoX ? c : (z0 + z1) / 2, sx: largoX ? L - 0.04 : bv, sy: hv, sz: largoX ? bv : L - 0.04, rot: 0, metros: L - 0.04, ...extra });
    });
    const sep = cubierta ? 0.6 : 0.4, nV = Math.max(2, Math.ceil(L / sep) + 1), hvig = cubierta ? 0.16 : 0.12;
    for (let q = 0; q < nV; q++) { const s = (largoX ? x0 : z0) + 0.04 + q * (L - 0.08) / (nV - 1);
      add({ tipo: cubierta ? 'VPR' : 'LAM', fam: cubierta ? mx.fam : 'exterior', fase: 9.3, nivel, x: largoX ? s : (x0 + x1) / 2, y: yTopV + hvig / 2, z: largoX ? (z0 + z1) / 2 : s, sx: largoX ? 0.06 : A, sy: hvig, sz: largoX ? A : 0.06, rot: 0, metros: A, lama: !cubierta, ...extra }); }
    if (cubierta) for (let a = x0; a < x1 - 0.05; a += 2.4) for (let b = z0; b < z1 - 0.05; b += 1.2) { const a1 = Math.min(x1, a + 2.4) - 0.004, b1 = Math.min(z1, b + 1.2) - 0.004;
      add({ tipo: 'CUB', fam: 'exterior', fase: 9.35, nivel, x: (a + a1) / 2, y: yTopV + hvig + 0.01, z: (b + b1) / 2, sx: a1 - a, sy: 0.02, sz: b1 - b, rot: 0, area: (a1 - a) * (b1 - b), ...extra }); }
  };

  // celosía de lamas verticales en los lados indicados (N, S, E, O) del rectángulo
  C.celosia = function (add, r, lados, yBase, alto, nivel, mx, extra, postesHechos) {
    let n = 0; const [x0, z0, x1, z1] = r;
    lados.forEach(ld => { const ejeX = ld === 'N' || ld === 'S', c = ld === 'N' ? z0 + 0.06 : ld === 'S' ? z1 - 0.06 : ld === 'O' ? x0 + 0.06 : x1 - 0.06, a = ejeX ? x0 : z0, b = ejeX ? x1 : z1, L = b - a;
      const nl = Math.floor((L - 0.2) / 0.13);
      for (let q = 0; q <= nl; q++) { const s = a + 0.1 + q * (L - 0.2) / Math.max(1, nl);
        add({ tipo: 'LAM', fam: 'exterior', fase: 9.4, nivel, x: ejeX ? s : c, y: yBase + 0.06 + (alto - 0.12) / 2, z: ejeX ? c : s, sx: ejeX ? 0.03 : 0.09, sy: alto - 0.12, sz: ejeX ? 0.09 : 0.03, rot: 0, lama: true, celosia: true, ...extra }); n++; }
      [yBase + 0.03, yBase + alto - 0.03].forEach(y => add({ tipo: 'VPR', fam: 'exterior', fase: 9.38, nivel, x: ejeX ? (a + b) / 2 : c, y, z: ejeX ? c : (a + b) / 2, sx: ejeX ? L - 0.04 : 0.09, sy: 0.06, sz: ejeX ? 0.09 : L - 0.04, rot: 0, metros: L - 0.04, riel: true, ...extra })); });
    return n;
  };

  // dado de poste: 0,24 × 0,24 bajo el terreno (no invade la placa i-Slab de la casa, que acaba en el borde de la trama); uno por sitio
  C.dado = function (add, x, z) {
    const ya = add.piezas.some(p => p.tipo === 'DAP' && Math.abs(p.x - x) < 0.3 && Math.abs(p.z - z) < 0.3); if (ya) return;
    add({ tipo: 'DAP', fam: 'cimentacion', fase: -1.2, nivel: 0, x, y: -0.3, z, sx: 0.24, sy: 0.6, sz: 0.24, rot: 0 });
  };
  C.construirExteriores = function (k) {
    const { add, d, ox, oz, U: u, S, S1, Fset, huecosF, terrCel, niveles, pitchNivel, y0suelo, yTerreno, avisos, mx } = k;
    const lista = C.exterioresDe(d), res = { tarimaM2: 0, porcheM2: 0, pergolaM2: 0, celosiaLamas: 0, piscinas: 0, omitidos: [] }, postes = new Set();
    // resta de obstáculos (celdas de la casa fusionadas en rectángulos, con holgura g): solo se corta donde hay intersección
    const recortar = (rects, celdas, g) => {
      const obs = C.rectsDeCeldas(celdas).map(q => [ox + q.i * u - g, oz + q.j * u - g, ox + (q.i + q.w) * u + g, oz + (q.j + q.h) * u + g]);
      let rs = rects.map(r => [r[0], r[1], r[2], r[3]]);
      obs.forEach(o => { const out = []; rs.forEach(r => {
        if (o[0] >= r[2] - 1e-9 || o[2] <= r[0] + 1e-9 || o[1] >= r[3] - 1e-9 || o[3] <= r[1] + 1e-9) { out.push(r); return; }
        if (o[0] > r[0]) out.push([r[0], r[1], o[0], r[3]]); if (o[2] < r[2]) out.push([o[2], r[1], r[2], r[3]]);
        const x0 = Math.max(r[0], o[0]), x1 = Math.min(r[2], o[2]); if (o[1] > r[1]) out.push([x0, r[1], x1, o[1]]); if (o[3] < r[3]) out.push([x0, o[3], x1, r[3]]); }); rs = out; });
      return rs.filter(r => r[2] - r[0] > 0.3 && r[3] - r[1] > 0.3); };
    const area = (rs) => rs.reduce((a, r) => a + (r[2] - r[0]) * (r[3] - r[1]), 0);
    const yT0 = y0suelo - 0.02, yB0 = Math.min(yTerreno || 0, yT0 - 0.09);
    const cercanas = (r) => { const out = []; const i0 = Math.floor((r[0] - ox) / u) - 1, i1 = Math.ceil((r[2] - ox) / u) + 1, j0 = Math.floor((r[1] - oz) / u) - 1, j1 = Math.ceil((r[3] - oz) / u) + 1;
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) out.push(i + ',' + j); return out; };
    lista.forEach((e, idx) => {
      const nv = e.nivel || 0, extra = { exterior: e.tipo, extId: idx }, r0 = [ox + e.x, oz + e.z, ox + e.x + e.w, oz + e.z + e.h];
      if (e.tipo === 'piscina') { if (nv) return; const rs = recortar([r0], cercanas(r0).filter(q => S.has(q)), 0.4); rs.forEach(r => add({ tipo: 'PIS', fam: 'exterior', fase: 9.5, nivel: 0, x: (r[0] + r[2]) / 2, y: (yTerreno || 0) - 0.12 - 0.7, z: (r[1] + r[3]) / 2, sx: r[2] - r[0] - 0.3, sy: 1.4, sz: r[3] - r[1] - 0.3, rot: 0, fuera: true, ...extra })); res.piscinas++; return; }
      if (nv === 0) {
        const cerca = cercanas(r0), casa = cerca.filter(q => S.has(q)), bajoVolado = cerca.filter(q => S1.has(q) && !S.has(q));
        const rs = recortar([r0], casa, 0.06); if (!rs.length) { res.omitidos.push(e.nombre || e.tipo); return; }
        rs.forEach(r => C.tarima(add, r, yT0, yB0, 0, extra)); res.tarimaM2 += area(rs);
        const libres = recortar(rs, bajoVolado, 0.0);
        // porche cubierto (sin pérgola): postes, jácenas y tablero; pérgolas y celosías van por bordes (lógica Nanca, abajo)
        if (e.tipo === 'porche' && !e.pergola && libres.length) { libres.forEach(r => C.pergola(add, r, 0, y0suelo + 2.45, 0, true, mx, extra, postes)); res.porcheM2 += area(libres); }
      } else {
        const T = new Set(terrCel), mias = cercanasCeldas(e).filter(q => T.has(q));
        if (!mias.length) { res.omitidos.push((e.nombre || e.tipo) + ' (planta alta fuera del forjado)'); return; }
        const yT = pitchNivel + y0suelo - 0.02, yB = pitchNivel + 0.01;
        C.rectsDeCeldas(mias).forEach(q => { const hol = (lado) => { // vecino por lado: planta alta o hueco → 0,04; fuera del forjado → 0,03; otra terraza → 0,003
            const cel = []; for (let t = 0; t < (lado % 2 ? q.w : q.h); t++) cel.push(lado === 0 ? [q.i - 1, q.j + t] : lado === 2 ? [q.i + q.w, q.j + t] : lado === 1 ? [q.i + t, q.j - 1] : [q.i + t, q.j + q.h]);
            return cel.some(([a, b]) => S1.has(a + ',' + b) || huecosF.has(a + ',' + b)) ? 0.04 : cel.some(([a, b]) => !Fset.has(a + ',' + b)) ? 0.03 : 0.003; };
          const r = [ox + q.i * u + hol(0), oz + q.j * u + hol(1), ox + (q.i + q.w) * u - hol(2), oz + (q.j + q.h) * u - hol(3)];
          C.tarima(add, r, yT, yB, 1, extra); res.tarimaM2 += (r[2] - r[0]) * (r[3] - r[1]); });
      }
    });
    C.bordesExteriores(k, lista, res);
    if (res.omitidos.length) avisos.push({ sev: 'baja', txt: `Exteriores sin traducir: ${res.omitidos.join(', ')}.` });
    return res;
    function cercanasCeldas(e) { const h = []; for (let i = Math.floor(e.x / u + 1e-6); i < Math.ceil((e.x + e.w) / u - 1e-6); i++) for (let j = Math.floor(e.z / u + 1e-6); j < Math.ceil((e.z + e.h) / u - 1e-6); j++) h.push(i + ',' + j); return h; }
  };

  /* Bordes exteriores al modo Nanca (port de core/bordes.mjs del generador, CC 3.5): las estancias exteriores contiguas de una
     planta forman un conjunto; un borde es una arista de la trama de 0,375 entre el conjunto y lo que no es él. La celosía va
     por PAÑOS continuos en los lados que pide cada estancia (e.celosia.lados), con lamas VERTICALES en rejilla global
     (u = k · paso), a 5 cm de la línea (o por fuera del muro si hay fachada enfrente), altura simple (bajo el forjado), doble
     o hasta cubierta (enrasada con la albardilla). Pérgola: lamas horizontales de 5 × 14 cada 0,25 perpendiculares al lado
     largo, vigas perimetrales donde no corona una celosía ni hay muro, postes solo en esquinas salientes libres.
     Material: lama maciza de plástico reciclado PLASTICPeople (perfil a medida ◇) con el acabado del original. */
  C.LAMA_CEL = { madera: { tk: 0.045, dp: 0.1, paso: 0.12, acabado: 'madera' }, aluminio: { tk: 0.03, dp: 0.12, paso: 0.1, acabado: 'grafito' }, hormigon: { tk: 0.08, dp: 0.16, paso: 0.24, acabado: 'piedra' } };
  C.PERGOLA_N = { paso: 0.25, lama: 0.05, alto: 0.14, viga: 0.1, canto: 0.2, poste: 0.12, sep: 0.04 };
  C.bordesExteriores = function (k, lista, res) {
    const { add, ox, oz, S, S1, niveles, pitchNivel, y0suelo, forjadoE, roofTop, mx, terrCel } = k, T = 0.375, eps = 1e-6;
    const K = (i, j) => i + ',' + j, kB = (o, l, p) => o + l + ':' + p;
    const casaEn = (nv, a, b) => (nv === 0 ? S : S1).has(Math.floor(a / 2) + ',' + Math.floor(b / 2));
    const TER = new Set(terrCel || []), hLibre = pitchNivel - forjadoE, yPar = roofTop + 0.07, hvP = (mx.viga || [0.14, 0.24])[1];
    const cajas = add.piezas.filter(p => ['POS', 'VPR', 'VPO', 'CUB', 'BAR', 'ALB', 'REM', 'ESC', 'ESP'].includes(p.tipo)).map(C.caja);
    const libre = (b) => !cajas.some(q => C.solape(b, q, 0.001));
    const P = C.PERGOLA_N;
    res.celosiaLamas = 0; res.celosiaM2 = 0; res.pergolaLamas = 0;
    niveles.slice(0, 2).forEach(nv => {
      const yB = nv * pitchNivel + y0suelo - 0.02 + 0.002; // sobre la tarima
      const simple = nv * pitchNivel + hLibre;
      const objetivo = (cfg) => +cfg.alto > 0 ? yB + +cfg.alto : (cfg.altura === 'doble' || cfg.altura === 'cubierta') ? Math.max(yPar, simple + 0.3) : simple;
      // tope: bajo el forjado que vuela encima (y bajo su jácena) o bajo la cubierta del porche
      const tope = (a, b) => nv === 0 && casaEn(1, a, b) ? hLibre - hvP - 0.012 : Infinity;
      // conjunto exterior de la planta: subcelda → índice de estancia
      const Cm = new Map();
      lista.forEach((e, idx) => { if ((e.nivel || 0) !== nv || e.tipo === 'piscina') return;
        const i0 = Math.round(e.x / T), j0 = Math.round(e.z / T), ni = Math.round(e.w / T), nj = Math.round(e.h / T);
        for (let a = i0; a < i0 + ni; a++) for (let b = j0; b < j0 + nj; b++) { if (casaEn(nv, a, b) || Cm.has(K(a, b))) continue; if (nv === 1 && !TER.has(Math.floor(a / 2) + ',' + Math.floor(b / 2))) continue; Cm.set(K(a, b), idx); } });
      if (!Cm.size) return;
      const A = new Map();
      const arista = (o, line, pos, oa, ob, na, nb, sg) => { const key = kB(o, line, pos); if (A.has(key) || Cm.has(K(na, nb))) return;
        A.set(key, { key, o, line, pos, own: Cm.get(K(oa, ob)), oc: [oa, ob], sg, muro: casaEn(nv, na, nb) || (nv === 0 && casaEn(1, na, nb) && !casaEn(1, oa, ob)), cel: null }); };
      Cm.forEach((idx, kk) => { const [a, b] = kk.split(',').map(Number);
        arista('h', b, a, a, b, a, b - 1, 1); arista('h', b + 1, a, a, b, a, b + 1, -1); arista('v', a, b, a, b, a - 1, b, 1); arista('v', a + 1, b, a, b, a + 1, b, -1); });
      // celosías pedidas por cada estancia (la dueña manda)
      lista.forEach((e, idx) => { const c = e.celosia; if ((e.nivel || 0) !== nv || !c || !Array.isArray(c.lados)) return;
        const cfg = { altura: ['simple', 'doble', 'cubierta'].includes(c.altura) ? c.altura : 'simple', material: C.LAMA_CEL[c.material] ? c.material : 'madera', alto: +c.alto || 0 };
        const i0 = Math.round(e.x / T), j0 = Math.round(e.z / T), ni = Math.round(e.w / T), nj = Math.round(e.h / T);
        new Set(c.lados).forEach(l => { const ks = l === 'N' ? [...Array(ni)].map((_, q) => kB('h', j0, i0 + q)) : l === 'S' ? [...Array(ni)].map((_, q) => kB('h', j0 + nj, i0 + q)) : l === 'O' ? [...Array(nj)].map((_, q) => kB('v', i0, j0 + q)) : l === 'E' ? [...Array(nj)].map((_, q) => kB('v', i0 + ni, j0 + q)) : [];
          ks.forEach(q => { const a = A.get(q); if (a && (!a.cel || a.own === idx)) a.cel = cfg; }); }); });
      // paños: aristas colineales contiguas con la misma configuración
      const L = [...A.values()].filter(a => a.cel).sort((p, q) => p.o < q.o ? -1 : p.o > q.o ? 1 : p.line - q.line || p.sg - q.sg || p.pos - q.pos);
      const panos = []; let cur = null; const firma = (a) => a.cel.material + a.cel.altura + a.cel.alto + (a.muro ? 'm' : '');
      L.forEach(a => { if (cur && cur.o === a.o && cur.line === a.line && cur.sg === a.sg && cur.i1 === a.pos && cur.f === firma(a)) { cur.i1++; cur.ar.push(a); return; } cur = { o: a.o, line: a.line, sg: a.sg, i0: a.pos, i1: a.pos + 1, f: firma(a), ar: [a], cel: a.cel, muro: a.muro, own: a.own }; panos.push(cur); });
      const coronaTop = new Map(); // arista → cota de la celosía (para la pérgola)
      panos.forEach(pn => {
        const Lm = C.LAMA_CEL[pn.cel.material], off = pn.muro ? 0.09 : 0.05, c = pn.line * T, n0 = c + pn.sg * off, n1 = c + pn.sg * (off + Lm.dp), [m0, m1] = n0 < n1 ? [n0, n1] : [n1, n0];
        const obj = objetivo(pn.cel), extra = { exterior: (lista[pn.own] || {}).tipo, extId: pn.own, celosia: true, acabado: Lm.acabado, material: pn.cel.material };
        pn.ar.forEach(a => coronaTop.set(a.key, { top: obj, b: off + Lm.dp + 0.035, ins: off })); // banda: lamas + riel
        const s0 = pn.i0 * T, s1 = pn.i1 * T; let n = 0, topMax = 0, baseMax = yB;
        // en el borde de una terraza la celosía sustituye a la barandilla (como en Nanca) y apoya sobre la albardilla
        const zona = pn.o === 'h' ? [ox + s0, 0, oz + m0, ox + s1, 99, oz + m1] : [ox + m0, 0, oz + s0, ox + m1, 99, oz + s1];
        add.piezas.slice().forEach(q => { if (q.tipo !== 'BAR' || !q.terraza || q.nivel !== nv) return; const qb = C.caja(q); if (!C.solape([zona[0] - 0.12, 0, zona[2] - 0.12, zona[3] + 0.12, 99, zona[5] + 0.12], qb, 0.001)) return;
          const enX = qb[3] - qb[0] >= qb[5] - qb[2], a = enX ? qb[0] : qb[2], b = enX ? qb[3] : qb[5], ca = enX ? zona[0] : zona[2], cb = enX ? zona[3] : zona[5];
          add.piezas.splice(add.piezas.indexOf(q), 1); const ci = cajas.findIndex(v => v.every((t, ii) => Math.abs(t - qb[ii]) < 1e-9)); if (ci >= 0) cajas.splice(ci, 1);
          [[a, Math.min(b, ca - 0.03)], [Math.max(a, cb + 0.03), b]].forEach(([u0, u1]) => { if (u1 - u0 < 0.3) return; const nq = { ...q, metros: u1 - u0 };
            if (enX) { nq.x = (u0 + u1) / 2; nq.sx = u1 - u0; nq.rot = 0; nq.sz = qb[5] - qb[2]; nq.z = (qb[2] + qb[5]) / 2; } else { nq.z = (u0 + u1) / 2; nq.sx = u1 - u0; nq.rot = Math.PI / 2; nq.sz = qb[3] - qb[0]; nq.x = (qb[0] + qb[3]) / 2; }
            delete nq.n; add(nq); cajas.push(C.caja(add.piezas[add.piezas.length - 1])); }); });
        const apoyo = (bx) => add.piezas.reduce((y, q) => (q.tipo === 'ALB' || q.tipo === 'REM') && q.nivel === nv && C.solape([bx[0], -99, bx[2], bx[3], 99, bx[5]], C.caja(q), 0.0005) ? Math.max(y, q.y + q.sy / 2 + 0.002) : y, -Infinity);
        for (let kk = Math.ceil((s0 + Lm.tk / 2 + 0.004) / Lm.paso - eps); kk * Lm.paso <= s1 - Lm.tk / 2 - 0.004 + eps; kk++) {
          const u = kk * Lm.paso, ci = Math.floor(u / T - eps), cell = pn.o === 'h' ? [ci, pn.ar[0].oc[1]] : [pn.ar[0].oc[0], ci];
          const top = Math.min(obj, tope(...cell)); if (top - yB < 0.6) continue;
          const x = pn.o === 'h' ? u : (m0 + m1) / 2, z = pn.o === 'h' ? (m0 + m1) / 2 : u, sx = pn.o === 'h' ? Lm.tk : m1 - m0, sz = pn.o === 'h' ? m1 - m0 : Lm.tk;
          const pz = { tipo: 'LMV', fam: 'exterior', fase: 9.4, nivel: nv, x: ox + x, y: (yB + top) / 2, z: oz + z, sx, sy: top - yB, sz, rot: 0, lama: true, ...extra };
          let bx = C.caja(pz); const yA = apoyo(bx); if (yA > yB) { pz.sy = top - yA; pz.y = (yA + top) / 2; if (pz.sy < 0.6) continue; bx = C.caja(pz); }
          if (!libre(bx)) continue; add(pz); cajas.push(bx); n++; topMax = Math.max(topMax, top); baseMax = Math.max(baseMax, pz.y - pz.sy / 2);
        }
        if (!n) return; res.celosiaLamas += n; res.celosiaM2 += (s1 - s0) * (topMax - yB);
        // rieles de anclaje (perfil reciclado 30 × 60) por detrás de las lamas: abajo, arriba y a media altura si es doble
        const r0 = c + pn.sg * (off + Lm.dp + 0.003), r1 = r0 + pn.sg * 0.03, [q0, q1] = r0 < r1 ? [r0, r1] : [r1, r0];
        const ys = [baseMax + 0.06, topMax - 0.06]; if (topMax - yB > pitchNivel + 0.5) ys.push(nv * pitchNivel + pitchNivel + y0suelo);
        ys.forEach(y => { let a = s0 + 0.02, b = s1 - 0.02;
          for (let tries = 0; tries < 3; tries++) { const pz = { tipo: 'RIE', fam: 'exterior', fase: 9.38, nivel: nv, x: ox + (pn.o === 'h' ? (a + b) / 2 : (q0 + q1) / 2), y, z: oz + (pn.o === 'h' ? (q0 + q1) / 2 : (a + b) / 2), sx: pn.o === 'h' ? b - a : q1 - q0, sy: 0.06, sz: pn.o === 'h' ? q1 - q0 : b - a, rot: 0, metros: b - a, riel: true, ...extra, lama: false };
            const bx = C.caja(pz); if (libre(bx)) { add(pz); cajas.push(bx); break; } a += 0.17; b -= 0.17; if (b - a < 0.4) break; } });
      });
      // ---------- pérgolas ----------
      const R0 = new Set(); Cm.forEach((idx, kk) => { const e = lista[idx]; if (!e.pergola) return; const [a, b] = kk.split(',').map(Number); if (nv === 0 && casaEn(1, a, b)) return; R0.add(kk); });
      const visto = new Set();
      R0.forEach(k0 => { if (visto.has(k0)) return; const comp = [], pila = [k0]; visto.add(k0);
        while (pila.length) { const q = pila.pop(); comp.push(q); const [i, j] = q.split(',').map(Number); [K(i + 1, j), K(i - 1, j), K(i, j + 1), K(i, j - 1)].forEach(w => { if (R0.has(w) && !visto.has(w)) { visto.add(w); pila.push(w); } }); }
        const R = new Set(comp), has = (i, j) => R.has(K(i, j));
        let top = 0; A.forEach(a => { if (a.cel && R.has(K(...a.oc))) { const ct = coronaTop.get(a.key); if (ct && ct.top > top) top = ct.top; } });
        if (!top) top = simple; top = Math.min(top, ...comp.map(q => tope(...q.split(',').map(Number))));
        const own = Cm.get(comp[0]), extra = { exterior: (lista[own] || {}).tipo, extId: own, acabado: (lista[own].celosia && C.LAMA_CEL[lista[own].celosia.material] || C.LAMA_CEL.madera).acabado };
        const yLam0 = top - P.alto, yV1 = yLam0, yV0 = yV1 - P.canto;
        const banda = new Map();
        const bandaDe = (o, line, pos, ci, cj, ti, tj) => { const key = kB(o, line, pos); if (banda.has(key)) return banda.get(key);
          const a = A.get(key), ct = a && a.cel && coronaTop.get(key); let r;
          if (ct && ct.top >= top - 0.02 && a.oc[0] === ci && a.oc[1] === cj) r = { cel: true, ins: ct.ins, b: ct.b };
          else { const muro = casaEn(nv, ti, tj) || (nv === 0 && top > hLibre && casaEn(1, ti, tj)); const ins = muro ? 0.09 : P.sep; r = { cel: false, ins, b: ins + P.viga }; }
          banda.set(key, r); return r; };
        const bEn = (o, line, pos) => banda.get(kB(o, line, pos));
        const ar = []; R.forEach(q => { const [i, j] = q.split(',').map(Number);
          if (!has(i, j - 1)) ar.push({ o: 'h', line: j, pos: i, sg: 1, ...bandaDe('h', j, i, i, j, i, j - 1) });
          if (!has(i, j + 1)) ar.push({ o: 'h', line: j + 1, pos: i, sg: -1, ...bandaDe('h', j + 1, i, i, j, i, j + 1) });
          if (!has(i - 1, j)) ar.push({ o: 'v', line: i, pos: j, sg: 1, ...bandaDe('v', i, j, i, j, i - 1, j) });
          if (!has(i + 1, j)) ar.push({ o: 'v', line: i + 1, pos: j, sg: -1, ...bandaDe('v', i + 1, j, i, j, i + 1, j) }); });
        ar.sort((p, q) => p.o < q.o ? -1 : p.o > q.o ? 1 : p.line - q.line || p.sg - q.sg || p.pos - q.pos);
        const runs = []; let rc = null; ar.forEach(a => { if (rc && rc.o === a.o && rc.line === a.line && rc.sg === a.sg && rc.i1 === a.pos && rc.cel === a.cel && rc.ins === a.ins) { rc.i1++; return; } rc = { ...a, i0: a.pos, i1: a.pos + 1 }; runs.push(rc); });
        // vigas perimetrales
        runs.forEach(r => { if (r.cel) return; const c = r.line * T, n0 = c + r.sg * r.ins, n1 = c + r.sg * (r.ins + P.viga); let a0 = r.i0 * T, a1 = r.i1 * T;
          if (r.o === 'v') { const ci = r.sg > 0 ? r.line : r.line - 1; const bi = !has(ci, r.i0 - 1) ? bEn('h', r.i0, ci) : null; if (bi) a0 += bi.b; const bf = !has(ci, r.i1) ? bEn('h', r.i1, ci) : null; if (bf) a1 -= bf.b; }
          else { const cj = r.sg > 0 ? r.line : r.line - 1; const bi = !has(r.i0 - 1, cj) ? bEn('v', r.i0, cj) : null; if (bi && bi.cel) a0 += bi.b; const bf = !has(r.i1, cj) ? bEn('v', r.i1, cj) : null; if (bf && bf.cel) a1 -= bf.b; }
          if (a1 - a0 < 0.05) return; const [m0, m1] = n0 < n1 ? [n0, n1] : [n1, n0];
          const pz = { tipo: 'VPR', fam: mx.fam, fase: 9.25, nivel: nv, x: ox + (r.o === 'h' ? (a0 + a1) / 2 : (m0 + m1) / 2), y: (yV0 + yV1) / 2, z: oz + (r.o === 'h' ? (m0 + m1) / 2 : (a0 + a1) / 2), sx: r.o === 'h' ? a1 - a0 : m1 - m0, sy: yV1 - yV0, sz: r.o === 'h' ? m1 - m0 : a1 - a0, rot: 0, metros: a1 - a0, pergolaN: true, ...extra };
          const bx = C.caja(pz); if (libre(bx)) { add(pz); cajas.push(bx); } });
        // lamas: rejilla global perpendicular al lado largo
        let i0 = Infinity, j0 = Infinity, i1 = -Infinity, j1 = -Infinity; R.forEach(q => { const [i, j] = q.split(',').map(Number); i0 = Math.min(i0, i); j0 = Math.min(j0, j); i1 = Math.max(i1, i + 1); j1 = Math.max(j1, j + 1); });
        const enX = i1 - i0 >= j1 - j0, hw = P.lama / 2, u0 = (enX ? i0 : j0) * T, u1 = (enX ? i1 : j1) * T;
        for (let kk = Math.ceil(u0 / P.paso - 0.5 - 1e-9); (kk + 0.5) * P.paso < u1; kk++) {
          const u = (kk + 0.5) * P.paso, ci = Math.floor(u / T + 1e-9), du = u - ci * T; let ini = null;
          const cierra = (jfin) => { if (ini == null) return; let v0 = ini * T, v1 = jfin * T; const b0 = enX ? bEn('h', ini, ci) : bEn('v', ini, ci), b1 = enX ? bEn('h', jfin, ci) : bEn('v', jfin, ci);
            if (b0) v0 += b0.b; if (b1) v1 -= b1.b; ini = null; if (v1 - v0 <= 0.1) return;
            const pz = { tipo: 'LAM', fam: 'exterior', fase: 9.3, nivel: nv, x: ox + (enX ? u : (v0 + v1) / 2), y: yLam0 + P.alto / 2, z: oz + (enX ? (v0 + v1) / 2 : u), sx: enX ? P.lama : v1 - v0, sy: P.alto, sz: enX ? v1 - v0 : P.lama, rot: 0, metros: v1 - v0, lama: true, pergolaN: true, ...extra };
            const bx = C.caja(pz); if (libre(bx)) { add(pz); cajas.push(bx); res.pergolaLamas++; }; };
          for (let q = enX ? j0 : i0; q <= (enX ? j1 : i1); q++) { const dentro = enX ? has(ci, q) : has(q, ci); let ok = dentro;
            if (dentro) { const bA = enX ? (!has(ci - 1, q) ? bEn('v', ci, q) : null) : (!has(q, ci - 1) ? bEn('h', ci, q) : null), bB = enX ? (!has(ci + 1, q) ? bEn('v', ci + 1, q) : null) : (!has(q, ci + 1) ? bEn('h', ci + 1, q) : null);
              if ((bA && du - hw < bA.b) || (bB && T - du - hw < bB.b)) ok = false; }
            if (ok && ini == null) ini = q; else if (!ok && ini != null) cierra(q); }
          cierra(enX ? j1 + 1 : i1 + 1);
        }
        // postes en esquinas salientes libres (sin muro ni celosía que corone)
        R.forEach(q => { const [i, j] = q.split(',').map(Number);
          [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([di, dj]) => { if (has(i + di, j) || has(i, j + dj)) return; const vx = di < 0 ? i : i + 1, vy = dj < 0 ? j : j + 1;
            if ([[vx, vy], [vx - 1, vy], [vx, vy - 1], [vx - 1, vy - 1]].some(([a, b]) => casaEn(nv, a, b))) return;
            const bh = bEn('h', dj < 0 ? j : j + 1, i), bv = bEn('v', di < 0 ? i : i + 1, j); if ((bh && bh.cel) || (bv && bv.cel)) return;
            const oxx = (bv ? bv.ins : P.sep) + P.viga / 2, ozz = (bh ? bh.ins : P.sep) + P.viga / 2, px = vx * T - di * oxx, pzz = vy * T - dj * ozz;
            const pz = { tipo: 'POS', fam: mx.fam, fase: 9.2, nivel: nv, x: ox + px, y: (yB + yV0) / 2, z: oz + pzz, sx: P.poste, sy: yV0 - yB, sz: P.poste, rot: 0, pergolaN: true, ...extra };
            const bx = C.caja(pz); if (!libre(bx)) return; add(pz); cajas.push(bx); if (nv === 0) C.dado(add, ox + px, oz + pzz); }); });
        res.pergolaM2 += R.size * T * T;
      });
    });
    return res;
  };

  /* Cubierta inclinada sobre la placa i-Slab de cubierta (CC 3.5, traducción de las cubiertas a una y dos aguas de Nanca):
     durmientes sobre la placa, cumbrera, pares cada 0,6 m (perfil de pala recuperada ◇ o GL24h), faldones de tablero CPA de
     PLASTICPeople (cubierta y fachada) con aislamiento PET y piñones de tablero en los testeros. La placa sigue siendo el
     forjado de cubierta; la pendiente es una cubierta ligera ventilada encima. Piezas inclinadas: p.incl (giro sobre su eje
     local x) y p.inclinada (geometría de detalle: el resolvedor de cajas no las recorta). */
  C.cubiertaInclinada = function (k) {
    const { add, celdas, ox, oz, yBase, tipo, pendiente, mx, U: u } = k, out = { faldonM2: 0, pares: 0, pinonM2: 0, rects: [] };
    const tg = Math.tan(Math.max(5, Math.min(50, pendiente || 30)) * Math.PI / 180), al = 0.35, vu = 0.2, ePar = 0.16, eFal = 0.12, aPar = 0.06;
    // rectángulos de mayor área primero (como rectangulosMax de Nanca) y cumbrera paralela al lado largo del conjunto
    const libre = new Set(celdas), rects = [];
    const cs = celdas.map(k2 => k2.split(',').map(Number)), bi0 = Math.min(...cs.map(c => c[0])), bi1 = Math.max(...cs.map(c => c[0])) + 1, bj0 = Math.min(...cs.map(c => c[1])), bj1 = Math.max(...cs.map(c => c[1])) + 1;
    const ejeGlobalX = bi1 - bi0 >= bj1 - bj0;
    while (libre.size) { let best = null;
      libre.forEach(k2 => { const [i, j] = k2.split(',').map(Number); let wMax = Infinity;
        for (let h = 1; libre.has(i + ',' + (j + h - 1)); h++) { let w = 0; while (w < wMax && libre.has((i + w) + ',' + (j + h - 1))) w++; wMax = Math.min(wMax, w); if (!best || wMax * h > best.w * best.h) best = { i, j, w: wMax, h }; } });
      if (!best) break; rects.push(best); for (let a = 0; a < best.w; a++) for (let b = 0; b < best.h; b++) libre.delete((best.i + a) + ',' + (best.j + b)); }
    rects.filter(q => q.w * q.h >= 4).forEach(q => {
      const x0 = ox + q.i * u, z0 = oz + q.j * u, x1 = x0 + q.w * u, z1 = z0 + q.h * u, largoX = q.w === q.h ? ejeGlobalX : q.w > q.h;
      const L = largoX ? x1 - x0 : z1 - z0, A = largoX ? z1 - z0 : x1 - x0, una = tipo === 'una';
      // marco local: s a lo largo de la cumbrera, t transversal (0 = alero bajo), y arriba; W(s, t) → mundo
      const W = (s, t) => largoX ? { x: x0 + s, z: z0 + t } : { x: x0 + t, z: z0 + s };
      const rotT = largoX ? 0 : -Math.PI / 2;            // eje local z → +t
      const yb = (t) => yBase + 0.06 + (t - 0.06) * tg;  // cara inferior de los pares (apoyan en el durmiente en t = 0,06)
      const tC = una ? A - 0.06 : A / 2, hC = yb(tC);
      out.rects.push({ x0, z0, x1, z1, largoX, cumbrera: hC + ePar + eFal });
      const ex = { inclinada: true, cubIncl: tipo };
      // durmientes (apoyados en la placa de cubierta)
      (una ? [0.06] : [0.06, A - 0.06]).forEach(t => { const c = W(L / 2, t); add({ tipo: 'DUR', fam: mx.fam, fase: 7.62, nivel: 9, x: c.x, y: yBase + 0.03, z: c.z, sx: largoX ? L - 0.04 : 0.12, sy: 0.06, sz: largoX ? 0.12 : L - 0.04, rot: 0, metros: L - 0.04, ...ex }); });
      // cumbrera (dos aguas) o carrera alta (una agua), sobre los piñones
      { const c = W(L / 2, tC); const hv = 0.24, yT = hC; add({ tipo: 'CMB', fam: mx.fam, fase: 7.66, nivel: 9, x: c.x, y: yT - hv / 2, z: c.z, sx: largoX ? L - 0.04 : 0.12, sy: hv, sz: largoX ? 0.12 : L - 0.04, rot: 0, metros: L - 0.04, ...ex }); }
      // pares y faldones por vertiente
      const vert = una ? [[0, 1]] : [[0, 1], [A, -1]];
      vert.forEach(([tE, sg]) => {
        const t0 = -al, t1 = una ? A + 0.1 : A / 2, run = t1 - t0, lg = run / Math.cos(Math.atan(tg)), a = Math.atan(tg);
        const tm = (t0 + t1) / 2, yInf = yb(tm), rot = rotT + (sg < 0 ? Math.PI : 0);
        const tW = (t) => sg > 0 ? t : A - t; // t local de la vertiente → t del rectángulo
        for (let s = 0.1; s <= L - 0.1 + 1e-6; s += Math.min(0.6, (L - 0.2) / Math.max(1, Math.round((L - 0.2) / 0.6)))) {
          const c = W(s, tW(tm)); add({ tipo: 'PAR', fam: mx.fam, fase: 7.68, nivel: 9, x: c.x, y: yInf + (ePar / 2) / Math.cos(a), z: c.z, sx: aPar, sy: ePar, sz: lg, rot, incl: -a, metros: lg, ...ex }); out.pares++; }
        const nP = Math.max(1, Math.ceil((L + 2 * vu) / 1.2)), wP = (L + 2 * vu) / nP;
        for (let q2 = 0; q2 < nP; q2++) { const s = -vu + (q2 + 0.5) * wP, c = W(s, tW(tm));
          add({ tipo: 'FAL', fam: 'envolvente', fase: 7.7, nivel: 9, x: c.x, y: yInf + (ePar + eFal / 2) / Math.cos(a), z: c.z, sx: wP - 0.004, sy: eFal, sz: lg, rot, incl: -a, area: (wP - 0.004) * lg, zona: 'cubierta', ...ex }); out.faldonM2 += (wP - 0.004) * lg; }
      });
      // piñones (testeros) y, en una agua, frente alto
      const hP = (una ? yb(A - 0.06) : yb(A / 2)) - yBase - 0.06, tb0 = 0.06, tb1 = A - 0.06;
      [0.015, L - 0.015].forEach(s => { const c = W(s, (tb0 + tb1) / 2);
        add({ tipo: 'PIN', fam: 'pboard', fase: 7.64, nivel: 9, x: c.x, y: yBase + 0.06 + hP / 2, z: c.z, sx: tb1 - tb0, sy: hP, sz: 0.03, rot: largoX ? Math.PI / 2 : 0, tri: una ? 1 : 0, area: (tb1 - tb0) * hP / 2, zona: 'fachada', ...ex }); out.pinonM2 += (tb1 - tb0) * hP / 2; });
      if (una) { const c = W(L / 2, A - 0.075); add({ tipo: 'PIN', fam: 'pboard', fase: 7.64, nivel: 9, x: c.x, y: yBase + 0.06 + (hP - 0.24) / 2, z: c.z, sx: L - 0.06, sy: hP - 0.24, sz: 0.03, rot: largoX ? 0 : Math.PI / 2, tri: null, area: (L - 0.06) * (hP - 0.24), zona: 'fachada', ...ex }); out.pinonM2 += (L - 0.06) * (hP - 0.24); }
    });
    return out;
  };

  /* Líneas de apoyo intermedias alineadas con la distribución (CC 3.4): programación dinámica sobre las posiciones de la
     trama que cumplen la luz máxima; se premia coincidir con tabiques y se penaliza cruzar estancias de día y, sobre todo,
     huecos de escalera o dobles alturas (un muro de carga no puede atravesar la escalera). */
  C.lineasAlineadas = function (o) {
    const { c0, c1, nV, limite, dC, tB, eje, celdas, der, huecos } = o; if (nV < 2) return [];
    const S = new Set(celdas), T2 = 0.375;
    const vano = (a, b) => (b - a) * U - (a === c0 ? dC : tB / 2) - (b === c1 ? dC : tB / 2);
    const cs = celdas.map(k => k.split(',').map(Number)), uMin = Math.min(...cs.map(c => eje === 'x' ? c[1] : c[0])), uMax = Math.max(...cs.map(c => eje === 'x' ? c[1] : c[0]));
    const notas = new Map();
    const nota = (l) => notas.has(l) ? notas.get(l) : (notas.set(l, nota0(l)), notas.get(l));
    const nota0 = (l) => { // eje 'x': muro a lo largo de z en x = l·U; eje 'z': muro a lo largo de x en z = l·U
      let sc = 0; const lo = eje === 'x' ? 'z' : 'x';
      for (let u2 = uMin; u2 <= uMax; u2++) { const ca = eje === 'x' ? (l - 1) + ',' + u2 : u2 + ',' + (l - 1), cb = eje === 'x' ? l + ',' + u2 : u2 + ',' + l; if (!S.has(ca) || !S.has(cb)) continue;
        if (huecos && (huecos.has(ca) || huecos.has(cb))) { sc -= 40; continue; }
        if (der) { const sa = eje === 'x' ? [2 * l - 1, 2 * u2] : [2 * u2, 2 * l - 1], sb = eje === 'x' ? [2 * l, 2 * u2] : [2 * u2, 2 * l];
          const ia = der.sub.get(sa.join(',')), ib = der.sub.get(sb.join(',')), ea = der.porId.get(ia), eb = der.porId.get(ib);
          const tab = der.tabiques.some(t => t.o === lo && Math.abs(t.linea - l * U) < 1e-3 && Math.min(t.b, (u2 + 1) * U) - Math.max(t.a, u2 * U) > U / 2);
          if (tab) sc += 1.2; else if (ea && eb && ea.id === eb.id) sc -= ['salon', 'comedor', 'cocina'].includes(ea.tipo) ? 1.0 : 0.5; else sc -= 0.2;
          if ((ea && /escalera|vacio/.test(ea.tipo)) || (eb && /escalera|vacio/.test(eb.tipo))) sc -= 6; }
      }
      return sc;
    };
    const pos = []; for (let l = c0 + 1; l < c1; l++) pos.push(l);
    const memo = new Map();
    const best = (k, prev) => { // k líneas ya puestas, última en prev
      const key = k + '|' + prev; if (memo.has(key)) return memo.get(key);
      let r;
      if (k === nV - 1) r = vano(prev, c1) <= limite + 1e-6 ? { s: 0, ls: [] } : null;
      else { r = null; for (const l of pos) { if (l <= prev || vano(prev, l) > limite + 1e-6) continue; const sub = best(k + 1, l); if (!sub) continue; const v = nota(l) + sub.s - 0.05 * Math.abs(l - Math.round(c0 + (c1 - c0) * (k + 1) / nV)); if (!r || v > r.s) r = { s: v, ls: [l, ...sub.ls] }; } }
      memo.set(key, r); return r;
    };
    const r = best(0, c0);
    if (!r) { const out = []; for (let k = 1; k < nV; k++) out.push(Math.round(c0 + (c1 - c0) * k / nV)); return out; }
    return r.ls;
  };
  C.generar = function (d) {
    const D = CC.datos, IT = CC.interior, AC = CC.acero;
    // estancias → huella (diseños antiguos por celdas se convierten a estancias rectangulares)
    if (IT && !d.estancias) d.estancias = IT.desdeCeldas(d.celdas, d.tabiques || []);
    const der0 = IT ? IT.derivar(d, 0) : null, avisos0 = [];
    let nCuerpos = 1;
    if (der0 && der0.celdas.length) { const cu = C.cuerpos(der0.celdas); d.celdas = cu.celdas; nCuerpos = cu.n;
      if (cu.descartadas) avisos0.push({ sev: 'media', txt: `${cu.descartadas} celda(s) sueltas o unidas solo por una esquina a otro cuerpo quedan fuera de la huella.` }); }
    const S = new Set(d.celdas);
    const has = (i, j) => S.has(i + ',' + j);
    const cs = d.celdas.map(k => k.split(',').map(Number));
    const I0 = Math.min(...cs.map(c => c[0])), I1 = Math.max(...cs.map(c => c[0])) + 1;
    const J0 = Math.min(...cs.map(c => c[1])), J1 = Math.max(...cs.map(c => c[1])) + 1;
    const ox = -(I0 + I1) / 2 * U, oz = -(J0 + J1) / 2 * U;
    const X = i => ox + i * U, Z = j => oz + j * U;

    const piezas = [], muros = [], avisos = [...avisos0], huecos = [];
    let nid = 0;
    // ---------- planta alta: huella propia (parcial o volada sobre porche), huecos de escalera y dobles alturas ----------
    const niveles = d.plantas >= 2 ? [0, 1] : [0];
    const celdasDe = (lista, enteras) => { const h = new Set(); lista.forEach(e => { const f = enteras ? [Math.ceil(e.x / U - 1e-6), Math.floor((e.x + e.w) / U + 1e-6), Math.ceil(e.z / U - 1e-6), Math.floor((e.z + e.h) / U + 1e-6)] : [Math.floor(e.x / U + 1e-6), Math.ceil((e.x + e.w) / U - 1e-6), Math.floor(e.z / U + 1e-6), Math.ceil((e.z + e.h) / U - 1e-6)]; for (let i = f[0]; i < f[1]; i++) for (let j = f[2]; j < f[3]; j++) h.add(i + ',' + j); }); return h; };
    const est1 = niveles.length > 1 ? (d.estancias || []).filter(e => (e.nivel || 0) === 1 && !(IT && IT.esExterior && IT.esExterior(e.tipo))) : [];
    const S1 = new Set(niveles.length > 1 ? (est1.length ? [...celdasDe(est1)] : d.celdas) : []);
    const has1 = (i, j) => S1.has(i + ',' + j);
    const huecosF = new Set();
    if (niveles.length > 1) celdasDe((d.estancias || []).filter(e => (e.tipo === 'escalera' && (e.nivel || 0) <= 1) || (e.tipo === 'vacio' && (e.nivel || 0) === 1)), true).forEach(k => { if (S.has(k) && (S1.has(k) || !est1.length)) huecosF.add(k); });
    const volado = [...S1].filter(k => !S.has(k));
    const parcial = niveles.length > 1 && (volado.length > 0 || d.celdas.some(k => !S1.has(k)));
    const Fset = new Set([...S, ...S1]), Fcel = [...Fset].filter(k => !huecosF.has(k)), hasF = (i, j) => Fset.has(i + ',' + j);
    const terrCel = niveles.length > 1 ? d.celdas.filter(k => !S1.has(k) && !huecosF.has(k)) : [];
    if (niveles.length > 1 && !(d.estancias || []).some(e => e.tipo === 'escalera')) avisos.push({ sev: 'media', txt: 'Vivienda de dos plantas sin escalera: añade una estancia «Escalera» en planta baja y en planta alta (mismo sitio) para abrir el hueco en el forjado.' });
    if (volado.length) avisos.push({ sev: 'baja', txt: `${volado.length} celda(s) de planta alta vuelan sobre el porche: forjado i-Slab sobre jácena y postes de pórtico ◇ (predimensionado).` });
    const add = (o) => { o.n = nid++; piezas.push(o); return o; };
    add.piezas = piezas;

    // ---------- sistema constructivo ----------
    const sis = d.sistema === 'acero' && AC ? 'acero' : 'plaex', AP = Object.assign({}, AC ? AC.DEF : {}, d.acero || {});
    const blq = D.comp(d.bloque), hB = blq.dims[2] / 1000;
    const nH = Math.round(2.4384 / hB);
    const piel = D.comp(d.piel), tPiel = piel.dims[2] / 1000;
    const tB = 0.2032, cam = 0.027, eA = d.aislE, LUG = 1.02 * 0.0254; // orejetas de cola de milano en las caras largas del bloque
    const LO = Object.assign({ tip: 'A', h: 180, arm: 'I', uso: 'vivienda', mat: 'hormigon' }, d.losa || {}), IS = CC.islab;
    const cantoJM = (LO.hm || 220) / 1000, cantoJC = (LO.hc || 160) / 1000, MD = CC.madera;
    let cubT = d.cubierta || 'casete', forT = d.forjado || 'casete', cim0 = d.cimentacion;
    if (sis === 'acero') {
      if (cubT === 'casete') { cubT = 'JM'; avisos.push({ sev: 'baja', txt: 'Estructura de pilares HEB: la cubierta se resuelve con placas i-Slab (metálicas por defecto) apoyadas en vigas; los casetes B-01 necesitan muro portante continuo.' }); }
      if (forT === 'casete') forT = 'JM';
    }
    // material de la placa i-Slab de planta: hormigón (J), entramado metálico (JM) o madera contralaminada (JC)
    const losaMet = LO.mat === 'metalico', losaClt = LO.mat === 'clt' && !!MD, sueloT = !!d.sueloTecnico && !losaMet;
    const kindLosa = losaMet ? 'JM' : losaClt ? 'JC' : 'J';
    if ((losaMet || losaClt) && (cim0 === 'solera' || !cim0)) { cim0 = 'dados'; avisos.push({ sev: 'media', txt: `La placa i-Slab ${losaMet ? 'de entramado metálico' : 'de madera CLT'} no apoya en solera: se pasa a forjado sanitario sobre dados (enano + placa CM)${losaClt ? ', separada del terreno y ventilada' : ''}.` }); }
    const espesor = (t) => t === 'J' ? LO.h / 1000 : t === 'JM' ? cantoJM : t === 'JC' ? cantoJC : t === 'F-01' || t === 'casete-f' ? 0.22 : 0.16;
    const hL = espesor(kindLosa);
    const forjadoE = espesor(forT === 'casete' ? 'casete-f' : forT), cubE = espesor(cubT);
    const yEnv = 0.050; // la envolvente arranca a 50 mm: libra tuercas de enlace (33 mm + placa UH 10 mm)
    if (niveles.length > 1 && forT === 'casete' && (parcial || huecosF.size)) { forT = 'J'; avisos.push({ sev: 'baja', txt: 'Forjado con huecos o planta alta parcial: se resuelve con placas i-Slab J (los casetes F-01 necesitan muro en todo el perímetro).' }); }
    let yAsiento, tapa, Hmuro, inset, dC, tW = 0, tbA = 0, mont = 0, hV = 0, estr = null, estr1 = null;
    const SF = new Set(niveles.length > 1 ? Fcel : d.celdas);
    if (sis === 'plaex') {
      yAsiento = 0.006 + 0.030; tapa = 0.020; Hmuro = nH * hB;
      inset = tPiel + cam + eA + LUG + 0.005; dC = inset + tB / 2;
    } else {
      tbA = AP.tablero / 1000; mont = AP.montante / 1000; yAsiento = 0.006; tapa = 0; Hmuro = AP.alto;
      estr = C.estructuraAcero(d, AP, C.mejorTeselado([...SF]), SF, LO, cubT, forT, cantoJM, avisos);
      if (parcial) { estr1 = C.estructuraAcero({ ...d, plantas: 1 }, AP, C.mejorTeselado([...S1]), S1, LO, cubT, forT, cantoJM, avisos); if (estr1.pilarB > estr.pilarB) { estr.pilarB = estr1.pilarB; } }
      if (estr.pilarB > mont + 1e-6) { const m2 = [140, 200, 250].find(h => h / 1000 >= estr.pilarB - 1e-6) || 250; avisos.push({ sev: 'media', txt: `El pilar ${estr.pilar} (${estr.pilarB * 1000} mm) no cabe en el montante de ${AP.montante} mm: el entramado de fachada pasa a ${m2} mm.` }); mont = m2 / 1000; }
      tW = 2 * tbA + mont; inset = 0.003; dC = tW / 2 + inset; hV = Math.max(estr.vigaH, estr1 ? estr1.vigaH : 0); estr.geo = C.geoAcero(estr, X, Z, dC, SF); if (estr1) estr1.geo = C.geoAcero(estr1, X, Z, dC, S1);
    }
    const pitchNivel = sis === 'plaex' ? yAsiento + Hmuro + tapa + forjadoE : yAsiento + Hmuro + hV + forjadoE;

    // placas de matriz
    const tes = C.mejorTeselado(d.celdas);
    const tesF = niveles.length > 1 && (parcial || huecosF.size) ? C.mejorTeselado(Fcel) : tes;
    const tesTop = niveles.length < 2 ? tes : parcial ? C.mejorTeselado([...S1]) : huecosF.size ? (() => { const th = C.mejorTeselado([...huecosF]); return { ...tesF, placas: tesF.placas.concat(th.placas), restos: tesF.restos.concat(th.restos) }; })() : tes;
    if (tesF.restos.length && tesF !== tes) avisos.push({ sev: 'media', txt: `${tesF.restos.length} celda(s) del forjado sin placa J de serie alrededor de los huecos: pieza especial ◇.` });
    const masaPlaca = (p, kind = kindLosa, uso = 'forjado') => kind === 'JM' && AC ? AC.placaMetalica(p.li * 750, p.lj * 750, Math.round(cantoJM * 1000), uso).total : kind === 'JC' && MD ? MD.placaCLT(p.li * 750, p.lj * 750, Math.round(cantoJC * 1000)).kg : IS ? IS.peso(p.li * 750, p.lj * 750, LO.tip, LO.h) * 1000 : 0;
    const desig = (p, kind) => kind === 'JM' ? `${p.id}-JM-${Math.round(cantoJM * 1000)} (entramado metálico ◇)` : kind === 'JC' ? `${p.id}-CLT-${Math.round(cantoJC * 1000)} (${MD.CLT.capas[Math.round(cantoJC * 1000)] || 5} capas ◇)` : IS && IS.designacion(LO.tip, p.id, LO.h, LO.arm);
    tes.placas.forEach((p, k) => add({ tipo: p.id, fam: 'islab', fase: 0, nivel: 0, x: X(p.i + p.li / 2), y: -hL / 2, z: Z(p.j + p.lj / 2), sx: p.li * U, sy: hL, sz: p.lj * U, etiqueta: `M${k + 1}`, placa: p, tip: kindLosa === 'J' ? LO.tip : kindLosa, h: Math.round(hL * 1000), masa: masaPlaca(p), metalica: losaMet, clt: losaClt, designacion: desig(p, kindLosa) }));
    if (tes.restos.length) avisos.push({ sev: 'alta', txt: `${tes.restos.length} celda(s) sin placa J: la huella no se descompone en la serie (franjas de 2, 3 o 4 pasos). Se marcan como resto in situ.` });
    tes.restos.forEach(k => { const [i, j] = k.split(',').map(Number); add({ tipo: 'RESTO', fam: 'islab', fase: 0, nivel: 0, x: X(i + 0.5), y: -hL / 2, z: Z(j + 0.5), sx: U, sy: hL, sz: U }); });
    const cim = C.cimentar({ ...d, cimentacion: cim0 }, tes, S, X, Z, add, avisos, hL);
    C.enlaces(tes, X, Z, hL, 0, cim.tipo === 'dados' ? 'inferior' : 'superior', add, 0);

    // segmentos de muro perimetral con extremos convexos/cóncavos
    const segs = C.segmentos(d.celdas);
    const convexo = (sg, extremo, H = has) => {
      if (sg.eje === 'x') {
        const j = sg.linea, interior = sg.n[1] === -1 ? j : j - 1, exterior = sg.n[1] === -1 ? j - 1 : j;
        const ii = extremo === 'a' ? sg.a - 1 : sg.b;
        if (!H(ii, interior)) return true; return !H(ii, exterior);
      } else {
        const i = sg.linea, interior = sg.n[0] === -1 ? i : i - 1, exterior = sg.n[0] === -1 ? i - 1 : i;
        const jj = extremo === 'a' ? sg.a - 1 : sg.b;
        if (!H(interior, jj)) return true; return !H(exterior, jj);
      }
    };
    const segs1 = parcial ? C.segmentos([...S1]) : segs;

    // líneas de apoyo intermedias (solo muro portante PLAEX): cubierta/forjado de casete o placa
    const limiteLuz = sis === 'acero' ? (estr ? estr.luzPlaca : 3.0) : cubT === 'J' ? (IS ? IS.luzUni(LO.tip, LO.h, 'cubierta', LO.arm).Lmod || 3.0 : 3.87) : cubT === 'JM' ? 3.0 : cubT === 'JC' ? (MD ? MD.LUZ_CLT[Math.round(cantoJC * 1000)] || 4.4 : 4.4) : 3.0;
    const ejeLuz = (I1 - I0) <= (J1 - J0) ? 'x' : 'z';
    const luzTotal = (ejeLuz === 'x' ? (I1 - I0) : (J1 - J0)) * U - 2 * dC;
    const nVanos = Math.ceil(luzTotal / limiteLuz - 1e-9);
    const lineasApoyo = [];
    if (sis === 'plaex' && nVanos > 1 && d.apoyoAuto) lineasApoyo.push(...C.lineasAlineadas({ c0: ejeLuz === 'x' ? I0 : J0, c1: ejeLuz === 'x' ? I1 : J1, nV: nVanos, limite: limiteLuz, dC, tB, eje: ejeLuz, celdas: d.celdas, der: der0, huecos: huecosF }));
    const internos = [], sinHueco = (a) => !(huecosF.has(a.eje === 'x' ? a.i + ',' + (a.j - 1) : (a.i - 1) + ',' + a.j) || huecosF.has(a.i + ',' + a.j));
    lineasApoyo.forEach(lin => {
      const ar = C.aristasInteriores(d.celdas).filter(a => (ejeLuz === 'x' ? (a.eje === 'z' && a.i === lin) : (a.eje === 'x' && a.j === lin)) && sinHueco(a));
      ar.sort((p, q) => (p.eje === 'x' ? p.i - q.i : p.j - q.j));
      let cur = null;
      ar.forEach(a => { const s = a.eje === 'x' ? a.i : a.j; if (cur && s === cur.b) { cur.b++; cur.aristas.push(a); } else { cur = { eje: a.eje, linea: lin, n: null, a: s, b: s + 1, aristas: [a], interior: true }; internos.push(cur); } });
    });

    // planta alta parcial: líneas de apoyo propias sobre su huella
    const geo0 = { eje: ejeLuz, lineasApoyo, I0, I1, J0, J1, H: has };
    const geo1 = !parcial ? geo0 : (() => {
      const c1 = [...S1].map(k => k.split(',').map(Number)), i0 = Math.min(...c1.map(c => c[0])), i1 = Math.max(...c1.map(c => c[0])) + 1, j0 = Math.min(...c1.map(c => c[1])), j1 = Math.max(...c1.map(c => c[1])) + 1;
      const eje = (i1 - i0) <= (j1 - j0) ? 'x' : 'z', luzT = (eje === 'x' ? (i1 - i0) : (j1 - j0)) * U - 2 * dC, nV = Math.ceil(luzT / limiteLuz - 1e-9), lin = [], ints = [];
      if (sis === 'plaex' && nV > 1 && d.apoyoAuto) lin.push(...C.lineasAlineadas({ c0: eje === 'x' ? i0 : j0, c1: eje === 'x' ? i1 : j1, nV, limite: limiteLuz, dC, tB, eje, celdas: [...S1], der: IT ? IT.derivar(d, 1) : null, huecos: huecosF }));
      lin.forEach(l => { const ar = C.aristasInteriores([...S1]).filter(a => (eje === 'x' ? (a.eje === 'z' && a.i === l) : (a.eje === 'x' && a.j === l)) && sinHueco(a)); ar.sort((p, q) => (p.eje === 'x' ? p.i - q.i : p.j - q.j)); let cur = null;
        ar.forEach(a => { const s2 = a.eje === 'x' ? a.i : a.j; if (cur && s2 === cur.b) { cur.b++; cur.aristas.push(a); } else { cur = { eje: a.eje, linea: l, n: null, a: s2, b: s2 + 1, aristas: [a], interior: true }; ints.push(cur); } }); });
      return { eje, lineasApoyo: lin, internos: ints, I0: i0, I1: i1, J0: j0, J1: j1, H: has1 };
    })();
    const tramos = [];
    niveles.forEach(nv => {
      const y0 = nv * pitchNivel, alta = nv === 1 && parcial, Hn = alta ? has1 : has;
      (alta ? segs1.concat(geo1.internos) : segs.concat(internos)).forEach((sg, si) => {
        const exA = sg.interior ? -1 : (convexo(sg, 'a', Hn) ? 1 : -1), exB = sg.interior ? -1 : (convexo(sg, 'b', Hn) ? 1 : -1);
        let A0 = sg.a * U + exA * dC, B0 = sg.b * U - exB * dC;
        if (sg.interior) { A0 = sg.a * U + dC + tB / 2; B0 = sg.b * U - dC - tB / 2; }
        const lineaPos = sg.interior ? sg.linea * U : sg.linea * U - (sg.eje === 'x' ? sg.n[1] : sg.n[0]) * dC;
        const t = { id: `W${nv}-${String(si + 1).padStart(2, '0')}`, nivel: nv, y0, eje: sg.eje, sg, interior: !!sg.interior, a: A0, b: B0, linea: lineaPos, n: sg.n, aristas: sg.aristas, exA, exB };
        t.L = t.b - t.a; tramos.push(t);
      });
    });

    const terrSet = new Set(terrCel);
    // huecos por tramo (aristas con abertura), ajustados al paso de 203,2 desde el arranque del tramo
    tramos.forEach(t => {
      t.huecos = [];
      if (t.interior) { const c = (t.a + t.b) / 2, w = 4 * P; t.huecos.push({ tipo: 'P', a: snap(c - w / 2, t.a), b: snap(c - w / 2, t.a) + w, c0: 0, c1: Math.round(2.2352 / hB) }); return; }
      const grupos = []; let cur = null;
      t.aristas.forEach(ar => {
        let tp = d.aberturas[ar.k]; if (!tp) { cur = null; return; }
        if (t.nivel > 0 && tp === 'P' && !terrSet.has(C.celdaExterior(ar).join(','))) tp = 'V'; // en planta alta, puerta solo a terraza
        const s = t.eje === 'x' ? ar.i : ar.j;
        if (cur && cur.tp === tp && cur.e === s) { cur.e = s + 1; cur.keys.push(ar.k); } else { cur = { tp, s, e: s + 1, keys: [ar.k] }; grupos.push(cur); }
      });
      grupos.forEach(g => {
        const c = (g.s + g.e) / 2 * U, wCeldas = Math.max(2, Math.floor(((g.e - g.s) * U - 0.14) / P));
        let w = wCeldas * P; if (g.tp === 'P') w = 5 * P;
        let a0 = snap(c - w / 2, t.a + P / 2), b0 = a0 + w;
        a0 = Math.max(a0, t.a + 2 * P); b0 = Math.min(b0, t.b - 2 * P);
        if (b0 - a0 < 2 * P) { avisos.push({ sev: 'media', txt: `Hueco en ${t.id} demasiado cerca de la esquina: se descarta.` }); return; }
        const c0 = g.tp === 'P' ? 0 : Math.round(0.8128 / hB), c1 = g.tp === 'P' ? Math.round(2.2352 / hB) : Math.round(2.032 / hB);
        if (estr && !t.interior) { // un hueco no puede cortar un pilar: se desplaza al lado con más sitio o se estrecha
          const ejeW = t.eje === 'x' ? oz + t.linea : ox + t.linea, org = t.eje === 'x' ? ox : oz, hc = (estr.pilarB + 0.1) / 2 + 0.06;
          (t.nivel === 1 && estr1 ? estr1 : estr).geo.pilares.filter(q => Math.abs((t.eje === 'x' ? q.z : q.x) - ejeW) < 0.03).map(q => (t.eje === 'x' ? q.x : q.z) - org).forEach(cp => {
            if (b0 <= cp - hc || a0 >= cp + hc) return;
            const izq = cp - hc - a0, der = b0 - (cp + hc);
            if (Math.max(izq, der) >= 2 * P) { if (izq >= der) b0 = a0 + Math.floor(izq / P) * P; else a0 = b0 - Math.floor(der / P) * P; avisos.push({ sev: 'baja', txt: `Hueco en ${t.id} ajustado para no cortar el pilar ${estr.pilar}.` }); }
            else { a0 = b0 = null; }
          });
          if (a0 == null) { avisos.push({ sev: 'media', txt: `Hueco en ${t.id} descartado: coincide con un pilar ${estr.pilar}. Muévelo en el plano.` }); return; }
        }
        const prev = t.huecos[t.huecos.length - 1];
        if (prev && a0 < prev.b + 2 * P - 1e-6) { a0 = prev.b + 2 * P; if (b0 - a0 < 2 * P) { avisos.push({ sev: 'media', txt: `Huecos contiguos en ${t.id}: sin machón de 406 mm el dintel no apoya; se descarta el segundo hueco.` }); return; } avisos.push({ sev: 'media', txt: `Huecos contiguos en ${t.id}: se estrecha uno para dejar machón de 406 mm.` }); }
        t.huecos.push({ tipo: g.tp, a: a0, b: b0, c0, c1, keys: g.keys });
      });
      function snap(v, a) { return a + Math.round((v - a) / P) * P; }
    });

    // extremos de una capa a desfase [o1, o2] del eje (o > 0 hacia fuera): encuentro a tope en esquina (el muro en x posee la esquina)
    const extremos = (t, o1, o2) => {
      const due = t.eje === 'x' && !t.interior, ea = t.interior ? 0 : t.exA, eb = t.interior ? 0 : t.exB;
      const pick = (vals, dueño) => dueño ? Math.max(...vals) : Math.min(...vals);
      return [t.a - pick([ea * o1, ea * o2], due), t.b + pick([eb * o1, eb * o2], due)];
    };
    const yH = (t, c) => t.y0 + yAsiento + c * hB;

    // ---------- muros: PLAEX hilada a hilada o entramado steel frame ----------
    tramos.forEach(t => {
      const muro = { id: t.id, nivel: t.nivel, eje: t.eje, interior: t.interior, L: t.L, huecos: t.huecos, linea: t.linea, a: t.a, b: t.b, n: t.n, reservas: [], hiladas: nH, exA: t.exA, exB: t.exB, sistema: sis };
      muros.push(muro);
      const world = (s) => t.eje === 'x' ? { x: ox + s, z: oz + t.linea, rot: 0 } : { x: ox + t.linea, z: oz + s, rot: Math.PI / 2 };
      muro.world = world; muro.nn = t.interior ? 0 : (t.eje === 'x' ? t.n[1] : t.n[0]);
      const off = (w, o) => t.eje === 'x' ? { x: w.x, z: w.z + muro.nn * o } : { x: w.x + muro.nn * o, z: w.z };
      if (sis === 'acero') { C.muroAcero(t, muro, { add, world, off, sueloT, yAsiento, Hmuro, hV, tbA, mont, tW, yEnv, extremos, yH, estr: t.nivel === 1 && estr1 ? estr1 : estr, ox, oz, d, hB, P, cubE, forjadoE, niveles, pitchNivel }); return; }
      const yb = t.y0 + yAsiento;
      const nCarril = Math.ceil(t.L / 0.4064);
      for (let k = 0; k < nCarril; k++) {
        const s0 = t.a + k * 0.4064, s1 = Math.min(t.b, s0 + 0.4064), sc = (s0 + s1) / 2, w = world(sc);
        add({ tipo: 'J-01', fam: 'lab', fase: 1, nivel: t.nivel, muro: t.id, x: w.x, y: t.y0 + 0.003, z: w.z, sx: s1 - s0, sy: 0.006, sz: 0.228, rot: w.rot });
        add({ tipo: 'R-01', fam: 'lab', fase: 1, nivel: t.nivel, muro: t.id, x: w.x, y: t.y0 + 0.021, z: w.z, sx: s1 - s0, sy: 0.030, sz: 0.228, rot: w.rot });
        add({ tipo: 'S-01', fam: 'lab', fase: 3, nivel: t.nivel, muro: t.id, x: w.x, y: yb + Hmuro + 0.010, z: w.z, sx: s1 - s0, sy: 0.020, sz: 0.228, rot: w.rot });
      }
      for (let c = 0; c < nH; c++) {
        const posee = t.interior ? false : ((c % 2 === 0) === (t.eje === 'x'));
        let a = t.a, b = t.b;
        if (!t.interior) { const ext = posee ? tB / 2 : -tB / 2; a = t.a - ext; b = t.b + ext; }
        const cortes = [];
        t.huecos.forEach(h => {
          if (c >= h.c0 && c < h.c1) cortes.push([h.a, h.b]);
          const cd0 = h.c1, cd1 = h.c1 + Math.round(0.2032 / hB);
          if (c >= cd0 && c < cd1) cortes.push([h.a - P, h.b + P]);
        });
        cortes.sort((p, q) => p[0] - q[0]);
        const libres = []; let s = a;
        cortes.forEach(([p, q]) => { if (p > s) libres.push([s, p]); s = Math.max(s, q); });
        if (b > s) libres.push([s, b]);
        libres.forEach(([p, q], li) => {
          const L = q - p; if (L < P - 1e-6) { muro.reservas.push(L); return; }
          const nP = Math.floor(L / P + 1e-6), gap = L - nP * P;
          if (li === 0 || li === libres.length - 1) muro.reservas.push(libres.length === 1 ? gap : 2 * gap);
          let pos = libres.length === 1 ? p + gap / 2 : (li === 0 ? p + gap : p), rest = nP;
          const empiezaMedio = t.interior ? ((c + li) % 2 === 1) : false;
          const lista = [];
          if (empiezaMedio && rest >= 1) { lista.push(1); rest -= 1; }
          while (rest >= 2) { lista.push(2); rest -= 2; }
          if (rest === 1) lista.push(1);
          lista.forEach(nc => {
            const largo = nc * P, sc = pos + largo / 2, w = world(sc);
            const tipo = nc === 2 ? d.bloque : (d.bloque === 'A1' ? 'C1' : 'C2');
            add({ tipo, fam: 'plaex', fase: 2, nivel: t.nivel, muro: t.id, hilada: c, x: w.x, y: yb + (c + 0.5) * hB, z: w.z, sx: largo, sy: hB, sz: tB, rot: w.rot, interior: t.interior });
            pos += largo;
          });
        });
      }
      t.huecos.forEach(h => { const w = world((h.a + h.b) / 2); add({ tipo: 'DIN', fam: 'plaex', fase: 2, nivel: t.nivel, muro: t.id, hilada: h.c1, x: w.x, y: yb + h.c1 * hB + 0.1016, z: w.z, sx: h.b - h.a + 2 * P, sy: 0.2032, sz: tB, rot: w.rot }); });
      const posV = new Set(); const pushV = s => posV.add(Math.round(s * 1e4) / 1e4);
      pushV(t.a + P / 2); pushV(t.b - P / 2);
      t.huecos.forEach(h => { pushV(h.a - P / 2); pushV(h.b + P / 2); });
      for (let s = t.a + P / 2 + 6 * P; s < t.b - 3 * P; s += 6 * P) if (!t.huecos.some(h => s > h.a - P && s < h.b + P)) pushV(s);
      [...posV].forEach(s => { const w = world(s); add({ tipo: 'VAR', fam: 'plaex', fase: 2.5, nivel: t.nivel, muro: t.id, x: w.x, y: t.y0 + (yAsiento + Hmuro + tapa - 0.004) / 2, z: w.z, sx: 0.016, sy: yAsiento + Hmuro + tapa - 0.004, sz: 0.016, rot: 0 }); });
      if (!t.interior) {
        const nn = muro.nn, caraExt = tB / 2 + LUG;
        const [extA, extB] = extremos(t, caraExt + eA + cam, caraExt + eA + cam + tPiel);
        const ya = t.y0 + yAsiento;
        // aislamiento: hueco exacto (el recercado cubre el canto)
        const [aA, aB] = extremos(t, caraExt, caraExt + eA);
        const rectsA = C.restar([[aA, t.y0 + yEnv, aB, ya + Hmuro]], t.huecos.map(h => [h.a, yH(t, h.c0), h.b, yH(t, h.c1)]));
        rectsA.forEach(([a0, b0, a1, b1]) => { const wa = world((a0 + a1) / 2), pa = off(wa, caraExt + eA / 2);
          add({ tipo: 'AIS', fam: 'envolvente', fase: 6, nivel: t.nivel, muro: t.id, x: pa.x, y: (b0 + b1) / 2, z: pa.z, sx: a1 - a0, sy: b1 - b0, sz: eA, rot: wa.rot, area: (a1 - a0) * (b1 - b0) }); });
        muro.Lext = extB - extA; muro.caraPiel = caraExt + eA + cam; muro.extA = extA; muro.extB = extB;
        muro.oIn = -(tB / 2 + LUG + (d.trasdosado ? 0.036 : 0)); muro.oOut = muro.caraPiel + tPiel; muro.oCarp = 0.04;
      }
    });

    // ---------- carpinterías y recercados (los cantos de todas las capas quedan cubiertos) ----------
    const eRec = 0.012;
    muros.filter(m => !m.interior).forEach(m => {
      if (m.oIn == null) { m.oIn = -tW / 2; m.oOut = tW / 2; m.oCarp = 0; }
      const t = tramos.find(q => q.id === m.id);
      m.huecos.forEach(h => {
        const yc0 = yH(t, h.c0), yc1 = yH(t, h.c1), ventana = h.tipo !== 'P', oC = (m.oIn + m.oOut) / 2, prof = m.oOut - m.oIn;
        const w = m.world((h.a + h.b) / 2), pc = (o) => (m.eje === 'x' ? { x: w.x, z: w.z + m.nn * o } : { x: w.x + m.nn * o, z: w.z });
        const pv = pc(m.oCarp);
        add({ tipo: ventana ? 'VEN' : 'PUE', modelo: d.ventana === 'klima' ? 'KLIMA' : null, fam: 'carpinteria', fase: 5, nivel: m.nivel, muro: m.id, x: pv.x, y: (yc0 + (ventana ? eRec : 0) + yc1 - eRec) / 2, z: pv.z, sx: h.b - h.a - 2 * eRec, sy: yc1 - eRec - yc0 - (ventana ? eRec : 0), sz: 0.12, rot: w.rot, hueco: h });
        huecos.push({ muro: m.id, nivel: m.nivel, tipo: h.tipo, ancho: h.b - h.a, alto: yc1 - yc0, area: (h.b - h.a) * (yc1 - yc0), n: m.n, eje: m.eje });
        const pr = pc(oC);
        [h.a + eRec / 2, h.b - eRec / 2].forEach(s => { const wj = m.world(s), pj = m.eje === 'x' ? { x: wj.x, z: pr.z } : { x: pr.x, z: wj.z };
          add({ tipo: 'REC', fam: 'pboard', fase: 6.7, nivel: m.nivel, muro: m.id, x: pj.x, y: (yc0 + yc1) / 2, z: pj.z, sx: eRec, sy: yc1 - yc0 - (ventana ? eRec : 0) - eRec, sz: prof, rot: w.rot, zona: 'interior', lado: 'jamba' }); });
        add({ tipo: 'REC', fam: 'pboard', fase: 6.7, nivel: m.nivel, muro: m.id, x: pr.x, y: yc1 - eRec / 2, z: pr.z, sx: h.b - h.a, sy: eRec, sz: prof, rot: w.rot, zona: 'interior', lado: 'cabezal' });
        if (ventana) { const pvie = pc(oC + 0.015); add({ tipo: 'VIE', fam: 'pboard', fase: 6.7, nivel: m.nivel, muro: m.id, x: pvie.x, y: yc0 + eRec / 2, z: pvie.z, sx: h.b - h.a, sy: eRec, sz: prof + 0.03, rot: w.rot, zona: 'zocalo', lado: 'vierteaguas' }); }
      });
    });

    // ---------- forjado intermedio y cubierta ----------
    const yCub = sis === 'plaex' ? (niveles.length - 1) * pitchNivel + yAsiento + Hmuro + tapa : (niveles.length - 1) * pitchNivel + yAsiento + Hmuro + hV;
    const lineasLuz = [ejeLuz === 'x' ? I0 : J0, ...lineasApoyo, ejeLuz === 'x' ? I1 : J1];
    geo0.lineasLuz = lineasLuz; geo1.lineasLuz = geo1 === geo0 ? lineasLuz : [geo1.eje === 'x' ? geo1.I0 : geo1.J0, ...geo1.lineasApoyo, geo1.eje === 'x' ? geo1.I1 : geo1.J1];
    const gTop = geo1;
    let luzMax = Math.max(...gTop.lineasLuz.slice(1).map((v, k) => (v - gTop.lineasLuz[k]) * U)) - (gTop.lineasApoyo.length ? tB : 2 * dC);
    if (sis === 'acero') luzMax = estr.luzMaxPlaca;
    const luzOk = luzMax <= limiteLuz + 1e-6;
    if (!luzOk) avisos.push({ sev: 'alta', txt: `Luz de cubierta ${luzMax.toFixed(2)} m > ${limiteLuz} m (${cubT === 'J' ? 'placa J ' + LO.tip + '-' + LO.h : cubT === 'JM' ? 'placa metálica' : 'casete B-01'}). Activa el apoyo intermedio o reduce el fondo.` });
    const losas = (yTop, fase, tipo, nivel, th, g = geo0) => {
      const filas = g.eje === 'x' ? [g.J0, g.J1] : [g.I0, g.I1], LL = g.lineasLuz;
      for (let r = filas[0]; r < filas[1]; r++) for (let v = 0; v < LL.length - 1; v++) {
        let s = LL[v];
        while (s < LL[v + 1]) {
          const lleno = (q) => g.eje === 'x' ? g.H(q, r) : g.H(r, q);
          if (!lleno(s)) { s++; continue; }
          let e = s; while (e < LL[v + 1] && lleno(e)) e++;
          const largo = (e - s) * U, cx = g.eje === 'x' ? X((s + e) / 2) : X(r + 0.5), cz = g.eje === 'x' ? Z(r + 0.5) : Z((s + e) / 2);
          add({ tipo, fam: tipo.startsWith('J') ? 'islab' : 'lab', fase, nivel, x: cx, y: yTop + th / 2, z: cz, sx: g.eje === 'x' ? largo : U, sy: th, sz: g.eje === 'x' ? U : largo, luz: largo });
          s = e;
        }
      }
    };
    const placasNivel = (yTop, fase, nivel, kind, uso, forjado, T = tes) => T.placas.forEach((p) => { const th = espesor(kind);
      add({ tipo: p.id, fam: 'islab', fase, nivel, x: X(p.i + p.li / 2), y: yTop + th / 2, z: Z(p.j + p.lj / 2), sx: p.li * U, sy: th, sz: p.lj * U, placa: p, forjado, cubiertaPlaca: !forjado, tip: kind === 'J' ? LO.tip : kind, h: Math.round(th * 1000), masa: masaPlaca(p, kind, uso), metalica: kind === 'JM', clt: kind === 'JC', designacion: desig(p, kind) }); });
    // celdas de forjado o cubierta que la serie J no cubre (alrededor de huecos o en plantas altas parciales): pieza especial in situ ◇
    const restosNivel = (T, yTop, th, fase, nivel) => { if (T === tes) return; T.restos.forEach(k => { const [i, j] = k.split(',').map(Number); add({ tipo: 'RESTO', fam: 'islab', fase, nivel, x: X(i + 0.5), y: yTop + th / 2, z: Z(j + 0.5), sx: U, sy: th, sz: U, especial: true }); }); };
    if (sis === 'acero') {
      niveles.forEach(nv => {
        const yTop = nv * pitchNivel + yAsiento + Hmuro + hV, ultimo = nv === niveles.length - 1, tipoL = ultimo ? cubT : forT;
        const T = ultimo ? tesTop : tesF;
        placasNivel(yTop, ultimo ? 7 : 3.5, nv + 1, tipoL, ultimo ? 'cubierta' : 'forjado', !ultimo, T); restosNivel(T, yTop, espesor(tipoL), ultimo ? 7 : 3.5, nv + 1);
        C.enlaces(T, X, Z, espesor(tipoL), yTop + espesor(tipoL), 'superior', add, nv + 1);
        C.piezasAcero(nv === 1 && estr1 ? estr1 : estr, nv, { add, X, Z, dC, yBase: nv * pitchNivel, yAsiento, Hmuro, hV, S, U });
      });
    } else {
      if (niveles.length > 1) {
        const yF = yAsiento + Hmuro + tapa;
        if (forT === 'J' || forT === 'JM' || forT === 'JC') { placasNivel(yF, 3.5, 1, forT, 'forjado', true, tesF); restosNivel(tesF, yF, espesor(forT), 3.5, 1); C.enlaces(tesF, X, Z, espesor(forT), yF + espesor(forT), 'superior', add, 1); }
        else losas(yF, 3.5, 'F-01', 1, 0.22);
      }
      losas(yCub, 7, cubT === 'casete' ? 'B-01' : 'J1', niveles.length, cubE, gTop);
      if (cubT !== 'casete') piezas.filter(p => p.fase === 7).forEach(p => { p.tipo = 'J-cub'; p.fam = 'islab'; p.metalica = cubT === 'JM'; p.clt = cubT === 'JC'; });
    }
    const roofTop = yCub + cubE;
    const areaCub = (niveles.length > 1 ? S1.size + terrCel.length : d.celdas.length) * U * U;
    add({ tipo: 'MEM', fam: 'envolvente', fase: 7.5, nivel: niveles.length, x: 0, y: roofTop + 0.002, z: 0, sx: 0, sy: 0, sz: 0, area: areaCub, oculto: true });

    // ---------- piel ventilada (PLAEX): columnas de tableros, cortes exactos por huecos, rastreles ----------
    const sRastrel = d._sRastrel || 0.40;
    const tab = piel.dims, tabW = tab[1] / 1000, tabH = tab[0] / 1000;
    const corte = { tableros: 0, netoM2: 0, brutoM2: 0, retalM2: 0, clips: 0, rastreles: 0 };
    if (sis === 'plaex') muros.filter(m => !m.interior).forEach(m => {
      const t = tramos.find(q => q.id === m.id);
      const yb = m.nivel * pitchNivel + yAsiento, H = Hmuro - (yEnv - yAsiento), ybE = m.nivel * pitchNivel + yEnv;
      const cols = Math.ceil((m.Lext + 0.006) / (tabW + 0.006)), anchoCol = (m.Lext - 0.006 * (cols - 1)) / cols;
      const nFull = Math.max(1, Math.floor(H / tabH + 1e-6)), hr = H - nFull * tabH;
      const filasY = []; let yy = ybE;
      if (hr > 0.005) { filasY.push([yy, yy + hr, true]); yy += hr; }
      for (let k = 0; k < nFull; k++) { const h = Math.min(tabH, ybE + H - yy); filasY.push([yy, yy + h, false]); yy += h; }
      const huecosM = m.huecos.map(h => [h.a, yb + h.c0 * hB, h.b, yb + h.c1 * hB]);
      for (let ci = 0; ci < cols; ci++) for (const [y0, y1, esFranja] of filasY) {
        const s0 = m.extA + ci * (anchoCol + 0.006), s1 = s0 + anchoCol, altoFila = y1 - y0;
        let cut = 0; huecosM.forEach(([ha, hy0, hb, hy1]) => { cut += Math.max(0, Math.min(s1, hb) - Math.max(s0, ha)) * Math.max(0, Math.min(y1, hy1) - Math.max(y0, hy0)); });
        const area = anchoCol * altoFila; if (cut >= area - 1e-6) continue;
        const rects = C.restar([[s0, y0, s1, y1]], huecosM);
        rects.forEach(([a0, b0, a1, b1], ri) => {
          const w = m.world((a0 + a1) / 2), pos = m.eje === 'x' ? { x: w.x, z: w.z + m.nn * (m.caraPiel + tPiel / 2) } : { x: w.x + m.nn * (m.caraPiel + tPiel / 2), z: w.z };
          add({ tipo: d.piel, fam: 'pboard', fase: 6.6, nivel: m.nivel, muro: m.id, x: pos.x, y: (b0 + b1) / 2, z: pos.z, sx: a1 - a0, sy: (b1 - b0) - 0.006, sz: tPiel, rot: w.rot,
            area: ri === 0 ? area - cut : 0, recorteM2: ri === 0 ? cut : 0, franja: esFranja, trozo: rects.length > 1, zona: esFranja ? 'zocalo' : 'fachada' });
        });
        corte.netoM2 += area - cut;
        if (esFranja) { corte.franjas = (corte.franjas || 0) + 1; corte.franjaH = altoFila; }
        else { corte.tableros++; corte.brutoM2 += tabW * tabH; corte.retalM2 += tabW * tabH - (area - cut); }
        const nR = Math.max(2, Math.ceil(anchoCol / sRastrel) + 1); corte.clips += nR * (esFranja ? 1 : 3);
      }
      const nRas = Math.ceil(m.Lext / sRastrel) + 1; corte.rastreles += nRas;
      for (let k = 0; k < nRas; k++) {
        const s = m.extA + 0.02 + Math.min(k * sRastrel, m.Lext - 0.04), w = m.world(s);
        if (m.huecos.some(h => s + 0.02 > h.a - 1e-6 && s - 0.02 < h.b + 1e-6)) continue;
        const pos = m.eje === 'x' ? { x: w.x, z: w.z + m.nn * (m.caraPiel - cam / 2) } : { x: w.x + m.nn * (m.caraPiel - cam / 2), z: w.z };
        add({ tipo: 'RAS', fam: 'envolvente', fase: 6.3, nivel: m.nivel, muro: m.id, x: pos.x, y: ybE + H / 2, z: pos.z, sx: m.eje === 'x' ? 0.04 : cam, sy: H, sz: m.eje === 'x' ? cam : 0.04, rot: 0 });
      }
      // trasdosado interior PB6 sobre rastreles de 30 mm (cubre la cara interior del bloque hasta el techo)
      if (d.trasdosado) {
        const oT = -(tB / 2 + LUG + 0.030 + 0.003), [ta, tb2] = extremos(t, oT - 0.003, oT + 0.003);
        const y0T = m.nivel * pitchNivel + (sueloT ? C.SUELO : yAsiento), y1T = m.nivel * pitchNivel + yAsiento + Hmuro + tapa;
        const colsT = Math.max(1, Math.ceil((tb2 - ta) / 1.2));
        for (let ci = 0; ci < colsT; ci++) { const s0 = ta + (tb2 - ta) * ci / colsT, s1 = ta + (tb2 - ta) * (ci + 1) / colsT;
          C.restar([[s0 + (ci ? 0.0015 : 0), y0T, s1 - (ci < colsT - 1 ? 0.0015 : 0), y1T]], huecosM).forEach(([a0, b0, a1, b1]) => { const w = m.world((a0 + a1) / 2), pp = m.eje === 'x' ? { x: w.x, z: w.z + m.nn * oT } : { x: w.x + m.nn * oT, z: w.z };
            add({ tipo: 'TRA', fam: 'pboard', fase: 8.2, nivel: m.nivel, muro: m.id, x: pp.x, y: (b0 + b1) / 2, z: pp.z, sx: a1 - a0, sy: b1 - b0, sz: 0.006, rot: w.rot, zona: 'interior', area: (a1 - a0) * (b1 - b0) }); }); }
      }
    });
    // trasdosado también en las dos caras de los muros de carga interiores (CC 3.5): ningún bloque PLAEX queda visto dentro
    if (sis === 'plaex' && d.trasdosado) muros.filter(m => m.interior).forEach(m => {
      const t = tramos.find(q => q.id === m.id); if (!t) return;
      const yb = m.nivel * pitchNivel + yAsiento, huecosM = m.huecos.map(h => [h.a, yb + h.c0 * hB, h.b, yb + h.c1 * hB]);
      const o = tB / 2 + LUG + 0.030 + 0.003, ta = t.a + o + 0.01, tb2 = t.b - o - 0.01; if (tb2 - ta < 0.3) return;
      const y0T = m.nivel * pitchNivel + (sueloT ? C.SUELO : yAsiento), y1T = m.nivel * pitchNivel + yAsiento + Hmuro + tapa;
      const colsT = Math.max(1, Math.ceil((tb2 - ta) / 1.2));
      [-1, 1].forEach(sg => { for (let ci = 0; ci < colsT; ci++) { const s0 = ta + (tb2 - ta) * ci / colsT, s1 = ta + (tb2 - ta) * (ci + 1) / colsT;
        C.restar([[s0 + (ci ? 0.0015 : 0), y0T, s1 - (ci < colsT - 1 ? 0.0015 : 0), y1T]], huecosM).forEach(([a0, b0, a1, b1]) => { const w = m.world((a0 + a1) / 2), pp = m.eje === 'x' ? { x: w.x, z: w.z + sg * o } : { x: w.x + sg * o, z: w.z };
          add({ tipo: 'TRA', fam: 'pboard', fase: 8.2, nivel: m.nivel, muro: m.id, x: pp.x, y: (b0 + b1) / 2, z: pp.z, sx: a1 - a0, sy: b1 - b0, sz: 0.006, rot: w.rot, zona: 'interior', area: (a1 - a0) * (b1 - b0), interiorMuro: true }); }); } });
    });
    if (corte.franjas) {
      const porTablero = Math.max(1, Math.floor(tabH / (corte.franjaH + 0.003))), extra = Math.ceil(corte.franjas / porTablero);
      corte.tablerosFranja = extra; corte.tableros += extra; corte.brutoM2 += extra * tabW * tabH;
      corte.retalM2 += extra * tabW * tabH - corte.franjas * corte.franjaH * tabW;
    }
    if (sis === 'acero') { const pb = piezas.filter(p => p.tipo === 'PBE' || p.tipo === 'PBI'); corte.tableros = Math.ceil(M_sum(pb, p => p.sx * p.sy) * 1.08 / 2.88); corte.netoM2 = M_sum(pb.filter(p => p.tipo === 'PBE'), p => p.sx * p.sy); corte.brutoM2 = corte.tableros * 2.88; }
    corte.aprovechamiento = corte.brutoM2 ? Math.min(1, corte.netoM2 / corte.brutoM2) : 0;

    // ---------- arranque y coronación: ninguna capa de la envolvente queda vista ----------
    muros.filter(m => !m.interior).forEach(m => {
      const t = tramos.find(q => q.id === m.id), o1 = sis === 'plaex' ? tB / 2 + LUG : tW / 2 - tbA, o2 = m.oOut;
      const [a, b] = extremos(t, o1, o2), y0 = t.y0 + 0.002, y1 = t.y0 + yEnv - 0.002;
      C.restar([[a, y0, b, y1]], m.huecos.filter(h => h.tipo === 'P').map(h => [h.a, y0 - 1, h.b, y1 + 1])).forEach(([a0, , a1]) => { const w = m.world((a0 + a1) / 2), pp = m.eje === 'x' ? { x: w.x, z: w.z + m.nn * (o1 + o2) / 2 } : { x: w.x + m.nn * (o1 + o2) / 2, z: w.z };
        add({ tipo: 'ARR', fam: 'envolvente', fase: 6.1, nivel: m.nivel, muro: m.id, x: pp.x, y: (y0 + y1) / 2, z: pp.z, sx: a1 - a0, sy: y1 - y0, sz: o2 - o1, rot: w.rot }); });
    });
    const incl = d.cubiertaIncl && ['una', 'dos'].includes(d.cubiertaIncl.tipo) ? d.cubiertaIncl : null;
    const tR = 0.012, yR0 = yCub - 0.08, yR1 = incl ? roofTop + 0.005 : roofTop + 0.05;
    segs1.forEach(sg => {
      const nn = sg.eje === 'x' ? sg.n[1] : sg.n[0], lin = sg.linea * U, exA = convexo(sg, 'a', parcial ? has1 : has) ? 1 : -1, exB = convexo(sg, 'b', parcial ? has1 : has) ? 1 : -1;
      const sA = sg.a * U - (exA > 0 ? tR + 0.02 : 0), sB = sg.b * U + (exB > 0 ? tR + 0.02 : 0), sc = (sA + sB) / 2;
      const w = sg.eje === 'x' ? { x: ox + sc, z: oz + lin, rot: 0 } : { x: ox + lin, z: oz + sc, rot: Math.PI / 2 };
      const pR = sg.eje === 'x' ? { x: w.x, z: w.z + nn * (0.002 + tR / 2) } : { x: w.x + nn * (0.002 + tR / 2), z: w.z };
      add({ tipo: 'REM', fam: 'pboard', fase: 7.6, nivel: niveles.length, x: pR.x, y: (yR0 + yR1) / 2, z: pR.z, sx: sB - sA, sy: yR1 - yR0, sz: tR, rot: w.rot, zona: 'fachada' });
      const anchoA = 0.17, oA = 0.002 + tR + 0.02 - anchoA / 2, pA = sg.eje === 'x' ? { x: w.x, z: w.z + nn * oA } : { x: w.x + nn * oA, z: w.z };
      if (!incl) add({ tipo: 'ALB', fam: 'pboard', fase: 7.6, nivel: niveles.length, x: pA.x, y: yR1 + 0.01, z: pA.z, sx: sB - sA, sy: 0.02, sz: anchoA, rot: w.rot, zona: 'zocalo' });
    });
    const cubInclinada = incl ? C.cubiertaInclinada({ add, celdas: niveles.length > 1 ? [...S1] : d.celdas, ox, oz, yBase: roofTop, tipo: incl.tipo, pendiente: incl.pendiente, mx: C.MAT_EXT[(d.dcon && d.dcon.estructuraExt) || 'madera'] || C.MAT_EXT.madera, U }) : null;
    if (cubInclinada) avisos.push({ sev: 'baja', txt: `Cubierta ${incl.tipo === 'una' ? 'a un agua' : 'a dos aguas'} de ${Math.round(incl.pendiente)}°: ${cubInclinada.faldonM2.toFixed(0)} m² de faldón de tablero CPA con aislamiento PET sobre ${cubInclinada.pares} pares; la placa i-Slab sigue siendo el forjado de cubierta ◇.` });
    // ---------- terrazas sobre la planta baja: remate del canto del forjado, albardilla y barandilla donde se pisa ----------
    const terrazas = { celdas: terrCel.length, transitables: 0, barandillaM: 0, m2: terrCel.length * U * U };
    if (terrCel.length) {
      const transit = new Set(), Tset = new Set(terrCel), yFt = pitchNivel, yFb = pitchNivel - forjadoE;
      celdasDe(C.exterioresDe(d).filter(e => (e.nivel || 0) === 1)).forEach(k2 => { if (Tset.has(k2)) transit.add(k2); });
      terrazas.transitables = transit.size;
      const ar = C.aristas(terrCel).filter(a => { const [i, j] = C.celdaExterior(a); return !hasF(i, j); });
      C.agrupar(ar).forEach(sg => {
        const nn = sg.eje === 'x' ? sg.n[1] : sg.n[0], lin = sg.linea * U, exA = convexo(sg, 'a', hasF) ? 1 : -1, exB = convexo(sg, 'b', hasF) ? 1 : -1;
        const sA = sg.a * U - (exA > 0 ? tR + 0.02 : 0), sB = sg.b * U + (exB > 0 ? tR + 0.02 : 0), sc = (sA + sB) / 2;
        const w = sg.eje === 'x' ? { x: ox + sc, z: oz + lin, rot: 0 } : { x: ox + lin, z: oz + sc, rot: Math.PI / 2 };
        const at = (o) => sg.eje === 'x' ? { x: w.x, z: w.z + nn * o } : { x: w.x + nn * o, z: w.z };
        const y0 = yFb - 0.08, y1 = yFt + 0.16, pR = at(0.002 + tR / 2), anchoA = 0.17, pA = at(0.002 + tR + 0.02 - anchoA / 2);
        add({ tipo: 'REM', fam: 'pboard', fase: 7.6, nivel: 1, x: pR.x, y: (y0 + y1) / 2, z: pR.z, sx: sB - sA, sy: y1 - y0, sz: tR, rot: w.rot, zona: 'fachada', terraza: true });
        add({ tipo: 'ALB', fam: 'pboard', fase: 7.6, nivel: 1, x: pA.x, y: y1 + 0.01, z: pA.z, sx: sB - sA, sy: 0.02, sz: anchoA, rot: w.rot, zona: 'zocalo', terraza: true });
        if (sg.aristas.some(a => transit.has(C.celdaInterior(a).join(',')))) { const pB = at(-0.05), L = sB - sA - 0.04;
          add({ tipo: 'BAR', fam: 'exterior', fase: 7.7, nivel: 1, x: pB.x, y: y1 + 0.02 + 0.475, z: pB.z, sx: L, sy: 0.95, sz: 0.04, rot: w.rot, metros: L, terraza: true }); terrazas.barandillaM += L; }
      });
    }

    // ---------- estancias, tabiques, puertas interiores ----------
    const ders = niveles.map(nv => nv === 0 ? der0 : IT.derivar(d, nv));
    let mTabique = 0; const zonasPuerta = [];
    const eTab = sis === 'acero' ? 2 * 0.012 + (AP.tabiqueMontante || 70) / 1000 : 0.09;
    niveles.forEach((nv, k) => {
      const der = ders[k]; if (!der) return;
      const y0 = nv * pitchNivel + (sueloT ? C.SUELO : yAsiento), hT = nv * pitchNivel + yAsiento + Hmuro + (sis === 'acero' ? 0 : tapa) - y0;
      der.tabiques.forEach(tb => {
        const ps = der.puertas.filter(p => p.o === tb.o && Math.abs(p.linea - tb.linea) < 1e-3 && p.c > tb.a && p.c < tb.b);
        C.restar([[tb.a, 0, tb.b, 1]], ps.map(p => [p.c - p.ancho / 2, -1, p.c + p.ancho / 2, 2])).forEach(([a0, , a1]) => {
          const L = a1 - a0, sc = (a0 + a1) / 2, x = tb.o === 'z' ? ox + tb.linea : ox + sc, z = tb.o === 'z' ? oz + sc : oz + tb.linea;
          add({ tipo: 'TAB', fam: 'envolvente', fase: 8, nivel: nv, x, y: y0 + hT / 2, z, sx: tb.o === 'x' ? L : eTab, sy: hT, sz: tb.o === 'x' ? eTab : L, rot: 0, metros: L, sistema: sis, zona: 'tabiques', entre: tb.entre });
          mTabique += L;
        });
      });
      der.puertas.forEach(p => {
        const x = p.o === 'z' ? ox + p.linea : ox + p.c, z = p.o === 'z' ? oz + p.c : oz + p.linea, hoja = p.ancho - 0.1;
        add({ tipo: 'PUI', fam: 'carpinteria', fase: 8.5, nivel: nv, x, y: y0 + 1.015, z, sx: p.o === 'x' ? hoja : 0.04, sy: 2.03, sz: p.o === 'x' ? 0.04 : hoja, rot: 0, zona: 'mobiliario' });
        zonasPuerta.push([x - 0.85, y0, z - 0.85, x + 0.85, y0 + 2.1, z + 0.85]);
      });
    });

    // ---------- D-constructiOn: escaleras, barandillas de hueco, pórtico de volado y exteriores ----------
    const y0suelo = sueloT ? C.SUELO : 0, MX = C.MAT_EXT[(d.dcon && d.dcon.estructuraExt) || 'madera'] || C.MAT_EXT.madera;
    const oFac = sis === 'plaex' ? dC + tB / 2 + LUG + (d.trasdosado ? 0.036 : 0) + 0.02 : dC + tW / 2 + 0.02;
    const muroInt = (nv, eje, linea, a, b) => tramos.some(t => t.interior && t.nivel === nv && t.eje === eje && Math.abs(t.linea - linea) < 1e-3 && t.a < b - 1e-6 && t.b > a + 1e-6);
    const oInt = tB / 2 + LUG + 0.03;
    const escaleras = niveles.length > 1 ? C.escaleras({ add, d, ox, oz, U, S, ders, pitchNivel, y0suelo, oFac, eTab, avisos, IT, muroInt, oInt }) : [];
    const barandillaHueco = niveles.length > 1 ? C.barandillasHueco({ add, ox, oz, U, S1, huecosF, Fset, ders, pitchNivel, y0suelo, escs: escaleras, muroEn: (a) => a.eje === 'x' ? muroInt(1, 'x', a.j * U, a.i * U, (a.i + 1) * U) : muroInt(1, 'z', a.i * U, a.j * U, (a.j + 1) * U) }) : 0;
    const portico = sis === 'plaex' && volado.length ? C.porticoVolado({ add, ox, oz, U, S, volado, yFb: pitchNivel - forjadoE, mx: MX, avisos }) : { postes: 0, vigas: 0 };
    if (sis === 'acero') piezas.filter(p => p.tipo === 'PLB').forEach(p => { const i = Math.floor((p.x - ox) / U), j = Math.floor((p.z - oz) / U); if (!has(i, j)) C.dado(add, p.x, p.z); });
    const exteriores = C.construirExteriores({ add, d, ox, oz, U, S, S1, Fset, huecosF, terrCel, niveles, pitchNivel, y0suelo, yTerreno: cim.yTerreno, avisos, mx: MX, forjadoE, roofTop });

    // suelo técnico: PB20 sobre rastreles y PET (130 mm) por celda; se recorta contra muros y envolvente
    if (sueloT) niveles.forEach(nv => (nv === 0 ? d.celdas : [...S1].filter(k => !huecosF.has(k))).forEach(k => { const [i, j] = k.split(',').map(Number); const y0 = nv === 0 ? 0 : nv * pitchNivel; add({ tipo: 'SUE', fam: 'envolvente', fase: 7.8, nivel: nv, x: X(i + 0.5), y: y0 + C.SUELO / 2, z: Z(j + 0.5), sx: U - 0.002, sy: C.SUELO, sz: U - 0.002, rot: 0, celda: k, zona: 'suelo' }); }));

    const areaUtil = (d.celdas.length + (niveles.length > 1 ? [...S1].filter(k => !huecosF.has(k)).length : 0)) * U * U;
    const areaTras = d.trasdosado && sis === 'plaex' ? M_sum(piezas.filter(p => p.tipo === 'TRA'), p => p.area) : 0;

    // nudos de enlace bajo muros: placa embebida de fábrica enrasada
    const apoyadas = piezas.filter(p => p.tipo === 'J-01' || p.tipo === 'R-01' || p.tipo === 'TRK' && p.base).map(p => ({ b: C.caja(p), nivel: p.nivel }));
    let embebidas = 0;
    piezas.filter(p => p.tipo === 'UH' || p.tipo === 'PERNO').forEach(p => {
      const b = C.caja(p);
      if (apoyadas.some(q => q.nivel === p.nivel && Math.min(b[3], q.b[3]) - Math.max(b[0], q.b[0]) > 0.001 && Math.min(b[5], q.b[5]) - Math.max(b[2], q.b[2]) > 0.001)) { p.oculto = true; p.embebida = true; if (p.tipo === 'UH') embebidas++; if (p.cara !== 'inferior') p.y -= (p.tipo === 'UH' ? 0.010 : 0.0435); }
    });
    if (embebidas) avisos.push({ sev: 'media', txt: `${embebidas} nudos de enlace quedan bajo un muro: se especifican con placa embebida de fábrica enrasada y tuerca avellanada.` });

    const interf = C.resolverInterferencias(piezas);
    if (interf.rebajes) avisos.push({ sev: 'media', txt: `${interf.rebajes} piezas de enlace quedan bajo el carril de un muro: rebaje en J-01/R-01 o placa UH en cara inferior. Contacto previsto, no colisión.` });
    if (interf.recortes || interf.eliminadas) avisos.push({ sev: 'baja', txt: `Encuentros resueltos: ${interf.recortes} piezas recortadas en esquinas o contra muros y ${interf.eliminadas} retiradas por coincidir con un muro portante.` });
    piezas.filter(p => p.tipo === 'AIS').forEach(p => p.area = p.sx * p.sy);

    // ---------- amueblado (automático o colocado por el usuario) ----------
    let mob = { muebles: [], fallidos: [], choques: [] };
    if (CC.interior && d.amueblar !== false) {
      piezas.filter(p => p.tipo === 'PUE' || (p.tipo === 'DIN' && muros.find(m => m.id === p.muro && m.interior))).forEach(p => { const b = C.caja(p); zonasPuerta.push([b[0] - 0.9, b[1] - 2.3, b[2] - 0.9, b[3] + 0.9, b[4], b[5] + 0.9]); });
      niveles.forEach((nv, k) => {
        const der = ders[k]; if (!der) return;
        const est = der.est.map(e => ({ id: e.id, tipo: e.tipo, nombre: e.nombre, area: e.area, rects: e.rects.map(r => [ox + r[0], oz + r[1], ox + r[2], oz + r[3]]) }));
        const manual = d.muebles ? d.muebles.map((q, idx) => ({ ...q, idx, x: ox + q.x, z: oz + q.z })) : null;
        const r = CC.interior.amueblar({ piezas }, { ySuelo: nv * pitchNivel + (sueloT ? C.SUELO : 0), est, puertasZonas: zonasPuerta, nivel: nv, manual });
        r.muebles.forEach(m => add(m)); mob.muebles.push(...r.muebles); mob.fallidos.push(...r.fallidos.map(f => ({ ...f, nivel: nv }))); mob.choques.push(...r.choques);
      });
      if (mob.fallidos.length) avisos.push({ sev: 'baja', txt: `${mob.fallidos.length} muebles no caben sin interferir (${[...new Set(mob.fallidos.map(f => f.mueble))].slice(0, 4).join(', ')}…): se omiten.` });
      if (mob.choques.length) avisos.push({ sev: 'media', txt: `${mob.choques.length} mueble(s) colocados a mano interfieren: ${mob.choques.slice(0, 3).map(c => c.mueble + ' ' + c.motivo).join('; ')}.` });
    }
    ders.forEach(der => der && der.val.forEach(v => avisos.push({ sev: v.sev, txt: v.txt, cod: v.cod })));

    const bom = {};
    piezas.forEach(p => { if (p.tipo === 'RESTO') return; const key = p.tipo === 'J-cub' ? 'J-cub' : p.tipo; bom[key] = (bom[key] || 0) + 1; });
    const reservas = muros.filter(m => !m.interior).map(m => ({ id: m.id, extremo: m.reservas.length ? Math.max(...m.reservas) / 2 : 0 }));
    const res = {
      d, piezas, muros, huecos, avisos, teselado: tes, bom, corte, nH, hB, Hmuro, pitchNivel, yCub, roofTop, niveles, ejeLuz, luzMax, luzOk, limiteLuz, lineasApoyo,
      dims: { anchoX: (I1 - I0) * U, fondoZ: (J1 - J0) * U, I0, I1, J0, J1, ox, oz },
      area: d.celdas.length * U * U, areaUtil, areaCub, perimetro: M_sum(segs, s => (s.b - s.a) * U),
      areaMuroBruta: M_sum(muros.filter(m => !m.interior), m => (m.Lext || m.L + 2 * dC) * Hmuro), areaHuecos: M_sum(huecos, h => h.area),
      areaTras, mTabique, sRastrel, reservas, inset, dC, tPiel, eA, cam, segs, cim, yTerreno: cim.yTerreno, estancias: der0 ? der0.est : [], ders, mobiliario: mob,
      sistema: sis, acero: estr, acero1: estr1, tW, mont, tbA, cubT, forT, losaMet, losaClt, cantoJM, cantoJC, sueloT,
      nCuerpos, parcial, celdas1: [...S1], huecosF: [...huecosF], volado, terrCel, terrazas, escaleras, barandillaHueco, portico, exteriores, matExt: MX, cubInclinada
    };
    res.areaMuroNeta = res.areaMuroBruta - res.areaHuecos;
    return res;
  };

  function M_sum(a, f) { return a.reduce((s, x) => s + f(x), 0); }

  /* ---------- Modulación iSLAB ↔ PLAEX (tabla de Astra-02 generalizada) ---------- */
  C.modulacion = function (L, W = 0.4064) {
    const N = Math.floor(L / W + 1e-9);
    return [-1, 0, 1].map(k => ({ N: N + k, largo: (N + k) * W, saldo: L - (N + k) * W, extremo: (L - (N + k) * W) / 2 }));
  };
  C.mcmTramas = () => { // menor longitud en que coinciden 750 y 203,2 (en décimas de mm)
    const a = 7500, b = 2032; const g = (x, y) => y ? g(y, x % y) : x; return a / g(a, b) * b / 10000; // m
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
