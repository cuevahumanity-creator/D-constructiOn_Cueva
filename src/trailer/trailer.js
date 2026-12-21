/* D-constructiOn · tráiler navegable (CC 3.8).
   Guion en catorce capítulos y cuatro actos (el residuo, la industria, la casa, el ciclo); cada uno es una función determinista del tiempo global (las físicas se hornean al cargar), así
   que el tráiler se puede saltar, rebobinar, pausar y mirar con cámara libre sin perder el estado. Las casas, la obra, los
   robots y los balances salen del núcleo de la plataforma (traductor Nanca → casa.generar → análisis → montaje →
   calendario 4D) en este mismo equipo. Cielo físico, entornos PMREM por ambiente, sombras ajustadas a cada plano. */
(function () {
  'use strict';
  const CC = window.CC, T = window.THREE, V = CC.visor, M = CC.mat, TR = window.TRAILER, N = CC.nanca, FX = TR.fx, OB = TR.obj, $ = (s) => document.querySelector(s);
  const f = (x, d = 0) => M.fmt(x, d), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t;
  const rango = (u, a, b) => cl((u - a) / (b - a)), ease = (x) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const rnd = (() => { let s = 1234567; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e6) / 1e6; }; })();

  // ---------- capítulos ----------
  const CAP = [
    { id: 'apertura', t: 'Hiperconsumo', d: 44 }, { id: 'transformacion', t: 'De cosas a casa', d: 20 }, { id: 'escala', t: 'La casa en residuo', d: 21 },
    { id: 'cgm', t: 'Centro de gestión', d: 62 }, { id: 'tablero', t: 'PLASTICPeople', d: 24 }, { id: 'plaex', t: 'PLAEX', d: 26 }, { id: 'islab', t: 'i-Slab · iPath', d: 24 },
    { id: 'sistema', t: 'Sistema', d: 14 }, { id: 'obra', t: 'Automontaje 24/7', d: 36 }, { id: 'banco', t: 'Banco de materiales', d: 24 }, { id: 'metamorfosis', t: 'Mismas piezas', d: 30 }, { id: 'territorio', t: 'Territorio circular', d: 30 }, { id: 'cierre', t: 'Cierre', d: 12 }];
  const ACTOS = { apertura: 'I · El residuo', escala: 'I · El residuo', transformacion: 'I · El residuo', cgm: 'II · La industria', tablero: 'II · La industria', plaex: 'II · La industria', islab: 'II · La industria',
    sistema: 'III · La casa', obra: 'III · La casa', banco: 'IV · El ciclo', metamorfosis: 'IV · El ciclo', territorio: 'IV · El ciclo', cierre: 'IV · El ciclo' };
  let acc = 0; CAP.forEach((c, i) => { c.a = acc; acc += c.d; c.b = acc; c.i = i; }); const TOTAL = acc;

  // ---------- render ----------
  const lienzo = $('#lienzo');
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping; R.outputColorSpace = T.LinearSRGBColorSpace;
  const PR = Math.min(1.5, window.devicePixelRatio || 1); R.setPixelRatio(1);
  const post = new TR.Post(R);
  const escena = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, 0.1, 2200);
  escena.fog = new T.FogExp2(0x0a1622, 0.012);
  const cielo = FX.cielo(true); escena.add(cielo);
  const hemi = new T.HemisphereLight(0xcfe6ff, 0x1b2228, 0.6); escena.add(hemi);
  const sol = new T.DirectionalLight(0xfff1dc, 2.6); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096);
  Object.assign(sol.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 220 }); sol.shadow.bias = -0.0003; sol.shadow.normalBias = 0.035; escena.add(sol, sol.target);
  // suelos por capítulo (texturas procedurales) sobre una misma losa de terreno
  const SUELOS = { noche: new T.MeshStandardMaterial({ map: OB.tex.asfalto(90), color: 0x6c747a, roughness: 0.95 }), cesped: FX.macro(new T.MeshStandardMaterial({ map: OB.tex.cesped(160), roughness: 0.97, color: 0xa8ab98 }), 0.011),
    tierra: FX.macro(new T.MeshStandardMaterial({ map: OB.tex.tierra(140), roughness: 0.98, color: 0xb9ad9c }), 0.012), taller: new T.MeshStandardMaterial({ map: OB.tex.hormigon(70), roughness: 0.75, color: 0x8b9196 }) };
  const suelo = new T.Mesh(new T.CircleGeometry(420, 96), SUELOS.noche); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -0.62; suelo.receiveShadow = true; escena.add(suelo);
  const MATS = V.materiales();
  const mStd = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6, metalness: 0 }, o));
  const brillo = (c, i = 2) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), toneMapped: false });

  // ---------- acabados minerales (CC 4.1): enfoscado fino blanco, piedra mate clara y tégola; texturas de canvas con relieve ----------
  const ACAB = (() => { const R2 = FX.rng(4711), can = (n, fn) => { const c = document.createElement('canvas'); c.width = c.height = n; fn(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const grano = (x, n, base, amp, densidad, tam) => { x.fillStyle = base; x.fillRect(0, 0, n, n); for (let i = 0; i < densidad; i++) { const v = (R2() - 0.5) * amp; x.fillStyle = v > 0 ? `rgba(255,255,255,${v / 255})` : `rgba(0,0,0,${-v / 255})`; const s2 = 0.6 + R2() * tam; x.fillRect(R2() * n, R2() * n, s2, s2); } };
    const enf = can(512, (x, n) => { grano(x, n, '#ece9e2', 46, 60000, 1.6); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(${R2() < 0.5 ? '255,255,255' : '120,112,100'},0.035)`; x.beginPath(); x.ellipse(R2() * n, R2() * n, 20 + R2() * 70, 8 + R2() * 26, R2() * 3, 0, 7); x.fill(); } });
    const enfB = can(512, (x, n) => grano(x, n, '#808080', 120, 90000, 1.4)); enf.repeat.set(1.5, 1.5); enfB.repeat.set(1.5, 1.5); enfB.colorSpace = T.NoColorSpace;
    const pie = can(512, (x, n) => { grano(x, n, '#d7d2c9', 34, 40000, 2.2); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${R2() < 0.6 ? '150,142,130' : '245,242,236'},${0.25 + R2() * 0.35})`; x.beginPath(); x.arc(R2() * n, R2() * n, 0.6 + R2() * 2.4, 0, 7); x.fill(); } });
    const teg = can(512, (x, n) => { x.fillStyle = '#1e1c1b'; x.fillRect(0, 0, n, n); const fh = n / 8, tw = n / 6;
      for (let f = 0; f < 8; f++) for (let k = -1; k < 7; k++) { const x0 = k * tw + (f % 2) * tw / 2, v = 52 + Math.floor(R2() * 22), tono = R2() < 0.15 ? [v + 18, v + 6, v - 4] : [v, v - 2, v - 4]; x.fillStyle = `rgb(${tono[0]},${tono[1]},${tono[2]})`; x.fillRect(x0 + 1.5, f * fh + 1.5, tw - 3, fh - 4);
        for (let i = 0; i < 90; i++) { const w = (R2() - 0.5) * 40; x.fillStyle = w > 0 ? `rgba(255,255,255,${w / 255})` : `rgba(0,0,0,${-w / 255})`; x.fillRect(x0 + 2 + R2() * (tw - 4), f * fh + 2 + R2() * (fh - 6), 1.2, 1.2); }
        x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(x0 + 1.5, f * fh + fh - 5, tw - 3, 2.5); } });
    teg.repeat.set(4, 4); const tegB = teg.clone(); tegB.colorSpace = T.NoColorSpace; tegB.needsUpdate = true;
    return { enfoscado: new T.MeshStandardMaterial({ color: 0xffffff, map: enf, bumpMap: enfB, bumpScale: 0.6, roughness: 0.93, metalness: 0 }),
      piedra: new T.MeshStandardMaterial({ color: 0xffffff, map: pie, bumpMap: enfB, bumpScale: 0.35, roughness: 0.8, metalness: 0 }),
      tegola: new T.MeshStandardMaterial({ color: 0xffffff, map: teg, bumpMap: tegB, bumpScale: 1.4, roughness: 0.96, metalness: 0 }) }; })();

  // ---------- datos: modelos generados por el núcleo ----------
  const IDS = ['nanca-basic', 'nanca-line', 'nanca-natura', 'nanca-myway', 'tipo-casa-patio', 'cul-ibicenca'];
  const DATA = {}, LOD = {}, COPIA = {};
  function generar(id, clave = id, destino = DATA) {
    const m = N.modelo(id), tr = CC.traductor.traducir(m), d = tr.d; d.amueblar = false;
    const an = CC.analisis.todo(d), plan = CC.montaje.planificar(an, 'robotizado'), cal = CC.app.calendario(an.casa, plan), bal = CC.dcon.balance(an.casa, an.masas);
    const ctx = Object.create(V.Visor.prototype);
    Object.assign(ctx, { grupo: new T.Group(), extra: new T.Group(), mats: MATS, etiquetas: [], scene: { children: [] }, rejilla: { position: {} }, capasVis: null, limpiar() {} });
    const box = ctx.construirCasa(an.casa, { calendario: cal, aspecto: d.aspecto });
    const raiz = new T.Group(); raiz.add(ctx.grupo); raiz.visible = false; escena.add(raiz);
    // nivel de detalle: a la distancia de cámara del tráiler el bloque PLAEX con orejetas y núcleos (≈ 2.000 triángulos) se
    // ve igual que una caja de sus medidas; el despiece de cerca (capítulo «Sistema») sí usa la pieza completa
    ctx.mallas.forEach(im => { const u = im.geometry.userData; if (im.userData.fija && u && u.L) { const k = [u.L, u.H, u.W].map(v => v.toFixed(4)).join(':'); im.geometry = LOD[k] || (LOD[k] = new T.BoxGeometry(u.L - 0.003, u.H - 0.002, u.W - 0.002)); } });
    ctx.mallas.forEach(im => { im.userData.base = im.instanceMatrix.array.slice(); im.userData.toc = new Set(); });
    // CC 4.1 · acabado mineral en el tráiler: la piel de fachada se ve como enfoscado fino blanco, el zócalo como piedra mate clara y
    // el faldón inclinado (My Way) como tégola; nada de aspecto plástico (la plataforma conserva su catálogo de tableros)
    ctx.mallas.forEach(im => { const ud = im.userData, z = ud.piezas && ud.piezas[0] ? (ud.piezas[0].zona || 'fachada') : '';
      if (ud.fam === 'pboard' && z === 'fachada') im.material = ACAB.enfoscado; else if (ud.fam === 'pboard' && z === 'zocalo') im.material = ACAB.piedra; else if (ud.tipo === 'FAL') im.material = ACAB.tegola; });
    frenteForjado(ctx);
    const tmax = Math.max(...Object.values(cal));
    destino[clave] = { id, m, tr, d, an, plan, cal, bal, ctx, raiz, box, tmax, casa: an.casa };
  }

  // CC 4.4 · frente de forjado: donde el canto de la losa i-Slab (y su peto) queda a la vista entre la piel de la planta baja y la de
  // la alta, una faja del mismo acabado de fachada lo cubre, enrasada con la piel (4 mm por fuera) y solapando 3 cm arriba y abajo,
  // para leer la fachada continua. Se calcula con rayos horizontales desde fuera sobre las cajas de todas las piezas; aparece con la
  // piel que la acompaña (sus tiempos de montaje). No cambia el despiece de la plataforma: es un remate del tráiler.
  function frenteForjado(ctx) {
    ctx.grupo.updateMatrixWorld(true); const cajas = [], M4 = new T.Matrix4(), bx = new T.Box3();
    const IGN = new Set(['exterior', 'pala', 'union', 'escalera']), CUB = new Set(['pboard', 'carpinteria']);
    ctx.mallas.forEach(im => { const ud = im.userData, g = im.geometry; if (IGN.has(ud.fam)) return; if (!g.boundingBox) g.computeBoundingBox();
      for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M4); bx.copy(g.boundingBox).applyMatrix4(M4); cajas.push({ a: bx.min.toArray(), b: bx.max.toArray(), fam: ud.fam, tipo: ud.tipo, mat: im.material, ts: ud.ts ? ud.ts[i] : 0 }); } });
    ctx.grupo.children.forEach(o => { if (o.isInstancedMesh || !o.userData.fam || IGN.has(o.userData.fam)) return; bx.setFromObject(o); if (bx.isEmpty()) return; cajas.push({ a: bx.min.toArray(), b: bx.max.toArray(), fam: o.userData.fam, tipo: o.userData.tipo, mat: o.material, ts: o.userData.ts ? o.userData.ts[0] : 0 }); });
    // niveles de forjado: losas i-Slab por encima de la planta baja
    const niveles = []; cajas.filter(c => c.fam === 'islab' && c.a[1] > 1.2 && c.b[1] - c.a[1] < 0.5).forEach(c => { const n = niveles.find(n => Math.abs(n.y0 - c.a[1]) < 0.12); if (n) { n.y0 = Math.min(n.y0, c.a[1]); n.y1 = Math.max(n.y1, c.b[1]); n.ts = Math.min(n.ts, c.ts); } else niveles.push({ y0: c.a[1], y1: c.b[1], ts: c.ts }); });
    if (!niveles.length) return;
    const tot = new T.Box3(); cajas.forEach(c => tot.union(new T.Box3(new T.Vector3(...c.a), new T.Vector3(...c.b))));
    // rayo horizontal en el eje ax (0 = x, 2 = z), sentido sg, por la línea (y, q) → primera caja tocada
    const rayo = (L, ax, sg, y, q) => { const ot = 2 - ax; let best = null, bd = 1e9; for (const c of L) { if (y < c.a[1] || y > c.b[1] || q < c.a[ot] || q > c.b[ot]) continue; const d = sg > 0 ? c.a[ax] - tot.min.getComponent(ax) : tot.max.getComponent(ax) - c.b[ax]; if (d < bd) { bd = d; best = c; } } return best ? { c: best, d: bd } : null; };
    const fajas = new Map(), PASO = 0.2, ESP = 0.03;
    niveles.forEach(N => { const yA = N.y0 - 0.06, yB = N.y1 + 0.16, L = cajas.filter(c => c.b[1] >= yA - 0.4 && c.a[1] <= yB + 0.4);
      [[0, 1], [0, -1], [2, 1], [2, -1]].forEach(([ax, sg]) => { const ot = 2 - ax, q0 = tot.min.getComponent(ot), q1 = tot.max.getComponent(ot); let tramo = null;
        const cierra = () => { if (!tramo) return; const t = tramo; tramo = null; if (t.n < 2) return; const k = t.mat.uuid; if (!fajas.has(k)) fajas.set(k, { mat: t.mat, l: [] }); fajas.get(k).l.push(t); };
        for (let q = q0 + PASO / 2; q < q1; q += PASO) {
          // ¿canto a la vista? algún rayo de la franja del forjado da primero en algo que no es piel
          let ex = null, ya = 1e9, yb = -1e9; for (let y = yA; y <= yB; y += 0.03) { const h = rayo(L, ax, sg, y, q); if (h && !CUB.has(h.c.fam) && h.c.fam !== 'carpinteria') { ex = ex ? Math.min(ex, h.d) : h.d; ya = Math.min(ya, y); yb = Math.max(yb, y); } }
          let ok = false, d = 0, mat = ACAB.enfoscado, ts = N.ts;
          if (ex != null) { const ar = rayo(L, ax, sg, N.y1 + 0.35, q), ab = rayo(L, ax, sg, N.y0 - 0.35, q), pie = [ar, ab].filter(h => h && CUB.has(h.c.fam) && h.d < ex + 0.6 && h.d > ex - 0.6);
            if (pie.length) { ok = true; d = Math.min(...pie.map(h => h.d)) - 0.004; mat = pie[0].c.fam === 'pboard' ? pie[0].c.mat : ACAB.enfoscado; ts = Math.max(N.ts, pie[0].c.ts); } }
          if (ok && tramo && Math.abs(tramo.d - d) < 0.05 && tramo.mat === mat) { tramo.n++; tramo.q1 = q + PASO / 2; tramo.ts = Math.max(tramo.ts, ts); tramo.ya = Math.min(tramo.ya, ya); tramo.yb = Math.max(tramo.yb, yb); }
          else { cierra(); if (ok) tramo = { ax, sg, d, q0: q - PASO / 2, q1: q + PASO / 2, n: 1, mat, ts, ya: Math.min(ya, N.y0), yb: Math.max(yb, N.y1) }; } }
        cierra(); }); });
    fajas.forEach(({ mat, l }) => { l.sort((p, q) => p.ts - q.ts); const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat, l.length), ts = new Float64Array(l.length);
      l.forEach((t, i) => { const ot = 2 - t.ax, cara = t.sg > 0 ? tot.min.getComponent(t.ax) + t.d : tot.max.getComponent(t.ax) - t.d, cen = cara + t.sg * ESP / 2, lar = t.q1 - t.q0 + ESP * 2, alt = t.yb - t.ya + 0.06;
        const p = [0, (t.ya + t.yb) / 2, 0], sc = [0, alt, 0]; p[t.ax] = cen; p[ot] = (t.q0 + t.q1) / 2; sc[t.ax] = ESP; sc[ot] = lar;
        dummy.position.set(...p); dummy.rotation.set(0, 0, 0); dummy.scale.set(...sc); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); ts[i] = t.ts; });
      im.castShadow = im.receiveShadow = true; Object.assign(im.userData, { ts, fam: 'pboard', tipo: 'FFO', piezas: [], base: im.instanceMatrix.array.slice(), toc: new Set() }); ctx.grupo.add(im); ctx.mallas.push(im); });
  }

  // ---------- partículas de residuo (capítulos 1 y 2) ----------
  const NP = 700, PAL = { plastico: [], rcd: ['#a39d94', '#bdb5a8', '#7f7a72', '#c8bfb1', '#9a6a52', '#6d6a66'], pala: ['#ece9e1', '#dcd7cc', '#cfc6e8', '#c2d3de', '#f3f1ea'] };
  CC.pp.TABLEROS.forEach(t => PAL.plastico.push(t.hex, ...(t.tonos || []).slice(0, 2)));
  const PART = ['plastico', 'rcd', 'pala'].map((k, ti) => {
    const geo = k === 'plastico' ? FX.geoEscama().clone().scale(0.2, 1, 0.16) : k === 'rcd' ? new T.IcosahedronGeometry(0.1, 0) : new T.BoxGeometry(0.38, 0.014, 0.045);
    const mat = k === 'pala' ? new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.35, clearcoat: 0.6, flatShading: false }) : new T.MeshStandardMaterial({ color: 0xffffff, roughness: k === 'rcd' ? 0.95 : 0.45, flatShading: k === 'rcd', side: T.DoubleSide });
    const im = new T.InstancedMesh(geo, mat, NP); im.castShadow = true; im.frustumCulled = false; im.visible = false;
    const s = new Float32Array(NP * 10); for (let i = 0; i < s.length; i++) s[i] = rnd();
    const c = new T.Color(); for (let i = 0; i < NP; i++) { c.set(PAL[k][Math.floor(s[i * 10] * PAL[k].length)]); im.setColorAt(i, c); }
    escena.add(im); return { k, ti, im, s, tx: new Float32Array(NP * 3) };
  });
  const dummy = new T.Object3D();
  function muestrearCasa(casa) { // puntos sobre las caras de las piezas visibles de la casa (pesados por área)
    const ps = casa.piezas.filter(p => !p.oculto && ['plaex', 'pboard', 'islab', 'lab', 'envolvente', 'exterior'].includes(p.fam) && p.tipo !== 'SUE'), w = ps.map(p => p.sx * p.sy + p.sy * p.sz + p.sx * p.sz), W = w.reduce((a, b) => a + b, 0);
    PART.forEach(P => { for (let i = 0; i < NP; i++) { let r = rnd() * W, k = 0; while (r > w[k] && k < ps.length - 1) { r -= w[k]; k++; } const p = ps[k]; const sx = p.sx, sz = p.sz;
      let lx = (rnd() - 0.5) * sx, ly = (rnd() - 0.5) * p.sy, lz = (rnd() - 0.5) * sz; const cara = Math.floor(rnd() * 3); if (cara === 0) ly = Math.sign(ly || 1) * p.sy / 2; else if (cara === 1) lx = Math.sign(lx || 1) * sx / 2; else lz = Math.sign(lz || 1) * sz / 2;
      const r0 = p.rot || 0, c = Math.cos(r0), s = Math.sin(r0); P.tx[i * 3] = p.x + lx * c + lz * s; P.tx[i * 3 + 1] = p.y + ly; P.tx[i * 3 + 2] = p.z - lx * s + lz * c; } });
  }
  // CC 4.2 · relojes del acto I: el estallido se ralentiza al final (velocidad 1 → 0,35) y el tiempo bala del capítulo siguiente arranca
  // a esa misma velocidad, baja a 0,1 y vuelve a 1: los restos quedan suspendidos sin saltos entre capítulos
  const velEst = (v) => v < 0.55 ? 1 : lerp(1, 0.35, sm((v - 0.55) / 0.45)), TABEST = (() => { const n = 400, a = new Float32Array(n + 1); for (let i = 1; i <= n; i++) a[i] = a[i - 1] + velEst((i - 0.5) / n) / n * 8.8; return a; })();
  const relojEstallido = (v) => { const x = cl(v) * 400, i = Math.floor(x), f = x - i; return i >= 400 ? TABEST[400] : lerp(TABEST[i], TABEST[i + 1], f); }, TEST = relojEstallido(1);
  let CAMR = []; const RCP = 1.2, apartaP = (x, y, z) => { for (const q of CAMR) { const dx = x - q.x, dy = y - q.y, dz = z - q.z, L = Math.hypot(dx, dy, dz) || 1e-4; if (L < 2 * RCP) { const nl = L + (2 * RCP - L) ** 2 / (4 * RCP); x = q.x + dx / L * nl; y = q.y + dy / L * nl; z = q.z + dz / L * nl; } } dummy.position.set(x, y, z); };
  function particulas(fase, u, c) { // fase: 'estallido' (u = avance del estallido) | 'matrix' (u del capítulo De cosas a casa) · c: reloj vivido
    if (!PART[0].st) { const Mm = CONS.monton, Rr = FX.rng(4242); PART.forEach(P => { P.st = new Float32Array(NP * 3); for (let i = 0; i < NP; i++) { const q = Mm.forma.muestra(Rr); P.st.set(q, i * 3); } }); } // salida: la superficie del montón enterrado
    PART.forEach(P => {
      const { im, s, tx } = P; im.visible = true;
      for (let i = 0; i < NP; i++) { const o = i * 10;
        // nube en suspensión alrededor del montón (gira muy despacio con el reloj vivido)
        const ang = s[o + 1] * 6.283 + c * (0.12 + s[o + 2] * 0.22) * (s[o + 3] > 0.5 ? 1 : -1), rad = 2.5 + s[o + 4] * 14, y0 = 0.8 + s[o + 5] * 11 + Math.sin(c * 0.7 + s[o + 6] * 6) * 0.6;
        let x = Math.cos(ang) * rad, yy = y0, z = Math.sin(ang) * rad, k = 0, esc = 1;
        if (fase === 'estallido') { const e0 = 0.1 + s[o + 9] * 0.2; if (u < e0) { dummy.position.set(P.st[i * 3], P.st[i * 3 + 1], P.st[i * 3 + 2]); dummy.scale.setScalar(0.0001); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); continue; }
          const tau = c - relojEstallido(e0), sx = P.st[i * 3], sy = P.st[i * 3 + 1], sz = P.st[i * 3 + 2], dl = Math.hypot(sx, sz) || 1, vh = 2.5 + s[o + 4] * 6, vy = 9 + s[o + 5] * 8;
          const bx = sx + sx / dl * vh * tau, by = Math.max(0.3, sy + vy * tau - 4.9 * tau * tau), bz = sz + sz / dl * vh * tau, kv = sm((u - e0 - 0.05) / 0.25);
          x = lerp(bx, x, kv); yy = lerp(by, yy, kv); z = lerp(bz, z, kv); }
        else { k = sm((u - 0.55 - s[o + 9] * 0.14) / 0.3); x = lerp(x, tx[i * 3], k); yy = lerp(yy, tx[i * 3 + 1], k); z = lerp(z, tx[i * 3 + 2], k); esc = Math.max(0.0001, 1 - sm((u - 0.84 - s[o + 9] * 0.1) / 0.1)); } // se funden en la casa
        apartaP(x, yy, z); const spin = (1 - k) * (c * (0.6 + s[o + 2]) + s[o + 3] * 9);
        dummy.rotation.set(spin, spin * 0.7 + s[o + 5] * 6, spin * 0.3); dummy.scale.setScalar((0.8 + s[o + 6] * 0.6) * esc); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }
      im.instanceMatrix.needsUpdate = true;
    });
  }
  const ocultarParticulas = () => PART.forEach(P => P.im.visible = false);

  // ---------- pala de aerogenerador (capítulo 3) ----------
  const PALA = (() => {
    const L = 26, nR = 56, g = new T.Group(); g.visible = false; escena.add(g);
    const seccion = (s, esc = 1) => { // contorno en el plano YZ a lo largo de x = s·L
      const b = cl(1 - s / 0.14), c = s < 0.2 ? lerp(1.7, 2.5, s / 0.2) : lerp(2.5, 0.35, Math.pow((s - 0.2) / 0.8, 0.9)), tr = s < 0.2 ? lerp(0.95, 0.34, s / 0.2) : lerp(0.34, 0.13, (s - 0.2) / 0.8), tw = (1 - s) * 0.32, R0 = 0.82;
      const out = []; for (let k = 0; k < nR; k++) { const th = k / nR * Math.PI * 2, xa = (1 + Math.cos(th)) / 2, sg = th < Math.PI ? 1 : -1;
        const yt = 5 * tr * (0.2969 * Math.sqrt(xa) - 0.126 * xa - 0.3516 * xa * xa + 0.2843 * xa ** 3 - 0.1036 * xa ** 4);
        const ay = (xa - 0.32) * c, az = sg * yt * c, cy = Math.cos(th) * R0, cz = Math.sin(th) * R0;
        let y = lerp(ay, cy, b), z = lerp(az, cz, b); const yy = y * Math.cos(tw) - z * Math.sin(tw), zz = y * Math.sin(tw) + z * Math.cos(tw); out.push([yy * esc, zz * esc]); }
      return out; };
    const matPala = new T.MeshPhysicalMaterial({ color: 0xf2f0ea, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25, side: T.DoubleSide });
    const matCorte = MATS.pala;
    const cortes = [0, 0.13, 0.27, 0.42, 0.58, 0.76, 1.0], segs = [];
    for (let q = 0; q < cortes.length - 1; q++) {
      const s0 = cortes[q], s1 = cortes[q + 1], n = 14, pos = [], idx = [];
      for (let r = 0; r <= n; r++) { const s = lerp(s0, s1, r / n), sec = seccion(s); sec.forEach(([y, z]) => pos.push(s * L - L / 2, y, z)); }
      for (let r = 0; r < n; r++) for (let k = 0; k < nR; k++) { const a = r * nR + k, b2 = r * nR + (k + 1) % nR, c = a + nR, d = b2 + nR; idx.push(a, c, b2, b2, c, d); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const mesh = new T.Mesh(geo, matPala); mesh.castShadow = mesh.receiveShadow = true;
      const tapa = (s, signo) => { const o = seccion(s), i2 = seccion(s, 0.86), p2 = [], id2 = []; o.forEach(([y, z], k) => { p2.push(s * L - L / 2, y, z); }); i2.forEach(([y, z]) => p2.push(s * L - L / 2, y, z));
        for (let k = 0; k < nR; k++) { const a = k, b2 = (k + 1) % nR, c = k + nR, d = b2 + nR; if (signo > 0) id2.push(a, b2, c, b2, d, c); else id2.push(a, c, b2, b2, c, d); }
        const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(p2, 3)); g2.setIndex(id2); g2.computeVertexNormals(); const m2 = new T.Mesh(g2, matCorte); m2.castShadow = true; return m2; };
      const grupo = new T.Group(); grupo.add(mesh); if (q > 0) grupo.add(tapa(s0, -1)); if (q < cortes.length - 2) grupo.add(tapa(s1, 1));
      const centro = ((s0 + s1) / 2) * L - L / 2; grupo.userData = { centro, q, s0, s1 }; g.add(grupo); segs.push(grupo);
    }
    // caballetes, sierra y chispas
    const cab = new T.InstancedMesh(new T.BoxGeometry(0.5, 1.3, 2.2), mStd(0x2a3340, { roughness: 0.7 }), 7); cortes.forEach((s, i) => { dummy.position.set(lerp(-L / 2 + 1, L / 2 - 1, i / 6), -0.0, 0); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); cab.setMatrixAt(i, dummy.matrix); }); cab.castShadow = true; g.add(cab);
    const sierra = new T.Group(); const disco = new T.Mesh(new T.CylinderGeometry(1.25, 1.25, 0.03, 48), mStd(0xb9c2c8, { metalness: 0.85, roughness: 0.25 })); disco.rotation.x = Math.PI / 2; sierra.add(disco);
    const brazo = new T.Mesh(new T.BoxGeometry(0.35, 3.4, 0.35), mStd(0xf5c400, { roughness: 0.45 })); brazo.position.y = 1.9; sierra.add(brazo); g.add(sierra);
    const NS = 900, sp = new T.InstancedMesh(new T.SphereGeometry(0.018, 5, 4), brillo(0xffa040, 6), NS); sp.frustumCulled = false; g.add(sp); const ss = new Float32Array(NS * 4); for (let i = 0; i < ss.length; i++) ss[i] = rnd();
    // trituradora de dos ejes
    const tri = new T.Group(); tri.position.set(19, 0, 0); g.add(tri);
    const caja = new T.Mesh(new T.BoxGeometry(4, 2.2, 3.2), mStd(0x1f3a6b, { roughness: 0.4 })); caja.position.y = 1.1; caja.castShadow = true; tri.add(caja);
    const tolva = new T.Mesh(new T.CylinderGeometry(2.4, 1.6, 1.6, 4, 1, true), mStd(0xf5c400, { side: T.DoubleSide })); tolva.rotation.y = Math.PI / 4; tolva.position.y = 3.0; tri.add(tolva);
    const rod = [0, 1].map(k => { const r = new T.Group(); r.position.set(k ? 0.45 : -0.45, 2.3, 0); const c2 = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 2.6, 18), mStd(0x8a96a3, { metalness: 0.8, roughness: 0.35 })); c2.rotation.x = Math.PI / 2; r.add(c2);
      for (let q = 0; q < 10; q++) for (let w = 0; w < 6; w++) { const d2 = new T.Mesh(new T.BoxGeometry(0.16, 0.2, 0.1), mStd(0x5f6b78, { metalness: 0.8 })); const a = w / 6 * Math.PI * 2 + q * 0.4; d2.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.5, -1.15 + q * 0.25); d2.rotation.z = a; r.add(d2); } tri.add(r); return r; });
    const NF = 500, fib = new T.InstancedMesh(new T.BoxGeometry(0.22, 0.012, 0.03), new T.MeshPhysicalMaterial({ color: 0xece9e1, roughness: 0.4, clearcoat: 0.5 }), NF); fib.frustumCulled = false; fib.castShadow = true; g.add(fib); const sf = new Float32Array(NF * 6); for (let i = 0; i < sf.length; i++) sf[i] = rnd();
    // poste de pala recuperada en una pérgola
    const per = new T.Group(); per.position.set(-3, 0, -9); g.add(per);
    const posteGeo = (() => { const sh = new T.Shape(); sh.absellipse(0, 0, 0.16, 0.22, 0, Math.PI * 2); const h = new T.Path(); h.absellipse(0, 0, 0.13, 0.185, 0, Math.PI * 2); sh.holes.push(h); return new T.ExtrudeGeometry(sh, { depth: 2.7, bevelEnabled: false, curveSegments: 32 }); })();
    const postes = [[-1.8, -1.2], [1.8, -1.2], [-1.8, 1.2], [1.8, 1.2]].map(([x, z]) => { const p = new T.Mesh(posteGeo, MATS.pala); p.rotation.x = -Math.PI / 2; p.position.set(x, -0.2, z); p.castShadow = true; per.add(p); return p; });
    const vigas = [-1.2, 1.2].map(z => { const v = new T.Mesh(new T.BoxGeometry(4.2, 0.26, 0.18), MATS.pala); v.position.set(0, 2.62, z); v.castShadow = true; per.add(v); return v; });
    const lamas = []; for (let q = 0; q < 12; q++) { const l = new T.Mesh(new T.BoxGeometry(0.053, 0.12, 2.9), MATS.lama); l.position.set(-1.9 + q * 0.345, 2.81, 0); l.castShadow = true; per.add(l); lamas.push(l); }
    const agua = FX.emisor({ n: 500, geo: new T.SphereGeometry(0.5, 5, 4), colores: ['#cfe8f2', '#e8f4f8'], rugosidad: 0.1, semilla: 71 }); g.add(agua);
    return { g, segs, sierra, disco, sp, ss, NS, tri, rod, fib, sf, NF, per, postes, vigas, lamas, L, agua };
  })();
  function escenaPala(u, Tg) {
    const P = PALA; P.g.visible = true;
    // 0–0,32 corte (sierra recorre los cortes); 0,32–0,5 separación; 0,5–0,78 un tramo a la trituradora; 0,78–1 reutilización
    const nC = 5, kc = rango(u, 0.04, 0.34), ci = Math.min(nC - 1, Math.floor(kc * nC)), kl = kc * nC - ci, xs = P.segs.map(s => s.userData.s1 * P.L - P.L / 2);
    const xc = xs[ci], baja = Math.sin(cl(kl) * Math.PI);
    P.sierra.position.set(xc, 1.5 + 2.6 - baja * 2.4, 0); P.sierra.visible = u < 0.36; P.disco.rotation.y = Tg * 40;
    const sep = sm(rango(u, 0.32, 0.5));
    P.segs.forEach((s, q) => { const corte = q < ci || u > 0.34 ? 1 : 0; s.position.set((q - 2.5) * sep * 0.9 * (corte ? 1 : 0.0), 1.5, 0); s.visible = true; });
    // tramo 3 a la trituradora
    const kt = sm(rango(u, 0.5, 0.64)), seg = P.segs[3], x0 = (3 - 2.5) * 0.9 + 0;
    if (u > 0.5) { seg.position.set(lerp(x0, 19 - seg.userData.centro, kt), 1.5 + Math.sin(kt * Math.PI) * 3 + kt * 2.2, 0); seg.rotation.z = kt * 0.15; const hund = sm(rango(u, 0.64, 0.78)); seg.position.y -= hund * 2.4; seg.scale.setScalar(1 - hund * 0.85); seg.visible = hund < 0.98; }
    else { seg.rotation.z = 0; seg.scale.setScalar(1); }
    P.rod.forEach((r, k) => r.rotation.z = (k ? -1 : 1) * Tg * 5);
    // chispas: en el punto de corte mientras baja la sierra
    for (let i = 0; i < P.NS; i++) { const o = i * 4, vida = (Tg * 1.6 + P.ss[o]) % 1, on = u < 0.36 && baja > 0.55;
      const a = P.ss[o + 1] * Math.PI - Math.PI / 2, v = 2 + P.ss[o + 2] * 5; dummy.position.set(xc + Math.cos(a) * v * vida * 0.5, 1.6 + Math.sin(P.ss[o + 3] * 3) * v * vida * 0.6 - 4.9 * vida * vida * 0.6, (P.ss[o + 3] - 0.5) * 3 * vida);
      dummy.scale.setScalar(on ? (1 - vida) * 1.4 : 0.0001); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); P.sp.setMatrixAt(i, dummy.matrix); }
    P.sp.instanceMatrix.needsUpdate = true; P.agua.pintar(Tg, { origen: [xc, 1.7, 0], caja: [0.1, 0.1, 0.4], vel: [0, 1.2, 0], disp: [3.5, 2.5, 3.5], g: -9.81, vidaA: 0.5, vidaB: 0.8, tope: 0, escala: 0.018, densidad: u < 0.36 && baja > 0.3 ? 1 : 0, giro: 0 });
    // fibra triturada saliendo hacia la pila
    const kf = rango(u, 0.6, 0.92);
    for (let i = 0; i < P.NF; i++) { const o = i * 6, ph = cl(kf * 1.6 - P.sf[o] * 0.6), ang = P.sf[o + 1] * 6.28, rr = Math.sqrt(P.sf[o + 2]) * 1.6 * ph;
      const hh = (1 - Math.sqrt(P.sf[o + 3])) * 1.1 * ph; const vuelo = ph < 0.35 ? ph / 0.35 : 1;
      dummy.position.set(19 + 3.2 + Math.cos(ang) * rr * vuelo, hh + (1 - vuelo) * 1.5, Math.sin(ang) * rr * vuelo); dummy.rotation.set(P.sf[o + 4] * 6, P.sf[o + 5] * 6, 0); dummy.scale.setScalar(ph > 0 ? 1 : 0.0001); dummy.updateMatrix(); P.fib.setMatrixAt(i, dummy.matrix); }
    P.fib.instanceMatrix.needsUpdate = true;
    // reutilización: pérgola de postes de pala
    const kr = rango(u, 0.74, 0.98); P.per.visible = kr > 0;
    P.postes.forEach((p, i) => { const k = sm(cl(kr * 2.2 - i * 0.18)); p.position.y = -0.2 - (1 - k) * 3; });
    P.vigas.forEach((v, i) => { const k = sm(cl(kr * 2 - 0.8 - i * 0.1)); v.position.y = 2.62 + (1 - k) * 2.5; v.visible = k > 0.01; });
    P.lamas.forEach((l, i) => { const k = sm(cl(kr * 2.5 - 1.3 - i * 0.04)); l.position.y = 2.81 + (1 - k) * 1.5; l.visible = k > 0.01; });
  }

  // ---------- sistema (capítulo 5): esquina despiezada con medidas reales ----------
  const SIS = (() => {
    const g = new T.Group(); g.visible = false; escena.add(g); const capas = [];
    const capa = (nombre, sub, objs, dir) => { const gg = new T.Group(); objs.forEach(o => gg.add(o)); gg.userData.dir = new T.Vector3(...dir); g.add(gg); capas.push({ nombre, sub, g: gg }); return gg; };
    const pl = new T.Mesh(V.geoPlaca(3.0, 3.0, 'M', 0.18), (() => { const mm = MATS.islab.clone(); mm.map = mm.map.clone(); mm.map.repeat.set(4, 4); mm.map.needsUpdate = true; return mm; })()); pl.position.set(0, -0.09, 0); pl.castShadow = pl.receiveShadow = true;
    capa('Placa i-Slab', 'matriz de hormigón con árido RCD ◇ · trama de enlace 750', [pl], [0, -2.2, 0]);
    const car = []; [['x', 0], ['z', 0]].forEach(([e]) => { const m = new T.Mesh(new T.BoxGeometry(e === 'x' ? 2.85 : 0.228, 0.036, e === 'x' ? 0.228 : 2.85), MATS.carril); m.position.set(e === 'x' ? 0 : -1.25, 0.018, e === 'x' ? -1.25 : 0); m.castShadow = true; car.push(m); });
    capa('Junta y carril', 'J-01 + R-01 · cola de milano', car, [0, -1.2, 0]);
    const bl = []; const geoB = V.geoBloque(0.4064, 0.1016, 0.2032, 2);
    const HX0 = -0.3, HX1 = 0.45, HY0 = 0.4424, HY1 = 1.2552; // hueco de ventana (múltiplos de hilada)
    for (let c = 0; c < 14; c++) { const yb = 0.036 + c * 0.1016 + 0.0508;
      for (let k = 0; k < 7; k++) { const x0 = -1.25 - 0.1016 + (c % 2 ? 0.2032 : 0) + k * 0.4064; /* CC 4.4: esquina trabada: en hiladas pares el muro x pasa y el z le acomete; en impares, al revés (junta a media pieza) */ if (x0 + 0.2 > 1.42) continue; if (yb > HY0 && yb < HY1 && x0 < HX1 && x0 + 0.4064 > HX0) continue; const m = new T.Mesh(geoB, c % 3 ? MATS.plaex : MATS.plaexC); m.position.set(x0 + 0.2032, yb, -1.25); m.castShadow = true; bl.push(m); }
      for (let k = 0; k < 7; k++) { const z0 = -1.25 - 0.1016 + (c % 2 ? 0 : 0.2032) + k * 0.4064; if (z0 + 0.2 > 1.42) continue; const m = new T.Mesh(geoB, c % 3 ? MATS.plaex : MATS.plaexC); m.rotation.y = Math.PI / 2; m.position.set(-1.25, yb, z0 + 0.2032); m.castShadow = true; bl.push(m); } }
    capa('Muro PLAEX', 'bloque A1 406 × 203 × 102 · hiladas en seco', bl, [0, 0, 0]);
    const conHueco = (zc, e, mat) => [[zc - e / 2 - 0.001, 0.04, HX0, 1.46], [HX1, 0.04, 1.45, 1.46], [HX0, 0.04, HX1, HY0], [HX0, HY1, HX1, 1.46]].map(([a, b, c2, d2]) => { const m = new T.Mesh(new T.BoxGeometry(c2 - a, d2 - b, e), mat); m.position.set((a + c2) / 2, (b + d2) / 2, zc); m.castShadow = true; return m; });
    const ais = conHueco(-1.43, 0.12, MATS.ais).concat([(() => { const m = new T.Mesh(new T.BoxGeometry(0.12, 1.42, 2.82), MATS.ais); m.position.set(-1.43, 0.75, 0.04); return m; })()]);
    capa('Aislamiento PET', 'fibra de botella reciclada · 120 mm', ais, [-0.9, 0, -0.9]);
    const ras = []; for (let k = 0; k < 7; k++) { const m = new T.Mesh(new T.BoxGeometry(0.04, 1.42, 0.027), MATS.ras); m.position.set(-1.2 + k * 0.42, 0.75, -1.505); ras.push(m); const m2 = new T.Mesh(new T.BoxGeometry(0.027, 1.42, 0.04), MATS.ras); m2.position.set(-1.505, 0.75, -1.2 + k * 0.42); ras.push(m2); }
    capa('Rastreles reciclados', 'cámara ventilada 27 mm', ras.filter(m => !(m.position.z < -1.4 && m.position.x > HX0 - 0.03 && m.position.x < HX1 + 0.03)), [-1.5, 0, -1.5]);
    const mp = V.matPP('SPA-RD'), piel = conHueco(-1.53, 0.012, mp).concat([(() => { const m = new T.Mesh(new T.BoxGeometry(0.012, 1.42, 2.99), mp); m.position.set(-1.53, 0.75, -0.045); m.castShadow = true; return m; })()]);
    capa('Piel PLASTICPeople', 'tablero de briks y envases · fachada ventilada', piel, [-2.2, 0, -2.2]);
    const ven = V.Visor.prototype._carpinteria.call({ mats: MATS }, { tipo: 'VEN', modelo: 'KLIMA', sx: HX1 - HX0 - 0.02, sy: HY1 - HY0 - 0.02, x: (HX0 + HX1) / 2, y: (HY0 + HY1) / 2, z: -1.3, rot: 0, n: 0 }, 0);
    capa('Ventana KLIMA-PUR', 'bio-PUR · Uw 1,00 PHI', [ven], [0, 0.4, -3.2]);
    // recorte visual: la piel y el aislamiento no tapan el hueco (se dibujan partidos en dos)
    return { g, capas };
  })();
  function escenaSistema(u) {
    const S = SIS; S.g.visible = true; const n = S.capas.length;
    S.capas.forEach((c, i) => { const k = ease(rango(u, 0.06 + i * 0.09, 0.22 + i * 0.09)), ex = 1 - k; c.g.position.copy(c.g.userData.dir).multiplyScalar(ex * 0.55).add(new T.Vector3(0, ex * 2.4, 0)); c.g.visible = u > 0.02 + i * 0.09; });
    const act = Math.min(n - 1, Math.max(0, Math.floor((u - 0.06) / 0.09)));
    return S.capas[act];
  }

  // ---------- obra robotizada (capítulo 6) ----------
  // CC 4.0 · sin pórtico: tres R-COL en el anillo iPath (fachada de planta baja), dos R-GRU (minigrúas araña de orugas, una por
  // costado largo) para lo interior, la planta alta y la piel, la grúa móvil para placas i-Slab y la cuadrilla en turno.
  // Sin colisiones por construcción: la pluma se eleva lo justo para no tocar nada de lo ya colocado (segmento contra cajas), la
  // carga viaja por encima de la casa y solo baja a plomo donde la vertical está libre; la grúa móvil y las R-GRU no se cruzan
  // (las R-GRU se pliegan mientras la grúa trae una placa; cada R-GRU trabaja su mitad de la casa).
  let OBRA = null;
  function prepararObra() {
    const D = DATA['nanca-natura'], c = D.casa, b = D.box, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, hx = (b.max.x - b.min.x) / 2 + 2.2, hz = (b.max.z - b.min.z) / 2 + 2.2;
    const robots = [0, 1, 2].map(i => { const r = V.robotRCOL(i === 1 ? 0x2f7f8c : 0x1f3a6b); escena.add(r); r.visible = false; return r; });
    const grua = TR.kit.gruaMovil(); escena.add(grua); grua.visible = false; grua.position.set(cx + hx + 6.6, 0, cz - 2.5); grua.rotation.y = Math.PI / 2;
    // anillo iPath adaptado a la planta baja (CC.ipath.anilloPB): pista de los robots durante el montaje, a 0,75 m de la fachada
    const yA = yTer(D), AN = CC.ipath.anilloPB(c.piezas), An = AN.piezas.map(q => Object.assign({}, q)), CEL = AN.celdas, nCel = CEL.length, HU = AN.huella;
    An.forEach(p => p.ang = Math.atan2(p.z - cz, p.x - cx)); An.sort((p, q) => p.ang - q.ang);
    const matIP = TR.kit.matIPath(1, 0.5), anL = new T.InstancedMesh(new T.BoxGeometry(1, 0.08, 1), matIP, An.length), anB = new T.InstancedMesh(new T.BoxGeometry(1, 0.02, 1), mStd(0xffffff, { roughness: 0.6 }), An.length);
    anL.castShadow = anL.receiveShadow = anB.receiveShadow = true; anL.frustumCulled = anB.frustumCulled = false; escena.add(anL, anB); { const c = new T.Color(); An.forEach((p, i) => anB.setColorAt(i, c.set(CC.pp.TABLEROS[i % CC.pp.TABLEROS.length].hex))); }
    const anillo = { An, anL, anB, yA, matIP, k: -1, pintar(k) { if (k === this.k) return; this.k = k; const n = An.length, idx = k * n; An.forEach((p, i) => { const fr = cl(idx - i), y = yA + (1 - sm(fr)) * 2.6, vis = fr > 0.001;
        dummy.position.set(p.x, y + 0.02 + 0.04, p.z); dummy.rotation.set(0, p.rot, 0); dummy.scale.set(vis ? p.l : 0.0001, 1, vis ? p.a : 0.0001); dummy.updateMatrix(); anL.setMatrixAt(i, dummy.matrix); dummy.position.y = y + 0.01; dummy.updateMatrix(); anB.setMatrixAt(i, dummy.matrix); });
      anL.instanceMatrix.needsUpdate = anB.instanceMatrix.needsUpdate = true; }, actual(k) { const n = An.length, i = Math.min(n - 1, Math.floor(k * n)); return { p: An[i], fr: k * n - i }; } };
    const ops = [0, 1].map(i => { const o = TR.kit.operario(i ? 0xF59E0B : 0x56dce6); o.pose(i ? 'mando' : 'leer'); escena.add(o); o.visible = false; return o; }); /* CC 4.4: operario articulado del tráiler (antes, el esquemático de la plataforma) */
    const balizas = robots.map(r => { const l = new T.PointLight(0x56dce6, 0, 6, 2); r.add(l); l.position.set(0, 1.2, 0); return l; });
    // reparto: cada pieza de bloque va a la celda del anillo más cercana; si queda al alcance desde fuera (fachada de planta baja) la pone
    // el R-COL dueño de ese tramo del anillo (tres tramos contiguos: ningún robot cruza la casa); lo demás (interior, planta alta y
    // piel) va a la R-GRU de su mitad si la vertical está libre cuando le toca; si no (aleros, albardillas encima), la cuadrilla.
    const ord = c.piezas.filter(p => !p.oculto && D.cal[p.n] != null).map(p => ({ t: D.cal[p.n], p })).sort((a, b) => a.t - b.t);
    // CC 4.1 · pista de los R-COL: fila interior del anillo (a ≈ 1,1 m de la fachada) encadenada por celdas contiguas, que dobla las
    // esquinas en escuadra (antes, dos celdas consecutivas por ángulo a los dos lados de una esquina hacían que el robot la atajara)
    const PL = c.piezas.filter(p => p.fam === 'islab' && p.placa && (p.nivel || 0) === 0 && (p.fase || 0) === 0 && !p.forjado && !p.cubiertaPlaca && !p.oculto);
    const cheb = (x, z) => Math.min(...PL.map(p => Math.max(Math.abs(x - p.x) - p.sx / 2, Math.abs(z - p.z) - p.sz / 2)));
    const fila = CEL.filter(q => { const d = cheb(q.x, q.z); return d > 0.9 && d < 1.4; }), PISTA = []; { const usado = new Set(); let cur = 0; while (cur != null) { usado.add(cur); PISTA.push(fila[cur]); let best = null, bd = 9;
      fila.forEach((q, i) => { if (usado.has(i)) return; const d = Math.hypot(q.x - fila[cur].x, q.z - fila[cur].z); if (d > 1.1) return; let da = q.ang - fila[cur].ang; if (da < -Math.PI) da += 2 * Math.PI; const pen = d + (da < -0.05 ? 3 : 0); if (pen < bd) { bd = pen; best = i; } }); cur = best; } }
    const nP = PISTA.length, cerca = (p) => { let bi = 0, bd = 1e9; for (let i = 0; i < nP; i++) { const d = Math.hypot(PISTA[i].x - p.x, PISTA[i].z - p.z); if (d < bd) { bd = d; bi = i; } } return { i: bi, d: bd }; };
    const porRobot = [[], [], []], porRGRU = [], porMan = [];
    const candR = [];
    ord.forEach(o => { if (['A1', 'C1', 'A2', 'C2', 'DIN', 'J-01', 'R-01', 'S-01'].includes(o.p.tipo)) { const nc = cerca(o.p); if (nc.d <= 2.2 && o.p.y < 2.6) candR.push(Object.assign(o, { ci: nc.i })); else porRGRU.push(o); } });
    ord.forEach(o => { if (o.p.fam === 'pboard' || o.p.fam === 'exterior' || ['VEN', 'PUE', 'RAS'].includes(o.p.tipo)) { const nc = cerca(o.p); if (nc.d <= 2.8) { porMan.push(Object.assign({}, o, { ci: nc.i })); porRGRU.push(Object.assign({}, o)); } } }); porRGRU.sort((a, b) => a.t - b.t);
    // cajas de lo colocado, ordenadas por tiempo, con la cota máxima acumulada (techo de lo construido en cada instante)
    const cajasT = c.piezas.filter(q => !q.oculto && q.sx && D.cal[q.n] != null).map(q => ({ k: CC.casa.caja(q), t: D.cal[q.n] })).sort((a, b) => a.t - b.t);
    const techoAc = new Float32Array(cajasT.length); cajasT.forEach((q, i) => { techoAc[i] = Math.max(i ? techoAc[i - 1] : -1, q.k[4]); });
    let robArriba = null; const techo = (tL) => { const i = buscar(cajasT, tL), y = i ? techoAc[i - 1] : yA; return robArriba && tL > robArriba[0] && tL < robArriba[1] ? Math.max(y, robArriba[2]) : y; };
    // el R-COL solo pone lo que alcanza sin atravesar nada: entrada horizontal desde su celda a 0,6 m sobre la pieza y bajada corta
    // (comprobado contra lo colocado antes); si no, a la R-GRU (vertical) o a la cuadrilla
    const segCaja = (A, B, k, m) => { let t0 = 0, t1 = 1; for (let i = 0; i < 3; i++) { const a = A.getComponent(i), d = B.getComponent(i) - a, lo = k[i] - m, hi = k[i + 3] + m;
      if (Math.abs(d) < 1e-9) { if (a < lo || a > hi) return false; } else { let u0 = (lo - a) / d, u1 = (hi - a) / d; if (u0 > u1) { const w = u0; u0 = u1; u1 = w; } t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) return false; } } return true; };
    const segLibre = (A, B, tL, m = 0.25) => { for (const q of cajasT) { if (q.t > tL) break; if (segCaja(A, B, q.k, m)) return false; } return true; };
    const vA = new T.Vector3(), vB = new T.Vector3(), vC = new T.Vector3();
    candR.forEach(o => { const cel = PISTA[o.ci], p = o.p, tL = o.t - 1e-3; vA.set(cel.x, p.y + 0.6, cel.z); vB.set(p.x, p.y + 0.6, p.z); vC.set(p.x, p.y + 0.2, p.z);
      if (segLibre(vA, vB, tL, 0.1) && segLibre(vB, vC, tL, 0.05)) porRobot[Math.min(2, Math.floor(o.ci / nP * 3))].push(o); else porRGRU.push(o); });
    porRGRU.sort((a, b) => a.t - b.t);
    // ---- CC 4.1 · planta alta: los R-COL suben con la grúa móvil al forjado terminado y bajan antes de cerrar la cubierta ----
    // Puesto de cada bloque: 1 m hacia dentro del muro, sobre el forjado (cuerpo del robot libre), entrada del brazo en horizontal
    // libre y traslado desde el puesto anterior libre (cuerpo de 0,55 m de radio). Lo que no cumple, a la R-GRU o a la cuadrilla.
    const forj = c.piezas.filter(p => !p.oculto && D.cal[p.n] != null && p.fam === 'islab' && p.nivel === 1), FK = forj.map(p => CC.casa.caja(p));
    const tForj = forj.length ? Math.max(...forj.map(p => D.cal[p.n])) : 0, yS1 = forj.length ? Math.max(...FK.map(k => k[4])) : 0, enForj = (x, z) => FK.some(k => x > k[0] && x < k[3] && z > k[2] && z < k[5]);
    const dentro = (x, z, m) => enForj(x - m, z - m) && enForj(x + m, z - m) && enForj(x - m, z + m) && enForj(x + m, z + m) && enForj(x, z);
    const TROB = 600, tSube = tForj + 60, alto = [0, 1, 2].map(k => ({ k, lista: [], sube: [tSube + k * TROB, tSube + (k + 1) * TROB] }));
    const vS = new T.Vector3(), vT = new T.Vector3(), ultimo = [null, null, null], quedan = [];
    if (forj.length) porRGRU.forEach(o => { const p = o.p; if (p.nivel !== 1 || !['A1', 'C1', 'A2', 'C2', 'DIN', 'J-01', 'R-01', 'S-01'].includes(p.tipo)) { quedan.push(o); return; }
      const ang = Math.atan2(p.z - cz, p.x - cx), k = Math.min(2, Math.floor((ang + Math.PI) / (2 * Math.PI) * 3)), A = alto[k], tL = o.t - 1e-3;
      if (o.t <= A.sube[1] + 60) { quedan.push(o); return; }
      const r = p.rot || 0, nx = -Math.sin(r), nz = Math.cos(r); let spot = null;
      for (const sg of [1, -1]) { const sx = p.x + nx * sg * 1.0, sz = p.z + nz * sg * 1.0; if (!dentro(sx, sz, 0.6)) continue; vS.set(sx, yS1 + 0.56, sz); vT.set(sx, yS1 + 1.7, sz); if (!segLibre(vS, vT, tL, 0.5)) continue; /* cuerpo del robot sobre el forjado */
        vA.set(sx, p.y + 0.6, sz); vB.set(p.x, p.y + 0.6, p.z); vC.set(p.x, p.y + 0.2, p.z); if (!segLibre(vA, vB, tL, 0.1) || !segLibre(vB, vC, tL, 0.05)) continue;
        const u0 = ultimo[k]; if (u0) { vS.set(u0[0], yS1 + 0.6, u0[1]); vT.set(sx, yS1 + 0.6, sz); if (!segLibre(vS, vT, tL + 8 * 3600, 0.5)) continue; } spot = [sx, sz]; break; } /* el tramo seguirá libre aunque se recorra más tarde */
      if (!spot) { quedan.push(o); return; } ultimo[k] = spot; A.lista.push(Object.assign(o, { spot })); });
    else porRGRU.forEach(o => quedan.push(o));
    const tBaja = Math.max(tSube + 3 * TROB, ...alto.map(A => A.lista.length ? A.lista[A.lista.length - 1].t : 0)) + 300;
    alto.forEach(A => { let ac = 0; A.lista.forEach((o, i) => { if (i) ac += Math.hypot(o.spot[0] - A.lista[i - 1].spot[0], o.spot[1] - A.lista[i - 1].spot[1]); o.idx = i; o.ac = ac; }); A.vacio = !A.lista.length; A.baja = [tBaja + A.k * TROB, tBaja + (A.k + 1) * TROB]; A.ini = A.lista.length ? A.lista[0].spot : [cx + (A.k - 1) * 2, cz]; A.fin = A.lista.length ? A.lista[A.lista.length - 1].spot : A.ini; });
    // mientras los robots están arriba, ninguna grúa baja piezas a menos de 1,2 m de sus puestos
    const cercaPuesto = (o) => { const kp = CC.casa.caja(o.p), cerca2 = ([x, z]) => x > kp[0] - 1.3 && x < kp[3] + 1.3 && z > kp[2] - 1.3 && z < kp[5] + 1.3; return alto.some(A => cerca2(A.ini) && o.t < A.sube[1] + 5 * 3600 || cerca2(A.fin) && o.t > A.baja[0] - 5 * 3600 || A.lista.some(q => Math.abs(q.t - o.t) < 5 * 3600 && cerca2(q.spot))); }; // solo puestos en uso cerca de ese instante
    porRGRU.length = 0; quedan.forEach(o => { if (!(o.t > tSube && o.t < tBaja + 3 * TROB && cercaPuesto(o))) porRGRU.push(o); });
    // a plomo: toda la huella de la pieza (no solo su centro) tiene que estar libre por encima cuando le toca
    const libre = porRGRU.filter(o => { const kp = CC.casa.caja(o.p), yTop = kp[4]; for (const q of cajasT) { if (q.t >= o.t) break; const k = q.k; if (kp[0] - 0.08 < k[3] && kp[3] + 0.08 > k[0] && kp[2] - 0.08 < k[5] && kp[5] + 0.08 > k[2] && k[1] > yTop - 0.02) return false; } return true; });
    const porGrua = ord.filter(o => (o.p.fam === 'islab' && o.p.placa) || o.p.fase === 3.5 || o.p.fase === 7 || o.p.tipo === 'J-cub' || o.p.portico);
    const rx0 = Math.min(b.min.x, HU.x0 - 2.25) - 1.2, rx1 = Math.max(b.max.x, HU.x1 + 2.25) + 1.2;
    // R-GRU: dos minigrúas araña fuera del anillo, una por costado largo, cada una con su palé de piezas al lado
    const gru = [[rx0 - 2.0, cz - 3.0, -1], [rx1 + 2.0, cz + 5.0, 1]].map(([x, z, lado], i) => { const G = TR.kit.rgru(escena, i ? 0xf2b705 : 0xe8a400); escena.add(G); G.position.set(x, yA, z); G.rotation.y = lado > 0 ? -Math.PI / 2 : Math.PI / 2; G.mostrar(false);
      const pal = new T.Group(); pal.position.set(x, yA, z + (lado > 0 ? 2.6 : -2.6)); escena.add(pal); pal.add(new T.Mesh(new T.BoxGeometry(1.2, 0.14, 1.0), mStd(0xa57a4e, { roughness: 0.9 }))); pal.children[0].position.y = 0.07;
      const pk = new T.Mesh(new T.BoxGeometry(1.1, 0.62, 0.9), mStd(0xa7acb5, { roughness: 0.88, map: OB.tex.hormigon(2) })); pk.position.y = 0.45; pk.castShadow = true; pal.add(pk); pal.visible = false;
      return { G, pal, lado, lista: libre.filter(o => lado < 0 ? o.p.x < cx : o.p.x >= cx), pick: new T.Vector3(x, yA + 0.95, pal.position.z) }; });
    const pilaPlacas = new T.Group(); pilaPlacas.position.set(grua.position.x, yA, grua.position.z - 6.2); escena.add(pilaPlacas); pilaPlacas.visible = false;
    for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.BoxGeometry(3.0, 0.2, 3.0), MATS.islab); m.position.set(0, 0.2 + i * 0.24, 0); m.castShadow = m.receiveShadow = true; pilaPlacas.add(m); } [-1.1, 0, 1.1].forEach(x => { const t2 = new T.Mesh(new T.BoxGeometry(0.12, 0.1, 3.1), mStd(0xa57a4e, { roughness: 0.9 })); t2.position.set(x, 0.05, 0); pilaPlacas.add(t2); });
    gru.forEach(R2 => { R2.piv = new T.Vector3(R2.G.position.x, R2.G.position.y + 1.42, R2.G.position.z); });
    robArriba = [tSube, tBaja + 3 * TROB, yS1 + 2.2];
    // aparcamiento: acabado su trabajo, cada R-COL rueda por la pista hasta una celda que ninguna pieza ocupará (terrazas, porches)
    const yR0 = yA + 0.1, libreSiempre = PISTA.map(q => { vS.set(q.x, yR0 + 0.55, q.z); vT.set(q.x, yR0 + 1.3, q.z); return segLibre(vS, vT, 1e12, 0.5); });
    const aparca = [0, 1, 2].map(k => { const L = porRobot[k], ult = L.length ? L[L.length - 1] : null, iDe = ult ? ult.ci : (k + 0.5) / 3 * nP; let best = Math.round(iDe), bd = 1e9;
      for (let i = 0; i < nP; i++) if (libreSiempre[i] && Math.floor(i / nP * 3) === k) { const d = Math.abs(i - iDe); if (d < bd) { bd = d; best = i; } }
      return { iDe, iA: best, t0: Math.max(ult ? ult.t : 0, tBaja + 3 * TROB) + 600, dt: 6 * 3600 }; });
    OBRA = { D, cx, cz, hx, hz, robots, grua, gru, ops, balizas, ord, porRobot, porGrua, porMan, porRGRU: libre, anillo, CEL, nCel, rx0, rx1, cajasT, techo, segCaja, segLibre, pilaPlacas, alto, yS1, tSube, tBaja, TROB, PISTA, nP, aparca, cache: new Map() };
  }
  const vObj = new T.Vector3();
  // casa construida hasta tO: lo colocado se ve; las últimas piezas bajan (o, al desmontar, suben) a su sitio
  function construir(D, tO, alto = 1.4) {
    const ventana = Math.max(1800, D.tmax / 220), ctx = D.ctx; ctx.setTiempo(tO);
    ctx.mallas.forEach(im => { const ts = im.userData.ts, base = im.userData.base, a = im.instanceMatrix.array, toc = im.userData.toc; let cambio = false;
      toc.forEach(i => { if (!(ts[i] > tO - ventana && ts[i] <= tO)) { a[i * 16 + 13] = base[i * 16 + 13]; toc.delete(i); cambio = true; } });
      for (let k = im.count - 1; k >= 0 && ts[k] > tO - ventana; k--) { const e = 1 - (tO - ts[k]) / ventana; a[k * 16 + 13] = base[k * 16 + 13] + e * e * alto; toc.add(k); cambio = true; }
      if (cambio) im.instanceMatrix.needsUpdate = true; });
    ctx.grupo.children.forEach(o => { if (!o.isInstancedMesh && o.userData.ts && o.userData.base) { const dt = tO - o.userData.ts[0]; o.position.y = o.userData.base.y + (dt >= 0 && dt < ventana ? (1 - dt / ventana) ** 2 * alto : 0); } });
  }
  function buscar(lista, t) { let lo = 0, hi = lista.length; while (lo < hi) { const m = (lo + hi) >> 1; if (lista[m].t <= t) lo = m + 1; else hi = m; } return lo; }
  function perimetro(O, ang) { const c = Math.cos(ang), s = Math.sin(ang), k = 1 / Math.max(Math.abs(c) / O.hx, Math.abs(s) / O.hz); return [O.cx + c * k, O.cz + s * k]; }
  let infoObra = { t: 0, n: 0, tarea: '' }, hudPrev = '';
  // ciclo de trabajo de una grúa (R-GRU o grúa móvil) con fracción w: coge en su palé, sube por encima de lo construido, gira y
  // extiende la pluma hasta la vertical de la pieza, baja a plomo, suelta (la pieza aparece en la casa), sube y vuelve
  function faseGrua(w, yPick, yV, yPon) { // → f (avance del giro hacia la pieza), cota del gancho, ¿lleva carga?
    if (w < 0.08) return [0, lerp(yV, yPick, sm(w / 0.08)), false]; if (w < 0.12) return [0, yPick, w > 0.1];
    if (w < 0.24) return [0, lerp(yPick, yV, sm((w - 0.12) / 0.12)), true]; if (w < 0.5) return [sm((w - 0.24) / 0.26), yV, true];
    if (w < 0.68) return [1, lerp(yV, yPon, sm((w - 0.5) / 0.18)), true]; if (w < 0.8) return [1, lerp(yPon, yV, sm((w - 0.68) / 0.12)), false];
    return [1 - sm((w - 0.8) / 0.2), yV, false]; }
  // tiempo de obra → w con la suelta (rel) en el instante exacto de la pieza
  const matPieza = (p) => p.fam === 'plaex' ? MATS.plaex : p.fam === 'islab' ? MATS.islab : p.fam === 'pala' ? MATS.pala : null; // material de la pieza colgada
  const alabeo = (t, tA, tR, tB, rel) => t <= tR ? rel * cl((t - tA) / Math.max(1e-6, tR - tA)) : rel + (1 - rel) * cl((t - tR) / Math.max(1e-6, tB - tR));
  // CC 4.1 · reloj de obra por tramos: planta baja, izado de los robots (obra en pausa), planta alta, bajada (pausa) y resto
  function tObra(u) { const O = OBRA, D = O.D, K2 = [[0.1, 0], [0.3, O.tSube], [0.4, O.tSube + 3 * O.TROB], [0.56, O.tBaja], [0.66, O.tBaja + 3 * O.TROB], [0.92, D.tmax]];
    if (u <= K2[0][0]) return 0; if (u >= 0.92) return D.tmax * (1 + 0.02 * sm(rango(u, 0.92, 0.95))); let i = 0; while (u > K2[i + 1][0]) i++; const a = K2[i], b = K2[i + 1]; return lerp(a[1], b[1], (u - a[0]) / (b[0] - a[0])); }
  function escenaObra(u, Tg, tFijo) {
    const O = OBRA, D = O.D; D.raiz.visible = true; D.raiz.position.set(0, 0, 0); D.ctx.setTiempo(0);
    const tO = tFijo != null ? tFijo : tObra(u);
    // anillo iPath: se instala antes del montaje (u 0–0,09) y se retira al terminar (u 0,94–1); en el desmontaje del banco está puesto
    const kA = tFijo != null ? 1 : u < 0.094 ? rango(u, 0.004, 0.09) : u < 0.94 ? 1 : 1 - rango(u, 0.94, 0.995); O.anillo.pintar(kA); O.anillo.anL.visible = O.anillo.anB.visible = kA > 0.001;
    const yRob = O.anillo.yA + 0.1, enAnillo = tFijo == null && (u < 0.094 || u > 0.94);
    construir(D, tO);
    // reloj de ciclos legible (CC 4.0): en la obra corre con u; en el desmontaje del banco, con la fracción de tiempo de obra (hacia atrás)
    const modo = tFijo != null ? 'b' : 'o', sNow = tFijo != null ? tFijo / D.tmax : u, s0 = tFijo != null ? 0 : 0.1, tDe = tFijo != null ? (x) => D.tmax * cl(x) : (x) => tObra(x);
    const per = (seg) => seg / (tFijo != null ? 15 : 36), dsR = per(tFijo != null ? 0.5 : 1.1), dsG = per(1.9), dsM = per(2.6);
    const tarea = (id, lista, c, ds, rel) => { const key = modo + id + '|' + c; let r = O.cache.get(key); if (r !== undefined) return r;
      const tA = tDe(s0 + c * ds), tB = tDe(s0 + (c + 1) * ds), tN = lerp(tA, tB, rel); let best = null, bd = 1e18;
      if (c >= 0 && tB > tA) for (let i = buscar(lista, tA); i < lista.length && lista[i].t <= tB; i++) { const d = Math.abs(lista[i].t - tN); if (d < bd) { bd = d; best = lista[i]; } }
      r = best ? { o: best, tA, tB } : null; O.cache.set(key, r); return r; };
    const celda = (fi) => { const P2 = O.PISTA, n = O.nP, i0 = Math.max(0, Math.min(n - 1, Math.floor(fi))), i1 = Math.min(n - 1, i0 + 1), f = cl(fi - i0); return [lerp(P2[i0].x, P2[i1].x, f), lerp(P2[i0].z, P2[i1].z, f)]; };
    const robotsVis = tFijo != null || (u > 0.094 && u < 0.94);
    // R-COL: un bloque por ciclo; entre bloques el brazo se pliega junto a la base mientras rueda por el anillo, y vuelve a extenderse
    // sobre la hilada (nunca barre en recto por encima del muro)
    // robot en operación de grúa (izado o bajada): lo coloca la grúa más abajo
    const opRobot = (t) => { for (const A of O.alto) { if (A.vacio) continue; if (t >= A.sube[0] && t < A.sube[1]) return { A, w: (t - A.sube[0]) / O.TROB, sube: true }; if (t >= A.baja[0] && t < A.baja[1]) return { A, w: (t - A.baja[0]) / O.TROB, sube: false }; } return null; };
    const opR = opRobot(tO), enSuelo = (k, t) => { const L = O.porRobot[k], i = buscar(L, t); return i ? celda(L[i - 1].ci) : celda((k + 0.5) / 3 * O.nP); };
    // R-COL: un bloque por ciclo; entre bloques el brazo se pliega junto a la base mientras rueda (por el anillo o por el forjado), y
    // vuelve a extenderse sobre la hilada. Arriba: puesto 1 m dentro del muro, sobre el forjado
    const porPuestos = (L, a, b, f) => { if (a === b) return a.spot; const s2 = lerp(a.ac, b.ac, f), dir = b.idx > a.idx ? 1 : -1; let j = a.idx; while (j !== b.idx && (dir > 0 ? L[j + 1].ac < s2 : L[j - 1].ac > s2)) j += dir; const q = L[Math.min(L.length - 1, Math.max(0, j + (j === b.idx ? 0 : dir)))], p0 = L[j], d = Math.abs(q.ac - p0.ac) || 1, g = cl(Math.abs(s2 - p0.ac) / d); return [lerp(p0.spot[0], q.spot[0], g), lerp(p0.spot[1], q.spot[1], g)]; };
    const ciclosRCOL = (r, k, L, idp, yB, xz, park) => { const c = Math.floor((sNow - s0) / dsR), cur = tarea(idp + k, L, c, dsR, 0.75), antes = tarea(idp + k, L, c - 1, dsR, 0.75);
      let prev = antes ? antes.o : null; if (!prev) { const i = buscar(L, tDe(s0 + c * dsR)); prev = i ? L[i - 1] : null; }
      if (!prev && !cur) { const [x, z] = park; r.position.set(x, yB, z); r.updateMatrixWorld(true); V.poseRCOL(r, vObj.set(x + 0.6, yB + 0.95, z), false); return; }
      const a = prev || cur.o, b = cur ? cur.o : a, w = cur ? alabeo(tO, cur.tA, cur.o.t, cur.tB, 0.75) : 1, kb = sm(rango(w, 0.15, 0.55));
      const [x, z] = xz(a, b, kb), fx = lerp(a.p.x, b.p.x, kb), fz = lerp(a.p.z, b.p.z, kb); r.position.set(x, yB, z); r.rotation.y = -Math.atan2(fz - z, fx - x); r.updateMatrixWorld(true);
      // trayectoria comprobada al repartir: sube junto a la base, entra en horizontal a 0,6 m sobre la pieza y baja corto; al salir, al revés
      const dF = Math.hypot(fx - x, fz - z) || 1, plg = [x + (fx - x) / dF * 0.55, yB + 0.95, z + (fz - z) / dF * 0.55], R1 = [plg[0], b.p.y + 0.6, plg[2]], B1 = [b.p.x, b.p.y + 0.6, b.p.z], B2 = [b.p.x, b.p.y + 0.25, b.p.z];
      const L3 = (A, B, k2) => vObj.set(lerp(A[0], B[0], k2), lerp(A[1], B[1], k2), lerp(A[2], B[2], k2));
      if (!cur || w < 0.55 || w >= 0.95) L3(plg, plg, 0); else if (w < 0.62) L3(plg, R1, sm((w - 0.55) / 0.07)); else if (w < 0.7) L3(R1, B1, sm((w - 0.62) / 0.08)); else if (w < 0.75) L3(B1, B2, sm((w - 0.7) / 0.05));
      else if (w < 0.8) L3(B2, B1, sm((w - 0.75) / 0.05)); else if (w < 0.88) L3(B1, R1, sm((w - 0.8) / 0.08)); else L3(R1, plg, sm((w - 0.88) / 0.07));
      V.poseRCOL(r, vObj, !!cur && w > 0.5 && w < 0.75); };
    O.robots.forEach((r, k) => { r.visible = true; O.balizas[k].intensity = noche > 0.3 ? 2.2 : 0; const A = O.alto[k];
      if (opR && opR.A === A) return; // lo lleva la grúa
      if (!A.vacio && tO >= A.sube[1] && tO < A.baja[0]) ciclosRCOL(r, k, A.lista, 'ra', O.yS1 + 0.02, (a, b, f) => porPuestos(A.lista, a, b, f), A.ini); /* arriba: por la cadena de puestos (cada tramo comprobado al repartir) */
      else if (tO >= O.aparca[k].t0) { const Ap = O.aparca[k], f = sm(cl((tO - Ap.t0) / Ap.dt)), [x, z] = celda(lerp(Ap.iDe, Ap.iA, f)), [x2, z2] = celda(lerp(Ap.iDe, Ap.iA, Math.min(1, f + 0.02)) + (f >= 1 ? 1 : 0));
        const sale = tFijo == null ? sm(rango(u, 0.92, 0.94)) : 0, dxo = x - O.cx, dzo = z - O.cz, dn = Math.hypot(dxo, dzo) || 1; r.visible = tFijo != null || u < 0.94;
        r.position.set(x + dxo / dn * 6 * sale, yRob, z + dzo / dn * 6 * sale); r.rotation.y = sale > 0 ? -Math.atan2(dzo, dxo) : -Math.atan2(z2 - z, x2 - x); r.updateMatrixWorld(true); vObj.set(r.position.x, yRob + 0.95, r.position.z); vObj.x += Math.cos(-r.rotation.y) * 0.55; vObj.z += Math.sin(-r.rotation.y) * 0.55; V.poseRCOL(r, vObj, false); }
      else ciclosRCOL(r, k, O.porRobot[k], 'r', yRob, (a, b, f) => celda(lerp(a.ci, b.ci, f)), celda((k + 0.5) / 3 * O.nP)); }); /* abajo: por la pista, celda a celda; al acabar, a su aparcamiento */
    // grúa móvil (placas i-Slab y forjados): ¿trabaja en el ciclo? geometría con holgura sobre lo colocado
    const geoGrua = (q, piv, pick, LMAX, cargaBajo, idx) => { if (q.geo !== undefined) return q.geo; const p = q.o.p, tL = q.tB, top = O.techo(tL), yV = Math.max(top + 1.0, p.y + p.sy / 2 + 0.6) + cargaBajo + p.sy;
      const aP = Math.atan2(pick.z - piv.z, pick.x - piv.x), rP = Math.hypot(pick.x - piv.x, pick.z - piv.z), aT = Math.atan2(p.z - piv.z, p.x - piv.x), rT = Math.hypot(p.x - piv.x, p.z - piv.z); let da = aT - aP; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      const tipAt = (f, H, out = new T.Vector3()) => out.set(piv.x + Math.cos(aP + da * f) * lerp(rP, rT, f), H, piv.z + Math.sin(aP + da * f) * lerp(rP, rT, f));
      let H = yV + 1.5, ok = false; const Hmax = piv.y + LMAX * 0.97;
      for (; H <= Hmax; H += 0.5) { let bien = Math.hypot(rT, H - piv.y) <= LMAX && Math.hypot(rP, H - piv.y) <= LMAX; for (let j = 0; j <= 10 && bien; j++) bien = O.segLibre(piv, tipAt(j / 10, H), tL, 0.3); if (bien) { ok = true; break; } }
      q.geo = ok ? { H, yV, tipAt, yPon: p.y + p.sy / 2 + cargaBajo, yPick: pick.y + cargaBajo + p.sy } : null; return q.geo; };
    if (O.eslR && !opR) O.eslR.visible = false;
    const G = O.porGrua, cM = Math.floor((sNow - s0) / dsM), gTorre = new T.Vector3(); O.grua.userData.partes.torre.getWorldPosition(gTorre); gTorre.y += 1.6;
    const pickM = O.grua.userData.pick || (O.grua.userData.pick = new T.Vector3(O.grua.position.x, O.anillo.yA + 1.0, O.grua.position.z - 6.2));
    const planM = (c) => { const q = tarea('m', G, c, dsM, 0.66); return q && geoGrua(q, gTorre, pickM, 18, 1.6, 'm') ? q : null; };
    const ocupadaM = (sA, sB) => { const tA2 = tDe(sA), tB2 = tDe(sB); if (O.alto.some(A => !A.vacio && ((tB2 > A.sube[0] && tA2 < A.sube[1]) || (tB2 > A.baja[0] && tA2 < A.baja[1])))) return true; for (let c = Math.floor((sA - s0) / dsM); c <= Math.floor((sB - s0) / dsM); c++) if (planM(c)) return true; return false; };
    O.grua.visible = enAnillo || robotsVis; if (O.pilaPlacas) O.pilaPlacas.visible = O.grua.visible;
    if (enAnillo) { const { p, fr } = O.anillo.actual(kA), y0 = O.anillo.yA + (1 - sm(cl(fr))) * 2.6, lleva = fr > 0.02 && fr < 0.98; TR.kit.poseGruaMovil(O.grua, new T.Vector3(p.x, y0 + (lleva ? 1.71 : 4.2), p.z), lleva ? { sx: p.l + 0.01, sy: 0.1, sz: p.a + 0.01, rot: -p.rot } : null, O.anillo.matIP); }
    else if (O.grua.visible && opR) { // izado o bajada de un R-COL: del anillo al forjado (o al revés), colgado de eslingas, por encima de la casa
      const A = opR.A, k = A.k, r = O.robots[k], key = (opR.sube ? 's' : 'b') + k; O.geoRob = O.geoRob || {};
      if (!O.geoRob[key]) { const pS = enSuelo(k, A.sube[0]), de = opR.sube ? [pS[0], yRob, pS[1]] : [A.fin[0], O.yS1 + 0.02, A.fin[1]], a = opR.sube ? [A.ini[0], O.yS1 + 0.02, A.ini[1]] : [pS[0], yRob, pS[1]], tL = opR.sube ? A.sube[1] : A.baja[1], yV = O.techo(tL) + 1.2 + 2.4, piv = gTorre.clone();
        const pol = (P1, P2) => { const aP = Math.atan2(P1[2] - piv.z, P1[0] - piv.x), rP = Math.hypot(P1[0] - piv.x, P1[2] - piv.z), aT = Math.atan2(P2[2] - piv.z, P2[0] - piv.x), rT = Math.hypot(P2[0] - piv.x, P2[2] - piv.z); let da = aT - aP; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; return (f, H) => new T.Vector3(piv.x + Math.cos(aP + da * f) * lerp(rP, rT, f), H, piv.z + Math.sin(aP + da * f) * lerp(rP, rT, f)); };
        const rep = [pickM.x, 0, pickM.z], t1 = pol(rep, de), t2 = pol(de, a), t3 = pol(a, rep); let H = yV + 1.6; for (; H < 24; H += 0.5) { let ok = true; for (let j = 0; j <= 10 && ok; j++) ok = O.segLibre(piv, t1(j / 10, H), tL, 0.3) && O.segLibre(piv, t2(j / 10, H), tL, 0.3) && O.segLibre(piv, t3(j / 10, H), tL, 0.3); if (ok) break; }
        O.geoRob[key] = { de, a, yV, H, t1, t2, t3 }; }
      const G2 = O.geoRob[key], w = opR.w, cuelga = 2.4; let tip, yH, colgado = false, pos = G2.de;
      if (w < 0.12) { tip = G2.t1(sm(w / 0.12), G2.H); yH = G2.yV; } else if (w < 0.2) { tip = G2.t1(1, G2.H); yH = lerp(G2.yV, G2.de[1] + cuelga, sm((w - 0.12) / 0.08)); } else if (w < 0.25) { tip = G2.t1(1, G2.H); yH = G2.de[1] + cuelga; colgado = w > 0.22; }
      else if (w < 0.38) { tip = G2.t1(1, G2.H); yH = lerp(G2.de[1] + cuelga, G2.yV, sm((w - 0.25) / 0.13)); colgado = true; } else if (w < 0.62) { tip = G2.t2(sm((w - 0.38) / 0.24), G2.H); yH = G2.yV; colgado = true; }
      else if (w < 0.78) { tip = G2.t2(1, G2.H); yH = lerp(G2.yV, G2.a[1] + cuelga, sm((w - 0.62) / 0.16)); colgado = true; } else if (w < 0.82) { tip = G2.t2(1, G2.H); yH = G2.a[1] + cuelga; colgado = w < 0.8; pos = G2.a; }
      else if (w < 0.88) { tip = G2.t2(1, G2.H); yH = lerp(G2.a[1] + cuelga, G2.yV, sm((w - 0.82) / 0.06)); pos = G2.a; } else { tip = G2.t3(sm((w - 0.88) / 0.12), G2.H); yH = G2.yV; pos = G2.a; }
      TR.kit.poseGruaMovil(O.grua, new T.Vector3(tip.x, Math.min(yH, tip.y - 1.4), tip.z), null, null, G2.H);
      if (colgado) { const hk = O.grua.userData.partes.gancho.getWorldPosition(new T.Vector3()); r.position.set(hk.x, hk.y - cuelga, hk.z); } else r.position.set(pos[0], pos[1], pos[2]);
      r.updateMatrixWorld(true); V.poseRCOL(r, vObj.set(r.position.x + 0.55, r.position.y + 0.95, r.position.z), false);
      if (!O.eslR) { O.eslR = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(24), 3)), new T.LineBasicMaterial({ color: 0x2b3036 })); O.eslR.frustumCulled = false; escena.add(O.eslR); }
      const hk = O.grua.userData.partes.gancho.getWorldPosition(new T.Vector3()), pa = O.eslR.geometry.attributes.position; [[0.45, 0.3], [-0.45, 0.3], [0.45, -0.3], [-0.45, -0.3]].forEach(([dx, dz], i) => { pa.setXYZ(i * 2, hk.x, hk.y - 0.1, hk.z); pa.setXYZ(i * 2 + 1, r.position.x + dx, r.position.y + 0.45, r.position.z + dz); }); pa.needsUpdate = true; O.eslR.visible = w > 0.2 && w < 0.82; }
    else if (O.grua.visible) { const cur = planM(cM), prev = planM(cM - 1), reposo = new T.Vector3(pickM.x, pickM.y + 4.2, pickM.z);
      if (cur) { const g2 = cur.geo, w = alabeo(tO, cur.tA, cur.o.t, cur.tB, 0.66); let [ff, yH, lleva] = faseGrua(w, g2.yPick, g2.yV, g2.yPon); const tip = g2.tipAt(ff, g2.H), Hp = prev ? prev.geo.H : reposo.y + 3.2;
        if (!prev && w < 0.08) yH = lerp(reposo.y, g2.yPick, sm(w / 0.08));
        TR.kit.poseGruaMovil(O.grua, new T.Vector3(tip.x, Math.min(yH, tip.y - 1.4), tip.z), lleva ? cur.o.p : null, matPieza(cur.o.p), w < 0.08 ? lerp(Hp, g2.H, sm(w / 0.08)) : g2.H); }
      else if (prev) { const wc = (sNow - s0) / dsM - cM, k2 = sm(cl(wc / 0.3)), g2 = prev.geo; TR.kit.poseGruaMovil(O.grua, new T.Vector3(pickM.x, lerp(g2.yV, reposo.y, k2), pickM.z), null, null, lerp(g2.H, reposo.y + 3.2, k2)); }
      else TR.kit.poseGruaMovil(O.grua, reposo, null); }
    // R-GRU: una pieza por ciclo en su mitad de la casa; plegadas si la grúa móvil trae una placa en ese ciclo
    O.gru.forEach((R2, k) => { const GG = R2.G; GG.mostrar(robotsVis); R2.pal.visible = robotsVis; if (!robotsVis) return;
      if (!R2.tipPleg) { GG.plegar(); R2.tipPleg = GG.puntaMundo(new T.Vector3()); }
      const plan = (c) => { const q = tarea('g' + k, R2.lista, c, dsG, 0.68); if (!q || ocupadaM(s0 + c * dsG, s0 + (c + 1) * dsG)) return null; return geoGrua(q, R2.piv, R2.pick, GG.LMAX, 0.4, 'g') ? q : null; };
      const c = Math.floor((sNow - s0) / dsG), cur = plan(c), prev = plan(c - 1);
      if (cur) { const g2 = cur.geo, w = alabeo(tO, cur.tA, cur.o.t, cur.tB, 0.68), [ff, yH, lleva] = faseGrua(w, g2.yPick, g2.yV, g2.yPon); let tip = g2.tipAt(ff, g2.H);
        if (w < 0.08) tip = prev ? g2.tipAt(0, lerp(prev.geo.H, g2.H, sm(w / 0.08))) : tip.clone().lerp(R2.tipPleg, 1 - sm(w / 0.08));
        GG.pose(tip, prev || w >= 0.08 ? yH : Math.min(yH, tip.y - 1), lleva ? cur.o.p : null, matPieza(cur.o.p)); }
      else if (prev) { const wc = (sNow - s0) / dsG - c, k2 = sm(cl(wc / 0.3)), g2 = prev.geo; if (k2 >= 1) GG.plegar(); else GG.pose(g2.tipAt(0, g2.H).lerp(R2.tipPleg, k2), g2.yV, null, null); }
      else GG.plegar();
      GG.baliza.material.color.setRGB(1, 0.62, 0.12).multiplyScalar(Math.sin(Tg * 6 + k) > 0 ? 3 : 0.4); });
    const M2 = O.porMan, im2 = buscar(M2, tO), ma = M2[Math.max(0, im2 - 1)];
    // operarios: solo en turno (07:00–15:00)
    const hora = (7 + tO / 3600) % 24, turno = hora >= 7 && hora < 15;
    O.ops.forEach((o, k) => { o.visible = turno && !!ma; if (ma) { const [x, z] = celda(ma.ci + (k ? 2 : -2)); o.position.set(x, yRob, z); o.rotation.y = -Math.atan2(ma.p.z - z, ma.p.x - x); } /* mira a la pieza (el operario mira a +x) */ });
    if (!D.planOrd) D.planOrd = D.plan.plan.slice().sort((a, b) => a.inicio - b.inicio).map(q => ({ t: q.inicio * 3600, q }));
    const it = buscar(D.planOrd, tO), tarea2 = it ? D.planOrd[it - 1].q : null;
    infoObra = { t: tO, hora, dia: Math.floor(tO / 86400) + 1, turno, n: O.ord.length ? buscar(O.ord, tO) : 0, total: O.ord.length, tarea: tarea2 ? tarea2.nombre : '' };
    return infoObra;
  }

  // ---------- modelos y barrio (capítulos 7 y 8) ----------
  const ARBOLES = (() => { const n = 90, g = new T.Group(); g.visible = false; escena.add(g);
    const copa = new T.InstancedMesh(new T.IcosahedronGeometry(1.4, 1), mStd(0x3f6b45, { roughness: 0.9, flatShading: true }), n), tronco = new T.InstancedMesh(new T.CylinderGeometry(0.12, 0.16, 2, 6), mStd(0x4a3a2c), n);
    copa.castShadow = tronco.castShadow = true; g.add(copa, tronco); return { g, copa, tronco, n }; })();
  const PLINTOS = IDS.map(() => { const p = new T.Mesh(new T.CylinderGeometry(10, 10.4, 0.3, 64), mStd(0x0f1a24, { roughness: 0.5, metalness: 0.2 })); p.receiveShadow = true; p.visible = false; escena.add(p);
    const anillo = new T.Mesh(new T.TorusGeometry(10.2, 0.035, 8, 128), brillo(0x56dce6, 2.2)); anillo.rotation.x = Math.PI / 2; anillo.position.y = 0.16; p.add(anillo); return p; });
  const AERO = (() => { const g = new T.Group(); g.visible = false; escena.add(g); const out = [];
    [[-70, -60], [-40, -95], [10, -110], [60, -85]].forEach(([x, z], i) => { const a = new T.Group(); a.position.set(x, -0.6, z); const torre = new T.Mesh(new T.CylinderGeometry(0.9, 1.5, 48, 18), mStd(0xe9ecef, { roughness: 0.5 })); torre.position.y = 24; a.add(torre);
      const gond = new T.Mesh(new T.BoxGeometry(5, 2.6, 2.6), mStd(0xe9ecef)); gond.position.set(0, 48, 1); a.add(gond); const rotor = new T.Group(); rotor.position.set(0, 48, 2.6); a.add(rotor);
      for (let k = 0; k < 3; k++) { const p = new T.Mesh(new T.BoxGeometry(1.6, 26, 0.35), mStd(0xf2f4f6, { roughness: 0.4 })); p.position.y = 13; const h = new T.Group(); h.rotation.z = k * 2.094; h.add(p); rotor.add(h); }
      const luz = new T.Mesh(new T.SphereGeometry(0.4, 8, 6), brillo(0xff3b30, 4)); luz.position.set(0, 49.6, 0); a.add(luz); g.add(a); out.push({ a, rotor, luz, fase: i }); }); return { g, out }; })();
  // prado: matas de gramíneas instanciadas alrededor de la casa (rompen el plano verde y dan escala)
  const PRADO = (() => { const hojas = []; for (let i = 0; i < 7; i++) { const c = new T.ConeGeometry(0.03, 1, 3, 1, true); c.translate(0, 0.5, 0); c.rotateZ(0.25 + (i % 3) * 0.14); c.rotateY(i / 7 * Math.PI * 2); c.scale(1, 0.7 + (i % 4) * 0.1, 1); hojas.push(c.toNonIndexed()); }
    const geo = T.mergeGeometries(hojas); geo.computeVertexNormals(); const n = 16000, im = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, side: T.DoubleSide }), n); im.visible = false; im.receiveShadow = true; im.frustumCulled = false; escena.add(im);
    const R = FX.rng(404), c = new T.Color(); let k = 0; for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, r = 9 + Math.sqrt(R()) * 85; dummy.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); dummy.rotation.set(0, R() * 6, 0); const sc = 0.25 + R() * 0.45; dummy.scale.set(sc, sc * (0.7 + R() * 0.8), sc); dummy.updateMatrix(); im.setMatrixAt(k, dummy.matrix); c.setHSL(0.18 + R() * 0.08, 0.35 + R() * 0.25, 0.22 + R() * 0.18); im.setColorAt(k++, c); }
    return im; })();
  const CONTACTO = [];
  function restaurar(D) { D.ctx.mallas.forEach(im => { const a = im.instanceMatrix.array, b = im.userData.base; if (!im.userData.toc.size) return; im.userData.toc.forEach(i => { a[i * 16 + 13] = b[i * 16 + 13]; }); im.userData.toc.clear(); im.instanceMatrix.needsUpdate = true; });
    D.ctx.grupo.children.forEach(o => { if (!o.isInstancedMesh && o.userData.base) o.position.y = o.userData.base.y; }); }
  function colocarModelos(modo, Tg) {
    if (modo === 'carrusel') IDS.slice(0, 4).forEach((id, k) => { const D = DATA[id], a = k / 4 * Math.PI * 2 + 0.4, r = 34; D.raiz.visible = true;
      const bx = (D.box.min.x + D.box.max.x) / 2, bz = (D.box.min.z + D.box.max.z) / 2; restaurar(D); D.raiz.position.set(Math.cos(a) * r - bx, 0.15 - yTer(D), Math.sin(a) * r - bz); D.ctx.setTiempo(1e12); D.centro = new T.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
      const P = PLINTOS[k]; P.visible = true; P.position.set(Math.cos(a) * r, 0.0, Math.sin(a) * r); P.scale.set(radioP(D), 1, radioP(D)); contacto(k, D, Math.cos(a) * r, 0.17, Math.sin(a) * r); });
    if (modo === 'barrio') IDS.forEach((id, k) => { const D = DATA[id], col = k % 3, fila = Math.floor(k / 3), x = (col - 1) * 30 + (fila ? 8 : -4), z = (fila - 0.5) * 34;
      const bx = (D.box.min.x + D.box.max.x) / 2, bz = (D.box.min.z + D.box.max.z) / 2; restaurar(D); D.raiz.visible = true; D.raiz.position.set(x - bx, 0.15 - yTer(D), z - bz); D.ctx.setTiempo(1e12); D.centro = new T.Vector3(x, 0, z);
      const P = PLINTOS[k]; P.visible = true; P.position.set(x, 0, z); P.scale.set(radioP(D), 1, radioP(D)); contacto(k, D, x, 0.17, z); });
  }
  function contacto(k, D, x, y, z) { if (!CONTACTO[k]) { const c = FX.contacto(1, 1, 0.5); escena.add(c); CONTACTO[k] = c; } const c = CONTACTO[k], b = D.box; c.scale.set((b.max.x - b.min.x) + 3, 1, (b.max.z - b.min.z) + 3); c.position.set(x, y, z); c.visible = true; }
  const yTer = (D) => D.casa.yTerreno != null ? D.casa.yTerreno : -0.18;
  const radioP = (D) => Math.max(0.75, Math.hypot(D.box.max.x - D.box.min.x, D.box.max.z - D.box.min.z) / 2 / 10 + 0.12);
  function colocarArboles() { const A = ARBOLES; A.g.visible = true; let k = 0; const r2 = () => rnd();
    for (let i = 0; i < A.n; i++) { let x, z, ok = false, tries = 0; while (!ok && tries++ < 30) { x = (r2() - 0.5) * 150; z = (r2() - 0.5) * 120; ok = Object.values(DATA).every(D => !D.centro || Math.hypot(D.centro.x - x, D.centro.z - z) > 13) && (!TERR || TERR.ruta.every(q => Math.hypot(q.x - x, q.z - z) > 7.5)); } /* ni sobre las casas ni sobre las carreteras */
      const s = 0.7 + r2() * 0.9; dummy.position.set(x, 2.2 * s + 0.6, z); dummy.rotation.set(0, r2() * 6, 0); dummy.scale.set(s, s * (1.1 + r2() * 0.4), s); dummy.updateMatrix(); A.copa.setMatrixAt(k, dummy.matrix);
      dummy.position.set(x, 0.4 * s, z); dummy.scale.set(s, s, s); dummy.updateMatrix(); A.tronco.setMatrixAt(k, dummy.matrix); k++; }
    A.copa.instanceMatrix.needsUpdate = A.tronco.instanceMatrix.needsUpdate = true; }

  // ---------- ambiente por capítulo: cielo físico, luz, niebla y entorno PMREM horneado por ambiente ----------
  // sol: dirección de la luz principal (de noche, la luna) · cs: sol del cielo (bajo el horizonte de noche)
  const AMB = {
    noche: { sol: [-0.35, 0.6, -0.55], cs: [0.3, -0.16, -0.9], ci: 0.75, col: 0x9fb4d8, hemi: 0.3, fog: 0x070d16, dens: 0.0062, exp: 1.08, bloom: 0.72, brillo: 0.5, turb: 2, ray: 1, bruma: 0.75, noche: 1, reb: 0x0c121a, env: 0.5 },
    azul: { sol: [-0.75, 0.18, 0.45], cs: [-0.85, 0.015, 0.5], ci: 1.5, col: 0xffb47a, hemi: 0.32, fog: 0x46536a, dens: 0.0038, exp: 1.08, bloom: 0.6, brillo: 0.85, turb: 5, ray: 3, bruma: 0.5, noche: 0.4, reb: 0x2a2a33, env: 0.6 },
    alba: { sol: [0.8, 0.15, -0.3], cs: [0.8, 0.06, -0.3], ci: 2.2, col: 0xffc896, hemi: 0.4, fog: 0x8a8284, dens: 0.0028, exp: 0.92, bloom: 0.6, brillo: 0.55, turb: 6, ray: 2.5, bruma: 0.45, noche: 0.12, reb: 0x6b5a48, env: 0.8 },
    dia: { sol: [0.45, 0.78, 0.35], cs: [0.45, 0.78, 0.35], ci: 3.3, col: 0xfff3e2, hemi: 0.45, fog: 0xa9bfcd, dens: 0.0011, exp: 0.84, bloom: 0.28, brillo: 0.42, turb: 3.2, ray: 1.3, bruma: 0.35, noche: 0, reb: 0x8a7c66, env: 1 },
    oro: { sol: [-0.72, 0.22, 0.5], cs: [-0.72, 0.13, 0.5], ci: 3.0, col: 0xffd2a0, hemi: 0.42, fog: 0xc9a68c, dens: 0.0017, exp: 0.94, bloom: 0.42, brillo: 0.5, turb: 5, ray: 2, bruma: 0.45, noche: 0, reb: 0x7a5a40, env: 0.9 },
    taller: { sol: [0.3, 0.82, 0.4], cs: [0.2, 0.25, 0.9], ci: 2.3, col: 0xfff0e0, hemi: 0.55, fog: 0x18212c, dens: 0.0042, exp: 1.06, bloom: 0.5, brillo: 0.35, turb: 2, ray: 1, bruma: 0.85, noche: 0.5, reb: 0x3a3028, env: 0.7 } };
  const ENV = {};
  function hornearEntornos() { Object.entries(AMB).forEach(([k, A]) => { ENV[k] = FX.entorno(R, new T.Vector3(...A.cs).normalize(), { brillo: A.brillo, noche: A.noche, turb: A.turb, ray: A.ray, fog: new T.Color(A.fog), bruma: A.bruma, rebote: A.reb, lamparas: k === 'noche' || k === 'azul' || k === 'taller' }); }); }
  const cA = new T.Color(), cB = new T.Color(), vA = new T.Vector3(), vB = new T.Vector3(), vS = new T.Vector3();
  let noche = 0;
  function ambiente(a, b, k, solCielo) { const A = AMB[a], B = AMB[b || a]; const u = sm(k || 0), L = (x, y) => lerp(x, y, u);
    const cs = solCielo ? vS.copy(solCielo) : vS.copy(vA.set(...A.cs).normalize()).lerp(vB.set(...B.cs).normalize(), u).normalize();
    const fog = cA.set(A.fog).lerp(cB.set(B.fog), u);
    cielo.ajustar(cs, { brillo: L(A.brillo, B.brillo), noche: L(A.noche, B.noche), turb: L(A.turb, B.turb), ray: L(A.ray, B.ray), fog, bruma: L(A.bruma, B.bruma) });
    escena.fog.color.copy(fog); escena.fog.density = L(A.dens, B.dens);
    sol.intensity = L(A.ci, B.ci); sol.color.set(A.col).lerp(cB.set(B.col), u); hemi.intensity = L(A.hemi, B.hemi); hemi.color.set(0xcfe6ff).lerp(cB.set(B.col), 0.15);
    const envK = u < 0.5 ? a : (b || a); if (ENV[envK] && escena.environment !== ENV[envK]) escena.environment = ENV[envK]; escena.environmentIntensity = L(A.env, B.env);
    noche = L(A.noche, B.noche);
    const sd = solCielo && solCielo.y > 0.04 ? new T.Vector3().copy(solCielo) : new T.Vector3(...A.sol).lerp(new T.Vector3(...B.sol), u).normalize();
    return { sd, exp: L(A.exp, B.exp), bloom: L(A.bloom, B.bloom) }; }
  // sombra ajustada al plano: centro en lo que mira la cámara, radio según el encuadre y ajuste a téxel (sin parpadeo)
  function sombra(c, r, sd) { const sc = sol.shadow.camera; r = Math.round(r); if (sc.right !== r) { Object.assign(sc, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 160 + r * 2 }); sc.updateProjectionMatrix(); }
    const tx = 2 * r / sol.shadow.mapSize.x, x = Math.round(c.x / tx) * tx, z = Math.round(c.z / tx) * tx; sol.target.position.set(x, c.y, z); sol.position.set(x, c.y, z).addScaledVector(sd, 110); sol.target.updateMatrixWorld(); }
  // trayectoria de cámara: Catmull-Rom sobre fotogramas clave [u, px, py, pz, ox, oy, oz] (velocidad continua)
  function camino(K, u, o) { let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const b = K[i], c = K[i + 1], a = K[Math.max(0, i - 1)], d = K[Math.min(K.length - 1, i + 2)], s = cl((u - b[0]) / Math.max(1e-6, c[0] - b[0]));
    const cr = (j) => 0.5 * (2 * b[j] + (-a[j] + c[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s * s + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * s * s * s);
    deseo.p.set(cr(1) + (o ? o.x : 0), cr(2) + (o ? o.y : 0), cr(3) + (o ? o.z : 0)); deseo.o.set(cr(4) + (o ? o.x : 0), cr(5) + (o ? o.y : 0), cr(6) + (o ? o.z : 0)); }

  // ---------- cámara guiada ----------
  const camPos = new T.Vector3(18, 9, 22), camObj = new T.Vector3(0, 1.5, 0), deseo = { p: new T.Vector3(), o: new T.Vector3() };
  const orbita = (c, r, ang, alt, objY = 1.5) => { deseo.p.set(c.x + Math.cos(ang) * r, alt, c.z + Math.sin(ang) * r); deseo.o.set(c.x, objY, c.z); };
  const controles = new T.OrbitControls(cam, lienzo); controles.enabled = false; controles.enableDamping = true; controles.dampingFactor = 0.08; controles.maxPolarAngle = Math.PI * 0.49;
  let libre = false;
  lienzo.addEventListener('pointerdown', () => { if (!libre && arrancado) { libre = true; controles.target.copy(camObj); controles.enabled = true; $('#libre').style.display = 'block'; $('#bCam').classList.add('on'); modoBtn(); } });
  const modoBtn = () => { $('#bExplorar').classList.toggle('on', libre); $('#bGuiada').classList.toggle('on', !libre); $('#bExplorar').textContent = libre ? 'Explorando la escena' : 'Explorar la escena'; };
  $('#libre').onclick = () => salirLibre(); $('#bExplorar').onclick = () => { if (!libre) $('#bCam').click(); }; $('#bGuiada').onclick = () => { if (libre) salirLibre(); }; const salirLibre = () => { libre = false; controles.enabled = false; $('#libre').style.display = 'none'; $('#bCam').classList.remove('on'); modoBtn(); };

  // ---------- capas de texto (HUD al estilo de gemelo de obra: ceja, título, fichas, KPI, puntos y lámina) ----------
  let ultimoTexto = null, capActual = 0, hxPrev = '', kpPrev = '', ptsKey = '', PTS = [];
  const pad2 = (n) => String(n).padStart(2, '0');
  function hx(ceja, titulo, chips, chip) { const k = ceja + titulo + chip; if (k === hxPrev) return; hxPrev = k;
    $('#hx').innerHTML = `<div class="ceja">${ceja}</div><h1>${titulo}</h1><div class="chips">${(chips || []).map((c, i) => `<span class="${i === chip ? 'on' : i < chip ? 'ok' : ''}"><i>${pad2(i + 1)}</i>${c}</span>`).join('')}</div>`; }
  function kpisSet(kp) { const k = kp ? JSON.stringify(kp) : ''; if (k === kpPrev) return; kpPrev = k; $('#kpis').innerHTML = (kp || []).map(x => `<div class="k ${x.col || ''}"><span>${x.l}</span><b>${x.v}</b><small>${x.c || ''}</small></div>`).join(''); }
  function puntosSet(pts) { const key = pts.map(p => p.t).join('|'); PTS = pts; if (key === ptsKey) return; ptsKey = key; $('#puntos').innerHTML = pts.map(p => `<div class="pt"><i></i><b>${p.t}<small>${p.d || ''}</small></b></div>`).join(''); }
  const vP = new T.Vector3();
  function puntosPintar() { const els = $('#puntos').children; for (let i = 0; i < els.length && i < PTS.length; i++) { const p = PTS[i].p; Array.isArray(p) ? vP.set(p[0], p[1], p[2]) : vP.copy(p); vP.project(cam); const el = els[i], sx = (vP.x * 0.5 + 0.5) * innerWidth, sy = (-vP.y * 0.5 + 0.5) * innerHeight, vis = vP.z < 1 && Math.abs(vP.x) < 0.95 && Math.abs(vP.y) < 0.9 && !(sy < 210 && sx > innerWidth - 760) && !(sy < 170 && sx < 700);
    el.style.display = vis ? 'block' : 'none'; if (vis) { el.style.left = ((vP.x * 0.5 + 0.5) * innerWidth).toFixed(1) + 'px'; el.style.top = ((-vP.y * 0.5 + 0.5) * innerHeight).toFixed(1) + 'px'; } } }
  function meta(C) { const k = C.id; if ($('#capnum').dataset.k === k) return; $('#capnum').dataset.k = k;
    $('#capnum').innerHTML = `<div><span>Proyecto</span><b>D-constructiOn</b></div><div><span>Acto</span><b>${ACTOS[C.id]}</b></div><div><span>Capítulo</span><b>${C.t}</b></div><div class="lam"><span>Lámina</span><b>${pad2(C.i + 1)}</b><s>/${CAP.length}</s></div>`; }
  function hudMod(h) { hx(h.ceja, h.titulo, h.chips, h.chip); kpisSet(h.kpis); puntosSet(h.puntos || []);
    const key = h.sub + h.chip; if (key !== ultimoTexto) { ultimoTexto = key; $('#lower').innerHTML = `<div class="anim-in"><div class="k"><b>${pad2(h.chip + 1)}</b> / ${pad2(h.chips.length)}</div><h2>${h.sub}</h2><p>${h.texto}</p>${h.ev ? `<span class="ev ${h.ev === 'doc' ? 'doc' : ''}">${h.ev === 'doc' ? 'dato documentado' : 'hipótesis de proyecto ◇'}</span>` : ''}${h.fuente ? `<span class="fu">${h.fuente}</span>` : ''}</div>`; } }
  function lower(k, h, p, ev) { k = k.replace(/^Capítulo \d+/, 'Capítulo ' + (capActual + 1)); const key = k + h; if (key === ultimoTexto) return; ultimoTexto = key; const el = $('#lower');
    el.innerHTML = h ? `<div class="anim-in"><div class="k">${k}</div><h2>${h}</h2><p>${p || ''}</p>${ev ? `<span class="ev ${ev === 'doc' ? 'doc' : ''}">${ev === 'doc' ? 'dato documentado' : 'hipótesis de proyecto ◇'}</span>` : ''}</div>` : ''; }
  let ultimoPanel = null;
  function panel(html, key) { if (key === ultimoPanel) return; ultimoPanel = key; $('#panel').innerHTML = html ? `<div class="anim-in">${html}</div>` : ''; }
  function titulo(u) { const h = $('#tituloH'); if (!h.dataset.ok) { h.innerHTML = 'D-constructiOn'.split('').map(c => `<span${c === 'O' ? ' class="o"' : ''}>${c === ' ' ? '&nbsp;' : c}</span>`).join(''); h.dataset.ok = 1; }
    const v = u > 0.62 && u < 0.97; [...h.children].forEach((s, i) => s.classList.toggle('v', v && u > 0.62 + i * 0.012)); $('#tituloP').classList.toggle('v', v && u > 0.74); $('#tituloTrio').classList.toggle('v', v && u > 0.8); }

  // ---------- guion ----------
  function capituloDe(t) { return CAP.find(c => t >= c.a && t < c.b) || CAP[CAP.length - 1]; }
  const NAT = () => DATA['nanca-natura'];
  let E = null, FIN = null, CONS = null, TERR = null, HUBM = null; const MOD = {};
  let segPrev = '', fundMod = 0;
  const ENLACE = { r: 24, h: 6.2, y: 2.4, giro: 0.95 }; // plano compartido: final del capítulo 1 = principio del 2 // escala, final y módulos industriales (se crean al cargar)
  const ESC = (h, sub) => { const el = $('#escala'), k = h + sub; if (el.dataset.k === k) return; el.dataset.k = k; el.innerHTML = h ? `<div class="anim-in"><b>${h}</b><span>${sub}</span></div>` : ''; };
  function pilas(u) { const B = NAT().bal, k = sm(rango(u, 0.72, 0.95)), pile = $('#piles');
    if (!pile.dataset.ok) { pile.innerHTML = ['plastico', 'rcd', 'pala'].map(k2 => `<div data-k="${k2}"><b class="cnt" style="color:${CC.dcon.CORRIENTES[k2].color}">0</b><span>${CC.dcon.CORRIENTES[k2].nombre.split(' · ')[0]}</span><small>${({ plastico: 'tableros, bloque PLAEX, perfiles, PET', rcd: `árido reciclado ${f(CC.dcon.opciones(NAT().d).aridoRCD * 100, 0)} % en i-Slab ◇`, pala: 'fibra en hormigón y bloque, perfiles ◇' })[k2]}</small></div>`).join('') + `<p class="tot">Natura traducida: <b>${f(B.total / 1000, 1)} t</b> desviadas · ${f(B.porM2, 0)} kg/m² útil</p>`; pile.dataset.ok = 1; }
    [...pile.querySelectorAll('div')].forEach(d => { d.classList.toggle('v', u > 0.7); d.querySelector('b').textContent = f(B[d.dataset.k] * k / 1000, d.dataset.k === 'pala' ? 2 : 1) + ' t'; }); }
  // reloj con tiempo bala: velocidad 1, baja a 0,1 entre u 0,2 y 0,42 y vuelve (integral numérica, función pura de u)
  function relojMatrix(u, d) { const v = (x) => lerp(0.5, 0.2, sm(rango(x, 0, 0.1))) + 0.6 * Math.exp(-(((x - 0.19) / 0.045) ** 2)) + 0.8 * sm(rango(x, 0.3, 0.42)); /* CC 4.4: más ritmo, tiempo bala con un golpe de velocidad al arrancar el vórtice */ let a = 0; const n = 120, du = u / n; for (let i = 0; i < n; i++) a += v((i + 0.5) * du) * du; return a * d; }
  // cámara del capítulo De cosas a casa: arranca en el plano final del estallido (ENLACE), entra en el remolino, tiempo bala y se abre
  // a una oblicua que orbita mientras se monta la casa; su último plano es el primero de los montones comparativos
  function camTransf(u, tau) { const aE = Math.atan2(CONS.camFin[2], CONS.camFin[0]) + ENLACE.giro, ph = aE + 0.32 * tau + 0.75 * ease(rango(u, 0, 0.62)), kIn = ease(rango(u, 0, 0.16)), kOut = ease(rango(u, 0.46, 0.7)), kFin = ease(rango(u, 0.7, 1));
    const rC = lerp(lerp(lerp(ENLACE.r, 7, kIn), 19, kOut), 25, kFin), yC = lerp(lerp(lerp(ENLACE.h - E.yT, 3.6 + Math.sin(tau * 0.5) * 0.8, kIn), 10.5, kOut), 8.2, kFin), la = ph + 1.05 * (1 - kOut) * kIn;
    const tgt = [lerp(E.cx + Math.cos(la) * 10 * kIn, E.cx, kOut), E.yT + lerp(lerp(ENLACE.y - E.yT, 4.2, kIn), lerp(2.6, 3.2, kFin), kOut), lerp(E.cz + Math.sin(la) * 10 * kIn, E.cz, kOut)];
    return [E.cx + Math.cos(ph) * rC, E.yT + yC, E.cz + Math.sin(ph) * rC, tgt[0], tgt[1], tgt[2]]; }
  function casaCompleta(D, x, y, z) { restaurar(D); D.raiz.visible = true; D.raiz.position.set(x, y, z); D.ctx.setTiempo(1e12); }
  function actualizar(t, dt) {
    const C = capituloDe(t), u = (t - C.a) / C.d, Tg = t;
    // visibilidad por capítulo
    ocultarParticulas(); PRADO.visible = false; PALA.g.visible = false; SIS.g.visible = false; ARBOLES.g.visible = false; AERO.g.visible = false; CONTACTO.forEach(c => c.visible = false);
    Object.values(DATA).concat(Object.values(COPIA)).forEach(D => D.raiz.visible = false); PLINTOS.forEach(p => p.visible = false);
    if (OBRA) { OBRA.anillo.anL.visible = OBRA.anillo.anB.visible = false; OBRA.gru.forEach(R2 => { R2.G.mostrar(false); R2.pal.visible = false; }); OBRA.robots.forEach(r => r.visible = false); OBRA.grua.visible = false; if (OBRA.pilaPlacas) OBRA.pilaPlacas.visible = false; OBRA.ops.forEach(o => o.visible = false); }
    [E && E.g, E && E.TF, CONS && CONS.g].concat(Object.values(MOD).map(m => m.g)).forEach(g => { if (g) g.visible = false; }); if (FIN) { FIN.banco.visible = false; FIN.flujos.visible = false; FIN.MET.forEach(m => { m.ida.visible = m.vuelta.visible = false; }); FIN.pulso.visible = false; FIN.ciudad.visible = false; if (FIN.maq) Object.values(FIN.maq).forEach(B => B.visible = false); } if (TERR) TERR.g.visible = false; if (HUBM) Object.values(HUBM).forEach(B => B.visible = false);
    capActual = C.i; const modulo = !!MOD[C.id]; if (C.id !== 'territorio' && C.id !== 'cierre' && casasMaq) maquetaCasas(false); const maqueta = C.id === 'territorio' || C.id === 'cierre'; TR.kit.matBIM.visible = !maqueta; Object.values(MOD).forEach(Mo => sombrasMod(Mo, !maqueta)); if (MATS.vidrio && MATS.vidrio.emissive) MATS.vidrio.emissive.setRGB(0, 0, 0);
    $('#titulo').style.display = C.id === 'apertura' ? 'block' : 'none'; $('#piles').style.display = C.id === 'transformacion' ? 'flex' : 'none'; $('#escala').style.display = C.id === 'escala' ? 'block' : 'none';
    $('#hud').style.display = C.id === 'obra' ? 'block' : 'none'; $('#capac').style.display = C.id === 'territorio' ? 'grid' : 'none';
    $('#cierre').classList.toggle('v', C.id === 'cierre' && u > 0.3); $('#panel').style.display = ['sistema', 'obra', 'banco', 'metamorfosis'].includes(C.id) || modulo ? 'block' : 'none';
    $('#hx').style.display = (C.id === 'apertura' && u >= 0.8) || ['escala', 'transformacion', 'cierre'].includes(C.id) ? 'none' : 'block'; $('#kpis').style.display = $('#hx').style.display === 'none' ? 'none' : '';
    meta(C); puntosSet([]); document.body.classList.toggle('cine', C.id === 'apertura');
    let amb, pp = { umbral: 1.0 }, rs = 22; kpisSet(null); fundMod = 0;
    suelo.visible = !['territorio', 'cierre'].includes(C.id); // en el final el relieve ya es el suelo (antes, dos capas a 5 cm parpadeaban)
    const yN = yTer(NAT()) - 0.002;
    suelo.material = C.id === 'apertura' ? SUELOS.noche : ['escala', 'transformacion', 'banco', 'metamorfosis', 'territorio', 'cierre', 'plaex'].includes(C.id) ? SUELOS.cesped : ['obra', 'cgm', 'tablero', 'islab'].includes(C.id) ? SUELOS.tierra : SUELOS.taller;
    suelo.position.y = ['obra', 'apertura', 'escala', 'transformacion', 'banco', 'metamorfosis'].includes(C.id) ? yN : ['territorio', 'cierre'].includes(C.id) ? -0.01 : modulo ? -0.24 : -0.002;
    const B = NAT().bal;
    if (C.id === 'apertura') {
      if (u < 0.8) { // hiperconsumo y gente de plástico: de dónde sale el residuo y dónde acaba si nadie lo gestiona
        const uc = u / 0.8; amb = ambiente('noche', 'noche', 0); const r = CONS.actualizar(uc, Tg, noche); amb = ambiente(r.amb[0], r.amb[1], r.amb[2]); camino(r.K, uc); rs = r.rs; hudMod(r.h); titulo(0); pp.umbral = 0.8;
      } else { // o lo convertimos en casa: el mismo montón enterrado estalla, el residuo vuela en remolino y forma la casa; aparece el título
        // CC 4.1 · enlace con el capítulo 2: el remolino forma la Natura (la misma casa del capítulo 2), que se solidifica pieza a pieza
        // donde llegan las escamas; la plaza se hunde bajo un prado que crece, la luz se queda en el amanecer y la cámara termina donde
        // empieza el capítulo 2
        // CC 4.2 · el estallido no forma aún la casa: el residuo sale disparado y queda suspendido a cámara lenta (los restos de escama y
        // los objetos: sillas, botellas, briks, bolsas, cajas); el capítulo siguiente es el efecto matrix sobre esa misma nube
        const v = (u - 0.8) / 0.2, u2 = 0.38 + v * 0.66, cE = relojEstallido(v); amb = ambiente('alba', 'alba', 0); CONS.explotar(v, Tg, noche, SUELOS.cesped); if (v > 0.55) suelo.material = SUELOS.cesped; /* restos tras fijar la cámara */ titulo(u2); rs = 30;
        PRADO.visible = v > 0.6; PRADO.position.set(E.cx, E.yT, E.cz); PRADO.scale.set(1, Math.max(0.001, sm(rango(v, 0.6, 0.97))), 1);
        const cf = CONS.camFin, a0 = Math.atan2(cf[2], cf[0]), r0 = Math.hypot(cf[0], cf[2]), kA = ease(rango(v, 0.05, 0.4)), kB = ease(rango(v, 0.4, 1)), r = lerp(lerp(r0, r0 + 11, kA), ENLACE.r, kB), h = lerp(lerp(cf[1], cf[1] + 6, kA), ENLACE.h, kB);
        orbita({ x: lerp(0, E.cx, kB), z: lerp(0, E.cz, kB) }, r, a0 + v * ENLACE.giro, h, lerp(lerp(3.2, 6.5, kA), ENLACE.y, kB)); lower('', ''); pp.umbral = lerp(0.85, 1, kB);
        CAMR = [deseo.p, camPos]; particulas('estallido', v, cE); E.suspension(v, cE, [deseo.p.toArray(), camPos.toArray()]); }
    } else if (C.id === 'escala') {
      // CC 4.2 · después del montaje: montones comparativos (botellas, vasos) y fardos; uo = reloj del guion anterior (sin las sillas)
      const uo = 0.27 + u * 0.73; amb = ambiente('dia', 'oro', sm(rango(uo, 0.27, 0.4))); const D = NAT(), cifra = E.cifras; casaCompleta(D, 0, 0, 0);
      E.g.visible = true; PRADO.visible = true; PRADO.position.set(E.cx, E.yT, E.cz); PRADO.scale.set(1, 1, 1); E.sillas(0); E.hundirSillas(1);
      const pre = E.MB.userData.dk || 0, kB = lerp(-pre, 1, rango(uo, 0.27, 0.53)), kP = lerp(-pre, 1, rango(uo, 0.5, 0.78)), hunde = 0; /* CC 4.4: preámbulo de caída (los primeros ya vienen del cielo) */ // CC 4.3: los montones se quedan para el plano comparativo final (casa, botellas, vasos y fardos)
      E.crecer(E.MB, kB * 1, Tg); E.crecer(E.MP, kP, Tg); E.MB.position.y = E.yT - hunde * E.MB.userData.h * 1.15; E.MP.position.y = E.yT - hunde * E.MP.userData.h * 1.15; E.MB.visible = E.MB.visible && hunde < 0.99; E.MP.visible = E.MP.visible && hunde < 0.99;
      // CC 4.4 · lluvia en todo el entorno a la vez: nace a 30–36 m (fuera de plano), cae en caída libre, se queda quieta en la hierba y se
      // hunde al final de su vida; empieza y deja de nacer en instantes fijos (t0, t1), así nadie aparece a media altura
      const tDe = (x) => C.a + (x - 0.27) / 0.73 * C.d, VIDA = 3.4;
      const lluv = (L, a, b) => { const on = uo > a && Tg < tDe(b) + VIDA + 0.2; L.visible = on; if (!on) return; L.pintar(Tg, { origen: [E.cx, E.yT + 33, E.cz + 8], caja: [190, 6, 190], vel: [0, -7, 0], disp: [1.2, 1.5, 1.2], g: -9.81, vidaA: 3.0, vidaB: VIDA, t0: tDe(a), t1: tDe(b), tope: E.yT + 0.07, yMin: -1e9, escala: 1, giro: 7, fin: 0.7 }); };
      lluv(E.lluviaB, 0.27, 0.5); lluv(E.lluviaP, 0.5, 0.75); E.apilar(rango(uo, 0.8, 0.97));
      const c = new T.Vector3(E.cx, E.yT, E.cz), mb = E.MB.position, mp = E.MP.position;
      const rb = E.MB.userData.r, rp = E.MP.userData.r, cT = camTransf(1, relojMatrix(1, CAP.find(q => q.id === 'transformacion').d)); // primer plano = último del montaje
      // CC 4.3 · cámaras a media altura y cerca del montón, con el chorro de vertido en el plano; al final, plano comparativo de conjunto
      const cb = E.centroBalas;
      camino([[0.27, cT[0] - c.x, cT[1] - c.y, cT[2] - c.z, cT[3] - c.x, cT[4] - c.y, cT[5] - c.z], [0.34, mb.x - rb * 1.9, rb * 0.32 + 2.5, mb.z + rb * 1.55, mb.x, rb * 0.3, mb.z], [0.41, mb.x + rb * 0.15, rb * 0.3 + 2.2, mb.z + rb * 1.6, mb.x, rb * 0.38, mb.z],
        [0.49, mb.x + rb * 1.35, rb * 0.48 + 3, mb.z + rb * 1.35, mb.x - rb * 0.15, rb * 0.32, mb.z], [0.545, 0, 18, 64, 0, 4, 0], [0.6, mp.x + rp * 1.9, rp * 0.32 + 2.5, mp.z + rp * 1.55, mp.x, rp * 0.3, mp.z], [0.68, mp.x - rp * 0.15, rp * 0.3 + 2.2, mp.z + rp * 1.6, mp.x, rp * 0.38, mp.z],
        [0.77, mp.x - rp * 1.35, rp * 0.48 + 3, mp.z + rp * 1.35, mp.x + rp * 0.15, rp * 0.32, mp.z], [0.85, cb.x - c.x + 26, 7.5, cb.z - c.z + 6, cb.x - c.x - 3, 2.6, cb.z - c.z - 6], [0.93, cb.x - c.x + 22, 12, cb.z - c.z + 30, 0, 3, 0], /* fardos y casa de lado, uno junto al otro */ [1, 0, 22, Math.max(rb, rp) * 2.2 + 32, 0, 4, 0]], uo, c);
      rs = uo < 0.3 ? 40 : 60;
      if (uo < 0.55) ESC(f(cifra.botellas / 1e6, 1) + ' millones', `de botellas de PET de 1,5 L (${OB.UNIDAD.botella.g} g ◇) · sueltas ocupan ${f(cifra.vBot, 0)} m³ (${OB.DENSIDAD.botella} kg/m³ ◇): un montón de ${f(2 * E.MB.userData.r, 0)} m de diámetro y ${f(E.MB.userData.h, 1)} m de alto`);
      else if (uo < 0.8) ESC(f(cifra.vasos / 1e6, 1) + ' millones', `de vasos desechables de 400 ml (${f(OB.UNIDAD.vaso.g, 0)} g ◇) · ${f(cifra.vVas, 0)} m³ sueltos (${OB.DENSIDAD.vaso} kg/m³ ◇) · en superficie se ven ${f(16000)}, debajo están todos`);
      else ESC(f(cifra.balas), `balas prensadas de ${f(cifra.masaBala, 0)} kg (${OB.DENSIDAD.bala} kg/m³ ◇) · ${f(cifra.vBala, 0)} m³, un cubo de ${f(E.ladoBloque, 1)} m de lado: la misma masa, ya lista para triturar`);
      lower('Capítulo 2 · La casa en residuo', 'Una vivienda, a escala real', 'Misma masa, distinto objeto: lo que la casa Natura traducida saca del vertedero, convertido en cosas que conocemos. Masas unitarias del comparador de la plataforma.', 'hip');
    } else if (C.id === 'transformacion') {
      // CC 4.2 · efecto matrix sobre los restos suspendidos del estallido, trituración en el vórtice y montaje de la casa con la escama
      amb = ambiente('alba', 'dia', sm(rango(u, 0.15, 0.95))); PRADO.visible = true; PRADO.position.set(E.cx, E.yT, E.cz); PRADO.scale.set(1, 1, 1); suelo.material = SUELOS.cesped;
      const D = NAT(), tau = relojMatrix(u, C.d), cM = TEST + tau, cm = camTransf(u, tau); deseo.p.set(cm[0], cm[1], cm[2]); deseo.o.set(cm[3], cm[4], cm[5]); CAMR = [deseo.p, camPos];
      const k = E.transformar(u, cM, [deseo.p.toArray(), camPos.toArray()]); particulas('matrix', u, cM); D.raiz.visible = k > 0.001; D.raiz.position.set(0, 0, 0); construir(D, D.tmax * k + (k >= 1 ? D.tmax : 0), 2.4); rs = 40; pilas(u);
      lower('Capítulo 3 · De cosas a casa', u < 0.35 ? 'Sillas, botellas, briks, bolsas, cajas' : u < 0.65 ? 'Triturado en escama' : 'Escama que vuelve a ser casa', u < 0.35 ? 'Objetos de un solo uso y de corta vida, recogidos y clasificados por corriente.' : u < 0.65 ? 'La escama limpia es la materia prima del tablero PLASTICPeople y del bloque PLAEX.' : 'Tablero, bloque, perfil y aislamiento: la envolvente se monta con lo que era residuo.', u < 0.65 ? 'hip' : 'doc');
    } else if (modulo) {
      const Mo = MOD[C.id]; maquetaMod(Mo, false); Mo.g.position.set(0, 0, 0); Mo.g.scale.setScalar(1); Mo.g.rotation.set(0, 0, 0); const r = Mo.actualizar(u, Tg, noche); amb = ambiente(r.amb[0], r.amb[1], r.amb[2]); camino(r.K, r.uK != null ? r.uK : u); rs = r.rs; hudMod(r.h);
      if (r.seg != null) { const key = C.id + ':' + r.seg; if (key !== segPrev) { if (segPrev.startsWith(C.id + ':')) saltar = true; segPrev = key; } } fundMod = r.fund || 0; // corte limpio entre planos del módulo
      if (r.hub && HUBM) Object.entries(r.hub).forEach(([k, p]) => { const B = HUBM[k]; if (!B) return; B.visible = true; B.scale.setScalar(1); B.position.set(p.x, 0.05, p.z); B.rotation.y = 0; }); /* CC 4.4: 5 cm sobre la losa y las marcas del gestor (0 y 0,02 m): sin caras coplanarias que parpadeen */ // hub integral: fábricas a escala real junto al gestor
      if (r.h.barras) panel(`<div class="tarjeta"><div class="fam">Salidas del triaje · fracción en masa ◇</div>${r.h.barras.map(b => `<div class="barra-f"><span>${b.n}</span><i style="width:${(b.p * 260).toFixed(0)}px;background:${b.c}"></i><b>${f(b.p * 100, 0)} %</b></div>`).join('')}<em>Entrada 12,1 t · los porcentajes son de proyecto ◇; los lotes se concilian por pesada en destino.</em></div>`, 'barras' + C.id); else panel('', '');
      pp.umbral = 1.0;
    } else if (C.id === 'pala') {
      amb = ambiente('dia', 'oro', sm(rango(u, 0.6, 1))); escenaPala(u, Tg); rs = 26; hx('Palas de aerogenerador', 'Fibra de vidrio que vuelve a la obra.', ['Corte', 'Perfil hueco', 'Trituración', 'Pérgola'], u < 0.34 ? 0 : u < 0.52 ? 1 : u < 0.78 ? 2 : 3);
      const fx = u < 0.36 ? lerp(-10, 8, u / 0.36) : u < 0.5 ? 0 : u < 0.78 ? lerp(6, 18, rango(u, 0.5, 0.78)) : -3;
      if (u < 0.5) orbita({ x: fx, z: 0 }, 19, 0.85 + u * 0.9, 8.5, 1.3); else if (u < 0.78) orbita({ x: fx, z: 0 }, 20, 0.9, 9, 1.6); else orbita({ x: -3, z: -9 }, 11, 1.2 + (u - 0.78) * 2.4, 5, 1.7);
      if (u < 0.34) lower('Capítulo 6 · Palas', 'Corte en segmentos', 'Una pala de aerogenerador es un laminado de fibra de vidrio y resina sobre núcleo de balsa o espuma. Se corta con disco diamantado y agua en tramos manejables.', 'hip');
      else if (u < 0.52) lower('Capítulo 6 · Palas', 'Sección hueca, perfil útil', 'Cada tramo es un perfil hueco de GFRP: la raíz y los tramos medios pueden trabajar como poste o jácena tras ensayo de lote.', 'hip');
      else if (u < 0.78) lower('Capítulo 6 · Palas', 'Trituración a fibra', 'Lo que no se reutiliza entero se tritura: fibra y carga para hormigón y bloque en fracción baja.', 'hip');
      else lower('Capítulo 6 · Palas', 'De vuelta a la arquitectura', 'Postes y jácenas de pala recuperada y lamas Poles de PLASTICPeople: la pérgola de un porche D-constructiOn.', 'hip');
      pp.umbral = 0.85;
    } else if (C.id === 'sistema') {
      amb = ambiente('taller', 'dia', sm(u)); const act = escenaSistema(u); rs = 6; hx('Sistema constructivo', 'Una esquina, capa a capa.', SIS.capas.map(c => c.nombre), SIS.capas.indexOf(act));
      orbita({ x: -0.3, z: -0.3 }, lerp(9.5, 7.2, ease(u)), 3.75 + u * 0.55, lerp(5.2, 3.2, u), 0.75);
      lower('Capítulo 8 · Sistema', act.nombre, act.sub, /i-Slab/.test(act.nombre) || /RCD/.test(act.sub) ? 'hip' : 'doc');
      panel(`<div class="tarjeta"><div class="fam">Capas de la envolvente</div>${SIS.capas.map(c => `<div style="padding:5px 0;border-bottom:1px solid rgba(86,220,230,.12);${c === act ? 'color:var(--real)' : 'color:var(--muted)'}"><b>${c.nombre}</b><br><span style="font-size:12px">${c.sub}</span></div>`).join('')}</div>`, 'sis' + act.nombre);
    } else if (C.id === 'obra') {
      const info = escenaObra(u, Tg), h = info.hora, el = Math.sin((h - 6.5) / 13 * Math.PI), az = (h - 13) / 12 * Math.PI, sc = new T.Vector3(Math.sin(az) * 0.9, el * 0.85, -Math.cos(az) * 0.6 - 0.2).normalize();
      const dia = Math.cos((h - 13) / 24 * Math.PI * 2);
      amb = ambiente(dia < -0.15 ? 'noche' : dia < 0.35 ? 'alba' : 'dia', dia < -0.15 ? 'alba' : 'dia', dia < -0.15 ? sm((dia + 0.6) / 0.45) : dia < 0.35 ? sm((dia + 0.15) / 0.5) : 1, sc);
      if (u > 0.93) amb = ambiente('dia', 'oro', sm(rango(u, 0.93, 1)));
      const O = OBRA; orbita({ x: O.cx, z: O.cz }, lerp(36, 28, sm(u)), 0.35 + u * 2.6, lerp(17, 10, sm(u)), 2.2); rs = 22; hx('Automontaje 24/7', 'La Natura se monta sola.', ['Anillo iPath', 'Matriz i-Slab', 'Muros PLAEX', 'Forjado', 'Piel', 'Retirada del anillo'], u < 0.094 ? 0 : u > 0.94 ? 5 : 1 + Math.min(3, Math.floor(info.n / Math.max(1, info.total) * 4)));
      kpisSet([{ l: 'Día de obra', v: String(info.dia), c: 'reloj continuo · día y noche', col: 'blanco' }, { l: 'Piezas colocadas', v: f(info.n), c: 'de ' + f(info.total), col: 'lima' }, { l: 'Robots', v: '3 + 2', c: 'R-COL × 3 · R-GRU araña × 2 · grúa móvil', col: 'cian' }, { l: 'Plan', v: f(NAT().plan.dias, 1) + ' d', c: 'núcleo CC · robotizado ◇', col: 'ambar' }]);
      const hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
      const hudHtml = `<div class="reloj">día ${info.dia} · ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}</div><div class="t">${info.tarea}</div>
        <span class="pill on">R-COL × 3 · anillo y planta alta</span><span class="pill on">R-GRU araña × 2 · interiores y piel</span><span class="pill on">grúa · placas</span><span class="pill ${info.turno ? 'on' : 'off'}">operarios ${info.turno ? 'en turno' : 'fuera de turno'}</span>
        <div class="barra"><i style="width:${(info.n / Math.max(1, info.total) * 100).toFixed(1)}%"></i></div><div class="t">${f(info.n)} / ${f(info.total)} piezas colocadas</div>`;
      if (hudHtml !== hudPrev) { $('#hud').innerHTML = hudHtml; hudPrev = hudHtml; }
      if (u < 0.094) lower('Capítulo 9 · Automontaje', 'Primero, la pista: un anillo iPath', `La grúa coloca ${OBRA.anillo.An.length} piezas iPath (J2 de 3 × 1,5 m y J1 en las esquinas) alrededor de la casa: pista firme y drenante por la que circulan los robots, en seco y sin hormigonar en obra ◇.`, 'hip');
      else if (u > 0.94) lower('Capítulo 9 · Automontaje', 'Se retira la pista', 'Terminada la casa, la grúa levanta el anillo pieza a pieza: vuelve a stock para la siguiente obra o se queda como acera y terraza ◇. Cada pieza conserva su etiqueta.', 'hip');
      else { const O2 = OBRA, tq = info.t; if (tq >= O2.tSube && tq < O2.tSube + 3 * O2.TROB) lower('Capítulo 9 · Automontaje', 'La grúa sube los robots a la planta alta', 'Con el forjado terminado, la grúa móvil iza los tres R-COL con eslingas, uno a uno, por encima de lo construido, y los deja sobre la placa: la planta alta se levanta desde dentro, cada robot en un puesto comprobado.', 'hip');
        else if (tq >= O2.tSube && tq < O2.tBaja) lower('Capítulo 9 · Automontaje', 'Planta alta, desde el forjado', 'Cada R-COL trabaja a un metro por dentro del muro, en su tercio de la planta; las minigrúas araña ponen desde fuera lo que les queda lejos y nunca bajan carga cerca de un robot.', 'hip');
        else if (tq >= O2.tBaja && tq < O2.tBaja + 3 * O2.TROB) lower('Capítulo 9 · Automontaje', 'Bajan antes de cerrar la cubierta', 'Terminados los muros de la planta alta, la grúa baja los robots al anillo antes de que lleguen las placas de cubierta; después cada uno aparca donde no estorba.', 'hip');
        else lower('Capítulo 9 · Automontaje', 'Natura se monta sola, hilada a hilada', 'Matriz i-Slab con grúa; muros de planta baja con tres robots R-COL que ruedan sobre el anillo iPath, cada uno en su tramo, y que la grúa sube luego a la planta alta; interiores y piel con dos minigrúas araña R-GRU que bajan cada pieza a plomo por encima de lo construido. Ninguna pluma ni brazo atraviesa lo ya colocado.', 'hip'); }
      const D = NAT(); panel(`<div class="tarjeta"><div class="fam">Plan robotizado · núcleo CC</div><h3>${f(D.plan.dias, 1)} días · ${f(D.plan.horas, 0)} h</h3><em>${f(D.casa.piezas.length)} piezas · ${D.plan.plan.length} tareas · ${f(D.plan.horasPersona, 0)} h·persona</em>
        <div class="kp"><div><b>${f(D.an.masas.total / 1000, 0)} t</b><span>masa total</span></div><div><b>${f(D.an.acv.total / D.casa.areaUtil, 0)}</b><span>kgCO₂e/m² ◇</span></div><div><b>${(D.casa.escaleras[0] || {}).tipo || '—'}</b><span>escalera</span></div><div><b>${(D.casa.portico || {}).postes || 0}</b><span>postes de pórtico</span></div></div></div>`, 'obra');
      pp.umbral = 1.1;
    } else if (C.id === 'banco') { const r = escenaBanco(u, Tg); amb = r.amb; rs = r.rs; pp.umbral = 1.05;
    } else if (C.id === 'metamorfosis') { const r = escenaMetamorfosis(u, Tg); amb = r.amb; rs = r.rs;
    } else if (C.id === 'territorio') { const r = escenaTerritorio(u, Tg, false); amb = r.amb; rs = r.rs; pp.umbral = 0.95;
    } else { const r = escenaTerritorio(u, Tg, true); amb = r.amb; rs = r.rs; lower('', ''); panel('', '');
    }
    if (!['sistema', 'obra', 'banco', 'metamorfosis'].includes(C.id) && !modulo) panel('', '');
    sombra(deseo.o, rs, amb.sd);
    // fundido entre capítulos
    const dIn = t - C.a, dOut = C.b - t, enlace = (C.id === 'apertura' && dOut < 0.6) || (C.id === 'transformacion') || (C.id === 'escala' && dIn < 0.7); // acto I: estallido → matrix y montaje → comparativos, plano continuo, sin fundidos
    const fund = enlace ? 0 : Math.max(fundMod, Math.max(dIn < 0.7 ? 1 - dIn / 0.7 : 0, dOut < 0.6 ? 1 - dOut / 0.6 : 0) * (C.i === 0 && dIn < 0.7 ? 1 : 0.85));
    return { amb, pp, fund };
  }
  // ---------- acto IV: el ciclo (banco de materiales, metamorfosis, territorio circular) ----------
  // Banco: la Natura vive cincuenta años en lapso de tiempo y se desmonta con los mismos robots que la montaron (el guion
  // de obra recorrido hacia atrás); cada pieza sale con su pasaporte a un acopio por familia. Metamorfosis: con ese banco
  // se levantan, una tras otra, cuatro casas Nanca distintas en la misma parcela; la cifra de «tipos de pieza en común» se
  // calcula con los despieces reales. Territorio: el barrio, las cuatro instalaciones del tráiler en maqueta y los flujos
  // de material entre ellas (residuo → centro de gestión → fábricas → casas → vuelta al centro de gestión).
  // en el territorio las instalaciones son maquetas: sin aristas BIM ni sombras propias (de 5.000 a ≈1.500 llamadas de dibujo)
  function sombrasMod(Mo, on) { if (Mo.sombra === on) return; Mo.sombra = on; if (!Mo.casters) { Mo.casters = []; Mo.g.traverse(o => { if (o.castShadow) Mo.casters.push(o); }); } Mo.casters.forEach(o => o.castShadow = on); }
  function maquetaMod(Mo, on, uu, Tg) { if (Mo.maq === on) return; Mo.maq = on;
    if (on) { Mo.g.scale.setScalar(1); Mo.g.position.set(0, 0, 0); Mo.g.rotation.set(0, 0, 0); Mo.actualizar(uu, Tg, noche); Mo.g.updateMatrixWorld(true);
      if (!Mo.det) { Mo.det = []; const sc = new T.Vector3(); Mo.g.traverse(o => { if (!(o.isMesh || o.isLineSegments || o.isSprite)) return; const gs = o.geometry; if (!gs.boundingSphere) gs.computeBoundingSphere(); o.getWorldScale(sc);
        if (o.isLineSegments || o.isSprite || o.frustumCulled === false || gs.boundingSphere.radius * Math.max(sc.x, sc.y, sc.z) < 1.6) Mo.det.push(o); }); }
      Mo.det.forEach(o => { o.userData.v0 = o.visible; o.visible = false; }); }
    else if (Mo.det) Mo.det.forEach(o => { o.visible = o.userData.v0 !== false; }); }
  // hub integral (CC 4.0): las tres fábricas, horneadas una vez como maqueta (una malla por material); el gestor las coloca a escala
  // real a su lado y el territorio, a escala 1:2 junto a su maqueta (misma disposición relativa)
  function prepararHub() { HUBM = {}; [['tablero', 0.5], ['plaex', 0.6], ['islab', 0.4]].forEach(([k, uu]) => { const Mo = MOD[k]; maquetaMod(Mo, true, uu, 0); Mo.g.position.set(0, 0, 0); Mo.g.scale.setScalar(1); Mo.g.rotation.set(0, 0, 0); Mo.g.updateMatrixWorld(true);
    const B = TR.hornearMaqueta(Mo); B.visible = false; escena.add(B); HUBM[k] = B; maquetaMod(Mo, false); Mo.g.visible = false; }); }
  function prepararFinal() {
    // CC 4.0: el banco va al norte, fuera de la huella de todas las casas que salen de él (dos Basic miden 27 m) y lejos de grúas y robots
    const D = NAT(), O = OBRA, b = D.box, medZ = Math.max(...IDS.map(id => (DATA[id].box.max.z - DATA[id].box.min.z) / 2)), x0 = O.cx - 5.2, z0 = O.cz + medZ + 10.5;
    const banco = new T.Group(); banco.visible = false; escena.add(banco);
    const cuenta = (fn) => D.casa.piezas.filter(p => !p.oculto && fn(p)).length;
    const nB = cuenta(p => p.fam === 'plaex'), nP = cuenta(p => p.fam === 'islab' && p.placa), nT = cuenta(p => p.fam === 'pboard'), nE = cuenta(p => ['acero', 'madera', 'pala', 'estructura'].includes(p.fam));
    const geoB = LOD[[0.4064, 0.1016, 0.2032].map(v => v.toFixed(4)).join(':')] || new T.BoxGeometry(0.4064, 0.1016, 0.2032);
    const NPAL = 12, bloques = new T.InstancedMesh(geoB, MATS.plaex, NPAL * 64), palets = new T.InstancedMesh(new T.BoxGeometry(1.2, 0.14, 1.0), mStd(0xa57a4e, { roughness: 0.9 }), NPAL);
    for (let p = 0; p < NPAL; p++) { const cx = x0 + (p % 4) * 1.5, cz = z0 - 6 + Math.floor(p / 4) * 1.3; dummy.position.set(cx, 0.07, cz); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); palets.setMatrixAt(p, dummy.matrix);
      for (let i = 0; i < 64; i++) { const c = Math.floor(i / 8), col = i % 8; dummy.position.set(cx - 0.3 + (col % 2) * 0.6, 0.14 + 0.0508 + c * 0.1016, cz - 0.375 + Math.floor(col / 2) * 0.25); dummy.updateMatrix(); bloques.setMatrixAt(p * 64 + i, dummy.matrix); } }
    const NPL = 10, placas = new T.InstancedMesh(V.geoPlaca(3.0, 3.0, 'M', 0.18), MATS.islab, NPL); for (let i = 0; i < NPL; i++) { dummy.position.set(x0 + 9, 0.1 + 0.09 + i * 0.22, z0 - 4.5); dummy.updateMatrix(); placas.setMatrixAt(i, dummy.matrix); }
    const NTB = 36, tableros = new T.InstancedMesh(new T.BoxGeometry(2.44, 0.02, 1.22), mStd(0xffffff, { roughness: 0.6 }), NTB); { const c = new T.Color(); for (let i = 0; i < NTB; i++) { dummy.position.set(x0 + 9, 0.12 + i * 0.022, z0 + 1.5); dummy.updateMatrix(); tableros.setMatrixAt(i, dummy.matrix); c.set(CC.pp.TABLEROS[i % CC.pp.TABLEROS.length].hex); tableros.setColorAt(i, c); } }
    const NPF = 24, perfiles = new T.InstancedMesh(new T.BoxGeometry(5.0, 0.12, 0.12), mStd(0x8a96a3, { roughness: 0.4, metalness: 0.7 }), NPF); for (let i = 0; i < NPF; i++) { dummy.position.set(x0 + 4.2, 0.08 + Math.floor(i / 6) * 0.13, z0 + 4 + (i % 6) * 0.14); dummy.updateMatrix(); perfiles.setMatrixAt(i, dummy.matrix); }
    [bloques, palets, placas, tableros, perfiles].forEach(m => { m.castShadow = m.receiveShadow = true; banco.add(m); });
    const base = (m) => m.userData.base = m.instanceMatrix.array.slice(); [bloques, palets, placas, tableros, perfiles].forEach(base);
    // tipos de pieza en común con la Natura (despieces reales)
    const tipos = (DD) => { const m = {}; DD.casa.piezas.filter(p => !p.oculto).forEach(p => { m[p.tipo] = (m[p.tipo] || 0) + 1; }); return m; };
    const tN = tipos(D), comun = (DD) => { const t = tipos(DD); let a = 0, n = 0; for (const k in t) { n += t[k]; a += Math.min(t[k], tN[k] || 0); } return a / Math.max(1, n); };
    // el banco de la casa con más material (la Natura: la mayor masa de las seis) se convierte en otras casas; una combinación
    // cabe si sus piezas salen del banco por tipo (despiece real); lo que falta son piezas nuevas de fábrica, lo que sobra queda en el banco
    const totN = Object.values(tN).reduce((a, b) => a + b, 0);
    const combo = (ids) => { const need = {}; ids.forEach(id => { const t = tipos(DATA[id]); for (const k in t) need[k] = (need[k] || 0) + t[k]; }); let usa = 0, nec = 0; for (const k in need) { nec += need[k]; usa += Math.min(need[k], tN[k] || 0); } return { del: usa / Math.max(1, nec), sobra: (totN - usa) / totN, nuevas: nec - usa, nec, usa }; };
    const MET = [['nanca-line'], ['nanca-myway'], ['nanca-basic', 'nanca-basic'], ['cul-ibicenca']].filter(ids => DATA[ids[0]]).map(ids => Object.assign({ ids, id: ids[0], D: DATA[ids[0]], comun: comun(DATA[ids[0]]), nombre: (ids.length > 1 ? ids.length + ' × ' : '') + DATA[ids[0]].m.nombre }, combo(ids)));
    const masaMax = Math.max(...IDS.map(id => DATA[id].an.masas.total)), donante = IDS.find(id => DATA[id].an.masas.total === masaMax);
    // flujos del territorio: arcos entre nodos con partículas que brillan con su color
    const HC = new T.Vector3(-150, 0, 30), SIT = MOD.cgm && MOD.cgm.hub ? MOD.cgm.hub : { tablero: { x: -10, z: -66 }, plaex: { x: 92, z: -76 }, islab: { x: 106, z: 62 } }, enHub = (k) => new T.Vector3(HC.x + SIT[k].x * 0.5, 0, HC.z + SIT[k].z * 0.5);
    const NODOS = { casas: new T.Vector3(2, 0, 0), cgm: HC.clone(), tablero: enHub('tablero'), plaex: enHub('plaex'), islab: enHub('islab'), ciudad: new T.Vector3(-20, 0, 150), eolico: new T.Vector3(-10, 0, -88) };
    const flujos = new T.Group(); flujos.visible = false; escena.add(flujos);
    const arco = (a, b, colores, n = 320, vel = 16) => { const A = NODOS[a].clone().setY(2), B = NODOS[b].clone().setY(2), d = A.distanceTo(B), h = 10 + d * 0.16, pts = [];
      for (let i = 0; i < 10; i++) { const k = i / 9, p = A.clone().lerp(B, k); p.y += Math.sin(k * Math.PI) * h; pts.push([p.x, p.y, p.z]); }
      const fl = FX.flujo({ n, puntos: pts, vel, ancho: 1.2, alto: 0.6, escala: 0.75, geo: new T.IcosahedronGeometry(0.5, 0), colores });
      const ob = fl.material.onBeforeCompile; fl.material.onBeforeCompile = (sh) => { ob(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vCol * 1.8;'); };
      const linea = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 60, 0.12, 6), new T.MeshBasicMaterial({ color: new T.Color(colores[0]).multiplyScalar(1.4), transparent: true, opacity: 0.28, toneMapped: false, depthWrite: false }));
      flujos.add(fl, linea); fl.linea = linea; return fl; };
    const PL = '#56DCE6', RC = '#E8894A', PA = '#B79CF2', LI = '#c6f432';
    const ARCOS = [arco('ciudad', 'cgm', [PL, '#9fe9ef']), arco('casas', 'cgm', [RC, PL], 200, 12), arco('eolico', 'cgm', [PA, '#d4c6f7'], 160), arco('cgm', 'tablero', [PL, '#bff3f7']), arco('cgm', 'plaex', [PL, RC]), arco('cgm', 'islab', [RC, '#f3b38a']),
      arco('tablero', 'casas', [LI, '#e3fb8f']), arco('plaex', 'casas', [LI, '#e3fb8f']), arco('islab', 'casas', [LI, '#e3fb8f'])];
    // ciudad de origen: manzanas con ventanas que se encienden de noche
    const vent = FX.canvas('ventanas', 128, (x, n) => { x.fillStyle = '#2a2f35'; x.fillRect(0, 0, n, n); const R2 = FX.rng(8); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = R2() < 0.45 ? '#ffd9a0' : '#11161b'; x.fillRect(i * 16 + 4, j * 16 + 5, 8, 7); } }, 1);
    const ciudad = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: 0xc9c2b6, roughness: 0.8, emissive: 0xffffff, emissiveMap: vent, emissiveIntensity: 0 }), 140); ciudad.castShadow = ciudad.receiveShadow = true; escena.add(ciudad); ciudad.visible = false;
    { const R2 = FX.rng(31); for (let i = 0; i < 140; i++) { const w = 8 + R2() * 10, h = 8 + R2() * R2() * 46; dummy.position.set(-90 + (i % 14) * 13 + R2() * 3, h / 2, 140 + Math.floor(i / 14) * 13); dummy.rotation.set(0, 0, 0); dummy.scale.set(w, h, w * (0.7 + R2() * 0.6)); dummy.updateMatrix(); ciudad.setMatrixAt(i, dummy.matrix); } }
    // metamorfosis: corriente de piezas del banco a cada casa (y de vuelta al desmontar). CC 4.0: termina fuera de la fachada que mira
    // al banco, donde trabajan los robots; nunca entra en la casa ni cruza otra
    const colsP = ['#a7acb5', '#c6f432', '#56DCE6'].concat(CC.pp.TABLEROS.slice(0, 4).map(t => t.hex)), yG = yTer(D);
    const corriente = (zFin, rev) => { const pts = []; for (let i = 0; i < 9; i++) { const k = i / 8; pts.push([lerp(x0 + 5, O.cx, k), yG + 1.2 + Math.sin(k * Math.PI) * 4.5, lerp(z0 - 2, zFin, k)]); } if (rev) pts.reverse();
      const fl = FX.flujo({ n: rev ? 500 : 700, puntos: pts, vel: 7, ancho: 2.2, alto: 1.0, escala: 0.22, geo: new T.BoxGeometry(1, 0.5, 0.5), colores: colsP }); const ob = fl.material.onBeforeCompile; fl.material.onBeforeCompile = (sh) => { ob(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vCol * 0.9;'); }; fl.visible = false; escena.add(fl); return fl; };
    const zFinDe = (ids) => O.cz + Math.max(...ids.map(id => (DATA[id].box.max.z - DATA[id].box.min.z) / 2)) + 1.6;
    MET.forEach(m => { m.ida = corriente(zFinDe(m.ids), false); m.vuelta = corriente(zFinDe(m.ids), true); });
    const ida = MET[0].ida, vuelta = MET[0].vuelta;
    const pulso = new T.Mesh(new T.RingGeometry(0.96, 1, 96), new T.MeshBasicMaterial({ color: new T.Color(0.78, 0.96, 0.2).multiplyScalar(2.2), transparent: true, opacity: 0, toneMapped: false, depthWrite: false, side: T.DoubleSide })); pulso.rotation.x = -Math.PI / 2; pulso.position.set(O.cx, yTer(D) + 0.06, O.cz); pulso.visible = false; escena.add(pulso);
    FIN = { banco, bloques, palets, placas, tableros, perfiles, nB, nP, nT, nE, MET, NODOS, flujos, ARCOS, ciudad, x0, z0, donante, totN, ida, vuelta, pulso };
  }
  const recorte = (m, k) => { const a = m.instanceMatrix.array, b = m.userData.base, n = m.count, vis = Math.round(n * cl(k)); if (m.userData.vis === vis) return; m.userData.vis = vis; for (let i = 0; i < n; i++) { const s = i < vis ? 1 : 0.0001; for (let j = 0; j < 16; j++) a[i * 16 + j] = j < 12 ? b[i * 16 + j] * s : b[i * 16 + j]; } m.instanceMatrix.needsUpdate = true; };
  function escenaBanco(u, Tg) {
    const D = NAT(), O = OBRA; FIN.banco.visible = true;
    const vida = u < 0.32, k = rango(u, 0.34, 0.96), anios = Math.round(lerp(0, 50, sm(rango(u, 0.02, 0.3))));
    let amb, hora = 12;
    if (vida) { restaurar(D); D.raiz.visible = true; D.raiz.position.set(0, 0, 0); D.ctx.setTiempo(1e12); O.robots.forEach(r => r.visible = false); O.grua.visible = false; O.gru.forEach(R2 => { R2.G.mostrar(false); R2.pal.visible = false; }); if (O.pilaPlacas) O.pilaPlacas.visible = false; O.ops.forEach(o => o.visible = false);
      hora = (u / 0.32 * 3 * 24 + 9) % 24; const el = Math.sin((hora - 6.5) / 13 * Math.PI), az = (hora - 13) / 12 * Math.PI, sc = new T.Vector3(Math.sin(az) * 0.9, el * 0.85, -Math.cos(az) * 0.6 - 0.2).normalize(), dia = Math.cos((hora - 13) / 24 * Math.PI * 2);
      amb = ambiente(dia < -0.15 ? 'noche' : dia < 0.35 ? 'alba' : 'dia', dia < -0.15 ? 'alba' : 'dia', dia < -0.15 ? sm((dia + 0.6) / 0.45) : dia < 0.35 ? sm((dia + 0.15) / 0.5) : 1, sc);
      if (MATS.vidrio) { MATS.vidrio.emissive = MATS.vidrio.emissive || new T.Color(); MATS.vidrio.emissive.setRGB(1, 0.78, 0.5).multiplyScalar(noche * 1.6); }
      orbita({ x: O.cx, z: O.cz }, 30, 0.6 + u * 1.2, 12, 2.4);
    } else { if (MATS.vidrio && MATS.vidrio.emissive) MATS.vidrio.emissive.setRGB(0, 0, 0); const info = escenaObra(0, Tg, D.tmax * (1 - sm(k)) * 1.0); amb = ambiente('dia', 'oro', sm(rango(u, 0.6, 1)));
      orbita({ x: O.cx + 1, z: O.cz + 5 }, lerp(34, 38, k), 0.9 + k * 1.4, lerp(13, 17, k), 2.0); }
    const kS = vida ? 0 : sm(k); recorte(FIN.palets, kS > 0.005 ? 1 : 0); recorte(FIN.bloques, kS); recorte(FIN.placas, kS); recorte(FIN.tableros, kS); recorte(FIN.perfiles, kS);
    const ev = anios < 12 ? 'Año 0 · alta de cada pieza con su pasaporte' : anios < 25 ? 'Año 12 · se cambian 6 tableros de la piel (clips y rastreles)' : anios < 40 ? 'Año 25 · ampliación sobre la placa i-Slab, sin derribo' : 'Año 50 · fin de la vida útil de proyecto ◇';
    hx('Banco de materiales', 'Toda casa es un banco de materiales.', ['Vida', 'Mantenimiento', 'Desmontaje', 'Acopio por familia'], vida ? (anios < 12 ? 0 : 1) : k < 0.6 ? 2 : 3);
    const an = D.an, rec = kS * an.masas.total;
    kpisSet([{ l: vida ? 'Años de uso' : 'Masa recuperada', v: vida ? String(anios) : f(rec / 1000, 1) + ' t', c: vida ? 'lapso de tiempo · ' + String(Math.floor(hora)).padStart(2, '0') + ' h' : 'de ' + f(an.masas.total / 1000, 1) + ' t', col: 'lima' },
      { l: 'Piezas con pasaporte', v: f(D.casa.piezas.filter(p => !p.oculto).length), c: 'identidad, lote, montaje, uso', col: 'blanco' },
      { l: 'Masa en uniones secas', v: f(an.circ.desmontable * 100, 0) + ' %', c: 'cola de milano, clips, tornillo', col: 'cian' }, { l: 'Índice MCI', v: f(an.circ.MCI, 2), c: 'Ellen MacArthur · ponderado ◇', col: 'ambar' }]);
    lower(vida ? 'Capítulo 12 · Banco de materiales' : 'Capítulo 12 · Banco de materiales', vida ? ev : 'Se desmonta con los robots que la montaron', vida ? 'La casa se usa, se mantiene y crece. Cada cambio queda escrito en el pasaporte de sus piezas.' : `El guion de obra, al revés: ${f(FIN.nB)} bloques PLAEX bajan de su cola de milano, ${f(FIN.nP)} placas i-Slab se desatornillan y ${f(FIN.nT)} tableros salen de sus rastreles. Al acopio, por familia.`, vida ? 'hip' : 'doc');
    panel(`<div class="tarjeta"><div class="fam">Acopio por familia · Natura</div>${[['Bloques PLAEX', FIN.nB, 'reutilización directa'], ['Placas i-Slab', FIN.nP, 'reutilización · atornilladas'], ['Tableros PLASTICPeople', FIN.nT, 'reutilizar o volver a escama'], ['Perfiles y estructura', FIN.nE, 'acero, madera y pala']].map(([n, c, d]) => `<div class="fila-b"><b>${f(Math.round(c * kS))}</b><span>${n}<small>${d}</small></span></div>`).join('')}</div>`, 'banco' + Math.round(kS * 20) + vida);
    puntosSet(vida ? [] : [{ p: new T.Vector3(FIN.x0 + 2, 1.4, FIN.z0 - 5), t: 'Palés PLAEX', d: 'por hilada, como llegaron' }, { p: new T.Vector3(FIN.x0 + 9, 2.4, FIN.z0 - 4.5), t: 'Placas i-Slab', d: 'misma trama de 750 mm' }]);
    return { amb, rs: 24 };
  }
  function escenaMetamorfosis(u, Tg) {
    const N0 = NAT(), O = OBRA; FIN.banco.visible = true; const n = FIN.MET.length, kk = Math.min(n - 1, Math.floor(u * n)), w = u * n - kk, M2 = FIN.MET[kk];
    FIN.MET.forEach((m, i) => { if (i !== kk) m.ids.forEach((id, j) => { const DD = j ? COPIA[id] : DATA[id]; if (DD) { restaurar(DD); DD.raiz.visible = false; } }); });
    // casas de la combinación, en la parcela de la Natura (dos Basic: lado a lado)
    const casas = M2.ids.map((id, j) => j ? COPIA[id] : DATA[id]).filter(Boolean), anchoT = casas.reduce((a, DD) => a + (DD.box.max.x - DD.box.min.x), 0) + (casas.length - 1) * 3;
    let xo = O.cx - anchoT / 2; const kb = w < 0.5 ? ease(w / 0.5) : w < 0.8 ? 1 : 1 - ease((w - 0.8) / 0.2);
    casas.forEach((DD, j) => { const bx = (DD.box.min.x + DD.box.max.x) / 2, bz = (DD.box.min.z + DD.box.max.z) / 2, ax = DD.box.max.x - DD.box.min.x; DD.raiz.visible = true; DD.raiz.position.set(xo + ax / 2 - bx, yTer(N0) - yTer(DD), O.cz - bz); xo += ax + 3;
      const kj = cl(kb * 1.08 - j * 0.08); construir(DD, DD.tmax * kj + (kj >= 1 ? DD.tmax : 0), 2.2); });
    // el banco se vacía en proporción a las piezas que salen de él y se rellena al desmontar
    const kS = 1 - kb * (1 - M2.sobra); recorte(FIN.bloques, kS); recorte(FIN.placas, kS); recorte(FIN.tableros, kS); recorte(FIN.perfiles, kS);
    const rr = Math.max(anchoT, ...casas.map(DD => DD.box.max.z - DD.box.min.z)), cc = { x: O.cx, z: O.cz };
    // un ángulo por casa: contrapicado que gira, oblicua alta, travelling lateral (dos Basic) y aproximación desde lejos
    if (kk === 0) orbita(cc, rr * 0.95 + 12, 0.3 + w * 1.4, 3.2 + w * 2, 3.4);
    else if (kk === 1) { const a = 1.6 + w * 1.1; deseo.p.set(cc.x + Math.cos(a) * (rr * 1.05 + 10), rr * 0.75 + 9, cc.z + Math.sin(a) * (rr * 1.05 + 10)); deseo.o.set(cc.x, 2.6, cc.z); } // oblicua alta (≈ 35°), no cenital
    else if (kk === 2) { deseo.p.set(cc.x - anchoT * 0.7 + w * anchoT * 1.4, 7 + Math.sin(w * Math.PI) * 3, cc.z + rr * 0.9 + 14); deseo.o.set(cc.x + (w - 0.5) * anchoT * 0.5, 2.4, cc.z); }
    else { const e = ease(cl(w / 0.6)); orbita(cc, lerp(rr * 2 + 34, rr * 0.9 + 11, e), 2.3 + w * 0.7, lerp(22, 4.5, e), lerp(2, 3, e)); }
    // corriente de piezas: del banco a la casa mientras se monta; de vuelta mientras se desmonta; pulso al empezar
    M2.ida.visible = w < 0.5; M2.vuelta.visible = w > 0.8; if (M2.ida.visible) M2.ida.pintar(Tg, {}); if (M2.vuelta.visible) M2.vuelta.pintar(Tg, {});
    const kp = cl(w / 0.14); FIN.pulso.visible = kp < 1; FIN.pulso.scale.setScalar(2 + kp * (rr + 8)); FIN.pulso.material.opacity = (1 - kp) * 0.9;
    const m = M2.D.m, fam = N.FAMILIAS[m.familia] || {};
    hx('Mismas piezas, otra casa', 'El banco de la Natura se vuelve a construir.', FIN.MET.map(x => x.nombre), kk);
    kpisSet([{ l: 'Piezas del banco', v: f(M2.del * 100, 0) + ' %', c: 'de las que pide ' + M2.nombre + ' · despiece real', col: 'lima' }, { l: 'Sobra en el banco', v: f(M2.sobra * 100, 0) + ' %', c: 'de las ' + f(FIN.totN) + ' piezas de la Natura', col: 'cian' },
      { l: 'Piezas nuevas', v: f(M2.nuevas), c: 'de fábrica, por tipo que falta', col: 'ambar' }, { l: 'Montaje robotizado', v: f(casas.reduce((a, DD) => a + DD.plan.dias, 0), 1) + ' d', c: 'mismo planificador', col: 'blanco' }]);
    lower('Capítulo 13 · Metamorfosis', `${M2.nombre} · ${fam.statement || fam.line || ''}`, `Del banco de la Natura —la casa con más material del barrio, ${f(N0.an.masas.total / 1000, 0)} t— sale ${M2.ids.length > 1 ? 'para ' + M2.nombre : 'una ' + m.nombre}: el ${f(M2.del * 100, 0)} % de sus piezas ya estaba en el banco, faltan ${f(M2.nuevas)} piezas nuevas y queda un ${f(M2.sobra * 100, 0)} % para la siguiente obra.`, 'doc');
    puntosSet([{ p: new T.Vector3(FIN.x0 + 4, 2.6, FIN.z0 - 2), t: 'Banco de la Natura', d: f(Math.round(FIN.totN * kS)) + ' piezas en acopio' }]);
    panel('', ''); return { amb: ambiente('oro', 'oro', 0), rs: 30 };
  }
  // casas en modo maqueta (territorio y cierre): sin sombras propias y con sus mallas sueltas fundidas por material
  let casasMaq = null;
  function maquetaCasas(on) { if (casasMaq === on) return; casasMaq = on;
    IDS.forEach(id => { const D = DATA[id]; if (!D.maq) { restaurar(D); D.ctx.setTiempo(1e12); D.raiz.position.set(0, 0, 0); D.raiz.updateMatrixWorld(true); const B = TR.hornearMaqueta({ g: D.raiz }, { sinInstancias: true }); D.maq = B; D.raiz.add(B); B.visible = false; D.sombras = []; D.raiz.traverse(o => { if (o.isMesh && o.castShadow) D.sombras.push(o); }); }
      D.maq.visible = on; D.maq.userData.fuentes.forEach(o => { o.visible = !on; }); D.sombras.forEach(o => { o.castShadow = !on; }); }); }
  function escenaTerritorio(u, Tg, cierre) {
    maquetaCasas(true); colocarModelos('barrio', Tg); PLINTOS.forEach(p => p.visible = false); /* las casas sobre el suelo iPath del barrio, sin peanas */ if (!ARBOLES.hechos) { colocarArboles(); ARBOLES.hechos = 1; } ARBOLES.g.visible = true; AERO.g.visible = true; FIN.flujos.visible = true; FIN.ciudad.visible = true;
    AERO.out.forEach(a => { a.rotor.rotation.z = Tg * 0.9 + a.fase; a.luz.visible = (Math.floor(Tg * 1.2 + a.fase) % 2) === 0; });
    // instalaciones en maqueta horneada: una malla por material (se hace una vez, la primera vez que se entra)
    // CC 4.0 · hub integral: gestor y fábricas juntos, a 1:2, con la misma disposición que en su capítulo (las fábricas son las maquetas del hub)
    const colocaT = (k, B) => { const p = FIN.NODOS[k]; B.scale.setScalar(0.5); B.position.set(p.x, k === 'cgm' ? 0.24 : 0.27, p.z); B.rotation.y = 0; }; /* la solera de la maqueta queda por encima del patio y de las calles; CC 4.4: las fábricas, 3 cm sobre la losa del gestor */
    if (!FIN.maq) { FIN.maq = {}; ['cgm', 'tablero', 'plaex', 'islab'].forEach(k => { let B; if (k === 'cgm') { const Mo = MOD.cgm; maquetaMod(Mo, true, 0.66, Tg); Mo.g.position.set(0, 0, 0); Mo.g.scale.setScalar(1); Mo.g.rotation.set(0, 0, 0); B = TR.hornearMaqueta(Mo); escena.add(B); Mo.g.visible = false; } else B = HUBM[k];
      colocaT(k, B); FIN.maq[k] = B; B.updateMatrixWorld(true); TERR.sitio(new T.Box3().setFromObject(B)); }); }
    Object.entries(FIN.maq).forEach(([k, B]) => { colocaT(k, B); B.visible = true; }); TERR.pintar(u, Tg, noche);
    if (MATS.vidrio) { MATS.vidrio.emissive = MATS.vidrio.emissive || new T.Color(); MATS.vidrio.emissive.setRGB(1, 0.78, 0.5).multiplyScalar(noche * 1.2); }
    // el ciclo por pasos: solo brillan los flujos del paso; el resto queda en hilo tenue
    const PASOS = [[], [0, 2], [3, 4, 5], [6, 7, 8], [1], [0, 1, 2, 3, 4, 5, 6, 7, 8]], paso = cierre ? 5 : u < 0.16 ? 0 : u < 0.34 ? 1 : u < 0.52 ? 2 : u < 0.7 ? 3 : u < 0.86 ? 4 : 5, act = PASOS[paso];
    FIN.ARCOS.forEach((fl, i) => { const on = act.includes(i); fl.visible = on || paso === 0; fl.linea.material.opacity = on ? 0.5 : paso === 0 ? 0.22 : 0.06; if (fl.visible) fl.pintar(Tg, {}); });
    const nieblaT = () => { escena.fog.density *= 0.3; };
    FIN.ciudad.material.emissiveIntensity = noche * 1.4;
    let amb; if (!cierre) { amb = ambiente('oro', 'azul', sm(rango(u, 0.55, 1)));
      // arranque bajo en el barrio y subida a una vista de conjunto estable, que gira despacio hacia los nodos del paso
      const low = { p: new T.Vector3(lerp(30, -12, ease(rango(u, 0, 0.14))), lerp(5, 9, u / 0.14), lerp(44, 50, u / 0.14)), o: new T.Vector3(lerp(2, -6, u / 0.14), 3, 0) };
      const NN = FIN.NODOS, foco = paso === 1 ? NN.cgm.clone().add(NN.ciudad).multiplyScalar(0.5) : paso === 2 ? NN.cgm.clone().lerp(NN.plaex, 0.5) : paso === 3 ? NN.casas.clone().lerp(NN.plaex, 0.3) : paso === 4 ? NN.casas.clone().lerp(NN.cgm, 0.5) : new T.Vector3(0, 0, 0);
      const ang = 1.38 + rango(u, 0.16, 1) * 0.42, alto = { p: new T.Vector3(Math.cos(ang) * 270 + foco.x * 0.25, 185, Math.sin(ang) * 270 + 20 + foco.z * 0.25), o: new T.Vector3(foco.x * 0.3, 0, foco.z * 0.3 - 14) }; // oblicua desde el norte: colinas y molinos al fondo // casi cenital: nada tapa el ciclo
      const ks = ease(rango(u, 0.1, 0.24)); deseo.p.copy(low.p).lerp(alto.p, ks); deseo.o.copy(low.o).lerp(alto.o, ks); }
    else { amb = ambiente('azul', 'noche', 0.45 * sm(rango(u, 0, 0.6))); deseo.p.set(lerp(40, 10, ease(u)), lerp(80, 150, ease(u)), lerp(170, 120, ease(u))); deseo.o.set(0, 0, -10); }
    if (!cierre) {
      const anios = Math.round(lerp(1, 30, sm(u))), tot = Object.values(DATA).reduce((s, D) => s + D.bal.total, 0), pz = Object.values(DATA).reduce((s, D) => s + D.casa.piezas.length, 0);
      hx('Territorio circular', 'La ciudad se recicla en casas.', ['Barrio', 'Residuo', 'Hub integral', 'Fábricas → casas', 'Retorno', 'El ciclo entero'], paso);
      kpisSet([{ l: 'Casas del barrio', v: String(Object.keys(DATA).length), c: 'seis modelos Nanca traducidos', col: 'blanco' }, { l: 'Residuo desviado', v: f(tot / 1000, 0) + ' t', c: 'suma de los seis balances ◇', col: 'lima' },
        { l: 'Piezas con pasaporte', v: f(pz), c: 'trazables de la bala a la casa', col: 'cian' }, { l: 'Horizonte', v: 'año ' + anios, c: 'cada casa vuelve al banco', col: 'ambar' }]);
      const TT = [['Un barrio hecho de residuo', 'Seis casas sobre suelo iPath: cada pieza sabe de qué lote viene y adónde volverá.'], ['La ciudad y el parque eólico entregan', 'Envases, film, obra y palas llegan en bruto al centro de gestión: nada va directo a vertedero.'],
        ['Un hub integral', 'El gestor y las fábricas, pegados y servidos por vehículos: camión de granza y tablero, plataforma autónoma de fardos, volquete de árido RCD y hormigonera a i-Slab · iPath.'], ['Las fábricas hacen el barrio', 'Tablero, bloque A1, placa J y pieza iPath llegan a obra con su pasaporte; los robots montan en seco.'],
        ['Y el barrio vuelve al centro de gestión', 'Al final de su vida, cada casa se desmonta: sus piezas vuelven al banco o, si no sirven, a escama y árido.'], ['Un metabolismo, no una cadena', 'Residuo → centro de gestión → fábricas → casas → banco → centro de gestión. El mismo material, otra vez.']];
      lower('Capítulo 14 · Territorio circular', TT[paso][0], TT[paso][1], 'hip');
      const N2 = FIN.NODOS, L = { cgm: { p: N2.cgm.clone().setY(12), t: 'Centro de gestión', d: 'todo entra en bruto' }, tablero: { p: N2.tablero.clone().setY(9), t: 'PLASTICPeople', d: 'tablero' }, plaex: { p: N2.plaex.clone().setY(9), t: 'PLAEX', d: 'bloque A1' },
        islab: { p: N2.islab.clone().setY(9), t: 'i-Slab · iPath', d: 'placa J y pieza iPath' }, ciudad: { p: N2.ciudad.clone().setY(30), t: 'Ciudad', d: 'envases, film, obra' }, eolico: { p: N2.eolico.clone().setY(50), t: 'Parque eólico', d: 'palas al final de su vida' }, casas: { p: new T.Vector3(2, 9, 0), t: 'Barrio D-constructiOn', d: 'seis casas, un banco' } };
      puntosSet((paso === 0 ? ['casas'] : paso === 1 ? ['ciudad', 'eolico', 'cgm'] : paso === 2 ? ['cgm', 'tablero', 'plaex', 'islab'] : paso === 3 ? ['tablero', 'plaex', 'islab', 'casas'] : paso === 4 ? ['casas', 'cgm'] : ['cgm', 'tablero', 'plaex', 'islab', 'ciudad', 'eolico', 'casas']).map(k => L[k]));
      const el = $('#capac'); if (!el.dataset.ok) { el.innerHTML = capacidades().map(c => `<div class="tarjeta"><b>${c[0]}</b><h4>${c[1]}</h4><p>${c[2]}</p></div>`).join(''); el.dataset.ok = 1; }
      [...el.children].forEach((d, i) => d.classList.toggle('v', u > 0.45 + i * 0.05));
    }
    nieblaT(); return { amb, rs: 90 };
  }
  function capacidades() {
    const D = CC.datos;
    return [[N.MODELOS.length, 'Modelos Nanca traducidos', 'Basic, Line, Natura, My Way y diez de tipologías, familias, tendencias y culturas'], [D.COMP.length, 'Componentes en catálogo', 'i-Slab, PLAEX, PLASTICPeople, acero, madera, escaleras y exteriores D-con'],
      [Object.keys(D.MAT).length, 'Materiales con huella', 'cian documentado · ámbar hipótesis, incluida la pala GFRP y el árido RCD'], ['4', 'Sistemas por modelo', 'D-constructiOn, PLAEX, entramado de acero y mix plástico–madera'],
      ['24/7', 'Robótica multiagente', 'R-COL en el anillo, dos R-GRU araña, grúa móvil y cuadrilla en turno; holgura de pluma calculada pieza a pieza'], ['0', 'Interferencias', 'resolvedor de encuentros y auditoría en los catorce modelos'],
      ['3', 'Corrientes de residuo', 'plástico, RCD y palas: balance, Sankey y escala por vivienda'], ['100 %', 'Local', 'sin red, desde file://; el núcleo es el mismo que la plataforma']];
  }

  // ---------- bucle, navegación y sonido ----------
  let t = 0, vel = 1, play = false, arrancado = false, ultimo = performance.now(), saltar = true;
  // CC 4.2 · plano cercano según la distancia al objetivo: en los planos lejanos (territorio, hub aéreo) el búfer de profundidad gana
  // precisión y las capas de suelo casi coplanarias dejan de parpadear; en los planos cercanos sigue a 0,1 m
  function cercaCam(obj) { const n = cl(cam.position.distanceTo(obj) * 0.008, 0.1, 2.5); if (Math.abs(cam.near - n) > 0.01) { cam.near = n; cam.updateProjectionMatrix(); } }
  function tam() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); post.tam(w, h, PR); R.setPixelRatio(PR); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  addEventListener('resize', tam); tam();
  function cuadro(now) {
    requestAnimationFrame(cuadro); const dt = Math.min(0.1, (now - ultimo) / 1000); ultimo = now;
    if (!arrancado) return;
    if (play) { t += dt * vel; if (t >= TOTAL) { t = TOTAL - 0.001; play = false; botones(); } }
    const r = actualizar(t, dt);
    if (!libre) { const k = saltar ? 1 : 1 - Math.exp(-dt * 2.6); camPos.lerp(deseo.p, k); camObj.lerp(deseo.o, k); cam.position.copy(camPos); cam.lookAt(camObj); saltar = false; }
    else controles.update();
    cercaCam(libre ? controles.target : camObj);
    post.render(escena, cam, { umbral: r.pp.umbral, bloom: r.amb.bloom, exposicion: r.amb.exp, tiempo: now / 1000, fundido: r.fund, vineta: 0.24 });
    pista(); sonido(); puntosPintar();
  }
  requestAnimationFrame(cuadro);
  function ir(nt) { t = cl(nt, 0, TOTAL - 0.01); saltar = true; ultimoTexto = null; ultimoPanel = null; hxPrev = ''; kpPrev = '-'; ptsKey = '-'; $('#capnum').dataset.k = ''; ['#piles', '#capac'].forEach(s => { $(s).dataset.ok = ''; }); $('#escala').dataset.k = ''; }
  const fmtT = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const pistaEl = $('#pista');
  pistaEl.innerHTML = CAP.map(c => `<div class="seg" data-i="${c.i}" style="left:${c.a / TOTAL * 100}%;width:${c.d / TOTAL * 100}%"><span>${c.i + 1} · ${c.t}</span></div>`).join('') + '<div class="prog"></div><div class="cab"></div>';
  pistaEl.addEventListener('pointerdown', (e) => { const r = pistaEl.getBoundingClientRect(); ir((e.clientX - r.left) / r.width * TOTAL); });
  function pista() { const k = t / TOTAL * 100; pistaEl.querySelector('.prog').style.width = k + '%'; pistaEl.querySelector('.cab').style.left = k + '%'; const C = capituloDe(t);
    pistaEl.querySelectorAll('.seg').forEach(s => s.classList.toggle('on', +s.dataset.i === C.i)); $('#tiempo').textContent = `${fmtT(t)} / ${fmtT(TOTAL)}`; }
  function botones() { $('#bPlay').textContent = play ? '❚❚' : '▶'; }
  const cap = (d) => { const C = capituloDe(t); const i = cl(C.i + d, 0, CAP.length - 1); ir(d < 0 && t - C.a > 1.5 ? C.a : CAP[i].a + 0.01); };
  $('#bPlay').onclick = () => { play = !play; if (t >= TOTAL - 0.01) ir(0); botones(); };
  $('#bPrev').onclick = () => cap(-1); $('#bNext').onclick = () => cap(1);
  $('#bVel').onclick = () => { vel = vel === 1 ? 2 : vel === 2 ? 0.5 : 1; $('#bVel').textContent = vel + '×'; };
  $('#bCam').onclick = () => { if (libre) salirLibre(); else { libre = true; controles.target.copy(camObj); controles.enabled = true; $('#libre').style.display = 'block'; $('#bCam').classList.add('on'); modoBtn(); } };
  $('#bFull').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };
  $('#repetir').onclick = () => { ir(0); play = true; botones(); };
  addEventListener('keydown', (e) => { if (!arrancado) return; if (e.code === 'Space') { e.preventDefault(); $('#bPlay').click(); } else if (e.key === 'ArrowRight') cap(1); else if (e.key === 'ArrowLeft') cap(-1);
    else if (/^[0-9]$/.test(e.key)) ir(CAP[(+e.key + 9) % 10].a + 0.01); else if (e.key === 'f' || e.key === 'F') $('#bFull').click(); else if (e.key === 'c' || e.key === 'C') $('#bCam').click(); else if (e.key === 'm' || e.key === 'M') $('#bSon').click(); });
  let ocultar = null; addEventListener('pointermove', () => { $('#barra').classList.remove('oculta'); clearTimeout(ocultar); ocultar = setTimeout(() => play && $('#barra').classList.add('oculta'), 2600); });
  // sonido generativo (sin archivos): pad de dos osciladores con filtro y acordes por capítulo
  let AC = null, son = false, voces = [], capSon = -1; const ACORDES = [[110, 164.8, 220], [98, 146.8, 196], [87.3, 130.8, 174.6], [82.4, 123.5, 196], [110, 138.6, 220], [123.5, 185, 246.9], [92.5, 138.6, 185], [98, 146.8, 220], [130.8, 196, 261.6], [110, 164.8, 246.9], [98, 146.8, 196], [87.3, 130.8, 196], [98, 146.8, 246.9], [110, 164.8, 220]];
  $('#bSon').onclick = () => { son = !son; $('#bSon').classList.toggle('on', son); if (son && !AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); const out = AC.createGain(); out.gain.value = 0.0; out.connect(AC.destination); const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(out);
      for (let k = 0; k < 3; k++) [0, 1].forEach(dd => { const o = AC.createOscillator(), g = AC.createGain(); o.type = dd ? 'triangle' : 'sine'; o.detune.value = dd ? 7 : -5; g.gain.value = 0.06; o.connect(g); g.connect(lp); o.start(); voces.push({ o, k }); }); AC.out = out; AC.lp = lp; }
    if (AC) AC.out.gain.setTargetAtTime(son ? 0.5 : 0, AC.currentTime, 0.6); };
  function sonido() { if (!AC || !son) return; const C = capituloDe(t); if (C.i !== capSon) { capSon = C.i; voces.forEach(v => v.o.frequency.setTargetAtTime(ACORDES[C.i][v.k], AC.currentTime, 1.2)); } AC.lp.frequency.setTargetAtTime(500 + 900 * (1 - noche), AC.currentTime, 1); }

  // ---------- carga ----------
  TR.ctx = { escena, V, MATS };
  const pasos = [{ txt: 'Horneando el cielo físico y los entornos de luz…', fn: hornearEntornos }].concat(IDS.map(id => ({ txt: `Traduciendo y generando ${N.modelo(id).nombre}…`, fn: () => generar(id) })));
  pasos.push({ txt: 'Preparando la obra robotizada y las partículas…', fn: () => { prepararObra(); muestrearCasa(DATA['nanca-natura'].casa); } });
  pasos.push({ txt: 'Hiperconsumo: ocho puntos de generación de residuo en una ciudad de noche…', fn: () => { CONS = TR.consumo({ escena }); } });
  pasos.push({ txt: 'La casa en residuo: sillas, botellas, vasos y balas a escala real; montones por lluvia…', fn: () => { E = TR.escala({ escena, D: NAT() }); } });
  pasos.push({ txt: 'Centro de gestión: báscula, dos vuelcos con física, triaje, granza y árido…', fn: () => { MOD.cgm = TR.cgm({ escena }); } });
  pasos.push({ txt: 'PLASTICPeople: dosificado, prensas y canteado…', fn: () => { MOD.tablero = TR.tablero({ escena }); } });
  pasos.push({ txt: 'PLAEX: IMIX8, MATEx, escáner de entrada y Brick&Panel…', fn: () => { MOD.plaex = TR.plaex({ escena }); } });
  pasos.push({ txt: 'i-Slab: mesa de molde, hormigonado y curado…', fn: () => { MOD.islab = TR.islab({ escena }); } });
  pasos.push({ txt: 'Hub integral: PLASTICPeople, PLAEX e i-Slab · iPath junto al gestor…', fn: () => { prepararHub(); } });
  pasos.push({ txt: 'Segunda Basic para el banco (dos casas con las piezas de una)…', fn: () => { generar('nanca-basic', 'nanca-basic', COPIA); } });
  pasos.push({ txt: 'Banco de materiales y territorio circular…', fn: () => { prepararFinal(); TERR = TR.territorio({ escena, NODOS: FIN.NODOS }); } });
  pasos.push({ txt: 'Compilando sombreadores…', fn: () => { // CC 4.1 · filtrado anisótropo en todas las texturas: suelos, fachadas y asfalto nítidos en rasante
    const an = Math.min(8, R.capabilities.getMaxAnisotropy()), vistas = new Set(); escena.traverse(o => { (Array.isArray(o.material) ? o.material : o.material ? [o.material] : []).forEach(m => ['map', 'bumpMap', 'normalMap', 'roughnessMap', 'emissiveMap'].forEach(k => { const tx = m[k]; if (tx && !vistas.has(tx)) { vistas.add(tx); tx.anisotropy = an; tx.needsUpdate = true; } })); });
    Object.values(SUELOS).forEach(m => { if (m.map) { m.map.anisotropy = an; m.map.needsUpdate = true; } }); R.compile(escena, cam); } });
  let ip = 0;
  function paso() {
    if (ip >= pasos.length) { $('#cargaTxt').textContent = `${Object.keys(DATA).length} casas generadas · ${f(Object.values(DATA).reduce((s, D) => s + D.casa.piezas.length, 0))} piezas · listo`; $('#bEmpezar').disabled = false; return; }
    $('#cargaTxt').textContent = pasos[ip].txt; $('#carga i').style.width = (ip / pasos.length * 100) + '%';
    setTimeout(() => { try { pasos[ip].fn(); } catch (e) { console.error(e); $('#cargaTxt').textContent = 'Error: ' + e.message; return; } ip++; $('#carga i').style.width = (ip / pasos.length * 100) + '%'; setTimeout(paso, 16); }, 40);
  }
  $('#bEmpezar').onclick = () => { $('#inicio').classList.add('fuera'); arrancado = true; play = true; ir(0); botones(); };
  setTimeout(paso, 60);
  window.TRAILER.estado = () => ({ t, play, cap: capituloDe(t).id, casas: Object.keys(DATA).length, arrancado });
  window.TRAILER.ir = (k) => { ir(typeof k === 'number' ? k : (CAP.find(c => c.id === k) || CAP[0]).a + 0.01); };
  window.TRAILER.arrancar = () => $('#bEmpezar').click();
  // diagnóstico: coste medio de un fotograma (guion + render + postproceso) en un instante del tráiler
  // diagnóstico: fotograma del instante tt (sin capas HTML) como imagen
  window.TRAILER.foto = (tt, calidad = 0.85) => { ir(tt); const r = actualizar(t, 0.016); cam.position.copy(deseo.p); cam.lookAt(deseo.o); camPos.copy(deseo.p); camObj.copy(deseo.o); cercaCam(camObj);
    R.info.autoReset = false; R.info.reset(); post.render(escena, cam, { umbral: r.pp.umbral, bloom: r.amb.bloom, exposicion: r.amb.exp, tiempo: 1, fundido: 0, vineta: 0.34 }); infoR = { tri: R.info.render.triangles, llamadas: R.info.render.calls }; R.info.autoReset = true; return lienzo.toDataURL('image/jpeg', calidad); };
  let infoR = null; window.TRAILER._info = () => infoR;
  window.TRAILER._act = (tt) => actualizar(tt, 0.016); // diagnóstico: solo el guion (CPU)
  window.TRAILER._datos = () => DATA; // diagnóstico: modelos generados
  window.TRAILER._obra = () => OBRA; /* diagnóstico: robots y listas de montaje */
  window.TRAILER._mod = () => MOD; /* diagnóstico: módulos industriales */
  window.TRAILER._terr = () => ({ TERR, FIN, DATA }); /* diagnóstico: territorio */
  window.TRAILER._cam = () => ({ cam, escena, HUBM }); /* diagnóstico: cámara y escena */
  window.TRAILER.medir = (tt, n = 20) => { const gl = R.getContext(); ir(tt); actualizar(t, 0.016); post.render(escena, cam, { tiempo: 0 }); gl.finish(); const t0 = performance.now();
    for (let i = 0; i < n; i++) { const r = actualizar(t + i * 0.05, 0.05); cam.position.copy(deseo.p); cam.lookAt(deseo.o); post.render(escena, cam, { umbral: r.pp.umbral, bloom: r.amb.bloom, exposicion: r.amb.exp, tiempo: i, fundido: 0 }); }
    gl.finish(); return +((performance.now() - t0) / n).toFixed(1); };
})();
