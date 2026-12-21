/* D-constructiOn · tráiler · kit de detalle (CC 3.7).
   Sustituye y amplía piezas de kit.js para dar realismo industrial sin romper su contrato:
   · operario con anatomía en cápsulas, camisa, chaleco de alta visibilidad con bandas, casco con visera, gafas, guantes y botas
     (mismas articulaciones y poses que kit.js);
   · camión con llantas y tornillería (el giro de rueda se ve), parachoques, retrovisores, depósito, protecciones laterales;
   · detalle de planta: barandillas, pasarelas de tramex, escaleras de gato con jaula, motorreductores con guarda, armarios
     eléctricos, bandejas de cable, franjas de aviso y arcos lectores RFID;
   · grúa móvil telescópica (pluma de tres tramos, cilindro de elevación, estabilizadores, gancho de poleas y cables);
   · puente grúa sobre caminos de rodadura (viga, testeros, carro, polipasto, balancín);
   · prensa multiplatos de N huecos sobre foso somero (paquete de platos que sube, corona fija, cilindros, mangueras de calor o frío);
   · pieza bicomponente iPath / i-Slab: plancha reciclada de 20 mm con nervios + losa de hormigón.
   Todo función pura de lo que se le pasa. */
(function (root) {
  'use strict';
  const T = root.THREE, TR = root.TRAILER, FX = TR.fx, OB = TR.obj, K = TR.kit;
  const { cl, sm, lerp, caja, cil, mS } = K;

  // ---------- materiales de detalle ----------
  const D = {};
  K.matsD = function () {
    if (D.ok) return D; const Mt = K.mats();
    const franjas = FX.canvas('franjas', 128, (x, n) => { x.fillStyle = '#f2b705'; x.fillRect(0, 0, n, n); x.fillStyle = '#16191c'; for (let k = -2; k < 4; k++) { x.beginPath(); x.moveTo(k * n / 2, 0); x.lineTo(k * n / 2 + n / 4, 0); x.lineTo(k * n / 2 + n / 4 + n, n); x.lineTo(k * n / 2 + n, n); x.fill(); } }, 1);
    const tramex = FX.canvas('tramex', 128, (x, n) => { x.clearRect(0, 0, n, n); x.strokeStyle = '#9aa3ab'; x.lineWidth = 6; for (let k = 0; k <= 8; k++) { x.beginPath(); x.moveTo(k * n / 8, 0); x.lineTo(k * n / 8, n); x.stroke(); } x.lineWidth = 3; for (let k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(0, k * n / 4); x.lineTo(n, k * n / 4); x.stroke(); } }, 1, true);
    const aletas = FX.canvas('aletas', 64, (x, n) => { x.fillStyle = '#2b5d8a'; x.fillRect(0, 0, n, n); x.fillStyle = '#1d4466'; for (let k = 0; k < 8; k++) x.fillRect(k * n / 8, 0, n / 16, n); }, 1);
    Object.assign(D, { ok: true,
      aviso: mS(0xffffff, { map: franjas, roughness: 0.5 }), tramex: new T.MeshStandardMaterial({ map: tramex, alphaTest: 0.45, side: T.DoubleSide, metalness: 0.7, roughness: 0.45, color: 0xb8c0c8 }),
      motor: mS(0xffffff, { map: aletas, roughness: 0.45, metalness: 0.4 }), reductor: mS(0x2b5d8a, { roughness: 0.45, metalness: 0.4 }), guarda: mS(0xf2b705, { roughness: 0.5, metalness: 0.2 }),
      armario: mS(0xd9dee2, { roughness: 0.45, metalness: 0.3 }), cable: mS(0x1b1f23, { roughness: 0.7 }), bandeja: mS(0x9aa3ab, { roughness: 0.4, metalness: 0.8 }),
      piloto: K.brillo(0x29bc29, 4), pilotoR: K.brillo(0xff3b30, 4), pilotoA: K.brillo(0xffa400, 5), llanta: mS(0xb9c0c6, { roughness: 0.3, metalness: 0.85 }), llantaO: mS(0x2a2f35, { roughness: 0.5, metalness: 0.6 }),
      piel: mS(0xc59a74, { roughness: 0.65 }), camisa: mS(0x3d4a5a, { roughness: 0.8 }), pantalon: mS(0x232b36, { roughness: 0.85 }), bota: mS(0x2a1f17, { roughness: 0.6 }), guante: mS(0x6b5a3a, { roughness: 0.8 }),
      gafas: mS(0x0a0e12, { roughness: 0.1, metalness: 0.6 }), refl: K.brillo(0xdfe8ec, 1.25) });
    return D;
  };

  // ---------- operario (sustituye a kit.js; mismas poses) ----------
  const cap = (r, l, m, x, y, z, p, seg = 10) => { const o = new T.Mesh(new T.CapsuleGeometry(r, l, 3, seg), m); o.position.set(x, y, z); o.castShadow = true; if (p) p.add(o); return o; };
  K.operario = function (chaleco = 0xf59e0b, casco = 0xffffff) {
    const Dm = K.matsD(), g = new T.Group(), ves = mS(chaleco, { roughness: 0.55 }), mc = mS(casco, { roughness: 0.3, metalness: 0.05 });
    const cad = new T.Group(); cad.position.y = 0.92; g.add(cad);
    // pelvis, torso (camisa) y chaleco con bandas reflectantes
    const pel = cap(0.13, 0.12, Dm.pantalon, 0, 0.02, 0, cad); pel.rotation.x = Math.PI / 2; pel.scale.set(0.95, 1, 0.8);
    const tor = cap(0.16, 0.26, Dm.camisa, 0, 0.32, 0, cad); tor.scale.set(0.78, 1, 1.12);
    const vest = cap(0.168, 0.22, ves, 0, 0.31, 0, cad); vest.scale.set(0.82, 1, 1.14);
    [0.2, 0.36].forEach(y => { const b = new T.Mesh(new T.CylinderGeometry(0.172, 0.172, 0.03, 16, 1, true), Dm.refl); b.scale.set(0.82, 1, 1.14); b.position.y = y; cad.add(b); });
    [-1, 1].forEach(s => { const b = caja(0.03, 0.32, 0.03, Dm.refl, 0.12, 0.34, s * 0.07, cad); b.castShadow = false; });
    // cuello, cabeza, casco con visera y gafas
    cil(0.05, 0.055, 0.08, Dm.piel, 0, 0.6, 0, cad, 8);
    const cab = new T.Group(); cab.position.y = 0.66; cad.add(cab);
    const cara = new T.Mesh(new T.SphereGeometry(0.1, 16, 12), Dm.piel); cara.scale.set(0.95, 1.12, 0.9); cara.position.y = 0.07; cara.castShadow = true; cab.add(cara);
    const cs = new T.Mesh(new T.SphereGeometry(0.118, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mc); cs.scale.set(1.05, 0.92, 0.98); cs.position.y = 0.105; cs.castShadow = true; cab.add(cs);
    const vis = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.012, 18, 1, false, -Math.PI / 2.6, Math.PI / 1.3), mc); vis.position.set(0.02, 0.105, 0); vis.rotation.y = Math.PI / 2; cab.add(vis);
    caja(0.03, 0.025, 0.16, Dm.gafas, 0.09, 0.085, 0, cab).castShadow = false;
    // brazos (hombro → codo → mano con guante)
    const brazo = (s) => { const h = new T.Group(); h.position.set(0, 0.5, s * 0.2); cad.add(h); cap(0.05, 0.2, Dm.camisa, 0, -0.15, 0, h, 8); const hom = new T.Mesh(new T.SphereGeometry(0.064, 12, 8), Dm.camisa); hom.position.set(0, 0.0, -s * 0.012); h.add(hom); const co = new T.Group(); co.position.y = -0.31; h.add(co); co.add(new T.Mesh(new T.SphereGeometry(0.049, 10, 8), Dm.camisa)); /* CC 4.4: hombro y codo con rótula: el brazo no se abre al doblarse */
      cap(0.043, 0.2, Dm.camisa, 0, -0.13, 0, co, 8); const mano = new T.Mesh(new T.SphereGeometry(0.048, 8, 6), Dm.guante); mano.scale.set(0.8, 1.2, 0.6); mano.position.y = -0.3; mano.castShadow = true; co.add(mano); return { h, co }; };
    // piernas (cadera → rodilla → bota) con banda reflectante en la espinilla
    const pierna = (s) => { const h = new T.Group(); h.position.set(0, 0, s * 0.09); cad.add(h); cap(0.068, 0.3, Dm.pantalon, 0, -0.22, 0, h, 8); const ro = new T.Group(); ro.position.y = -0.46; h.add(ro); ro.add(new T.Mesh(new T.SphereGeometry(0.064, 12, 8), Dm.pantalon)); /* CC 4.4: rodilla: muslo y espinilla unidos en cualquier flexión */
      cap(0.056, 0.3, Dm.pantalon, 0, -0.2, 0, ro, 8); const b = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.025, 10, 1, true), Dm.refl); b.position.y = -0.22; ro.add(b);
      const bota = new T.Mesh(new T.CapsuleGeometry(0.055, 0.12, 3, 8), Dm.bota); bota.rotation.z = Math.PI / 2; bota.position.set(0.04, -0.42, 0); bota.scale.set(1, 1.1, 1.05); bota.castShadow = true; ro.add(bota); return { h, ro }; };
    const bI = brazo(1), bD = brazo(-1), pI = pierna(1), pD = pierna(-1);
    g.traverse(x => { if (x.isMesh) x.castShadow = true; });
    g.pose = (tipo, k = 0) => { const sw = Math.sin(k * Math.PI * 2);
      cad.position.y = 0.92; cad.rotation.set(0, 0, 0); cab.rotation.set(0, 0, 0); [bI, bD].forEach(b => { b.h.rotation.set(0, 0, 0.06); b.co.rotation.set(0, 0, 0.12); }); [pI, pD].forEach(p => { p.h.rotation.set(0, 0, 0); p.ro.rotation.set(0, 0, 0); });
      if (tipo === 'andar') { pI.h.rotation.z = sw * 0.42; pD.h.rotation.z = -sw * 0.42; pI.ro.rotation.z = -Math.max(0, -sw) * 0.7; pD.ro.rotation.z = -Math.max(0, sw) * 0.7; bI.h.rotation.z = -sw * 0.38; bD.h.rotation.z = sw * 0.38; bI.co.rotation.z = 0.35; bD.co.rotation.z = 0.35; cad.position.y = 0.92 + Math.abs(sw) * 0.025; cad.rotation.z = -0.04; }
      else if (tipo === 'coger') { const a = sm(k); cad.rotation.z = -a * 0.7; cad.position.y = 0.92 - a * 0.22; pI.h.rotation.z = a * 0.8; pD.h.rotation.z = a * 0.8; pI.ro.rotation.z = -a * 1.1; pD.ro.rotation.z = -a * 1.1; [bI, bD].forEach(b => { b.h.rotation.z = a * 1.1; b.co.rotation.z = a * 0.3; }); cab.rotation.z = a * 0.3; }
      else if (tipo === 'triar') { cad.rotation.z = -0.25; cab.rotation.z = -0.25; [bI, bD].forEach((b, i) => { const f = Math.sin(k * Math.PI * 2 + i * Math.PI); b.h.rotation.z = 0.9 + f * 0.35; b.h.rotation.x = (i ? -1 : 1) * (0.15 + Math.max(0, f) * 0.25); b.co.rotation.z = 0.6 - f * 0.4; }); }
      else if (tipo === 'cargar') { [bI, bD].forEach(b => { b.h.rotation.z = 1.2; b.co.rotation.z = 0.5; }); pI.h.rotation.z = sw * 0.3; pD.h.rotation.z = -sw * 0.3; }
      else if (tipo === 'senalar') { bD.h.rotation.z = 1.5; bD.h.rotation.x = -0.2; bD.co.rotation.z = 0.05; cab.rotation.y = -0.2; }
      else if (tipo === 'leer') { bD.h.rotation.z = 0.9; bD.co.rotation.z = 0.9; bD.h.rotation.x = -0.25; cab.rotation.z = -0.25; }
      else if (tipo === 'mando') { [bI, bD].forEach(b => { b.h.rotation.z = 0.55; b.co.rotation.z = 0.95; }); cab.rotation.z = 0.15 + sw * 0.05; } };
    g.pose('pie'); return g;
  };

  // ---------- rueda con llanta y tornillería (se ve girar) ----------
  K.rueda = function (r = 0.52, w = 0.42, gemela = false) {
    const Dm = K.matsD(), Mt = K.mats(), g = new T.Group();
    const neu = new T.Mesh(new T.TorusGeometry(r * 0.72, r * 0.3, 10, 22), Mt.goma); neu.scale.z = w / (r * 0.6) * (gemela ? 1.6 : 1); neu.castShadow = true; g.add(neu);
    const ll = new T.Mesh(new T.CylinderGeometry(r * 0.5, r * 0.5, w * (gemela ? 1.5 : 0.9), 16), Dm.llanta); ll.rotation.x = Math.PI / 2; g.add(ll);
    const cubo = new T.Mesh(new T.CylinderGeometry(r * 0.18, r * 0.22, w * (gemela ? 1.6 : 1.0), 10), Dm.llantaO); cubo.rotation.x = Math.PI / 2; g.add(cubo);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, b = new T.Mesh(new T.BoxGeometry(0.04, 0.04, w * (gemela ? 1.62 : 1.02)), Dm.llantaO); b.position.set(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3, 0); g.add(b); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, b = new T.Mesh(new T.BoxGeometry(r * 0.12, r * 0.26, w * (gemela ? 1.52 : 0.92)), Dm.llantaO); b.position.set(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, 0); b.rotation.z = a; g.add(b); }
    return g;
  };

  // ---------- camión (sustituye a kit.js; mismo contrato: ruedas, cab, rodar) ----------
  K.camion = function (o = {}) {
    const Mt = K.mats(), Dm = K.matsD(), g = new T.Group(), col = mS(o.color || 0xd6dde3, { roughness: 0.3, metalness: 0.45 }), L = o.largo || 8.4;
    caja(L, 0.32, 0.9, Mt.oscuro, 0, 0.98, 0, g); [-0.42, 0.42].forEach(z => caja(L, 0.22, 0.1, Mt.oscuro, 0, 0.98, z, g));
    const cab = new T.Group(); cab.position.set(L / 2 - 1.1, 0, 0); g.add(cab);
    caja(2.0, 1.75, 2.45, col, -0.05, 1.95, 0, cab); caja(1.7, 0.55, 2.43, col, -0.2, 3.1, 0, cab); // caja de cabina y techo
    const parab = caja(0.06, 1.0, 2.15, Mt.cristal, 0.98, 2.62, 0, cab); parab.rotation.z = 0.1; caja(0.08, 0.5, 2.3, Mt.oscuro, 1.0, 1.55, 0, cab); // parabrisas y rejilla
    const parach = caja(0.3, 0.4, 2.5, Mt.oscuro, 1.12, 0.92, 0, cab); caja(0.32, 0.06, 2.52, Dm.llanta, 1.13, 1.08, 0, cab);
    [-1, 1].forEach(s => { caja(0.06, 0.28, 0.3, K.brillo(0xfff3d0, 4), 1.28, 1.0, s * 0.95, cab).castShadow = false; caja(0.55, 0.62, 0.04, Mt.cristal, 0.3, 2.65, s * 1.23, cab); // faros y ventanillas
      const esp = new T.Group(); esp.position.set(1.05, 2.75, s * 1.35); cab.add(esp); caja(0.04, 0.04, 0.32, Mt.oscuro, 0, 0, -s * 0.12, esp); caja(0.1, 0.42, 0.2, Mt.oscuro, 0, -0.1, s * 0.05, esp); // retrovisores
      caja(0.3, 0.06, 0.5, Mt.oscuro, 0.75, 0.62, s * 1.1, cab); caja(0.3, 0.06, 0.5, Mt.oscuro, 0.75, 0.98, s * 1.1, cab); }); // peldaños
    caja(0.05, 0.14, 0.9, Dm.pilotoA, -0.5, 3.42, 0, cab).castShadow = false; // rotativo
    const dep = cil(0.3, 0.3, 1.2, Dm.llanta, L / 2 - 3.0, 0.82, 0.78, g, 14); dep.rotation.z = Math.PI / 2; // depósito
    caja(L - 4.4, 0.12, 0.04, Mt.gris, -0.9, 0.7, 1.22, g); caja(L - 4.4, 0.12, 0.04, Mt.gris, -0.9, 0.7, -1.22, g); // protecciones laterales
    cil(0.08, 0.08, 1.6, Dm.llanta, L / 2 - 2.3, 2.35, -1.1, g, 8); // escape
    [-1, 1].forEach(s => { caja(0.04, 0.3, 0.12, Dm.pilotoR, -L / 2 + 0.02, 0.98, s * 1.05, g).castShadow = false; caja(0.03, 0.45, 0.55, Mt.goma, -L / 2 + 0.6, 0.45, s * 1.1, g); }); // pilotos y guardabarros
    const ruedas = []; (o.ejes || [-L / 2 + 1.3, -L / 2 + 2.5, L / 2 - 1.1]).forEach((x, i, A) => [-1.05, 1.05].forEach(z => { const r = K.rueda(0.52, 0.42, i < A.length - 1); r.position.set(x, 0.52, z); g.add(r); ruedas.push(r); }));
    g.ruedas = ruedas; g.cab = cab; g.rodar = (dx) => ruedas.forEach(r => r.rotation.z = -dx / 0.52); return g;
  };

  // ---------- detalle de planta ----------
  // barandilla por una polilínea [[x,z],…] a la cota y (pasamanos 1,1 m, listón intermedio y rodapié amarillo)
  K.barandilla = function (p, pts, y, h = 1.1) {
    const Mt = K.mats(), Dm = K.matsD(); for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), n = Math.max(1, Math.round(L / 1.5));
      [h, h * 0.5].forEach(yy => { const r = caja(L, 0.045, 0.045, Mt.amarillo, (x0 + x1) / 2, y + yy, (z0 + z1) / 2, p); r.rotation.y = a; r.castShadow = false; });
      const rp = caja(L, 0.12, 0.015, Dm.guarda, (x0 + x1) / 2, y + 0.06, (z0 + z1) / 2, p); rp.rotation.y = a; rp.castShadow = false;
      for (let k = 0; k <= n; k++) { const s = k / n; caja(0.045, h, 0.045, Mt.amarillo, lerp(x0, x1, s), y + h / 2, lerp(z0, z1, s), p).castShadow = false; } } };
  // pasarela de tramex de (x0,z0) a (x1,z1), ancho a, a la cota y, con barandillas y apoyos
  K.pasarela = function (p, x0, z0, x1, z1, y, a = 0.9, o = {}) {
    const Dm = K.matsD(), Mt = K.mats(), L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(-(z1 - z0), x1 - x0), g = new T.Group(); g.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); g.rotation.y = ang; p.add(g);
    const tx = Dm.tramex.clone(); tx.map = Dm.tramex.map.clone(); tx.map.wrapS = tx.map.wrapT = T.RepeatWrapping; tx.map.repeat.set(L / 0.5, a / 0.5); tx.map.needsUpdate = true;
    const piso = new T.Mesh(new T.PlaneGeometry(L, a), tx); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; g.add(piso);
    [-1, 1].forEach(s => caja(L, 0.1, 0.05, Mt.gris, 0, -0.05, s * a / 2, g));
    if (!o.sinApoyos) for (let x = -L / 2 + 0.3; x <= L / 2; x += 3) [-1, 1].forEach(s => caja(0.08, y, 0.08, Mt.gris, x, -y / 2, s * (a / 2 - 0.05), g));
    if (o.lados !== 0) [-1, 1].forEach(s => { if (o.lados === s) return; K.barandilla(g, [[-L / 2, s * a / 2], [L / 2, s * a / 2]], 0); });
    return g;
  };
  // escalera de gato con jaula, de y0 a y1, adosada en (x,z) mirando a rot
  K.escalera = function (p, x, z, y0, y1, rot = 0) {
    const Mt = K.mats(), g = new T.Group(); g.position.set(x, y0, z); g.rotation.y = rot; p.add(g); const h = y1 - y0;
    [-0.22, 0.22].forEach(s => caja(0.05, h + 1.0, 0.05, Mt.amarillo, 0, (h + 1.0) / 2, s, g).castShadow = false);
    for (let y = 0.3; y < h; y += 0.3) caja(0.03, 0.03, 0.44, Mt.amarillo, 0, y, 0, g).castShadow = false;
    for (let y = 2.3; y < h + 0.9; y += 0.9) { const a = new T.Mesh(new T.TorusGeometry(0.36, 0.02, 4, 14, Math.PI), Mt.amarillo); a.rotation.x = Math.PI / 2; a.rotation.z = Math.PI / 2; a.position.set(-0.05, y, 0); g.add(a); }
    for (let k = 0; k < 5; k++) { const a = Math.PI / 2 + k / 4 * Math.PI; caja(0.025, h - 1.4, 0.025, Mt.amarillo, -0.05 - Math.sin(a) * 0.36 * -1, 2.3 + (h - 1.4) / 2 - 0.4, Math.cos(a) * 0.36, g).castShadow = false; }
    return g;
  };
  // motorreductor con guarda de transmisión; eje a lo largo de x local
  K.motor = function (p, x, y, z, rot = 0, s = 1) {
    const Dm = K.matsD(), g = new T.Group(); g.position.set(x, y, z); g.rotation.y = rot; g.scale.setScalar(s); p.add(g);
    const m = cil(0.17, 0.17, 0.5, Dm.motor, -0.35, 0, 0, g, 16); m.rotation.z = Math.PI / 2; cil(0.12, 0.12, 0.08, Dm.reductor, -0.62, 0, 0, g, 12).rotation.z = Math.PI / 2;
    caja(0.32, 0.36, 0.34, Dm.reductor, 0.02, 0, 0, g); caja(0.12, 0.1, 0.12, Dm.reductor, -0.3, 0.2, 0, g); caja(0.5, 0.05, 0.4, Dm.reductor, -0.2, -0.2, 0, g);
    caja(0.3, 0.42, 0.06, Dm.guarda, 0.25, 0, 0.12, g); return g;
  };
  // armario eléctrico con pilotos (en marcha: verde; aviso: ámbar)
  K.armario = function (p, x, y, z, rot = 0, w = 0.8, h = 1.8) {
    const Dm = K.matsD(), Mt = K.mats(), g = new T.Group(); g.position.set(x, y, z); g.rotation.y = rot; p.add(g);
    caja(w, h, 0.4, Dm.armario, 0, h / 2, 0, g); caja(w * 0.96, h * 0.9, 0.02, Dm.armario, 0, h / 2, 0.21, g); caja(0.03, 0.18, 0.03, Mt.oscuro, w * 0.4, h * 0.52, 0.23, g);
    const pil = [Dm.piloto, Dm.pilotoA, Dm.pilotoR].map((m, k) => { const c = cil(0.022, 0.022, 0.02, m, -w * 0.32 + k * 0.08, h * 0.82, 0.23, g, 8); c.rotation.x = Math.PI / 2; c.castShadow = false; return c; });
    caja(w * 0.5, 0.12, 0.01, K.brillo(0x56dce6, 1.6), -w * 0.1, h * 0.7, 0.225, g).castShadow = false; g.pilotos = pil; return g;
  };
  // bandeja de cables por una polilínea 3D
  K.bandeja = function (p, pts) { const Dm = K.matsD(); for (let i = 0; i < pts.length - 1; i++) { const a = new T.Vector3(...pts[i]), b = new T.Vector3(...pts[i + 1]); const o = caja(0.3, 1, 0.08, Dm.bandeja, 0, 0, 0, p); o.castShadow = false; K.entre(o, a, b); const c = caja(0.2, 1, 0.06, Dm.cable, 0, 0, 0, p); c.castShadow = false; K.entre(c, a.clone().add(new T.Vector3(0, 0.03, 0)), b.clone().add(new T.Vector3(0, 0.03, 0))); } };
  // arco lector RFID (dos postes con antenas, dintel, baliza y cono de lectura que se enciende)
  K.arcoRFID = function (p, x, y, z, rot = 0, ancho = 4, alto = 4.2) {
    const Mt = K.mats(), Dm = K.matsD(), g = new T.Group(); g.position.set(x, y, z); g.rotation.y = rot; p.add(g);
    [-1, 1].forEach(s => { caja(0.22, alto, 0.22, Mt.blanco, 0, alto / 2, s * ancho / 2, g); caja(0.08, 0.6, 0.42, Mt.oscuro, 0.14, alto * 0.45, s * ancho / 2, g); caja(0.08, 0.6, 0.42, Mt.oscuro, 0.14, alto * 0.75, s * ancho / 2, g); caja(0.42, 0.5, 0.3, Dm.armario, 0, 0.25, s * (ancho / 2 + 0.4), g); });
    caja(0.32, 0.32, ancho + 0.22, Mt.blanco, 0, alto, 0, g); caja(0.08, 0.5, 0.7, Mt.oscuro, 0.18, alto - 0.3, 0, g);
    const baliza = caja(0.16, 0.12, 0.16, Dm.piloto, 0, alto + 0.22, 0, g); baliza.castShadow = false;
    const cono = new T.Mesh(new T.ConeGeometry(ancho * 0.48, alto - 0.3, 24, 1, true), new T.MeshBasicMaterial({ color: 0x56dce6, transparent: true, opacity: 0.0, depthWrite: false, side: T.DoubleSide, toneMapped: false })); cono.position.y = (alto - 0.3) / 2; g.add(cono);
    g.leer = (k, ok = true) => { cono.material.opacity = 0.16 * k; baliza.material = k > 0.5 ? (ok ? Dm.piloto : Dm.pilotoA) : Dm.pilotoR; }; g.leer(0); return g;
  };
  // lector de mano (para operarios)
  K.lectorMano = function () { const Mt = K.mats(), g = new T.Group(); caja(0.06, 0.16, 0.05, Mt.oscuro, 0, 0, 0, g); caja(0.05, 0.05, 0.04, K.brillo(0x56dce6, 2), 0, 0.07, 0.02, g).castShadow = false; return g; };

  // ---------- grúa móvil telescópica (contrato de V.gruaAuto/V.poseGrua: hook en mundo, pieza colgada) ----------
  K.gruaMovil = function () {
    const Mt = K.mats(), Dm = K.matsD(), G = new T.Group(), amar = mS(0xf2b705, { roughness: 0.4, metalness: 0.25 }), amar2 = mS(0xd99f00, { roughness: 0.4, metalness: 0.3 }), blanco = mS(0xe8ecef, { roughness: 0.4, metalness: 0.2 });
    caja(10.5, 0.8, 2.5, Mt.oscuro, 0, 1.1, 0, G); caja(10.5, 0.3, 2.55, amar, 0, 1.55, 0, G);
    const cabC = new T.Group(); cabC.position.set(4.6, 0, 0); G.add(cabC); caja(1.4, 1.5, 2.5, blanco, 0, 2.25, 0, cabC); caja(0.05, 0.9, 2.2, Mt.cristal, 0.7, 2.5, 0, cabC); caja(0.2, 0.45, 2.5, Mt.oscuro, 0.75, 1.3, 0, cabC);
    const ruedas = []; for (let i = 0; i < 5; i++) [-1.15, 1.15].forEach(z => { const r = K.rueda(0.6, 0.5); r.position.set(-4.2 + i * (i < 3 ? 1.6 : 2.0) + (i >= 3 ? 1.4 : 0), 0.6, z); G.add(r); ruedas.push(r); });
    // estabilizadores con zapatas
    [[-3.6, 1], [-3.6, -1], [3.2, 1], [3.2, -1]].forEach(([x, s]) => { caja(0.32, 0.3, 2.6, amar, x, 0.95, s * 2.4, G); caja(0.24, 1.0, 0.24, Mt.gris, x, 0.45, s * 3.6, G); caja(0.7, 0.08, 0.7, Mt.oscuro, x, 0.04, s * 3.6, G); caja(0.8, 0.05, 0.8, Mt.madera, x, 0.0, s * 3.6, G); });
    const torre = new T.Group(); torre.position.set(-2.2, 1.75, 0); G.add(torre);
    caja(3.4, 1.0, 2.4, amar, 0, 0.5, 0, torre); cil(1.1, 1.1, 0.25, Mt.oscuro, 0, 0.0, 0, torre, 24); caja(1.4, 1.2, 2.3, Mt.oscuro, -1.9, 0.6, 0, torre); for (let k = 0; k < 4; k++) caja(1.3, 0.24, 2.2, mS(0x2a2f35, { roughness: 0.5 }), -1.9, 1.25 + k * 0.26, 0, torre); // contrapeso por placas
    const cabT = new T.Group(); cabT.position.set(0.6, 1.0, 1.35); torre.add(cabT); caja(1.6, 1.4, 0.9, blanco, 0, 0.7, 0, cabT); caja(1.62, 0.9, 0.92, Mt.cristal, 0.1, 0.85, 0, cabT);
    const piv = new T.Group(); piv.position.set(-1.1, 1.6, 0); torre.add(piv);
    // pluma de cuatro tramos (cajones) que se anidan; los tramos 2, 3 y 4 salen a la vez, cada uno solapa 0,6 m en el anterior (CC 4.4)
    const tramos = [[0.9, 0.85, amar], [0.76, 0.7, amar2], [0.63, 0.58, amar], [0.5, 0.46, amar2]].map(([h, w, m], i) => { const o = caja(1, h, w, m, 0, 0, 0, piv); o.userData.h = h; return o; });
    const punta = new T.Group(); piv.add(punta); cil(0.28, 0.28, 0.62, Mt.oscuro, 0, -0.1, 0, punta, 16).rotation.x = Math.PI / 2;
    const cilE = cil(0.17, 0.17, 1, Mt.inox, 0, 0, 0, G, 10), cilE2 = cil(0.24, 0.24, 1, Mt.oscuro, 0, 0, 0, G, 10);
    const cables = [0, 1, 2, 3].map(() => { const c = cil(0.018, 0.018, 1, Dm.cable, 0, 0, 0, G, 5); c.castShadow = false; return c; });
    const gancho = new T.Group(); G.add(gancho); { const bloq = caja(0.5, 0.7, 0.36, amar, 0, 0.3, 0, gancho); cil(0.2, 0.2, 0.4, Mt.oscuro, 0, 0.55, 0, gancho, 12).rotation.x = Math.PI / 2; const gh = new T.Mesh(new T.TorusGeometry(0.16, 0.05, 8, 14, Math.PI * 1.4), Mt.acero); gh.position.y = -0.15; gancho.add(gh); }
    const esl = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(24), 3)), new T.LineBasicMaterial({ color: 0x2b3036 })); esl.frustumCulled = false; G.add(esl);
    const balancin = new T.Group(); G.add(balancin); caja(3.0, 0.16, 0.16, amar, 0, 0, 0, balancin); caja(0.16, 0.16, 1.6, amar, 0, 0, 0, balancin);
    const carga = new T.Mesh(new T.BoxGeometry(1, 1, 1), mS(0xc9ccd0, { roughness: 0.9 })); carga.visible = false; carga.castShadow = true; G.add(carga);
    G.userData.partes = { torre, piv, tramos, punta, cilE, cilE2, cables, gancho, esl, balancin, carga };
    G.ruedas = ruedas; return G;
  };
  const _v = new T.Vector3(), _w = new T.Vector3();
  K.poseGruaMovil = function (G, hook, pieza, matPieza, yPunta) { // yPunta (opcional): cota de la punta de pluma (holgura calculada fuera)
    const P = G.userData.partes; G.updateMatrixWorld(true);
    const pw = new T.Vector3(); P.piv.getWorldPosition(pw);
    const tip = hook.clone(); tip.y = yPunta != null ? Math.max(yPunta, hook.y + 1.4) : Math.max(hook.y + 3.2, pw.y + 2.2);
    const loc = G.worldToLocal(tip.clone()), locT = G.worldToLocal(P.torre.getWorldPosition(new T.Vector3()));
    P.torre.rotation.y = Math.atan2(-(loc.z - locT.z), loc.x - locT.x); P.torre.updateMatrixWorld(true);
    const lp = P.torre.worldToLocal(tip.clone()), dh = Math.hypot(lp.x - P.piv.position.x, lp.z - P.piv.position.z), dv = lp.y - P.piv.position.y, L = Math.max(6, Math.hypot(dh, dv));
    P.piv.rotation.z = Math.atan2(dv, dh);
    // tramos: la base fija (6,5 m, hasta 6,1 m del pivote) y tres telescópicos de 6,4 m que se reparten la extensión por igual;
    // cada uno sale como mucho 5,8 m (solape mínimo 0,6 m dentro del anterior): alcance máximo 23,5 m, la punta siempre en L
    const L1 = 6.5, E0 = L1 - 0.4, LT = 6.4, ext = Math.max(0, L - E0), cada = Math.min(LT - 0.6, ext / 3);
    P.tramos[0].scale.x = L1; P.tramos[0].position.x = L1 / 2 - 0.4;
    for (let i = 1; i <= 3; i++) { const fin = i === 3 ? Math.max(E0 + cada * 3, L) : E0 + cada * i; P.tramos[i].scale.x = LT; P.tramos[i].position.x = fin - LT / 2; }
    P.punta.position.set(L, 0, 0);
    // cilindro de elevación: de la torreta al primer tramo
    const a = G.worldToLocal(new T.Vector3(0.6, 0.4, 0).applyMatrix4(P.torre.matrixWorld)), b = G.worldToLocal(new T.Vector3(3.0, -0.45, 0).applyMatrix4(P.piv.matrixWorld)); /* CC 4.4: los cilindros cuelgan de G: en sus coordenadas (antes quedaban desplazados, flotando) */
    _v.copy(a).lerp(b, 0.42); K.entre(P.cilE2, a, _v); K.entre(P.cilE, _v.clone().lerp(a, 0.1), b);
    const tipW = new T.Vector3(); P.punta.getWorldPosition(tipW); const tl = G.worldToLocal(tipW.clone()), gl = G.worldToLocal(hook.clone());
    P.cables.forEach((c, i) => { const dz = (i - 1.5) * 0.08; K.entre(c, new T.Vector3(tl.x, tl.y - 0.1, tl.z + dz), new T.Vector3(gl.x, gl.y + 0.6, gl.z + dz)); });
    P.gancho.position.copy(gl); P.gancho.rotation.y = -G.rotation.y;
    const pos = P.esl.geometry.attributes.position;
    if (pieza) {
      const sx = pieza.sx, sy = pieza.sy, sz = pieza.sz, yc = gl.y - 1.6 - sy / 2; P.carga.visible = true; P.carga.scale.set(sx, sy, sz); P.carga.position.set(gl.x, yc, gl.z); P.carga.rotation.y = -(pieza.rot || 0) - G.rotation.y; if (matPieza) P.carga.material = matPieza;
      P.balancin.visible = true; P.balancin.position.set(gl.x, gl.y - 0.9, gl.z); P.balancin.rotation.y = P.carga.rotation.y;
      const c = Math.cos(P.carga.rotation.y), s = Math.sin(P.carga.rotation.y); let k = 0;
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a2, b2]) => { const lx = a2 * sx * 0.42, lz = b2 * sz * 0.42; pos.setXYZ(k++, gl.x + c * a2 * 1.4, gl.y - 0.9, gl.z - s * a2 * 1.4); pos.setXYZ(k++, gl.x + c * lx + s * lz, yc + sy / 2, gl.z - s * lx + c * lz); });
      pos.needsUpdate = true; P.esl.visible = true;
    } else { P.carga.visible = false; P.esl.visible = false; P.balancin.visible = false; }
  };

  // ---------- puente grúa: luz en z, recorrido en x; mover(x, z, yGancho) en coordenadas del grupo ----------
  K.puenteGrua = function (p, x0, x1, luz, alto, o = {}) {
    const Mt = K.mats(), Dm = K.matsD(), g = new T.Group(); p.add(g); const amar = mS(o.color || 0xf2b705, { roughness: 0.4, metalness: 0.3 }), L = x1 - x0;
    [-1, 1].forEach(s => { caja(L, 0.5, 0.3, Mt.gris, (x0 + x1) / 2, alto, s * luz / 2, g); caja(L, 0.06, 0.08, Mt.acero, (x0 + x1) / 2, alto + 0.28, s * luz / 2, g); for (let x = x0; x <= x1 + 1e-6; x += 6) { caja(0.4, alto, 0.4, Mt.gris, x, alto / 2, s * (luz / 2 + 0.15), g); caja(0.6, 0.4, 0.8, Mt.gris, x, alto - 0.45, s * luz / 2, g); } });
    const puente = new T.Group(); g.add(puente);
    [-0.6, 0.6].forEach(dx => { caja(0.55, 1.0, luz + 0.6, amar, dx, alto + 0.95, 0, puente); caja(0.6, 0.05, luz + 0.6, Dm.aviso, dx, alto + 1.46, 0, puente); });
    [-1, 1].forEach(s => { caja(2.4, 0.7, 0.6, amar, 0, alto + 0.6, s * (luz / 2), puente); [-0.8, 0.8].forEach(dx => { const r = cil(0.22, 0.22, 0.12, Mt.oscuro, dx, alto + 0.4, s * luz / 2, puente, 14); r.rotation.x = Math.PI / 2; }); });
    K.motor(puente, -1.2, alto + 0.9, luz / 2 - 0.6, 0, 0.9);
    const carro = new T.Group(); puente.add(carro); caja(2.2, 0.7, 1.6, amar, 0, alto + 1.75, 0, carro); const tambor = cil(0.35, 0.35, 1.1, Mt.oscuro, 0, alto + 1.4, 0, carro, 16); tambor.rotation.x = Math.PI / 2; K.motor(carro, 0.9, alto + 1.8, 0.5, Math.PI / 2, 0.7);
    const cables = [-0.15, 0.15].map(dz => { const c = cil(0.02, 0.02, 1, Dm.cable, 0, 0, 0, g, 5); c.castShadow = false; c.userData.dz = dz; return c; });
    const gancho = new T.Group(); g.add(gancho); caja(0.6, 0.55, 0.4, amar, 0, 0.25, 0, gancho); const gh = new T.Mesh(new T.TorusGeometry(0.17, 0.05, 8, 14, Math.PI * 1.4), Mt.acero); gh.position.y = -0.18; gancho.add(gh);
    const botonera = new T.Group(); g.add(botonera); caja(0.12, 0.3, 0.1, Mt.amarillo, 0, 0, 0, botonera); const cB = cil(0.008, 0.008, 1, Dm.cable, 0, 0, 0, g, 4); cB.castShadow = false;
    g.alto = alto;
    g.mover = (x, z, yG) => { puente.position.x = x; carro.position.z = z; gancho.position.set(x, yG, z); const top = alto + 1.2; cables.forEach(c => K.entre(c, new T.Vector3(x, top, z + c.userData.dz), new T.Vector3(x, yG + 0.5, z + c.userData.dz))); botonera.position.set(x + 0.6, 1.3, z + 0.4); K.entre(cB, new T.Vector3(x + 0.6, 1.45, z + 0.4), new T.Vector3(x + 0.6, top, z + 0.4)); };
    g.gancho = gancho; g.mover(x0 + 2, 0, alto - 2); return g;
  };

  // ---------- prensa multiplatos de n huecos (CC 4.0: línea a 1,2 m, como el gemelo; el paquete SUBE hueco a hueco) ----------
  // Platos de lp (x) × ap (z). La carga empieza con el paquete abajo (sobre un foso somero) y el hueco de arriba a la cota yR de
  // los rodillos; con cada marco el paquete sube un paso hasta dejar el hueco 0 a cota; al cerrar sigue subiendo contra la corona
  // fija. pose(d, cierre): d = desplazamiento del paquete respecto a «hueco 0 a cota» (≤ 0: más abajo), cierre 0..1.
  K.prensaMulti = function (p, o = {}) {
    const Mt = K.mats(), Dm = K.matsD(), g = new T.Group(); p.add(g); const n = o.n || 10, lp = o.lp || 2.9, ap = o.ap || 1.7, hp = o.hp || 0.05, ab = o.ab || 0.07, yR = o.yR || 1.2, frio = !!o.frio, cieG = o.cieG || 0.03;
    const col = mS(o.color || (frio ? 0x2f6f9e : 0x1f3a6b), { roughness: 0.4, metalness: 0.35 }), borde = frio ? K.brillo(0x6fb8ff, 2.2) : K.brillo(0xff6a1a, 3);
    const paso = hp + ab, base0 = yR - hp, Ycr = yR + (n - 1) * paso + ab, baseC = Ycr - n * (hp + cieG), yAlto = Ycr + hp + 0.9, xb = lp / 2 + 0.35, zb = ap / 2 + 0.1;
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => { caja(0.32, yAlto, 0.42, col, sx * xb, yAlto / 2, sz * (zb + 0.25), g); caja(0.6, 0.12, 0.7, Mt.oscuro, sx * xb, 0.06, sz * (zb + 0.25), g); }));
    [-1, 1].forEach(sz => { for (let y = 0.8; y < yAlto - 0.8; y += 1.1) caja(2 * xb, 0.06, 0.06, col, 0, y, sz * (zb + 0.25), g).castShadow = false; });
    caja(2 * xb + 0.5, 0.9, ap + 1.2, col, 0, yAlto - 0.45, 0, g); [-0.7, 0.7].forEach(x => cil(0.3, 0.3, 0.6, Mt.inox, x, yAlto + 0.3, 0, g, 16));
    caja(lp, hp, ap, Mt.acero, 0, Ycr + hp / 2, 0, g); caja(lp + 0.02, 0.016, ap + 0.02, borde, 0, Ycr + hp / 2, 0, g).castShadow = false; // corona fija
    // foso somero de los cilindros: boca oscura con canto de aviso (los cilindros trabajan por debajo de la solera)
    caja(lp + 0.5, 0.012, ap + 0.5, mS(0x0d1013, { roughness: 0.9 }), 0, 0.006, 0, g).castShadow = false;
    [-1, 1].forEach(s => { caja(lp + 0.7, 0.014, 0.1, Dm.aviso, 0, 0.008, s * (ap / 2 + 0.3), g).castShadow = false; caja(0.1, 0.014, ap + 0.7, Dm.aviso, s * (lp / 2 + 0.3), 0.008, 0, g).castShadow = false; });
    const cils = [-0.8, 0.8].map(x => { const v = cil(0.17, 0.17, 1, Mt.inox, x, 0, 0, g, 14); v.userData.x = x; return v; });
    const paquete = new T.Group(); g.add(paquete);
    const platos = []; for (let i = 0; i < n; i++) { const pl = new T.Group(); paquete.add(pl); caja(lp, hp, ap, Mt.acero, 0, hp / 2, 0, pl); const b = caja(lp + 0.02, 0.014, ap + 0.02, borde, 0, hp / 2, 0, pl); b.castShadow = false;
      [-1, 1].forEach(sx => caja(xb - lp / 2 - 0.17, hp, 0.26, Mt.gris, sx * (lp / 2 + (xb - lp / 2 - 0.17) / 2), hp / 2, zb + 0.02, pl)); platos.push(pl); }
    const mang = []; for (let i = 0; i < n; i++) { const m = cil(0.018, 0.018, 1, frio ? mS(0x2b6fb3) : mS(0x8a2a1a), 0, 0, 0, g, 5); m.castShadow = false; mang.push(m); }
    const xC = -xb - 0.55; caja(0.18, Ycr - 0.3, 0.18, frio ? mS(0x2b6fb3) : mS(0x8a2a1a), xC, (Ycr - 0.3) / 2 + 0.3, -ap / 2 + 0.15, g);
    caja(1.1, 1.3, 1.0, frio ? Mt.blanco : Mt.oscuro, xC - 0.9, 0.65, -ap / 2 - 0.8, g); K.armario(g, xb + 0.8, 0, -ap / 2 - 0.9, 0, 0.7, 1.7);
    const baseDe = (d, c) => lerp(base0 + d, baseC, c), hueco = (c) => hp + lerp(ab, cieG, c);
    const yPlato = (i, d, c) => baseDe(d, c) + i * hueco(c);
    const yTabla = (i, d, c) => yPlato(i, d, c) + hp;
    const dCarga = (i) => -i * paso; // hueco i a cota de rodillos
    g.pose = (d, c) => { platos.forEach((pl, i) => { pl.position.y = yPlato(i, d, c); }); cils.forEach(v => K.entre(v, new T.Vector3(v.userData.x, 0.0, 0), new T.Vector3(v.userData.x, Math.max(0.02, yPlato(0, d, c)), 0)));
      mang.forEach((m, i) => { const y = yPlato(i, d, c) + hp / 2; K.entre(m, new T.Vector3(-lp / 2 - 0.02, y, -ap / 2 + 0.15), new T.Vector3(xC + 0.1, 0.4 + i * (Ycr - 0.6) / n, -ap / 2 + 0.15)); }); };
    g.calor = (k) => { borde.color.setRGB(...(frio ? [0.43, 0.72, 1] : [1, 0.42, 0.1])).multiplyScalar(0.5 + k * (frio ? 2 : 3)); };
    Object.assign(g, { n, yR, paso, yTabla, dCarga, dAbajo: dCarga(n - 1), lp, ap, hp, xb, zb, yAlto }); g.pose(dCarga(n - 1), 0); return g;
  };

  // ---------- R-GRU · minigrúa araña de orugas (CC 4.0; sustituye al pórtico): orugas, cuatro patas estabilizadoras, torreta,
  // pluma telescópica de cinco tramos (3,9–17,4 m ◇), cabrestante con cable, motón y bastidor de ventosas con la pieza colgada.
  // La base es un grupo local (g); el cable, el gancho y la carga viven en coordenadas del mundo (escena) para colgar siempre a plomo.
  // pose(punta, yGancho, carga) con punta y gancho en el mundo; plegar() la deja en transporte.
  K.rgru = function (escena, color = 0xf2b705) {
    const Mt = K.mats(), Dm = K.matsD(), g = new T.Group(), am = mS(color, { roughness: 0.42, metalness: 0.25 }), am2 = mS(0xd99f00, { roughness: 0.42, metalness: 0.3 }), os = Mt.oscuro;
    [-0.5, 0.5].forEach(z => { caja(2.2, 0.36, 0.34, Mt.goma, 0, 0.18, z, g); [-0.95, 0.95].forEach(x => { const r = cil(0.18, 0.18, 0.36, os, x, 0.18, z, g, 14); r.rotation.x = Math.PI / 2; }); });
    caja(1.7, 0.42, 0.9, am, 0, 0.58, 0, g); caja(1.72, 0.06, 0.92, Dm.aviso, 0, 0.42, 0, g).castShadow = false;
    const patas = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => { const a = new T.Group(); a.position.set(sx * 0.75, 0.72, sz * 0.4); a.rotation.y = Math.atan2(-sz, sx); g.add(a);
      caja(1.25, 0.12, 0.14, am2, 0.62, 0.05, 0, a).rotation.z = -0.32; caja(0.9, 0.1, 0.12, am, 1.45, -0.28, 0, a).rotation.z = -0.6; cil(0.05, 0.05, 0.5, Mt.inox, 1.8, -0.5, 0, a, 8); const pie = cil(0.16, 0.18, 0.05, os, 1.85, -0.7, 0, a, 12); return a; });
    const torre = new T.Group(); torre.position.y = 0.8; g.add(torre); cil(0.38, 0.4, 0.16, os, 0, 0.08, 0, torre, 20);
    caja(1.0, 0.42, 0.78, am, -0.15, 0.37, 0, torre); caja(0.5, 0.5, 0.7, Mt.oscuro, -0.62, 0.42, 0, torre); caja(0.3, 0.32, 0.36, Mt.cabina, 0.2, 0.74, 0.25, torre);
    const baliza = cil(0.06, 0.06, 0.1, K.brillo(0xffa020, 3), -0.5, 0.74, -0.25, torre, 10); baliza.castShadow = false;
    const piv = new T.Group(); piv.position.set(0.3, 0.62, 0); torre.add(piv); cil(0.16, 0.16, 0.6, os, 0, 0, 0, piv, 14).rotation.x = Math.PI / 2;
    const LS = 3.9, SEC = [0.42, 0.36, 0.3, 0.25, 0.2].map((w, i) => { const o = caja(LS, w, w * 0.9, i % 2 ? am2 : am, 0, 0, 0, piv); o.castShadow = true; return o; });
    const punta = new T.Group(); piv.add(punta); cil(0.15, 0.15, 0.16, os, 0, 0, 0, punta, 14).rotation.x = Math.PI / 2;
    const cilE = cil(0.07, 0.07, 1, Mt.inox, 0, 0, 0, torre, 10);
    const cable = cil(0.014, 0.014, 1, Dm.cable, 0, 0, 0, escena, 5); cable.castShadow = false;
    const gancho = new T.Group(); escena.add(gancho); caja(0.24, 0.34, 0.2, am, 0, 0.17, 0, gancho); const gh = new T.Mesh(new T.TorusGeometry(0.08, 0.025, 6, 12, Math.PI * 1.4), Mt.acero); gh.position.y = -0.06; gancho.add(gh);
    const marco = new T.Group(); gancho.add(marco); caja(0.9, 0.06, 0.5, Mt.amarillo, 0, -0.32, 0, marco); [[-0.3, -0.15], [0.3, -0.15], [-0.3, 0.15], [0.3, 0.15]].forEach(([x, z]) => cil(0.06, 0.06, 0.05, Mt.goma, x, -0.37, z, marco, 10));
    const esl = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(12), 3)), new T.LineBasicMaterial({ color: 0x2b3036 })); esl.frustumCulled = false; gancho.add(esl);
    { const p2 = esl.geometry.attributes.position; [[-0.3, -0.15], [0.3, -0.15], [-0.3, 0.15], [0.3, 0.15]].forEach(([x, z], i) => { if (i < 2) { p2.setXYZ(i * 2, 0, -0.08, 0); p2.setXYZ(i * 2 + 1, x, -0.3, z); } }); }
    const carga = new T.Mesh(new T.BoxGeometry(1, 1, 1), mS(0xa7acb5, { roughness: 0.88 })); carga.castShadow = true; carga.visible = false; escena.add(carga);
    const vT = new T.Vector3(), vP = new T.Vector3(), vA = new T.Vector3(), vB = new T.Vector3();
    const largo = (L) => { L = cl(L, LS, 5 * LS - 4 * 0.4); SEC.forEach((o, i) => { const a = i * (L - LS) / 4; o.position.set(a + LS / 2, 0, 0); }); punta.position.set(L, 0, 0); return L; };
    const piston = () => { g.updateMatrixWorld(true); vA.set(-0.2, 0.2, 0).applyMatrix4(torre.matrixWorld); vB.set(1.6, -0.22, 0).applyMatrix4(piv.matrixWorld); K.entre(cilE, torre.worldToLocal(vA.clone()), torre.worldToLocal(vB.clone())); };
    // punta en el mundo: gira la torreta, inclina y extiende la pluma; el gancho cuelga a plomo a yGancho
    g.pose = (tip, yG, pieza, mat) => { g.updateMatrixWorld(true); const loc = g.worldToLocal(vT.copy(tip)); torre.rotation.y = Math.atan2(-(loc.z), loc.x); torre.updateMatrixWorld(true);
      const lp = torre.worldToLocal(vT.copy(tip)), dh = Math.hypot(lp.x - piv.position.x, lp.z), dv = lp.y - piv.position.y; piv.rotation.z = Math.atan2(dv, dh); largo(Math.hypot(dh, dv)); piston();
      punta.getWorldPosition(vP); const y = Math.min(yG, vP.y - 0.6); gancho.position.set(vP.x, y, vP.z); gancho.rotation.y = -(pieza ? pieza.rot || 0 : 0); K.entre(cable, new T.Vector3(vP.x, vP.y - 0.12, vP.z), new T.Vector3(vP.x, y + 0.34, vP.z));
      cable.visible = gancho.visible = true; esl.visible = !!pieza;
      if (pieza) { carga.visible = true; carga.scale.set(pieza.sx, pieza.sy, pieza.sz); carga.position.set(vP.x, y - 0.4 - pieza.sy / 2, vP.z); carga.rotation.set(0, -(pieza.rot || 0), 0); if (mat) carga.material = mat; } else carga.visible = false; };
    g.plegar = () => { torre.rotation.y = 0; piv.rotation.z = 0.12; largo(LS); piston(); punta.getWorldPosition(vP); gancho.position.set(vP.x, vP.y - 1.0, vP.z); K.entre(cable, new T.Vector3(vP.x, vP.y - 0.12, vP.z), new T.Vector3(vP.x, vP.y - 0.66, vP.z)); carga.visible = false; esl.visible = false; };
    g.pivote = (out = new T.Vector3()) => { g.updateMatrixWorld(true); return piv.getWorldPosition(out); };
    g.puntaMundo = (out = new T.Vector3()) => { g.updateMatrixWorld(true); return punta.getWorldPosition(out); };
    g.partes = { torre, piv, punta, cable, gancho, carga };
    g.mostrar = (v) => { g.visible = cable.visible = gancho.visible = v; if (!v) carga.visible = false; };
    g.baliza = baliza; g.LMAX = 5 * LS - 4 * 0.4; g.plegar(); return g;
  };

  // ---------- forma natural de un montón (CC 4.0) ----------
  // No es un cono de torno: son varios lóbulos de vertido (cada uno con el talud de reposo, cresta redondeada y pie tendido),
  // con contorno irregular y grumos. El volumen se integra en rejilla y la forma se escala para que el volumen aparente sea
  // el del dato (el cono de referencia r, h). H(x, z) da la altura de la superficie final; sirve para posar objetos y personas.
  K.formaMonton = function (o) {
    const R = FX.rng((o.semilla || 9) * 31 + 7), tan = o.h / o.r, nl = o.lobulos != null ? o.lobulos : 3, fa = [R() * 6.283, R() * 6.283, R() * 6.283, R() * 6.283];
    const L = [{ x: 0, z: 0, r: 0.92, a: 0, e: 1.15 }]; for (let i = 0; i < nl; i++) { const a = i / nl * 6.283 + R() * 1.2, d = 0.42 + R() * 0.34; L.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, r: 0.52 + R() * 0.3, a, e: 1.15 + R() * 0.45 }); } // lóbulos alargados en su dirección de vertido
    const f = (q) => { const c = 0.22, t2 = 0.14; let y = q < t2 ? q * q / (2 * t2) : q - t2 / 2; const top = 1 - c; if (q > top) { const e = q - top; y = (top - t2 / 2) + e - e * e / (2 * c); } return y; };
    const lob = (l, x, z) => { const dx0 = x - l.x, dz0 = z - l.z, ca = Math.cos(l.a), sa = Math.sin(l.a), dx = (dx0 * ca + dz0 * sa) / l.e, dz = -dx0 * sa + dz0 * ca, a = Math.atan2(dz, dx), rr = l.r * (1 + 0.09 * Math.sin(3 * a + fa[0] + l.x * 5) + 0.05 * Math.sin(5 * a + fa[1]) + 0.03 * Math.sin(9 * a + fa[2])), q = 1 - Math.hypot(dx, dz) / rr; return q <= 0 ? 0 : tan * rr * f(q); };
    const smax = (a, b, k) => { const hh = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + hh * hh * k * 0.25; };
    const grumo = (x, z) => 0.5 * Math.sin(x * 7.1 + fa[0]) * Math.sin(z * 6.3 + fa[1]) + 0.3 * Math.sin(x * 13.7 + z * 11.9 + fa[2]) + 0.2 * Math.sin(x * 23.3 - z * 19.1 + fa[3]);
    const H1 = (x, z) => { let y = 0; for (const l of L) y = y > 0 ? smax(y, lob(l, x, z), 0.12 * tan) : lob(l, x, z); return y > 0 ? y * (1 + 0.035 * grumo(x, z)) + 0.012 * tan * grumo(x * 3, z * 3) * Math.min(1, y / (0.1 * tan)) : 0; };
    // volumen de la forma unitaria y escala que da el volumen del dato
    const E = 1.75, NV = 140, dd = 2 * E / NV; let V = 0, ymax = 0, rmax = 0; for (let i = 0; i < NV; i++) for (let j = 0; j < NV; j++) { const x = -E + (i + 0.5) * dd, z = -E + (j + 0.5) * dd, y = H1(x, z); if (y > 0) { V += y * dd * dd; ymax = Math.max(ymax, y); rmax = Math.max(rmax, Math.hypot(x, z)); } }
    const S = o.r * Math.cbrt((Math.PI * tan / 3) / V), H = (x, z) => H1(x / S, z / S) * S;
    // malla: rejilla con solo las celdas que pisan el montón (el resto, fuera)
    const NG = o.res || 110, pos = [], uv = [], idx = [], id = new Int32Array((NG + 1) * (NG + 1)).fill(-1), Y = new Float32Array((NG + 1) * (NG + 1));
    for (let i = 0; i <= NG; i++) for (let j = 0; j <= NG; j++) { const x = (-E + i * 2 * E / NG) * S, z = (-E + j * 2 * E / NG) * S; Y[i * (NG + 1) + j] = H(x, z); }
    const v = (i, j) => { const k = i * (NG + 1) + j; if (id[k] < 0) { const x = (-E + i * 2 * E / NG) * S, z = (-E + j * 2 * E / NG) * S, y = Y[k]; id[k] = pos.length / 3; pos.push(x, y > 0 ? y : -0.06 * S * 0.1, z); uv.push(x / (2 * S), z / (2 * S)); } return id[k]; };
    for (let i = 0; i < NG; i++) for (let j = 0; j < NG; j++) { const a = i * (NG + 1) + j, b = a + NG + 1; if (Y[a] <= 0 && Y[a + 1] <= 0 && Y[b] <= 0 && Y[b + 1] <= 0) continue; const A = v(i, j), B2 = v(i + 1, j), C = v(i, j + 1), D2 = v(i + 1, j + 1); idx.push(A, C, B2, B2, C, D2); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const nrm = (x, z, out) => { const e = 0.04 * S; return out.set(H(x - e, z) - H(x + e, z), 2 * e, H(x, z - e) - H(x, z + e)).normalize(); };
    const muestra = (Rr) => { for (let k = 0; k < 60; k++) { const x = (Rr() * 2 - 1) * E * S, z = (Rr() * 2 - 1) * E * S, y = H(x, z); if (y > 0.015 * S) return [x, y, z]; } return [0, H(0, 0), 0]; };
    const lobuloDe = (x, z) => { let best = L[0], bv = -1; for (const l of L) { const y = lob(l, x / S, z / S); if (y > bv) { bv = y; best = l; } } return { x: best.x * S, z: best.z * S, y: H(best.x * S, best.z * S) }; };
    return { H, geo, nrm, muestra, lobuloDe, S, r: rmax * S, h: ymax * S, L };
  };

  // ---------- montón que se forma por lluvia de objetos ----------
  // Montón de forma natural (K.formaMonton) cuyo volumen crece con k (0..1, volumen ∝ k; la forma se escala con ∛k). Cada objeto
  // tiene su k de llegada: cae del cielo dando vueltas, toca la superficie del montón en ese momento y se queda; los que llegan
  // pronto quedan enterrados por los siguientes (el núcleo opaco los tapa). La mitad llega al final sobre la superficie definitiva.
  // capas: [{ geo, mat, pal, n }] comparten el mismo montón. pintar(k, t) solo recalcula lo que cambia (rebobinar: todo).
  K.montonLluvia = function (o) {
    const g = new T.Group(), alt = o.altura || Math.max(14, o.h * 2.2), dk = o.dk || 0.09, R = FX.rng(o.semilla || 9), dummy = new T.Object3D(), e = new T.Euler(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), nrm = new T.Vector3();
    const F = K.formaMonton({ r: o.r, h: o.h, semilla: o.semilla, lobulos: o.lobulos }), h = F.h, r = F.r;
    const nucMat = new T.MeshStandardMaterial({ color: o.nucleo || 0x9fb0b8, roughness: 0.85, map: OB.tex.bala() }); nucMat.map = nucMat.map.clone(); nucMat.map.repeat.set(Math.max(3, r * 0.9), Math.max(3, r * 0.9)); nucMat.map.wrapS = nucMat.map.wrapT = T.RepeatWrapping; nucMat.map.needsUpdate = true;
    const nuc = new T.Mesh(F.geo, nucMat); nuc.castShadow = nuc.receiveShadow = true; g.add(nuc);
    const ST = 14; // k, x, y, z, rot (3), giro, desvío x, desvío z, ¿suelta?, vertido x, vertido z, cota del vertido
    const capas = o.capas.map((c, ci) => { const n = c.n, im = OB.instancias(c.geo, c.mat, n, c.pal, (o.semilla || 9) * 7 + ci); im.castShadow = false; im.frustumCulled = false; g.add(im);
      const D = new Float32Array(n * ST);
      const ks = []; for (let i = 0; i < n; i++) ks.push(i < n * 0.5 ? R() * 0.86 : 0.86 + R() * 0.14); ks.sort((a, b) => a - b);
      for (let i = 0; i < n; i++) { const k = ks[i], piel = k >= 0.86, s = piel ? 1 : Math.cbrt(Math.max(0.002, k)), [x, y, z] = F.muestra(R);
        F.nrm(x, z, nrm); q.setFromUnitVectors(up, nrm); const tum = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2 * (R() < 0.75 ? 1 : 0), R() * 6.28, R() * 0.6)); q.multiply(tum); e.setFromQuaternion(q);
        const ra = R() * Math.PI * 2, rs = Math.sqrt(R()) * (o.chorro || 0.8), lb = F.lobuloDe(x, z);
        D.set([k, x * s, y * s + 0.03, z * s, e.x, e.y, e.z, 2 + R() * 6, Math.cos(ra) * rs, Math.sin(ra) * rs, R() < (o.lluvia != null ? o.lluvia : 0.2) ? 1 : 0, lb.x, lb.z, lb.y], i * ST); }
      return { im, n, D }; });
    let kPrev = -1; const dr = dk * 0.42;
    // vertido: la mayoría cae en columna sobre la cresta de su lóbulo (la del montón de ese momento) y rueda talud abajo hasta su
    // sitio, como un árido que se vierte; una parte llueve suelta sobre todo el montón. Al llegar, un pequeño rebote.
    const poner = (C, i, k) => { const D = C.D, b = i * ST, ki = D[b], ta = ki - dk, tb = ki - dr;
      if (k < ta) { dummy.scale.setScalar(0.0001); dummy.position.set(0, -50, 0); }
      else if (D[b + 10] > 0.5 || k >= ki) { if (k < ki) { const tau = (k - ta) / dk, f = 1 - tau * tau; dummy.position.set(D[b + 1] + D[b + 8] * 4 * f, D[b + 2] + alt * f, D[b + 3] + D[b + 9] * 4 * f); const sp = D[b + 7] * f * 3; dummy.rotation.set(D[b + 4] + sp, D[b + 5] + sp * 0.7, D[b + 6] + sp * 0.4); }
        else { const reb = k - ki < 0.014 ? Math.abs(Math.sin((k - ki) / 0.014 * Math.PI * 2)) * 0.16 * (1 - (k - ki) / 0.014) : 0; dummy.position.set(D[b + 1], D[b + 2] + reb, D[b + 3]); dummy.rotation.set(D[b + 4], D[b + 5], D[b + 6]); } dummy.scale.setScalar(1); }
      else { const sb = Math.cbrt(Math.max(0.001, tb)), x0 = D[b + 11] * sb + D[b + 8], z0 = D[b + 12] * sb + D[b + 9], ya = D[b + 13] * sb + 0.1;
        if (k < tb) { const tau = (k - ta) / (tb - ta); dummy.position.set(x0, lerp(ya + alt, ya, tau * tau), z0); const sp = D[b + 7] * (1 - tau) * 4; dummy.rotation.set(sp + D[b + 4], sp * 0.6 + D[b + 5], sp * 0.3); dummy.scale.setScalar(1); }
        else { const tau = (k - tb) / dr, x1 = D[b + 1], z1 = D[b + 3], te = 1 - (1 - tau) * (1 - tau), dist = Math.hypot(x1 - x0, z1 - z0);
          dummy.position.set(lerp(x0, x1, te), lerp(ya, D[b + 2], te) + Math.abs(Math.sin(tau * Math.PI * 3)) * 0.35 * (1 - tau), lerp(z0, z1, te)); const rodar = te * dist / 0.18; dummy.rotation.set(D[b + 4] + rodar, D[b + 5], D[b + 6] + rodar * 0.3); dummy.scale.setScalar(1); } }
      dummy.updateMatrix(); C.im.setMatrixAt(i, dummy.matrix); };
    const buscar = (D, n, k) => { let lo = 0, hi = n; while (lo < hi) { const m = (lo + hi) >> 1; if (D[m * ST] < k) lo = m + 1; else hi = m; } return lo; };
    g.pintar = (k, t) => { k = Math.max(-dk, Math.min(1, k)); const s = Math.max(0.0001, Math.cbrt(Math.max(0, k))); nuc.scale.set(s, s, s); nuc.visible = k > 0.002; /* k < 0: preámbulo, los primeros ya caen */ if (k === kPrev) return; const todo = kPrev < 0 || k < kPrev || k - kPrev > 0.12;
      capas.forEach(C => { if (todo) { for (let i = 0; i < C.n; i++) poner(C, i, k); } else { const a = buscar(C.D, C.n, kPrev - 0.001), b = buscar(C.D, C.n, k + dk + 0.001); for (let i = a; i < Math.min(C.n, b); i++) poner(C, i, k); } C.im.instanceMatrix.needsUpdate = true; }); kPrev = k; };
    g.altura = F.H; g.forma = F; g.userData = { r, h, dk }; g.pintar(0, 0); return g;
  };

  // ---------- textura de superficie iPath: hormigón con árido fino, estriado antideslizante, fibra de acero que asoma y canto ----------
  K.texIPath = function () { return FX.canvas('superficieIPath', 512, (x, n) => { const R = FX.rng(31); x.fillStyle = '#bdb7ac'; x.fillRect(0, 0, n, n);
      for (let i = 0; i < 9000; i++) { const v = 150 + Math.floor(R() * 70); x.fillStyle = `rgba(${v},${v - 4},${v - 12},${0.25 + R() * 0.4})`; const s = 1 + R() * 3.2; x.fillRect(R() * n, R() * n, s, s); }
      for (let y = 6; y < n; y += 11) { x.fillStyle = 'rgba(70,66,60,.22)'; x.fillRect(0, y, n, 2.2); x.fillStyle = 'rgba(255,255,255,.10)'; x.fillRect(0, y + 2.4, n, 1.2); }
      for (let i = 0; i < 140; i++) { x.strokeStyle = 'rgba(40,40,44,.55)'; x.lineWidth = 1.1; x.beginPath(); const px = R() * n, py = R() * n, a = R() * 6.28, l = 5 + R() * 7; x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 6; x.strokeRect(3, 3, n - 6, n - 6); x.strokeStyle = 'rgba(60,56,50,.45)'; x.lineWidth = 2; x.strokeRect(0.5, 0.5, n - 1, n - 1); }, 1); };
  K.matIPath = function (rx = 1, ry = 1) { const t = K.texIPath().clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; return mS(0xffffff, { map: t, roughness: 0.9, metalness: 0 }); };

  // ---------- pieza bicomponente: plancha reciclada de 20 mm con nervios (base y molde perdido) + losa de hormigón ----------
  K.geoBaseNervada = function (l, a, e = 0.02) { // nervios por debajo cada 0,5 m (la plancha trabaja como matriz)
    const gs = [new T.BoxGeometry(l, e, a).translate(0, e / 2, 0)]; for (let x = -l / 2 + 0.25; x < l / 2; x += 0.5) gs.push(new T.BoxGeometry(0.03, 0.03, a - 0.06).translate(x, -0.015, 0)); for (let z = -a / 2 + 0.25; z < a / 2; z += 0.5) gs.push(new T.BoxGeometry(l - 0.06, 0.03, 0.03).translate(0, -0.015, z));
    return T.mergeGeometries(gs.map(x => x.toNonIndexed())); };
  K.matLosa = () => { const OM = OB.materiales(); return OM.hormigon ? OM.hormigon : mS(0xc9c3b8, { roughness: 0.92, map: OB.tex.hormigon(2) }); };
})(window);
