/* Robótica de montaje simulada (no controla ningún equipo).
   - U01: interferencia de la pinza con el arranque (fórmulas de Astra-02 / ruta.js reimplementadas)
   - Monte Carlo de inserción de la pinza doble cilindro (modelo de la plataforma PLAEX)
   - Obra como sitio físico: rejilla de ocupación 0,1 m, transformada de distancias, A* con obstáculos dinámicos
   - Simulación multi-robot por eventos discretos (R-COL, R-GRU, transpaletas), dependencias geométricas entre hiladas,
     regla de levante de 24", reintentos según la pinza, palés y reposición
   - Red A (secuenciación) y red B (inserción) entrenadas por neuroevolución */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const R = CC.robotica = {};
  const M = CC.mat, D = CC.datos;

  /* ---------- U01: interferencia del útil en el arranque ---------- */
  R.u01 = function ({ pinza = 'doble', bloque = 'A1', obstaculo = 180, techo = 700, margen = 5, exterior = 1800, desfase = 0, cadMedida = false, x0 = -2641.6, L = 6000 }) {
    const alto = bloque === 'A1' ? 101.6 : 203.2, out = { pinza, alto };
    if (pinza === 'doble') {
      const pen = cadMedida ? 368.6538 : 320;
      out.distancia = alto - pen; out.ok = out.distancia >= margen;
      out.motivo = out.ok ? 'Holgura suficiente' : `Los tubos invaden el apoyo ${M.fmt(-out.distancia, 1)} mm bajo el plano de asiento (descenso ${M.fmt(pen, 2)} mm − altura ${M.fmt(alto, 1)} mm). Sobre carril cerrado el núcleo no es pasante.`;
      out.ruta = [[0, 390 + alto], [desfase, alto], [desfase, alto - pen]];
    } else if (pinza === 'recta') {
      out.distancia = 60 - obstaculo; out.ok = out.distancia >= margen;
      out.motivo = out.ok ? 'Paso libre' : `Trayectoria lateral recta: la base del bloque viaja a 60 mm y la barrera llega a ${obstaculo} mm → ${M.fmt(out.distancia, 1)} mm.`;
      out.ruta = [[-1400, 60], [0, 60]];
    } else { // elevada con pinza lateral conceptual
      const minimo = Math.max(60, obstaculo + margen), maximo = techo - alto - 80 - margen;
      const paso = Math.max(minimo, Math.min(maximo, Math.max(60, obstaculo + margen + 10)));
      const techoPuente = paso + alto + 80;
      const hol = paso - obstaculo, inter = techoPuente - techo;
      out.paso = paso; out.distancia = Math.min(hol, techo - techoPuente);
      out.ok = hol >= margen && techoPuente <= techo;
      out.motivo = !out.ok && techoPuente > techo ? `Techo: el puente llega a ${M.fmt(techoPuente, 1)} mm frente a ${techo} mm → interferencia ${M.fmt(inter, 1)} mm.` : out.ok ? `Ruta elevada con ${M.fmt(hol, 1)} mm sobre la barrera.` : `Holgura ${M.fmt(hol, 1)} mm < margen ${margen} mm.`;
      out.ruta = [[-1400, 60], [-1400, paso], [-460, paso], [0, paso], [0, 0]];
      out.corredor = { requerido: Math.max(0, 1750 - (x0 + L / 2)), exterior, libre: exterior - Math.max(0, 1750 - (x0 + L / 2)) };
      if (out.corredor.libre < 0) { out.ok = false; out.motivo += ` Corredor exterior insuficiente: exige ${M.fmt(out.corredor.requerido, 1)} mm y hay ${exterior} mm.`; }
      out.apertura = { holgura: 180 - (111.6 + 30 + 10), nota: 'Mordazas de 230 × alto × 20 a ±(111,6 + 30): cara exterior a 151,6 frente a pared interior a 180 → 28,4 mm' };
    }
    out.asiento = { borde: (506.4 - 406.4) / 2 - Math.abs(desfase), ok: Math.abs(desfase) <= 3 };
    return out;
  };

  /* ---------- Monte Carlo de inserción (modelo de la plataforma PLAEX, reimplementado) ---------- */
  R.INS = { sigPos: 4, sigRot: 1.5, obs: 1.0, obsRot: 0.35, act: 0.3, clr: 1.0, tolRot: 0.6, capt: 22 };
  R.bajada = function (rnd, tipo, sigma = R.INS.sigPos) {
    const P = D.PINZAS[tipo] || D.PINZAS.doble, I = R.INS;
    let ex = rnd.normal(0, sigma), ey = rnd.normal(0, sigma), et = rnd.normal(0, I.sigRot);
    // corrección por visión: se resta la observación ruidosa
    ex -= ex + rnd.normal(0, I.obs); ey -= ey + rnd.normal(0, I.obs); et -= et + rnd.normal(0, I.obsRot);
    ex += rnd.normal(0, P.sigAct); ey += rnd.normal(0, P.sigAct); et += rnd.normal(0, P.sigRot || 0.0001);
    if (P.referenciador) { ey = rnd.normal(0, 0.25); et = rnd.normal(0, 0.12); }
    if (P.embocador && Math.hypot(ex, ey) < I.capt) { ex = rnd.normal(0, 0.3); ey = rnd.normal(0, 0.3); et = rnd.normal(0, 0.15); }
    const ok = Math.abs(ex) < I.clr && Math.abs(ey) < I.clr && Math.abs(et) < I.tolRot;
    return { ex, ey, et, ok };
  };
  R.tasaPinza = function (tipo, n = 3000, seed = 7, sigma) {
    const rnd = M.rng(seed), m = []; let ok = 0;
    for (let i = 0; i < n; i++) { const b = R.bajada(rnd, tipo, sigma); if (b.ok) ok++; if (i < 600) m.push(b); }
    const Pz = D.PINZAS[tipo]; const rate = Pz && Pz.tasaFija != null ? Pz.tasaFija : ok / n;
    return { tipo, rate, skill: Math.min(0.995, 1 - (1 - rate) * 0.25), muestras: m };
  };
  R.barridoSigma = (tipo) => [1, 2, 4, 6, 8, 12, 16, 20, 24].map(s => ({ s, rate: R.tasaPinza(tipo, 1200, 3, s).rate }));

  /* ---------- Tolerancias acumuladas (Monte Carlo de lote) ---------- */
  R.toleranciaMuro = function ({ n = 2000, hiladas = 24, sigH = 0.25, sigL = 0.3, bloques = 14, sigJunta = 0.4, seed = 5 }) {
    const rnd = M.rng(seed), alturas = [], largos = [];
    for (let k = 0; k < n; k++) {
      let h = 0; for (let c = 0; c < hiladas; c++) h += rnd.normal(0, sigH);
      let l = 0; for (let b = 0; b < bloques; b++) l += rnd.normal(0, sigL) + Math.abs(rnd.normal(0, sigJunta)) * 0.5;
      alturas.push(h); largos.push(l);
    }
    return { alturas, largos, p95H: M.quantile(alturas.map(Math.abs), 0.95), p95L: M.quantile(largos, 0.95), mediaL: M.mean(largos), sigmaH: M.std(alturas), teoricaH: sigH * Math.sqrt(hiladas) };
  };

  /* ---------- Obra completa: agentes, herramientas, dependencias de apoyo y comprobación de barridos ----------
     Agentes: R-COL (pinza, ventosa; 35 kg; alcance vertical 3,0 m desde la cota del terreno; trabaja solo desde el exterior),
     R-GRU (pinza, ventosa, gancho; 300 kg; 8 m), grúa autopropulsada (placas iSLAB y dados) y equipos de operarios.
     Cada pieza depende de las que la sostienen (apoyo geométrico más alto por debajo, hasta 0,10 m de holgura de detalle)
     y de hitos lógicos (muro terminado → aislamiento → rastreles → carpintería → piel; cubierta cerrada → interior). */
  R.CELDA = 0.1;
  R.HERR = { pinza: { nombre: 'Pinza doble cilindro', kg: 9.9 }, ventosa: { nombre: 'Ventosa de vacío', kg: 6 }, gancho: { nombre: 'Cruz de izado / gancho', kg: 15 } };
  R.CAMBIO_HERR = 45; // s
  R.GRUA = { nombre: 'Grúa autopropulsada (externa)', carga: 25000, alcance: 20 };
  R.BLOQUES = ['A1', 'A2', 'A2D', 'C1', 'C2', 'RC1', 'RC2', 'REJ'];
  R.MANUALES = ['PLB', 'PBI', 'REC', 'VIE', 'ARR', 'REM', 'ALB', 'TRA', 'PIN', 'FAL', 'PAR', 'CMB', 'DUR'];
  R.clasificar = function (p) {
    if (p.tipo === 'PANEL') return { herr: 'gancho', modo: 'lateral', familia: 'panel' }; // panel de entramado prefabricado: se desliza bajo la viga desde fuera
    if (p.tipo === 'HEB' || p.tipo === 'VIG') return { herr: 'gancho', modo: 'vertical', familia: 'acero', grua: true };
    if (R.MANUALES.includes(p.tipo)) return { manual: true };
    if (['J-01', 'R-01', 'S-01'].includes(p.tipo) && !p.murete) return { herr: 'ventosa', modo: 'vertical', familia: 'bloque' }; // junta, carril y tapa: ligeros, en la línea del muro (robot 24/7)
    if (R.BLOQUES.includes(p.tipo) || p.tipo === 'DIN') return { herr: 'pinza', modo: 'vertical', familia: 'bloque' };
    if (p.fam === 'pboard') return { herr: 'ventosa', modo: 'lateral', familia: 'tablero' };
    if (p.tipo === 'VEN' || p.tipo === 'PUE') return { herr: 'ventosa', modo: 'lateral', familia: 'carpinteria' };
    if (p.tipo === 'B-01' || p.tipo === 'F-01' || p.tipo === 'J-cub') return { herr: 'gancho', modo: 'vertical', familia: 'casete' };
    if ((p.fam === 'islab' && p.placa) || p.tipo === 'CM') return { herr: 'gancho', modo: 'vertical', familia: 'placa', grua: true };
    return { manual: true };
  };
  R.masaPieza = (p) => { const c = D.comp(p.tipo); if (p.masa) return p.masa; if (c && c.masa != null) return c.fam === 'pboard' || p.fam === 'pboard' ? c.masa * Math.min(1, (p.sx * p.sy) / 2.88) : c.masa; return 20; };
  // duración manual (s) de una pieza para un equipo de 2 personas (◇ estimaciones)
  R.durManual = function (p) {
    const t = p.tipo, V = p.sx * p.sy * p.sz;
    if (t === 'ZAP' || t === 'NIV') return 3600 * (0.5 + V * 1.5);
    if (t === 'RESTO') return 7200;
    if (t === 'J-01' || t === 'R-01') return 90; if (t === 'S-01') return 60; if (t === 'VAR') return 300;
    if (t === 'UH') return 600; if (t === 'PERNO') return 240; if (t === 'ENA') return 1800;
    if (t === 'PLB') return 900; if (t === 'PBI') return 3600 * 0.3 * p.sx * p.sy / 2; if (t === 'TRA') return 3600 * 0.2 * p.sx * p.sy;
    if (t === 'REC' || t === 'VIE') return 900; if (t === 'ARR') return 120 * Math.max(1, p.sx); if (t === 'REM' || t === 'ALB') return 400 * Math.max(1, p.sx / 2);
    if (t === 'AIS') return 3600 * Math.max(0.1, p.sx * p.sy * 0.25 / 2); if (t === 'RAS') return 300;
    if (t === 'TAB') return 3600 * 1.1 * Math.max(p.sx, p.sz) / 2; if (t === 'SUE') return 3600 * 0.25 * p.sx * p.sz;
    if (t === 'PUI') return 1800; if (t === 'MUE') return 1200; if (t === 'MEM') return 3600 * 4;
    if (R.BLOQUES.includes(t)) return 55; if (t === 'DIN') return 900; if (p.fam === 'pboard') return 600;
    if (t === 'VEN' || t === 'PUE') return 3600; if (t === 'B-01' || t === 'F-01') return 900;
    return 600;
  };

  R.prepararObra = function (casa, opc = {}) {
    const cel = R.CELDA, margen = opc.margen || 7.5, yG = casa.yTerreno != null ? casa.yTerreno : -0.18;
    const losas = casa.piezas.filter(p => p.fam === 'islab' && p.nivel === 0 && (p.placa || p.tipo === 'RESTO'));
    const xs = losas.flatMap(p => [p.x - p.sx / 2, p.x + p.sx / 2]), zs = losas.flatMap(p => [p.z - p.sz / 2, p.z + p.sz / 2]);
    const bx0 = Math.min(...xs), bx1 = Math.max(...xs), bz0 = Math.min(...zs), bz1 = Math.max(...zs);
    const x0 = bx0 - margen, x1 = bx1 + margen, z0 = bz0 - margen, z1 = bz1 + margen;
    const W = Math.ceil((x1 - x0) / cel), H = Math.ceil((z1 - z0) / cel);
    const toG = (x, z) => [M.clamp(Math.floor((x - x0) / cel), 0, W - 1), M.clamp(Math.floor((z - z0) / cel), 0, H - 1)];
    const toW = (i, j) => [x0 + (i + 0.5) * cel, z0 + (j + 0.5) * cel];
    // obstáculo: huella de la matriz (los robots de suelo no suben a la losa ni pasan bajo un forjado sanitario)
    const g = M.rejilla(W, H, cel);
    losas.forEach(p => { const [i0, j0] = toG(p.x - p.sx / 2 - 0.03, p.z - p.sz / 2 - 0.03), [i1, j1] = toG(p.x + p.sx / 2 + 0.03, p.z + p.sz / 2 + 0.03); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) g.occ[j * W + i] = 1; });
    // grúa autopropulsada con estabilizadores desplegados (9 × 6,8 m) y zona de acopio: también son obstáculo
    const grua = { x: bx0 - 7.0, z: bz1 + 5.5 }; // suroeste, dejando pasillo libre a los robots junto a la losa
    const rectOcc = (xa, za, xb, zb) => { const [i0, j0] = toG(xa, za), [i1, j1] = toG(xb, zb); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) g.occ[j * W + i] = 1; };
    rectOcc(grua.x - 4.5, grua.z - 3.4, grua.x + 4.5, grua.z + 3.4);
    const dist = M.distancias(g), mapa = { g, dist, cache: new Map(), n: 2 };
    const rRob = Math.ceil(0.48 / cel), rAgv = Math.ceil(0.56 / cel), rGru = Math.ceil(1.25 / cel);
    const park = toG(bx0 - 4.6, (bz0 + bz1) / 2); // fila de aparcamiento fuera del pasillo de estaciones (≥ 2,4 m de la losa)
    const alcanzable = new Uint8Array(W * H); { const q = [park]; alcanzable[park[1] * W + park[0]] = 1; while (q.length) { const [i, j] = q.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue; const k = nj * W + ni; if (alcanzable[k] || dist[k] <= rRob) continue; alcanzable[k] = 1; q.push([ni, nj]); } } }
    // estaciones R-COL: exterior de muros perimetrales de nivel 0, a 0,9 m del eje, cada ~1,4 m
    const estaciones = []; let nEst = 0;
    casa.muros.filter(m => m.nivel === 0 && !m.interior).forEach(m => {
      const lado = m.nn != null ? m.nn : (m.eje === 'x' ? m.n[1] : m.n[0]), pasos = Math.max(1, Math.round((m.b - m.a) / 1.4));
      for (let k = 0; k <= pasos; k++) {
        const s = m.a + 0.3 + (m.b - m.a - 0.6) * k / pasos;
        const sep = 0.9 + Math.max(0, casa.inset - 0.19); // con envolvente gruesa el robot se separa más
        const cx = m.eje === 'x' ? casa.dims.ox + s : casa.dims.ox + m.linea + lado * sep, cz = m.eje === 'x' ? casa.dims.oz + m.linea + lado * sep : casa.dims.oz + s;
        const [i, j] = toG(cx, cz), kk = j * W + i; if (dist[kk] <= rRob || !alcanzable[kk]) continue;
        const tx = m.eje === 'x' ? cx : cx - lado * 0.3, tz = m.eje === 'x' ? cz - lado * 0.3 : cz;
        const px = m.eje === 'x' ? cx : cx + lado * 1.1, pz = m.eje === 'x' ? cz + lado * 1.1 : cz;
        estaciones.push({ id: nEst++, tipo: 'R-COL', fase: 2, muro: m.id, lado, x: cx, z: cz, tx, tz, px, pz, yaw: Math.atan2(-(tz - cz), tx - cx), tareas: [] });
      }
    });
    // estaciones R-GRU: anillo a 2,6 m de la losa (medios de lado y esquinas)
    const gruEst = [];
    const ax = [bx0 - 2.6, (bx0 + bx1) / 2, bx1 + 2.6], az = [bz0 - 2.6, (bz0 + bz1) / 2, bz1 + 2.6];
    ax.forEach((x, a) => az.forEach((z, b) => { if (a === 1 && b === 1) return; const [i, j] = toG(x, z), kk = j * W + i; if (dist[kk] <= rGru || !alcanzable[kk]) return; gruEst.push({ id: nEst++, tipo: 'R-GRU', x, z, tx: x, tz: z, px: x + (a === 0 ? -1.6 : a === 2 ? 1.6 : 0), pz: z + (b === 0 ? -1.6 : b === 2 ? 1.6 : 0) || z - 1.6, yaw: 0, tareas: [] }); }));
    const deposito = { x: bx0 - 5.6, z: bz0 - 2.2 }; // acopio al noroeste, lejos de la grúa (suroeste) y del aparcamiento (oeste)
    // tareas: todas las piezas (las ocultas por embebidas también se instalan)
    // piezas sueltas y paneles prefabricados (todas las piezas de un mismo kit se izan juntas)
    const AC = CC.acero, mtKg = AC ? (AC.MONTANTES[Math.round((casa.mont || 0.2) * 1000)] || AC.MONTANTES[200]).kg : 4;
    const masaGeo = (q) => q.tipo === 'STU' ? q.sy * mtKg : q.tipo === 'TRK' ? q.sx * mtKg * 0.8 : q.tipo === 'CAB' ? q.sx * 2 * mtKg : q.tipo === 'AIC' ? q.sx * q.sy * q.sz * 20 : (q.tipo === 'PBE' || q.tipo === 'PBI') ? q.sx * q.sy * q.sz * 950 : R.masaPieza(q);
    const kits = new Map(), unidades = [];
    casa.piezas.forEach(p => { if (p.kit) (kits.get(p.kit) || kits.set(p.kit, []).get(p.kit)).push(p); else unidades.push({ p, ps: [p], b: CC.casa.caja(p), masa: R.masaPieza(p) }); });
    kits.forEach((ps, id) => {
      const bs = ps.map(CC.casa.caja), b = [0, 1, 2].map(i => Math.min(...bs.map(q => q[i]))).concat([3, 4, 5].map(i => Math.max(...bs.map(q => q[i]))));
      const p0 = ps[0], rot = p0.rot || 0, giro = Math.abs(Math.sin(rot)) > 0.5;
      const p = { tipo: 'PANEL', kit: id, fam: 'kit', fase: Math.min(...ps.map(q => q.fase)), nivel: p0.nivel, muro: p0.muro, n: p0.n, rot,
        x: (b[0] + b[3]) / 2, y: (b[1] + b[4]) / 2, z: (b[2] + b[5]) / 2, sx: giro ? b[5] - b[2] : b[3] - b[0], sy: b[4] - b[1], sz: giro ? b[3] - b[0] : b[5] - b[2], piezas: ps.length };
      unidades.push({ p, ps, b, masa: M.sum(ps, masaGeo) });
    });
    const tareas = unidades.map((u, k) => {
      const p = u.p, cl = R.clasificar(p), b = u.b;
      return { k, n: p.n, ns: u.ps.map(q => q.n), bs: u.ps.length > 1 ? u.ps.map(q => CC.casa.caja(q)) : [b], ps: u.ps, p, tipo: p.tipo, muro: p.muro, nivel: p.nivel, hilada: p.hilada ?? 0, x: p.x, y: p.y, z: p.z, b, cl, masa: u.masa, deps: [], hijos: [], est: [], gru: [], base: b[1], top: b[4] };
    });
    // apoyo geométrico: las piezas más altas por debajo que solapan en planta (holgura ≤ 0,10 m)
    const idx = new Map(), cl = 0.5, claves = (b) => { const o = []; for (let i = Math.floor(b[0] / cl); i <= Math.floor(b[3] / cl); i++) for (let j = Math.floor(b[2] / cl); j <= Math.floor(b[5] / cl); j++) o.push(i + ',' + j); return o; };
    const exentas = new Set(['MEM', 'VAR']);
    tareas.forEach(t => { if (!exentas.has(t.tipo)) claves(t.b).forEach(c => (idx.get(c) || idx.set(c, []).get(c)).push(t)); });
    tareas.forEach(t => {
      if (exentas.has(t.tipo)) return;
      const cand = new Set(); claves(t.b).forEach(c => (idx.get(c) || []).forEach(u => cand.add(u)));
      let topMax = -Infinity; const bajo = [];
      const estructural = (x) => CC.casa.PRIO(x.tipo) >= 8 || x.p.fam === 'cim' || x.p.fam === 'union';
      const tEst = estructural(t);
      const acabado = (x) => R.MANUALES.includes(x.tipo);
      cand.forEach(u => { if (u === t || u.top > t.base + 0.003 || (!tEst && u.top < t.base - 0.10)) return; if (tEst && !estructural(u)) return; if (acabado(u) && !acabado(t)) return; /* un acabado no sostiene piezas principales */ /* lo estructural no apoya en carpintería, envolvente ni tabiques */ const ox = Math.min(t.b[3], u.b[3]) - Math.max(t.b[0], u.b[0]), oz = Math.min(t.b[5], u.b[5]) - Math.max(t.b[2], u.b[2]); if (ox > 0.002 && oz > 0.002) { bajo.push(u); topMax = Math.max(topMax, u.top); } });
      if (!bajo.length && t.base > yG + 0.02) { // sin apoyo en la holgura: la pieza más alta debajo en su vertical (nada queda flotando)
        let mejor = null; cand.forEach(u => { if (u === t || u.top > t.base + 0.003 || (acabado(u) && !acabado(t))) return; const ox = Math.min(t.b[3], u.b[3]) - Math.max(t.b[0], u.b[0]), oz = Math.min(t.b[5], u.b[5]) - Math.max(t.b[2], u.b[2]); if (ox > 0.002 && oz > 0.002 && (!mejor || u.top > mejor.top)) mejor = u; });
        if (mejor) bajo.push(mejor);
      }
      bajo.forEach(u => { t.deps.push(u.k); u.hijos.push(t.k); }); // todo lo que la sostiene dentro de la holgura de detalle (p. ej. placa sobre placas UH y enanos)
    });
    // hitos lógicos
    const porTipo = (f) => tareas.filter(f).map(t => t.k);
    const muroHito = {}; tareas.forEach(t => { if (t.muro && (R.BLOQUES.includes(t.tipo) || t.tipo === 'DIN' || t.tipo === 'S-01') && !t.p.murete) (muroHito[t.muro] = muroHito[t.muro] || []).push(t.k); });
    const add = (t, ks) => ks.forEach(k => { if (k !== t.k && !t.deps.includes(k)) { t.deps.push(k); tareas[k].hijos.push(t.k); } });
    const nivSup = Math.max(...tareas.map(t => t.nivel));
    const techo = porTipo(t => t.p.fase === 7);
    // D-constructiOn: los exteriores (tarimas, porches, pérgolas, celosías, barandillas de terraza) van después de cerrar la fachada
    // cercana, que se monta desde fuera; las escaleras, después del forjado que las recibe
    const fachada = tareas.filter(u => (u.p.fam === 'pboard' && u.p.zona !== 'interior' && !R.MANUALES.includes(u.tipo)) || ['VEN', 'PUE', 'RAS', 'AIS', 'PANEL'].includes(u.tipo));
    const exterior = (u) => u.p.extId != null || u.p.terraza || (u.p.fam === 'exterior' && !u.p.hueco) || (['POS', 'VPR'].includes(u.tipo) && !u.p.portico);
    const forjadoKs = porTipo(u => u.p.fase === 3.5);
    tareas.forEach(t => {
      if (exterior(t) && t.tipo !== 'REM' && t.tipo !== 'ALB') add(t, fachada.filter(u => u.nivel === t.nivel && Math.max(u.b[0] - t.b[3], t.b[0] - u.b[3], 0) < 2.5 && Math.max(u.b[2] - t.b[5], t.b[2] - u.b[5], 0) < 2.5).map(u => u.k));
      if (t.p.fam === 'escalera' || (t.tipo === 'BAR' && t.p.hueco)) add(t, forjadoKs);
      // remate y albardilla: después de la piel que queda debajo (la piel entra en lateral desde fuera)
      if (t.tipo === 'REM' || t.tipo === 'ALB') add(t, fachada.filter(u => u.p.fam === 'pboard' && !R.MANUALES.includes(u.tipo) && u.b[4] > t.b[1] - 0.6 && Math.max(u.b[0] - t.b[3], t.b[0] - u.b[3], 0) < 0.6 && Math.max(u.b[2] - t.b[5], t.b[2] - u.b[5], 0) < 0.6).map(u => u.k));
    });
    // esquinas cóncavas: una pieza de piel cuyo pasillo de entrada (1 m hacia fuera) atraviesa la piel del muro perpendicular va antes que ella
    const nnMuro = new Map((casa.muros || []).filter(m => !m.interior).map(m => [m.id, { nn: m.nn, eje: m.eje }]));
    const pieles = tareas.filter(u => u.p.fam === 'pboard' && !R.MANUALES.includes(u.tipo) && nnMuro.has(u.muro));
    pieles.forEach(t => { const mm = nnMuro.get(t.muro), b = t.b, c = mm.eje === 'x' ? (mm.nn > 0 ? [b[0], b[1], b[5], b[3], b[4], b[5] + 1] : [b[0], b[1], b[2] - 1, b[3], b[4], b[2]]) : (mm.nn > 0 ? [b[3], b[1], b[2], b[3] + 1, b[4], b[5]] : [b[0] - 1, b[1], b[2], b[0], b[4], b[5]]);
      pieles.forEach(u => { if (u === t || u.muro === t.muro || u.nivel !== t.nivel) return; if (CC.casa.solape(c, u.b, 0.001) && !t.deps.includes(u.k)) add(u, [t.k]); }); });
    tareas.forEach(t => {
      const m = t.muro, h = muroHito[m] || [];
      if (t.tipo === 'VAR' && !t.p.murete) add(t, h);
      if (t.tipo === 'VAR' && t.p.murete) add(t, porTipo(u => u.muro === m && u.p.murete && u.tipo !== 'VAR'));
      if (t.tipo === 'AIS') add(t, h.concat(porTipo(u => u.tipo === 'VAR' && u.muro === m)));
      if (t.tipo === 'RAS') add(t, porTipo(u => u.tipo === 'AIS' && u.muro === m));
      // la carpintería entra en lateral: aislamiento y rastreles a menos de 1 m de un hueco (también en el muro de esquina) van después
      if (t.tipo === 'AIS' || t.tipo === 'RAS') add(t, porTipo(u => (u.tipo === 'VEN' || u.tipo === 'PUE') && u.nivel === t.nivel && Math.max(u.b[0] - t.b[3], t.b[0] - u.b[3], 0) < 1 && Math.max(u.b[2] - t.b[5], t.b[2] - u.b[5], 0) < 1));
      if (t.tipo === 'VEN' || t.tipo === 'PUE') add(t, h);
      if (t.p.fam === 'pboard' && !R.MANUALES.includes(t.tipo)) add(t, porTipo(u => (u.tipo === 'RAS' || u.tipo === 'VEN' || u.tipo === 'PUE') && u.muro === m));
      if (t.tipo === 'REC') add(t, porTipo(u => (u.tipo === 'VEN' || u.tipo === 'PUE') && u.muro === m));
      // sistema ligero: carpintería, recercados, arranque y tablero interior van después del panel de su muro
      if (m && ['VEN', 'PUE', 'VIE', 'REC', 'ARR', 'PBI'].includes(t.tipo)) add(t, porTipo(u => u.tipo === 'PANEL' && u.muro === m));
      if (t.tipo === 'REM' || t.tipo === 'ALB') add(t, techo);
      if (t.tipo === 'PANEL') { const bb = t.b; add(t, porTipo(u => (u.tipo === 'HEB' || u.tipo === 'VIG') && u.nivel === t.nivel && u.b[0] < bb[3] + 0.3 && u.b[3] > bb[0] - 0.3 && u.b[2] < bb[5] + 0.3 && u.b[5] > bb[2] - 0.3)); } // primero el pórtico, luego el panel bajo la viga
      if (t.p.fase === 7) add(t, porTipo(u => u.tipo === 'S-01' && u.nivel === nivSup - 1 + (u.nivel === nivSup ? 0 : 0)));
      if (t.tipo === 'MEM') add(t, techo);
      if (['TAB', 'SUE', 'PUI'].includes(t.tipo)) add(t, porTipo(u => u.tipo === 'MEM'));
      if (t.tipo === 'MUE') add(t, porTipo(u => u.tipo === 'TAB' || u.tipo === 'PUI' || u.tipo === 'SUE'));
      if (t.p.fase === 3.5) add(t, porTipo(u => u.nivel === 0 && (u.tipo === 'S-01' || u.tipo === 'VAR') && !u.p.murete));
      // varillas: después de todo bloque que atraviesan (también los del muro o murete perpendicular en los encuentros)
      if (t.tipo === 'VAR') { const cs = new Set(); claves(t.b).forEach(c => (idx.get(c) || []).forEach(u => cs.add(u))); add(t, [...cs].filter(u => (R.BLOQUES.includes(u.tipo) || u.tipo === 'DIN' || u.tipo === 'S-01') && u.base < t.top - 0.001 && u.top > t.base + 0.001 && Math.min(t.b[3], u.b[3]) - Math.max(t.b[0], u.b[0]) > 0.001 && Math.min(t.b[5], u.b[5]) - Math.max(t.b[2], u.b[2]) > 0.001).map(u => u.k)); }
      // pernos y placas de unión vistas o embebidas en cara superior: después de las placas que cosen
      if ((t.tipo === 'PERNO' || t.tipo === 'UH') && t.p.cara !== 'inferior') { const cs = new Set(); claves(t.b).forEach(c => (idx.get(c) || []).forEach(u => cs.add(u))); add(t, [...cs].filter(u => u.p.placa && u.nivel === t.nivel && u.base < t.top && u.top > t.base - 0.05).map(u => u.k)); }
      t.curado = t.deps.some(d => tareas[d].tipo === 'ZAP' || tareas[d].tipo === 'NIV');
    });
    // camino libre: lo que invade el pasillo de aproximación lateral de una pieza se coloca después de ella (p. ej. piel en esquina cóncava)
    const alcanza = (desde, hasta) => { const vis = new Set(), pila = [desde]; while (pila.length) { const k = pila.pop(); if (k === hasta) return true; if (vis.has(k)) continue; vis.add(k); if (vis.size > 4000) return true; tareas[k].deps.forEach(d => pila.push(d)); } return false; };
    tareas.forEach(t => {
      const lateral = t.cl.modo === 'lateral' || t.p.fam === 'pboard'; if (!lateral || !t.muro) return;
      const m = casa.muros.find(w => w.id === t.muro); if (!m || m.interior) return; const nx = m.eje === 'x' ? 0 : (m.nn ?? m.n[0]), nz = m.eje === 'x' ? (m.nn ?? m.n[1]) : 0;
      t.bs.forEach(b => {
        const e = 0.004, cj = [Math.min(b[0], b[0] + nx * 0.6) + e, b[1] + e, Math.min(b[2], b[2] + nz * 0.6) + e, Math.max(b[3], b[3] + nx * 0.6) - e, b[4] - e, Math.max(b[5], b[5] + nz * 0.6) - e];
        const cs = new Set(); claves(cj).forEach(c => (idx.get(c) || []).forEach(u => cs.add(u)));
        cs.forEach(u => { if (u === t || u.deps.includes(t.k) || !u.bs.some(bu => CC.casa.solape(cj, bu, 0.003) && !CC.casa.contactoPrevisto(t.p, u.p))) return; if (alcanza(t.k, u.k)) return; add(u, [t.k]); });
      });
    });
    // asignación a estaciones (alcance horizontal y vertical, carga útil con herramienta)
    const RC = D.ROBOTS['R-COL'], RG = D.ROBOTS['R-GRU'];
    const porId = {}; estaciones.concat(gruEst).forEach(e => porId[e.id] = e);
    tareas.forEach(t => {
      if (t.cl.manual || t.cl.grua) return;
      const carga = t.masa + R.HERR[t.cl.herr].kg, alto = t.top + (t.cl.modo === 'lateral' ? 0.15 : 0.25) - yG;
      if (t.nivel === 0 && !t.p.murete && t.cl.herr !== 'gancho' && carga <= RC.carga && alto <= RC.alcanceZ)
        t.est = estaciones.filter(e => Math.hypot(t.x - e.tx, t.z - e.tz) <= RC.alcanceH + (t.cl.modo === 'lateral' ? 0.15 : 0)).sort((a, b) => Math.hypot(t.x - a.tx, t.z - a.tz) - Math.hypot(t.x - b.tx, t.z - b.tz)).map(e => e.id);
      if (carga <= RG.carga && alto <= RG.alcanceZ) t.gru = gruEst.filter(e => Math.hypot(t.x - e.x, t.z - e.z) <= RG.alcanceXY).sort((a, b) => Math.hypot(t.x - a.x, t.z - a.z) - Math.hypot(t.x - b.x, t.z - b.z)).map(e => e.id);
    });
    estaciones.concat(gruEst).forEach(e => e.tareas = tareas.filter(t => t.est.includes(e.id) || t.gru.includes(e.id)).map(t => t.k));
    const fases = [{ n: 2, ...mapa, estaciones: estaciones.concat(gruEst), tareas: tareas.map(t => t.k) }];
    return { W, H, cel, toG, toW, bounds: [x0, z0, x1, z1], huella: [bx0, bz0, bx1, bz1], fases, estaciones, gruEst, porId, tareas, grua, park: toW(...park), parkE: toW(...toG(bx1 + 4.6, (bz0 + bz1) / 2)), deposito, rRob, rAgv, rGru, g, dist, yG,
      sinRCOL: tareas.filter(t => !t.cl.manual && !t.cl.grua && !t.est.length).length };
  };

  R.ruta = function (obra, mp, a, b, r, dinamicos) {
    const key = a[0].toFixed(1) + ',' + a[1].toFixed(1) + '>' + b[0].toFixed(1) + ',' + b[1].toFixed(1) + '@' + r;
    const usaDin = dinamicos && dinamicos.length;
    if (!usaDin) { const c = mp.cache.get(key); if (c !== undefined) return c; }
    const s = obra.toG(a[0], a[1]), t = obra.toG(b[0], b[1]);
    let dist = mp.dist;
    if (usaDin) {
      const g2 = { ...mp.g, occ: mp.g.occ.slice() };
      dinamicos.forEach(o => { const [ci, cj] = obra.toG(o.x, o.z), rr = Math.ceil(o.r / obra.cel); for (let dj = -rr; dj <= rr; dj++) for (let di = -rr; di <= rr; di++) { if (di * di + dj * dj > rr * rr) continue; const i = ci + di, j = cj + dj; if (i >= 0 && j >= 0 && i < g2.w && j < g2.h) g2.occ[j * g2.w + i] = 1; } });
      dist = M.distancias(g2);
      [s, t].forEach(([i, j]) => { for (let dj = -r - 1; dj <= r + 1; dj++) for (let di = -r - 1; di <= r + 1; di++) { const ii = i + di, jj = j + dj; if (ii >= 0 && jj >= 0 && ii < g2.w && jj < g2.h) dist[jj * g2.w + ii] = mp.dist[jj * g2.w + ii]; } });
    }
    const res = M.astar(mp.g, s, t, r, dist);
    const out = res ? { pts: res.suave.map(([i, j]) => obra.toW(i, j)), len: 0 } : null;
    if (out) { out.pts[0] = a.slice(); out.pts[out.pts.length - 1] = b.slice(); out.len = M.longitud(out.pts); }
    if (!usaDin) mp.cache.set(key, out);
    return out;
  };

  /* ---------- Rasgos para la red de secuenciación ---------- */
  R.N_RASGOS = 10;
  R.rasgos = function (t, robot, ctx) {
    const colocados = t.deps.length ? t.deps.filter(d => ctx.hecho[d] != null).length / t.deps.length : 1;
    const vecinosHechos = t.hijos.filter(h => ctx.hecho[h] != null).length;
    const dArm = Math.hypot(t.x - robot.tx, t.z - robot.tz);
    let dOtro = 3; ctx.robots.forEach(o => { if (o !== robot && o.est != null) dOtro = Math.min(dOtro, Math.hypot(t.x - o.x, t.z - o.z) / 1.4); });
    const esq = t.p.tipo === 'C1' || t.p.tipo === 'C2' ? 1 : 0;
    return [t.hilada / Math.max(1, ctx.nH), dArm, esq, colocados, Math.min(4, t.hijos.length) / 4, dOtro / 3, vecinosHechos / 2, t.p.tipo === 'DIN' ? 1 : 0, (ctx.pendCapa[t.hilada] || 0) / Math.max(1, ctx.porCapa), 1];
  };

  /* ---------- Simulación de la obra completa por eventos discretos ---------- */
  R.simular = function (casa, opc = {}) {
    const o = Object.assign({ rcol: 3, rgru: 0, agv: 1, operarios: 2, politica: 'hiladas', pinza: 'completa', seed: 1, red: null, levante: 6, maxHiladas: Infinity, obra: null, soloMuros: false, turnos: true, turno: 8, robots247: true }, opc);
    // turnos: el día de obra empieza a las 7:00 (t = 0); operarios y grúa trabajan o.turno horas; los robots, 24/7 si o.robots247
    const DIA = 86400, TURNO = o.turno * 3600;
    const enTurno = (t) => !o.turnos || ((t % DIA) + DIA) % DIA < TURNO - 1;
    const siguienteTurno = (t) => Math.ceil((t + 1e-6) / DIA) * DIA;
    const conTurno = (t0, dur) => { if (!o.turnos) return t0 + dur; let t = t0, q = dur; for (let k = 0; k < 400; k++) { const finT = Math.floor(t / DIA) * DIA + TURNO, disp = finT - t; if (q <= disp + 1e-6) return t + q; q -= Math.max(0, disp); t = siguienteTurno(t); } return t + q; };
    const sujetoATurno = (r) => r.tipo === 'MANUAL' || r.tipo === 'GRUA' || !o.robots247;
    const rnd = M.rng(o.seed * 7919 + 13), T = D.TIEMPOS, RC = D.ROBOTS['R-COL'], RG = D.ROBOTS['R-GRU'];
    const obra = o.obra || R.prepararObra(casa), yG = obra.yG;
    const skill = R.tasaPinza(o.pinza, 1500, 7).skill, clamp = (D.PINZAS[o.pinza] || {}).clamp || 0;
    const muroObj = (t) => R.BLOQUES.includes(t.tipo) || ['DIN', 'J-01', 'R-01', 'S-01', 'VAR'].includes(t.tipo) || t.p.fase <= 0.25 || t.p.fase === 3.5;
    const tareasAll = obra.tareas.filter(t => t.hilada < o.maxHiladas || !R.BLOQUES.includes(t.tipo)).filter(t => !o.soloMuros || muroObj(t));
    const activas = new Set(tareasAll.map(t => t.k));
    const hecho = {}, eventos = [], agvViajes = [], barridos = [];
    const nH = Math.max(1, ...tareasAll.filter(t => R.BLOQUES.includes(t.tipo)).map(t => t.hilada + 1));
    const pendCapa = {}; tareasAll.forEach(t => { if (R.BLOQUES.includes(t.tipo)) pendCapa[t.hilada] = (pendCapa[t.hilada] || 0) + 1; });
    const porCapa = Object.values(pendCapa).reduce((a, b) => a + b, 0) / nH;
    const minPend = {};
    const recalc = (eid) => { let m = Infinity; for (const k of obra.porId[eid].tareas) { const t = obra.tareas[k]; if (activas.has(k) && !(k in hecho) && R.BLOQUES.includes(t.tipo) && t.est.includes(eid) && t.hilada < m) m = t.hilada; } minPend[eid] = m; };
    obra.estaciones.forEach(e => recalc(e.id));
    const robots = [];
    const parkPos = (i) => { // aparcamiento repartido oeste / este, en fila a 1,7 m, fuera del pasillo de estaciones
      const este = i % 2 === 1, n = este ? Math.floor(o.rcol / 2) : Math.ceil(o.rcol / 2), k = Math.floor(i / 2), P = este ? obra.parkE : obra.park;
      return [P[0], P[1] + (k - (n - 1) / 2) * 1.7];
    };
    for (let i = 0; i < o.rcol; i++) { const p0 = parkPos(i); robots.push({ id: `R-COL-${i + 1}`, tipo: 'R-COL', spec: RC, t: i * 6, x: p0[0], z: p0[1], est: null, tx: p0[0], tz: p0[1], herr: 'pinza', ocup: 0, mov: 0, km: 0, colocados: 0, ev: [] }); }
    for (let i = 0; i < o.rgru; i++) { const e0 = obra.gruEst[i % Math.max(1, obra.gruEst.length)] || { x: obra.grua.x, z: obra.grua.z, id: null }; robots.push({ id: `R-GRU-${i + 1}`, tipo: 'R-GRU', spec: RG, t: 0, x: e0.x, z: e0.z, est: e0.id, tx: e0.x, tz: e0.z, herr: 'gancho', ocup: 0, mov: 0, km: 0, colocados: 0, ev: [] }); }
    robots.push({ id: 'GRÚA', tipo: 'GRUA', spec: { energiaKW: 0, kPlace: 1 }, t: 0, x: obra.grua.x, z: obra.grua.z, est: 'grua', tx: obra.grua.x, tz: obra.grua.z, herr: 'gancho', ocup: 0, mov: 0, km: 0, colocados: 0, ev: [] });
    for (let i = 0; i < o.operarios; i++) robots.push({ id: `OPERARIOS-${i + 1}`, tipo: 'MANUAL', spec: { energiaKW: 0, kPlace: 1 }, t: 0, x: obra.park[0] - 1, z: obra.park[1] - 3 - i, est: null, tx: 0, tz: 0, ocup: 0, mov: 0, km: 0, colocados: 0, ev: [] });
    robots.forEach(r => r.x0 = [r.x, r.z]);
    const hayRCOL = o.rcol > 0, hayRGRU = o.rgru > 0;
    // quién puede hacer cada tarea
    const puede = (r, t) => {
      if (t.cl.grua) return r.tipo === 'GRUA';
      if (r.tipo === 'GRUA') return t.cl.herr === 'gancho' && (!hayRGRU || t.masa > D.ROBOTS['R-GRU'].carga - R.HERR.gancho.kg || !t.gru.length) && (t.cl.familia === 'casete' || t.cl.familia === 'panel');
      if (r.tipo === 'R-COL') return t.est.length > 0;
      if (r.tipo === 'R-GRU') return t.gru.length > 0 && (!hayRCOL || !t.est.length || t.tipo === 'DIN');
      // operarios: lo manual y lo que ningún robot de la flota puede hacer
      if (t.cl.manual) return true;
      if (t.cl.herr === 'gancho') return false;
      if (t.relevo) return true; // ningún robot llega: cuadrilla con andamio
      return !(hayRCOL && t.est.length) && !(hayRGRU && t.gru.length);
    };
    const ctx = { hecho, robots, pendCapa, porCapa, nH };
    // contadores de apoyos pendientes: listo(t) en O(1). listoT = instante en que el último apoyo está colocado (+48 h de curado si es hormigón)
    const faltan = new Int32Array(obra.tareas.length), listoT = new Float64Array(obra.tareas.length);
    obra.tareas.forEach(t => { if (activas.has(t.k)) faltan[t.k] = t.deps.reduce((a, d) => a + (activas.has(d) ? 1 : 0), 0); });
    const listo = (t, ahora) => !(t.k in hecho) && faltan[t.k] === 0 && listoT[t.k] <= ahora;
    const levanteOk = (t) => { if (!R.BLOQUES.includes(t.tipo)) return true; let m = Infinity; for (const e of t.est) m = Math.min(m, minPend[e]); return m === Infinity || t.hilada - m <= o.levante; };
    const colocadas = []; // cajas colocadas para la comprobación de barridos (con índice espacial de 0,5 m)
    const HC = new Map(), cl5 = 0.5, clavesC = (x0, z0, x1, z1) => { const o = []; for (let i = Math.floor(x0 / cl5); i <= Math.floor(x1 / cl5); i++) for (let j = Math.floor(z0 / cl5); j <= Math.floor(z1 / cl5); j++) o.push(i + ',' + j); return o; };
    const cercanas = (x0, z0, x1, z1) => { const set = new Set(); clavesC(x0, z0, x1, z1).forEach(k => (HC.get(k) || []).forEach(c => set.add(c))); return set; };
    const curados = tareasAll.filter(t => t.curado);
    let nHecho = 0; const pl = { n: -1, arr: tareasAll.slice() }, libC = { n: -1, rels: [] };
    const candCache = {};
    const pendLista = () => { if (pl.n !== nHecho) { pl.arr = pl.arr.filter(t => !(t.k in hecho)); pl.n = nHecho; } return pl.arr; };
    // altura segura de traslado: máxima coronación colocada en el pasillo palé → objetivo, más holgura y alto de la carga
    const alturaSegura = (px, pz, t, ahora) => {
      let hmax = Math.max(t.top, yG + 0.6); const ax = Math.min(px, t.x) - 0.35, bx = Math.max(px, t.x) + 0.35, az = Math.min(pz, t.z) - 0.35, bz = Math.max(pz, t.z) + 0.35;
      for (const c of cercanas(ax, az, bx, bz)) { if (c.t > ahora) continue; const b = c.b; if (b[3] < ax || b[0] > bx || b[5] < az || b[2] > bz) continue; hmax = Math.max(hmax, b[4]); }
      return hmax + 0.15 + (t.b[4] - t.b[1]);
    };
    // barrido de bajada vertical (columna sobre la huella) o de aproximación lateral (pasillo exterior) contra lo ya colocado
    const barrido = (t, hs, ahora, modo, normal) => {
      const e = 0.004;
      for (let ib = 0; ib < t.bs.length; ib++) { // un panel se comprueba pieza a pieza (sus huecos dejan pasar pilares y placas base)
        const b = t.bs[ib]; let caja;
        if (modo === 'lateral' && normal) { const [nx, nz] = normal; caja = [Math.min(b[0], b[0] + nx * 0.6) + e, b[1] + e, Math.min(b[2], b[2] + nz * 0.6) + e, Math.max(b[3], b[3] + nx * 0.6) - e, b[4] - e, Math.max(b[5], b[5] + nz * 0.6) - e]; }
        else caja = [b[0] + e, b[1] + e, b[2] + e, b[3] - e, Math.max(hs, b[4]), b[5] - e];
        for (const c of cercanas(caja[0], caja[2], caja[3], caja[5])) { if (c.t > ahora || c.k === t.k) continue; if (CC.casa.solape(caja, c.b, 0.003)) { const u = obra.tareas[c.k]; if (t.deps.includes(c.k) || CC.casa.contactoPrevisto(t.ps[ib] || t.p, c.p || u.p)) continue; barridos.push({ k: t.k, contra: c.k, tipo: t.tipo, contraTipo: u.tipo, t: ahora }); return false; } }
      }
      return true;
    };
    const palEst = {}; let agvLibre = 0, reintentos = 0, rutasFallidas = 0, guard = 0, atasco = 0, relevos = 0;
    const puntuar = (t, r) => {
      if (o.politica === 'aleatoria') return rnd();
      if (o.politica === 'red' && o.red && R.BLOQUES.includes(t.tipo)) return o.red.forward(R.rasgos(t, r, ctx))[0];
      const sd = Math.hypot(t.x - r.tx, t.z - r.tz), fam = R.BLOQUES.includes(t.tipo) ? 0 : 50;
      if (o.politica === 'esquinas') return -fam - 10 * t.hilada + 4 * ((t.p.tipo === 'C1' || t.p.tipo === 'C2') ? 1 : 0) - 0.5 * sd - t.top * 2;
      return -fam - 10 * t.hilada - sd - t.top * 3;
    };
    const hacer = (t, r, ahora, dur, extra = {}) => {
      eventos.push({ robot: r.id, k: t.k, n: t.n, ns: t.ns, t0: ahora, t1: ahora + dur, tries: extra.tries || 1 });
      r.ev.push({ tipo: 'colocar', t0: ahora, t1: ahora + dur, k: t.k, n: t.n, est: r.est, ...extra });
      hecho[t.k] = ahora + dur; nHecho++;
      t.bs.forEach((bx, ib) => { const c = { k: t.k, b: bx, t: ahora + dur, p: t.ps[ib] || t.p }; colocadas.push(c); clavesC(bx[0], bx[2], bx[3], bx[5]).forEach(q => (HC.get(q) || HC.set(q, []).get(q)).push(c)); });
      { const fin = ahora + dur + (t.tipo === 'ZAP' || t.tipo === 'NIV' ? 48 * 3600 : 0); for (const h of t.hijos) { if (!activas.has(h)) continue; if (fin > listoT[h]) listoT[h] = fin; if (--faltan[h] === 0 && obra.tareas[h].curado) { libC.rels.push(listoT[h]); libC.ord = false; } } }

      if (R.BLOQUES.includes(t.tipo)) { pendCapa[t.hilada]--; t.est.forEach(recalc); }
      r.t = ahora + dur; r.ocup += dur; r.colocados++; atasco = 0; sinProgreso = 0;
    };
    const liberacion = (ahora) => { // próximo instante en que una tarea con apoyos terminados queda libre (curado del hormigón)
      if (!libC.ord) { libC.rels.sort((a, b) => a - b); libC.ord = true; }
      const R2 = libC.rels; let lo = 0, hi = R2.length; while (lo < hi) { const mi = (lo + hi) >> 1; if (R2[mi] > ahora + 1e-6) hi = mi; else lo = mi + 1; }
      if (lo < R2.length) return R2[lo];
      return Infinity;
    };
    const esperar = (r, ahora, motivo) => {
      const otros = robots.filter(x => x !== r && x.t > ahora + 1e-9).map(x => x.t);
      let prox = otros.length ? Math.min(...otros) : Infinity;
      const lib = liberacion(ahora); if (lib < prox) prox = lib;
      if (prox === Infinity) { atasco++; prox = ahora + 60; }
      r.ev.push({ tipo: 'espera', t0: ahora, t1: prox, motivo }); r.t = prox;
    };
    const pathsCerca = (A2, B, lim) => { for (let i = 1; i < A2.length; i++) for (let j = 1; j < B.length; j++) if (M.distSegSeg([A2[i - 1][0], 0, A2[i - 1][1]], [A2[i][0], 0, A2[i][1]], [B[j - 1][0], 0, B[j - 1][1]], [B[j][0], 0, B[j][1]]) < lim) return true; return false; };
    const fase = obra.fases[0];
    let pendientes = activas.size;
    let sinProgreso = 0;
    while (pendientes > 0 && guard++ < 400000) {
      if (++sinProgreso > robots.length * 400) atasco = robots.length * 5;
      if (atasco > robots.length * 4) {
        const ahora0 = Math.min(...robots.map(x => x.t));
        const libres = pendLista().filter(t => !(t.k in hecho) && !t.relevo && t.cl.herr !== 'gancho' && listo(t, ahora0 + 1e9));
        if (libres.length) { libres.forEach(t => { t.relevo = true; relevos++; }); atasco = 0; sinProgreso = 0; continue; }
        tareasAll.forEach(t => { if (!(t.k in hecho)) hecho[t.k] = Infinity; }); break;
      }
      const r = robots.reduce((a, b) => (a.t <= b.t ? a : b)), ahora = r.t;
      if (sujetoATurno(r) && !enTurno(ahora)) { const nx = siguienteTurno(ahora); r.ev.push({ tipo: 'espera', t0: ahora, t1: nx, motivo: 'fuera de turno' }); r.t = nx; continue; }
      // candidatos de este agente
      let cand = [];
      if (r.tipo === 'MANUAL' || r.tipo === 'GRUA') {
        // pre-filtro cacheado por tipo de agente: lo que podría hacer en cuanto terminen sus apoyos (cambia solo al colocar o al pasar a relevo)
        const ck = r.tipo + (r.tipo === 'MANUAL' ? '' : r.id); let pc = candCache[ck];
        if (!pc || pc.n !== nHecho + relevos * 1e6) { pc = candCache[ck] = { n: nHecho + relevos * 1e6, arr: pendLista().filter(t => faltan[t.k] === 0 && puede(r, t)) }; }
        cand = pc.arr.filter(t => !(t.k in hecho) && !t.reservada && listo(t, ahora));
      }
      else if (r.est != null && obra.porId[r.est]) cand = obra.porId[r.est].tareas.map(k => obra.tareas[k]).filter(t => activas.has(t.k) && !(t.k in hecho) && puede(r, t) && (r.tipo === 'R-COL' ? t.est.includes(r.est) : t.gru.includes(r.est)) && listo(t, ahora) && levanteOk(t));
      if (cand.length) {
        let t = cand[0], bs = -Infinity; for (const c of cand) { const s = r.tipo === 'MANUAL' || r.tipo === 'GRUA' ? -(c.p.fase || 0) * 100 - c.top * 3 - c.hilada : puntuar(c, r); if (s > bs) { bs = s; t = c; } }
        if (r.tipo === 'MANUAL') { const dur = conTurno(ahora, R.durManual(t.p)) - ahora; hacer(t, r, ahora, dur, { manual: true, trabajo: R.durManual(t.p) }); pendientes--; continue; }
        if (r.tipo === 'GRUA') {
          const area = t.p.sx * t.p.sz, dur = t.cl.familia === 'placa' ? (t.tipo === 'CM' ? 360 : 600 + area * 24) : t.cl.familia === 'acero' ? (t.tipo === 'HEB' ? 900 : 1200) : t.cl.familia === 'panel' ? 1200 : 240;
          const nrm = t.cl.modo === 'lateral' ? (() => { const m = casa.muros.find(w => w.id === t.muro); return m ? (m.eje === 'x' ? [0, m.nn ?? m.n[1]] : [m.nn ?? m.n[0], 0]) : null; })() : null;
          barrido(t, t.top + 1.5, ahora, t.cl.modo, nrm); hacer(t, r, ahora, conTurno(ahora, dur) - ahora, { herr: 'gancho', hs: t.top + 1.5, normal: nrm, trabajo: dur }); pendientes--; continue;
        }
        // robots: herramienta, suministro, altura segura, barrido y tiempo
        const est = obra.porId[r.est];
        let dur = 0;
        if (r.herr !== t.cl.herr) { dur += R.CAMBIO_HERR; r.herr = t.cl.herr; }
        const familia = t.cl.familia;
        if (r.tipo === 'R-COL' && familia !== 'carpinteria') {
          const pal = palEst[r.est] = palEst[r.est] || {};
          if (!(pal[familia] > 0)) {
            const ruta = R.ruta(obra, fase, [obra.deposito.x, obra.deposito.z], [est.px, est.pz], obra.rAgv);
            const ida = ruta ? ruta.len / D.ROBOTS.AGV.v : 40, t0 = Math.max(agvLibre, ahora - ida - 20), llegada = t0 + 20 + ida + 15;
            agvLibre = llegada + ida; agvViajes.push({ t0, t1: llegada, est: r.est, familia, pts: ruta ? ruta.pts : [[obra.deposito.x, obra.deposito.z], [est.px, est.pz]] });
            pal[familia] = familia === 'tablero' ? 30 : 36;
            if (llegada > ahora + 0.01) { r.ev.push({ tipo: 'espera', t0: ahora, t1: llegada, motivo: familia === 'tablero' ? 'palé de tableros' : 'palé de bloques' }); r.t = llegada; atasco = 0; continue; }
          }
          pal[familia]--;
        }
        const px = est ? est.px : r.x, pz = est ? est.pz : r.z;
        const lateral = t.cl.modo === 'lateral';
        const hs = lateral ? Math.max(t.top + 0.05, (() => { const n0 = (() => { const m = casa.muros.find(w => w.id === t.muro); return m ? (m.eje === 'x' ? [0, m.nn ?? m.n[1]] : [m.nn ?? m.n[0], 0]) : [0, 0]; })(); const ap = { ...t, x: t.x + n0[0] * 0.5, z: t.z + n0[1] * 0.5, top: t.top }; return alturaSegura(px, pz, ap, ahora) - (t.b[4] - t.b[1]); })()) : alturaSegura(px, pz, t, ahora);
        const alcanceZ = r.tipo === 'R-COL' ? RC.alcanceZ : RG.alcanceZ;
        if (hs - yG > alcanceZ + 0.05) { if (r.tipo === 'R-COL') { t.est = t.est.filter(e => e !== r.est); recalc(r.est); } else t.gru = t.gru.filter(e => e !== r.est); continue; } // no alcanza con traslado seguro: otra estación o agente
        const normal = t.p.fam === 'pboard' || t.tipo === 'VEN' || t.tipo === 'PUE' || t.tipo === 'PANEL' ? (() => { const m = casa.muros.find(w => w.id === t.muro); return m ? (m.eje === 'x' ? [0, m.nn ?? m.n[1]] : [m.nn ?? m.n[0], 0]) : null; })() : null;
        barrido(t, hs, ahora, t.cl.modo, normal);
        const dPal = Math.hypot(px - r.tx, pz - r.tz), dT = Math.hypot(t.x - r.tx, t.z - r.tz);
        let tries = 1; if (t.cl.herr === 'pinza') { while (rnd() > (t.tipo === 'DIN' ? 0.97 : skill) && tries < 6) tries++; reintentos += tries - 1; }
        const base = t.cl.herr === 'pinza' ? (T.place[t.tipo] || 8) + clamp : t.cl.herr === 'ventosa' ? (familia === 'carpinteria' ? 180 : 28) : 120;
        dur += 2 * T.giro + (dPal + dT) / T.vBrazo + T.pick + (r.tipo === 'R-COL' ? Math.abs(hs - (yG + 0.9)) / T.vColumna : 6) + base * r.spec.kPlace + (tries - 1) * T.retry;
        hacer(t, r, ahora, dur, { tries, herr: t.cl.herr, hs, px, pz, normal });
        pendientes--; continue;
      }
      if (r.tipo === 'MANUAL' || r.tipo === 'GRUA') { esperar(r, ahora, 'sin tarea disponible'); continue; }
      // buscar estación
      const lista = r.tipo === 'R-COL' ? obra.estaciones : obra.gruEst;
      const ocupadas = new Set(robots.filter(x => x !== r && x.tipo === r.tipo).map(x => x.est));
      let mejor = null;
      for (const e of lista) {
        if (ocupadas.has(e.id)) continue;
        if (r.tipo === 'R-COL' && robots.some(x => x !== r && x.tipo === 'R-COL' && x.est != null && Math.hypot(e.x - x.x, e.z - x.z) < 1.5 * RC.R)) continue;
        const ts = []; for (const k of e.tareas) { const t = obra.tareas[k]; if (!activas.has(k) || (k in hecho) || !puede(r, t) || !(r.tipo === 'R-COL' ? t.est.includes(e.id) : t.gru.includes(e.id))) continue; if (listo(t, ahora) && levanteOk(t)) ts.push(t); if (ts.length >= 12) break; }
        if (!ts.length) continue;
        const minz = Math.min(...ts.map(t => t.top)), dd = Math.hypot(e.x - r.x, e.z - r.z);
        let score = -minz * 6 + ts.length * 2 - dd * 1.2 + (e.id === r.est ? 50 : 0);
        if (o.politica === 'red' && o.red && r.tipo === 'R-COL') score = M.mean(ts.slice(0, 4).map(t => o.red.forward(R.rasgos(t, { ...r, tx: e.tx, tz: e.tz }, ctx))[0])) * 10 - dd * 0.5;
        else if (o.politica === 'aleatoria') score = rnd();
        if (!mejor || score > mejor.score) mejor = { e, score };
      }
      let destino = null, aId = null, yawD = 0;
      if (mejor && mejor.e.id === r.est) { esperar(r, ahora, 'sin trabajo disponible'); continue; } // ya está en la mejor estación y no puede colocar: espera, no se mueve en vacío
      if (mejor) { destino = [mejor.e.x, mejor.e.z]; aId = mejor.e.id; yawD = mejor.e.yaw; }
      else if (r.tipo === 'R-COL' && r.est != null) { destino = parkPos(robots.indexOf(r)); aId = null; }
      if (!destino) { esperar(r, ahora, 'sin trabajo disponible'); continue; }
      const otrosR = robots.filter(x => x !== r && (x.tipo === 'R-COL' || x.tipo === 'R-GRU'));
      const din = []; otrosR.forEach(x => { const p = R.posEn(x, ahora); din.push({ x: p.x, z: p.z, r: x.tipo === 'R-GRU' ? 1.4 : 0.6 }); din.push({ x: x.x, z: x.z, r: x.tipo === 'R-GRU' ? 1.4 : 0.6 }); });
      const rad = r.tipo === 'R-GRU' ? obra.rGru : obra.rRob;
      let ruta = R.ruta(obra, fase, [r.x, r.z], destino, rad);
      if (ruta && din.some(dd => ruta.pts.some((p, i) => i > 0 && segDist(ruta.pts[i - 1], p, [dd.x, dd.z]) < dd.r + 0.6))) {
        const alt = R.ruta(obra, fase, [r.x, r.z], destino, rad, din);
        if (alt) ruta = alt;
        else { const prox = Math.min(...otrosR.map(x => x.t).filter(v => v > ahora + 1e-9)); if (isFinite(prox)) { r.ev.push({ tipo: 'espera', t0: ahora, t1: prox, motivo: 'paso ocupado' }); r.t = prox; continue; } }
      }
      if (!ruta) { rutasFallidas++; ruta = { pts: [[r.x, r.z], destino], len: Math.hypot(destino[0] - r.x, destino[1] - r.z) }; }
      const cruce = otrosR.map(x => x.ev.length ? x.ev[x.ev.length - 1] : null).filter(e => e && e.tipo === 'mover' && e.t1 > ahora && pathsCerca(ruta.pts, e.pts, 1.2));
      if (cruce.length) { const hasta = Math.max(...cruce.map(e => e.t1)); r.ev.push({ tipo: 'espera', t0: ahora, t1: hasta, motivo: 'cede el paso' }); r.t = hasta; continue; }
      const dur = (r.est != null ? r.spec.patasArriba : 0) + ruta.len / r.spec.vMover + Math.max(0, ruta.pts.length - 2) * 0.8 + (aId != null ? r.spec.patasAbajo : 0);
      r.ev.push({ tipo: 'mover', t0: ahora, t1: ahora + dur, pts: ruta.pts, de: r.est, a: aId ?? 'park', yaw: yawD, fase: 2, retiro: aId == null });
      r.mov += dur; r.km += ruta.len / 1000; r.x = destino[0]; r.z = destino[1]; r.est = aId; r.t = ahora + dur; atasco = 0;
      if (aId != null) { r.tx = mejor.e.tx; r.tz = mejor.e.tz; r.yaw = yawD; }
    }
    const finitos = Object.values(hecho).filter(isFinite), fin = finitos.length ? Math.max(...finitos) : 0;
    const sinHacer = tareasAll.filter(t => !(t.k in hecho) || hecho[t.k] === Infinity).length;
    const evRob = eventos.filter(e => /^R-/.test(e.robot));
    const finMuro = Math.max(0, ...eventos.filter(e => R.BLOQUES.includes(obra.tareas[e.k].tipo)).map(e => e.t1));
    const ideal = M.sum(evRob, e => (T.place[obra.tareas[e.k].p.tipo] || 8) + T.pick + 2 * T.giro) / Math.max(1, o.rcol + o.rgru);
    const manuales = eventos.filter(e => /^OPERARIOS/.test(e.robot) && R.BLOQUES.includes(obra.tareas[e.k].tipo)).length;
    const nota = Math.round(100 * Math.min(1, ideal / Math.max(finMuro, 1)) * (sinHacer ? 0.5 : 1));
    const fitness = finMuro + 4 * reintentos + 600 * sinHacer + 30 * rutasFallidas + 20 * manuales + 300 * barridos.length;
    robots.forEach(r => { r.util = r.ocup / Math.max(fin, 1); });
    const bloquesRobot = evRob.filter(e => R.BLOQUES.includes(obra.tareas[e.k].tipo)).length;
    const porAgente = {}; eventos.forEach(e => { const a = e.robot.replace(/-\d+$/, ''); porAgente[a] = (porAgente[a] || 0) + 1; });
    return { guard, atasco, relevos, manuales, opc: o, obra, robots, eventos: eventos.sort((a, b) => a.t1 - b.t1), agvViajes, hecho, makespan: fin, finMuro, ideal, nota, fitness, reintentos, rutasFallidas, sinHacer, barridos, porAgente,
      bloquesHora: bloquesRobot / Math.max(finMuro, 1) * 3600, cicloPorRobot: finMuro / Math.max(1, bloquesRobot) * Math.max(1, o.rcol + o.rgru),
      kwh: M.sum(robots, r => (r.ocup + r.mov) / 3600 * (r.spec.energiaKW || 0)), skill, n: tareasAll.length, fasesT: [{ n: 2, t0: 0, t1: fin, tareas: tareasAll.length }] };
    function segDist(a, b, p) { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1e-9; const t = M.clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2, 0, 1); return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dz - p[1]); }
  };

  // Verificación: rutas contra la huella de la losa, separación entre robots, barridos sin choque, orden de apoyos y alcance
  R.verificar = function (sim) {
    const obra = sim.obra, out = { cruzanMuro: 0, minHolgura: Infinity, minEntreRobots: Infinity, muestras: 0, barridos: sim.barridos.length, ordenApoyo: 0, alcance: 0 };
    sim.robots.forEach(r => r.ev.filter(e => e.tipo === 'mover').forEach(e => {
      for (let i = 1; i < e.pts.length; i++) {
        const a = e.pts[i - 1], b = e.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (let s = 0; s <= L; s += 0.05) { const f = L > 1e-9 ? s / L : 0, [ii, jj] = obra.toG(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f), d = obra.dist[jj * obra.W + ii] * obra.cel; out.minHolgura = Math.min(out.minHolgura, d); if (d < 0.05) out.cruzanMuro++; out.muestras++; }
      }
      if (r.tipo === 'R-COL' || r.tipo === 'R-GRU') {}
    }));
    // rutas de la transpaleta (radio 0,56 m) contra el mapa
    out.agv = 0; sim.agvViajes.forEach(v => { for (let i = 1; i < v.pts.length; i++) { const a = v.pts[i - 1], b = v.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s2 = 0.3; s2 <= L - 0.3; s2 += 0.05) { const f = s2 / L, [ii, jj] = obra.toG(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); if (obra.dist[jj * obra.W + ii] * obra.cel < 0.3) out.agv++; } } });
    sim.eventos.forEach(e => { const t = obra.tareas[e.k]; t.deps.forEach(d => { if (sim.hecho[d] > e.t0 + 1e-6) out.ordenApoyo++; }); });
    sim.robots.filter(r => r.tipo === 'R-COL').forEach(r => r.ev.forEach(e => { if (e.tipo === 'colocar' && e.hs - obra.yG > D.ROBOTS['R-COL'].alcanceZ + 0.051) out.alcance++; }));
    const fin = sim.makespan, cols = sim.robots.filter(r => r.tipo === 'R-COL');
    for (let t = 0; t <= fin; t += Math.max(1, fin / 2000)) { const pos = cols.map(r => R.posEn(r, t)); for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) out.minEntreRobots = Math.min(out.minEntreRobots, Math.hypot(pos[i].x - pos[j].x, pos[i].z - pos[j].z)); }
    out.ok = out.cruzanMuro === 0 && out.barridos === 0 && out.ordenApoyo === 0 && out.alcance === 0 && out.agv === 0;
    return out;
  };
  // Posición de un agente en t: posiciones finales acumuladas por evento y búsqueda binaria (O(log n))
  R.posEn = function (r, t) {
    const ev = r.ev, fin = r._fin || (r._fin = []);
    for (let i = fin.length; i < ev.length; i++) {
      const prev = i ? fin[i - 1] : { x: r.x0[0], z: r.x0[1], yaw: 0 }, e = ev[i];
      if (e.tipo === 'mover' && e.pts && e.pts.length) { const a = e.pts[Math.max(0, e.pts.length - 2)], b = e.pts[e.pts.length - 1]; fin.push({ x: b[0], z: b[1], yaw: e.yaw != null ? e.yaw : Math.atan2(-(b[1] - a[1]), b[0] - a[0]) }); }
      else fin.push(prev);
    }
    let lo = 0, hi = ev.length - 1, idx = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (ev[m].t0 <= t) { idx = m; lo = m + 1; } else hi = m - 1; }
    if (idx < 0) return { x: r.x0[0], z: r.x0[1], yaw: 0, ev: null, activo: null };
    const e = ev[idx];
    if (e.tipo === 'mover' && t < e.t1) {
      const u = M.clamp((t - e.t0) / Math.max(1e-6, e.t1 - e.t0), 0, 1), L = M.longitud(e.pts), objetivo = u * L; let acc = 0, x = e.pts[0][0], z = e.pts[0][1], yaw = idx ? fin[idx - 1].yaw : 0;
      for (let i = 1; i < e.pts.length; i++) {
        const seg = Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]);
        if (acc + seg >= objetivo - 1e-9 || i === e.pts.length - 1) { const f = seg ? M.clamp((objetivo - acc) / seg, 0, 1) : 1; x = e.pts[i - 1][0] + (e.pts[i][0] - e.pts[i - 1][0]) * f; z = e.pts[i - 1][1] + (e.pts[i][1] - e.pts[i - 1][1]) * f; if (seg > 1e-6) yaw = Math.atan2(-(e.pts[i][1] - e.pts[i - 1][1]), e.pts[i][0] - e.pts[i - 1][0]); break; }
        acc += seg;
      }
      return { x, z, yaw, ev: e, activo: e };
    }
    const f = fin[idx]; return { x: f.x, z: f.z, yaw: f.yaw, ev: e, activo: t <= e.t1 ? e : null };
  };

  /* ---------- Red A: secuenciación por neuroevolución ---------- */
  R.CAPAS_A = [R.N_RASGOS, 8, 1];
  R.entrenadorA = function (casa, opc = {}) {
    const obra = R.prepararObra(casa);
    const semillas = opc.semillas || [101, 202];
    const base = Object.assign({ rcol: 3, rgru: 0, maxHiladas: opc.maxHiladas || 8, pinza: 'completa', obra, soloMuros: true }, opc.sim || {});
    const ref = {};
    ['hiladas', 'esquinas', 'aleatoria'].forEach(p => ref[p] = M.mean(semillas.map(s => R.simular(casa, { ...base, politica: p, seed: s }).fitness)));
    const ga = M.evolucion({ n: opc.pob || 14, genes: M.MLP.nPesos(R.CAPAS_A), rnd: M.rng(opc.seed || 4), sigma: 0.3, pmut: 0.15,
      fitness: (g) => -M.mean(semillas.map(s => R.simular(casa, { ...base, politica: 'red', red: new M.MLP(R.CAPAS_A, g), seed: s }).fitness)) });
    return { ga, ref, obra, base, semillas };
  };

  /* ---------- Red B: inserción de la cola de milano (episodios de 6 toques) ---------- */
  R.CAPAS_B = [7, 8, 6];
  R.episodio = function (red, rnd, traza) {
    const I = R.INS; let ex = rnd.normal(0, I.sigPos), ey = rnd.normal(0, I.sigPos), et = rnd.normal(0, I.sigRot);
    const pts = traza ? [[ex, ey]] : null; let toques = 0, fx = 0, fy = 0;
    const sg = v => 1.3 / (1 + Math.exp(-v));
    for (let k = 0; k < 6; k++) {
      toques++;
      const ox = ex + rnd.normal(0, I.obs), oy = ey + rnd.normal(0, I.obs), ot = et + rnd.normal(0, I.obsRot);
      let cx, cy, ct, commit;
      if (red) { const y = red.forward([ox / 5, oy / 5, ot / 2, fx, fy, k / 6, 1]); cx = -sg(y[0]) * ox + Math.tanh(y[4]) * 2.5 * 0.2; cy = -sg(y[1]) * oy + Math.tanh(y[5]) * 2.5 * 0.2; ct = -sg(y[2]) * ot; commit = y[3] > 0; }
      else { cx = -ox; cy = -oy; ct = -ot; commit = true; }
      ex += cx + rnd.normal(0, I.act); ey += cy + rnd.normal(0, I.act); et += ct + rnd.normal(0, I.act * 0.3);
      fx = Math.abs(ex) > I.clr ? M.clamp(Math.sign(ex) * (Math.abs(ex) - I.clr) / 3 + rnd.normal(0, 0.05), -1, 1) : rnd.normal(0, 0.05);
      fy = Math.abs(ey) > I.clr ? M.clamp(Math.sign(ey) * (Math.abs(ey) - I.clr) / 3 + rnd.normal(0, 0.05), -1, 1) : rnd.normal(0, 0.05);
      if (pts) pts.push([ex, ey]);
      if (commit) break;
    }
    const err = Math.max(Math.abs(ex) / I.clr, Math.abs(ey) / I.clr, Math.abs(et) / I.tolRot);
    return { ok: err < 1, err, toques, pts };
  };
  R.evaluarB = function (red, n, seed) {
    const rnd = M.rng(seed); let s = 0, ok = 0, tq = 0;
    for (let i = 0; i < n; i++) { const e = R.episodio(red, rnd); ok += e.ok ? 1 : 0; tq += e.toques; s += e.ok ? 1 : 0.6 * Math.max(0, 1 - (e.err - 1) / 6); }
    return { rate: ok / n, shaped: s / n, toques: tq / n };
  };
  R.entrenadorB = function (opc = {}) {
    let gen = 0;
    const ga = M.evolucion({ n: opc.pob || 30, genes: M.MLP.nPesos(R.CAPAS_B), rnd: M.rng(opc.seed || 2), sigma: 0.2, pmut: 0.2,
      fitness: (g) => { const e = R.evaluarB(new M.MLP(R.CAPAS_B, g), 80, 100 + ga_gen()); return e.shaped - 0.015 * e.toques; } });
    function ga_gen() { return ga ? ga.gen : 0; }
    return { ga, lazoAbierto: R.evaluarB(null, 600, 999) };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
