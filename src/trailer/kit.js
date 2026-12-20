/* D-constructiOn · tráiler · kit de construcción de escenas industriales (CC 3.6).
   Piezas compartidas por el centro de gestión de residuos (CGM), las fábricas PLASTICPeople, PLAEX e i-Slab y el final:
   primitivas con sombra, cintas con banda que corre, tolvas, operarios con chaleco y extremidades animables, carretilla
   elevadora, camiones (gancho, volquete, plataforma), contenedor marítimo de 40' HC con jaula de acero, paneles LED con
   texto vivo, aristas «BIM» (líneas azules sobre la geometría, como en un gemelo de obra) y cinemática de dos segmentos.
   Todo es función pura del tiempo que se le pasa: las escenas se pueden saltar y rebobinar. */
(function (root) {
  'use strict';
  const T = root.THREE, TR = root.TRAILER, FX = TR.fx, OB = TR.obj;
  const K = TR.kit = {};
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t;
  K.cl = cl; K.sm = sm; K.lerp = lerp; K.rango = (u, a, b) => cl((u - a) / (b - a)); K.ease = (x) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const mS = K.mS = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.1 }, o));
  K.brillo = (c, i = 3) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), toneMapped: false });
  const M = {};
  K.mats = function () {
    if (M.ok) return M;
    Object.assign(M, { ok: true, azul: mS(0x1f3a6b, { roughness: 0.4, metalness: 0.3 }), amarillo: mS(0xf2b705, { roughness: 0.45, metalness: 0.2 }), gris: mS(0x5d6670, { roughness: 0.5, metalness: 0.5 }),
      oscuro: mS(0x22272d, { roughness: 0.6, metalness: 0.3 }), inox: mS(0xc9d0d6, { roughness: 0.28, metalness: 0.9 }), acero: mS(0x8a96a3, { roughness: 0.35, metalness: 0.8 }), goma: mS(0x15181b, { roughness: 0.85 }),
      blanco: mS(0xe8ecef, { roughness: 0.5 }), rojo: mS(0xb8322a, { roughness: 0.5 }), verde: mS(0x2e6b4a, { roughness: 0.5 }), naranja: mS(0xe8894a, { roughness: 0.5 }), lima: mS(0xc6f432, { roughness: 0.5 }),
      hormigon: mS(0xffffff, { roughness: 0.95, metalness: 0, map: OB.tex.hormigon(1) }), chapa: mS(0xffffff, { roughness: 0.55, metalness: 0.5, map: OB.tex.chapa(1), side: T.DoubleSide }),
      vidrio: new T.MeshPhysicalMaterial({ color: 0xbfe3ee, roughness: 0.05, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }),
      calor: K.brillo(0xff6a1a, 4), led: K.brillo(0x56dce6, 3), lampara: K.brillo(0xfff0d0, 9), nir: K.brillo(0x6a7dff, 6), laser: K.brillo(0xff2a2a, 7), verdeLed: K.brillo(0x29bc29, 4),
      madera: mS(0xa57a4e, { roughness: 0.9 }), cinta: mS(0x16191c, { roughness: 0.85 }), cabina: mS(0xdfe4e8, { roughness: 0.35, metalness: 0.4 }), cristal: mS(0x0c1a24, { roughness: 0.08, metalness: 0.7 }) });
    // malla de jaula: textura de rejilla con transparencia (alphaTest) para paneles de acero electrosoldado
    const rej = FX.canvas('rejilla', 128, (x, n) => { x.clearRect(0, 0, n, n); x.strokeStyle = '#d8dde2'; x.lineWidth = 5; for (let k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(k * n / 4, 0); x.lineTo(k * n / 4, n); x.stroke(); x.beginPath(); x.moveTo(0, k * n / 4); x.lineTo(n, k * n / 4); x.stroke(); } }, 1, true);
    M.malla = new T.MeshStandardMaterial({ map: rej, alphaTest: 0.5, transparent: false, side: T.DoubleSide, roughness: 0.4, metalness: 0.7, color: 0xb8c0c8 });
    M.mallaTex = rej;
    return M;
  };
  const caja = K.caja = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
  const cil = K.cil = (r1, r2, h, m, x = 0, y = 0, z = 0, p, seg = 20, abierto = false) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg, 1, abierto), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
  K.entre = (o, a, b) => { const d = new T.Vector3().subVectors(b, a), L = d.length(); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); o.scale.set(1, L, 1); return o; };
  K.tolva = function (b0, b1, h, m) { const g = new T.Group(); const P = (x, y, z) => new T.Vector3(x, y, z); const pts = [[-b0[0], -b0[1]], [b0[0], -b0[1]], [b0[0], b0[1]], [-b0[0], b0[1]]], sup = [[-b1[0], -b1[1]], [b1[0], -b1[1]], [b1[0], b1[1]], [-b1[0], b1[1]]];
    for (let k = 0; k < 4; k++) { const a = pts[k], c = pts[(k + 1) % 4], A = sup[k], C = sup[(k + 1) % 4]; const geo = new T.BufferGeometry().setFromPoints([P(a[0], 0, a[1]), P(c[0], 0, c[1]), P(C[0], h, C[1]), P(a[0], 0, a[1]), P(C[0], h, C[1]), P(A[0], h, A[1])]); geo.computeVertexNormals(); const me = new T.Mesh(geo, m); me.castShadow = me.receiveShadow = true; g.add(me); }
    return g; };
  // cinta transportadora entre dos puntos: bastidor, banda con galones que corren y patas
  K.cinta = function (a, b, ancho, p, o = {}) {
    const Mt = K.mats(), g = new T.Group(); p.add(g); const A = new T.Vector3(...a), B = new T.Vector3(...b), d = new T.Vector3().subVectors(B, A), L = d.length(), ang = Math.atan2(d.y, Math.hypot(d.x, d.z)), yaw = Math.atan2(-d.z, d.x);
    const piv = new T.Group(); piv.position.copy(A); piv.rotation.set(0, yaw, ang, 'YZX'); g.add(piv);
    const tex = FX.canvas('galon', 128, (x, n) => { x.fillStyle = '#16191c'; x.fillRect(0, 0, n, n); x.strokeStyle = '#2b3036'; x.lineWidth = 10; for (let k = -1; k < 3; k++) { x.beginPath(); x.moveTo(k * n / 2, 0); x.lineTo(k * n / 2 + n / 4, n / 2); x.lineTo(k * n / 2, n); x.stroke(); } }, 1).clone(); tex.needsUpdate = true; tex.repeat.set(L / 0.5, 1);
    caja(L, 0.04, ancho, new T.MeshStandardMaterial({ map: tex, roughness: 0.85 }), L / 2, 0, 0, piv);
    [-1, 1].forEach(s => caja(L + 0.1, 0.16, 0.05, o.color || Mt.gris, L / 2, -0.02, s * (ancho / 2 + 0.03), piv));
    if (o.faldon) [-1, 1].forEach(s => caja(L, 0.28, 0.03, Mt.goma, L / 2, 0.14, s * (ancho / 2 - 0.02), piv));
    for (let x = 0.3; x < L && o.patas !== false; x += 1.6) { const pt = new T.Vector3(x * Math.cos(ang), x * Math.sin(ang), 0); const h = A.y + pt.y; if (h > 0.25) [-1, 1].forEach(s => { const q = caja(0.06, h, 0.06, Mt.gris, 0, 0, 0, g); const w = new T.Vector3(x, 0, s * ancho / 2).applyEuler(piv.rotation).add(A); q.position.set(w.x, h / 2 - 0.02, w.z); }); }
    g.userData = { tex, L, A, B, dir: d.clone().normalize() }; g.mover = (t, v) => { tex.offset.x = -t * v / 0.5; }; g.punto = (s, out = new T.Vector3()) => out.copy(A).addScaledVector(g.userData.dir, s); return g;
  };
  // ---------- operario con chaleco de alta visibilidad, casco y extremidades animables ----------
  K.operario = function (chaleco = 0xf59e0b, casco = 0xffffff) {
    const g = new T.Group(), Mt = K.mats(), piel = mS(0xc8a27a, { roughness: 0.7 }), pant = mS(0x26303c, { roughness: 0.85 }), ves = mS(chaleco, { roughness: 0.6 }), refl = K.brillo(0xe6eef2, 1.3);
    const cad = new T.Group(); cad.position.y = 0.92; g.add(cad);
    const torso = caja(0.36, 0.56, 0.22, ves, 0, 0.3, 0, cad);
    [0.18, 0.38].forEach(y => caja(0.365, 0.035, 0.225, refl, 0, y, 0, cad).castShadow = false);
    const cab = new T.Group(); cab.position.y = 0.66; cad.add(cab); const cara = new T.Mesh(new T.SphereGeometry(0.105, 14, 10), piel); cara.position.y = 0.06; cara.castShadow = true; cab.add(cara);
    const cs = new T.Mesh(new T.SphereGeometry(0.125, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mS(casco, { roughness: 0.35 })); cs.position.y = 0.09; cs.castShadow = true; cab.add(cs); caja(0.27, 0.015, 0.27, mS(casco, { roughness: 0.35 }), 0, 0.09, 0.02, cab);
    const brazo = (s) => { const h = new T.Group(); h.position.set(0, 0.54, s * 0.22); cad.add(h); const b1 = cil(0.05, 0.045, 0.32, ves, 0, -0.16, 0, h, 8); const co = new T.Group(); co.position.y = -0.32; h.add(co); cil(0.042, 0.038, 0.3, piel, 0, -0.15, 0, co, 8); const mano = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), mS(0x3a3f45)); mano.position.y = -0.31; co.add(mano); return { h, co }; };
    const pierna = (s) => { const h = new T.Group(); h.position.set(0, 0, s * 0.1); cad.add(h); cil(0.07, 0.06, 0.46, pant, 0, -0.23, 0, h, 8); const ro = new T.Group(); ro.position.y = -0.46; h.add(ro); cil(0.055, 0.05, 0.42, pant, 0, -0.21, 0, ro, 8); caja(0.2, 0.07, 0.1, mS(0x1b1b1b), 0.04, -0.43, 0, ro); return { h, ro }; };
    const bI = brazo(1), bD = brazo(-1), pI = pierna(1), pD = pierna(-1);
    g.traverse(x => { if (x.isMesh) x.castShadow = true; });
    // poses: 'pie', 'andar' (fase), 'coger' (k 0..1: agacharse y alcanzar), 'triar' (fase: brazos alternos sobre la cinta), 'senalar'
    g.pose = (tipo, k = 0) => { const sw = Math.sin(k * Math.PI * 2);
      cad.position.y = 0.92; cad.rotation.set(0, 0, 0); [bI, bD].forEach(b => { b.h.rotation.set(0, 0, 0); b.co.rotation.set(0, 0, 0); }); [pI, pD].forEach(p => { p.h.rotation.set(0, 0, 0); p.ro.rotation.set(0, 0, 0); });
      if (tipo === 'andar') { pI.h.rotation.z = sw * 0.45; pD.h.rotation.z = -sw * 0.45; pI.ro.rotation.z = -Math.max(0, -sw) * 0.6; pD.ro.rotation.z = -Math.max(0, sw) * 0.6; bI.h.rotation.z = -sw * 0.4; bD.h.rotation.z = sw * 0.4; bI.co.rotation.z = 0.3; bD.co.rotation.z = 0.3; cad.position.y = 0.92 + Math.abs(sw) * 0.02; }
      else if (tipo === 'coger') { const a = sm(k); cad.rotation.z = -a * 0.7; cad.position.y = 0.92 - a * 0.22; pI.h.rotation.z = a * 0.8; pD.h.rotation.z = a * 0.8; pI.ro.rotation.z = -a * 1.1; pD.ro.rotation.z = -a * 1.1; [bI, bD].forEach(b => { b.h.rotation.z = a * 1.1; b.co.rotation.z = a * 0.3; }); }
      else if (tipo === 'triar') { cad.rotation.z = -0.25; [bI, bD].forEach((b, i) => { const f = Math.sin(k * Math.PI * 2 + i * Math.PI); b.h.rotation.z = 0.9 + f * 0.35; b.h.rotation.x = (i ? -1 : 1) * (0.15 + Math.max(0, f) * 0.25); b.co.rotation.z = 0.6 - f * 0.4; }); }
      else if (tipo === 'cargar') { [bI, bD].forEach(b => { b.h.rotation.z = 1.2; b.co.rotation.z = 0.5; }); pI.h.rotation.z = sw * 0.3; pD.h.rotation.z = -sw * 0.3; }
      else if (tipo === 'senalar') { bD.h.rotation.z = 1.5; bD.h.rotation.x = -0.2; } };
    g.pose('pie'); return g;
  };
  // ---------- carretilla elevadora con mástil y horquillas (alto de horquilla animable) ----------
  K.carretilla = function (color = 0xf2b705) {
    const g = new T.Group(), Mt = K.mats(), cuerpo = mS(color, { roughness: 0.45, metalness: 0.2 });
    caja(1.9, 0.7, 1.1, cuerpo, -0.2, 0.62, 0, g); caja(0.7, 0.55, 1.05, Mt.oscuro, -0.95, 0.6, 0, g); // contrapeso
    [[-0.85, 1], [0.55, 1]].forEach(([x]) => [-0.5, 0.5].forEach(z => { const r = cil(0.3, 0.3, 0.22, Mt.goma, x, 0.3, z, g, 16); r.rotation.x = Math.PI / 2; }));
    [[0.45, 0.48], [0.45, -0.48], [-0.75, 0.48], [-0.75, -0.48]].forEach(([x, z]) => caja(0.06, 1.25, 0.06, Mt.oscuro, x, 1.6, z, g)); caja(1.3, 0.05, 1.05, Mt.oscuro, -0.15, 2.24, 0, g);
    caja(0.42, 0.08, 0.5, Mt.oscuro, -0.35, 1.0, 0, g); const op = K.operario(0xf59e0b); op.position.set(-0.3, 0.1, 0); op.scale.setScalar(0.92); g.add(op);
    const mastil = new T.Group(); mastil.position.set(0.78, 0, 0); g.add(mastil); [-0.32, 0.32].forEach(z => caja(0.08, 2.4, 0.1, Mt.oscuro, 0, 1.2, z, mastil));
    const carro = new T.Group(); mastil.add(carro); caja(0.06, 0.5, 0.8, Mt.oscuro, 0.06, 0.35, 0, carro); [-0.25, 0.25].forEach(z => caja(1.1, 0.04, 0.1, Mt.acero, 0.6, 0.12, z, carro));
    const baliza = caja(0.1, 0.08, 0.1, K.brillo(0xffa400, 5), -0.15, 2.32, 0, g); baliza.castShadow = false;
    g.horquilla = (h) => { carro.position.y = h; }; g.carro = carro; g.baliza = baliza; g.op = op; return g;
  };
  // ---------- camión: cabina, chasis, ruedas; caja intercambiable ----------
  K.camion = function (o = {}) {
    const g = new T.Group(), Mt = K.mats(), col = mS(o.color || 0xd6dde3, { roughness: 0.35, metalness: 0.4 }), L = o.largo || 8.4;
    caja(L, 0.45, 1.1, Mt.oscuro, 0, 0.95, 0, g); const cab = new T.Group(); cab.position.set(L / 2 - 1.1, 0, 0); g.add(cab);
    caja(2.0, 2.3, 2.45, col, 0, 2.15, 0, cab); caja(0.05, 0.95, 2.1, Mt.cristal, 1.01, 2.75, 0, cab); caja(1.3, 0.05, 2.1, Mt.cristal, 0.2, 3.31, 0, cab).visible = false; caja(0.3, 0.5, 2.3, Mt.oscuro, 1.05, 1.25, 0, cab);
    [-1, 1].forEach(s => { caja(0.05, 0.35, 0.25, K.brillo(0xfff3d0, 4), 1.04, 1.45, s * 0.95, cab).castShadow = false; caja(0.4, 0.06, 0.08, Mt.oscuro, 0.9, 3.0, s * 1.3, cab); });
    const ruedas = []; (o.ejes || [-L / 2 + 1.3, -L / 2 + 2.5, L / 2 - 1.1]).forEach(x => [-1.05, 1.05].forEach(z => { const r = cil(0.52, 0.52, 0.42, Mt.goma, x, 0.52, z, g, 18); r.rotation.x = Math.PI / 2; ruedas.push(r); }));
    g.ruedas = ruedas; g.cab = cab; g.rodar = (dx) => ruedas.forEach(r => r.rotation.y = -dx * 1.9); return g;
  };
  // ---------- contenedor marítimo 40' high-cube (12,19 × 2,44 × 2,90 m) con jaula de acero alrededor ----------
  K.contenedor40 = function (color = 0x1f6fb3, rotulo = '', o = {}) {
    const g = new T.Group(), Mt = K.mats(), L = 12.19, W = 2.44, H = 2.9;
    const tex = FX.canvas('corrugado', 128, (x, n) => { const gr = x.createLinearGradient(0, 0, n, 0); for (let k = 0; k <= 8; k++) { gr.addColorStop(k / 8, k % 2 ? '#bbb' : '#fff'); } x.fillStyle = gr; x.fillRect(0, 0, n, n); }, 1).clone(); tex.wrapS = T.RepeatWrapping; tex.repeat.set(L / 0.6, 1); tex.needsUpdate = true;
    const mc = mS(color, { roughness: 0.55, metalness: 0.4, map: tex }), mm = mS(new T.Color(color).multiplyScalar(0.7), { roughness: 0.5, metalness: 0.5 });
    const abiertoLado = o.abierto; // lateral +z abierto para ver la máquina
    caja(L, 0.12, W, mm, 0, 0.06, 0, g); caja(L, 0.1, W, mc, 0, H - 0.05, 0, g); caja(L, H - 0.2, 0.04, mc, 0, H / 2, -W / 2 + 0.02, g); if (!abiertoLado) caja(L, H - 0.2, 0.04, mc, 0, H / 2, W / 2 - 0.02, g);
    caja(0.04, H - 0.2, W, mc, -L / 2 + 0.02, H / 2, 0, g);
    [[-L / 2, -W / 2], [L / 2, -W / 2], [-L / 2, W / 2], [L / 2, W / 2]].forEach(([x, z]) => caja(0.16, H, 0.16, mm, x - Math.sign(x) * 0.08, H / 2, z - Math.sign(z) * 0.08, g));
    if (abiertoLado) caja(L, 0.18, 0.16, mm, 0, H - 0.18, W / 2 - 0.08, g);
    // puertas traseras (x = +L/2) con barras de cierre; se abren 0..1
    const puertas = [-1, 1].map(s => { const pv = new T.Group(); pv.position.set(L / 2, 0, s * (W / 2 - 0.02)); g.add(pv); const p = caja(0.05, H - 0.25, W / 2 - 0.05, mc, 0.02, H / 2, -s * (W / 4 - 0.02), pv); [0.25, 0.75].forEach(f => cil(0.025, 0.025, H - 0.4, Mt.acero, 0.06, H / 2, -s * (W / 2 - 0.05) * f, pv, 6)); return pv; });
    g.abrir = (k) => { puertas.forEach((pv, i) => pv.rotation.y = (i ? -1 : 1) * k * 2.6); };
    if (rotulo) { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'); x.fillStyle = 'rgba(0,0,0,0)'; x.fillRect(0, 0, 1024, 256); x.fillStyle = '#ffffff'; x.font = '800 150px Archivo, Inter, sans-serif'; x.fillText(rotulo, 40, 180); x.fillStyle = '#c6f432'; x.fillRect(40, 205, 250, 14);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const pl = new T.Mesh(new T.PlaneGeometry(4.8, 1.2), new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.6 })); pl.position.set(-2.5, H * 0.62, -W / 2 - 0.03); pl.rotation.y = Math.PI; g.add(pl); const pl2 = new T.Mesh(pl.geometry, pl.material); pl2.position.set(2.5, H * 0.62, W / 2 + 0.03); pl2.rotation.set(0, 0, 0); if (!abiertoLado) g.add(pl2); }
    if (o.jaula !== false) { // jaula de protección de acero (perfiles + malla) que rodea el contenedor con 0,6 m de holgura
      const jg = new T.Group(); g.add(jg); const JL = L + 1.4, JW = W + 1.4, JH = H + 0.5, mj = mS(0xd9a400, { roughness: 0.45, metalness: 0.5 });
      for (let x = -JL / 2; x <= JL / 2 + 1e-6; x += JL / 6) [-JW / 2, JW / 2].forEach(z => caja(0.09, JH, 0.09, mj, x, JH / 2, z, jg));
      [-JW / 2, JW / 2].forEach(z => { caja(JL, 0.09, 0.09, mj, 0, JH, z, jg); caja(JL, 0.09, 0.09, mj, 0, 0.15, z, jg); }); [-JL / 2, JL / 2].forEach(x => caja(0.09, 0.09, JW, mj, x, JH, 0, jg));
      for (let x = -JL / 2 + JL / 12; x < JL / 2; x += JL / 6) [-JW / 2, JW / 2].forEach(z => { if (o.abierto && z > 0) return; const m = new T.Mesh(new T.PlaneGeometry(JL / 6 - 0.1, JH - 0.3), Mt.malla.clone()); m.material.map = Mt.mallaTex.clone(); m.material.map.repeat.set((JL / 6) / 0.3, (JH - 0.3) / 0.3); m.material.map.wrapS = m.material.map.wrapT = T.RepeatWrapping; m.material.map.needsUpdate = true; m.position.set(x, JH / 2 + 0.05, z); jg.add(m); });
      g.jaula = jg; }
    g.L = L; g.W = W; g.H = H; return g;
  };
  // ---------- panel LED con texto vivo (canvas) ----------
  K.panelLED = function (w, h, px = 512) {
    const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const x = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); let prev = '';
    mesh.escribir = (lineas, col = '#56DCE6') => { const k = lineas.join('|') + col; if (k === prev) return; prev = k; x.fillStyle = '#020608'; x.fillRect(0, 0, c.width, c.height); const n = lineas.length, lh = c.height / (n + 0.6);
      lineas.forEach((l, i) => { x.fillStyle = i === 0 ? col : '#e8f4f6'; x.font = `${i === 0 ? 700 : 600} ${Math.round(lh * (i === 0 ? 0.62 : 0.72))}px JetBrains Mono, monospace`; x.fillText(l, c.width * 0.05, lh * (i + 0.95)); }); tex.needsUpdate = true; };
    return mesh;
  };
  // ---------- aristas BIM: líneas azules sobre la geometría (como el gemelo de obra) ----------
  const matBIM = new T.LineBasicMaterial({ color: 0x5fa8ff, transparent: true, opacity: 0.32, depthWrite: false });
  K.matBIM = matBIM;
  K.bim = function (raiz, umbral = 25, max = 400) { let n = 0; const lista = []; raiz.updateMatrixWorld(true); raiz.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.geometry && o.geometry.attributes.position && o.geometry.attributes.position.count < 4000 && !o.userData.sinBIM && o.material !== matBIM) lista.push(o); });
    lista.forEach(o => { if (n++ > max) return; const e = new T.LineSegments(new T.EdgesGeometry(o.geometry, umbral), matBIM); e.raycast = () => {}; e.userData.bim = true; o.add(e); }); return matBIM; };
  // ---------- cinemática de dos segmentos en un plano (brazo de pulpo, robot) ----------
  K.ik2 = (L1, L2, dx, dy) => { const d = Math.min(L1 + L2 - 1e-4, Math.hypot(dx, dy)), a = Math.atan2(dy, dx), c2 = (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), q2 = -Math.acos(cl(c2, -1, 1)), q1 = a - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2)); return [q1, q2]; };
  // ---------- bala de residuo con color por fracción ----------
  K.balaMat = function (hex) { const OM = OB.materiales(); const m = OM.bala.clone(); m.color = new T.Color(hex); return m; };
  // ---------- sprite de etiqueta 3D ----------
  K.etiqueta = function (txt, col = '#56DCE6') { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.fillStyle = 'rgba(4,8,14,.72)'; x.fillRect(0, 0, 512, 96); x.fillStyle = col; x.fillRect(0, 0, 6, 96); x.fillStyle = '#eef6f8'; let fs = 34; x.font = `600 ${fs}px Inter, sans-serif`; const an = x.measureText(txt).width; if (an > 470) { fs = Math.floor(fs * 470 / an); x.font = `600 ${fs}px Inter, sans-serif`; } x.fillText(txt, 22, 48 + fs * 0.35); /* el texto cabe siempre */
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, sizeAttenuation: false })); s.scale.set(0.2, 0.0375, 1); s.renderOrder = 20; return s; };
  // nube suave (vapor, polvo): convierte un emisor básico en discos difuminados con tono
  const puf = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  K.suave = (em, color, op) => { const m = em.material; m.map = puf; m.toneMapped = true; m.blending = T.NormalBlending; m.transparent = true; m.depthWrite = false; m.color.set(color); m.opacity = op; m.needsUpdate = true; return em; };
  K.nube = (n, color, op, semilla) => K.suave(FX.emisor({ n, geo: new T.PlaneGeometry(1, 1), colores: ['#ffffff'], basico: true, aditivo: true, semilla }), color, op);
  // nave industrial abierta por el frente (+z): pórticos, cubierta a dos aguas, lucernarios, lámparas
  K.nave = function (L, W, H, p, o = {}) {
    const g = new T.Group(), Mt = K.mats(); p.add(g); const dummy = new T.Object3D();
    if (o.puertaFondo) { const [a, b2, hp] = o.puertaFondo; caja(a + L / 2, H, 0.2, Mt.chapa, (-L / 2 + a) / 2, H / 2, -W / 2, g); caja(L / 2 - b2, H, 0.2, Mt.chapa, (b2 + L / 2) / 2, H / 2, -W / 2, g); caja(b2 - a, H - hp, 0.2, Mt.chapa, (a + b2) / 2, (H + hp) / 2, -W / 2, g); // portón en el fondo
      caja(b2 - a + 0.4, 0.5, 0.5, Mt.amarillo, (a + b2) / 2, hp + 0.25, -W / 2 + 0.2, g); [a, b2].forEach(x => caja(0.25, hp, 0.4, Mt.amarillo, x, hp / 2, -W / 2 + 0.15, g)); }
    else caja(L, H, 0.2, Mt.chapa, 0, H / 2, -W / 2, g); if (!o.sinLados) { caja(0.2, H, W, Mt.chapa, -L / 2, H / 2, 0, g); caja(0.2, H, W, Mt.chapa, L / 2, H / 2, 0, g); }
    const nP = Math.round(L / 6) + 1, pil = new T.InstancedMesh(new T.BoxGeometry(0.35, H, 0.35), Mt.gris, nP * 2), cer = new T.InstancedMesh(new T.BoxGeometry(0.22, 0.55, W / 2 + 0.3), Mt.gris, nP * 2);
    for (let i = 0; i < nP; i++) { const x = -L / 2 + i * L / (nP - 1); [-1, 1].forEach((s, j) => { const hueco = s > 0 && (o.huecos || []).some(([a, b]) => x > a && x < b); dummy.position.set(x, hueco ? -50 : H / 2, s * (W / 2 - 0.2)); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); pil.setMatrixAt(i * 2 + j, dummy.matrix); dummy.position.set(x, H + W * 0.06 + 0.1, s * W / 4); dummy.rotation.set(s * 0.12, 0, 0); dummy.updateMatrix(); cer.setMatrixAt(i * 2 + j, dummy.matrix); }); }
    pil.castShadow = cer.castShadow = true; g.add(pil, cer);
    (o.huecos || []).forEach(([a, b]) => { caja(b - a + 0.6, 0.9, 0.5, Mt.gris, (a + b) / 2, H - 0.45, W / 2 - 0.2, g); });
    [-1, 1].forEach(s => { const te = caja(L + 0.4, 0.12, W / 2 + 0.5, Mt.chapa, 0, H + W * 0.06 + 0.35, s * W / 4, g); te.rotation.x = -s * 0.12; te.castShadow = false; te.userData.sinBIM = true; g.userData.cubierta = (g.userData.cubierta || []).concat(te); });
    const lamps = []; for (let x = -L / 2 + 4; x < L / 2; x += 8) for (const z of [-W / 4, W / 4]) { const l = caja(2.4, 0.08, 0.4, Mt.lampara, x, H - 0.4, z, g); l.castShadow = false; lamps.push(l); }
    g.lamps = lamps; return g;
  };
})(window);
