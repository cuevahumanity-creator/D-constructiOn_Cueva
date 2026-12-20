/* D-constructiOn · tráiler · kit de detalle (CC 3.7).
   Sustituye y amplía piezas de kit.js para dar realismo industrial sin romper su contrato:
   · operario con anatomía en cápsulas, camisa, chaleco de alta visibilidad con bandas, casco con visera, gafas, guantes y botas
     (mismas articulaciones y poses que kit.js);
   · camión con llantas y tornillería (el giro de rueda se ve), parachoques, retrovisores, depósito, protecciones laterales;
   · detalle de planta: barandillas, pasarelas de tramex, escaleras de gato con jaula, motorreductores con guarda, armarios
     eléctricos, bandejas de cable, franjas de aviso y arcos lectores RFID;
   · grúa móvil telescópica (pluma de tres tramos, cilindro de elevación, estabilizadores, gancho de poleas y cables);
   · puente grúa sobre caminos de rodadura (viga, testeros, carro, polipasto, balancín);
   · prensa multiplatos de N huecos sobre foso (paquete de platos móvil, corona, cilindros, mangueras de calor o frío);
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
    const brazo = (s) => { const h = new T.Group(); h.position.set(0, 0.5, s * 0.2); cad.add(h); cap(0.05, 0.2, Dm.camisa, 0, -0.15, 0, h, 8); const co = new T.Group(); co.position.y = -0.31; h.add(co);
      cap(0.043, 0.2, Dm.camisa, 0, -0.13, 0, co, 8); const mano = new T.Mesh(new T.SphereGeometry(0.048, 8, 6), Dm.guante); mano.scale.set(0.8, 1.2, 0.6); mano.position.y = -0.3; mano.castShadow = true; co.add(mano); return { h, co }; };
    // piernas (cadera → rodilla → bota) con banda reflectante en la espinilla
    const pierna = (s) => { const h = new T.Group(); h.position.set(0, 0, s * 0.09); cad.add(h); cap(0.068, 0.3, Dm.pantalon, 0, -0.22, 0, h, 8); const ro = new T.Group(); ro.position.y = -0.46; h.add(ro);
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
    // pluma de tres tramos (cajones con chaflán) que se anidan; el tramo 2 y 3 salen telescópicamente
    const tramos = [[0.9, 0.85, amar], [0.74, 0.68, amar2], [0.58, 0.54, amar]].map(([h, w, m], i) => { const o = caja(1, h, w, m, 0, 0, 0, piv); o.userData.h = h; return o; });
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
  K.poseGruaMovil = function (G, hook, pieza, matPieza) {
    const P = G.userData.partes; G.updateMatrixWorld(true);
    const pw = new T.Vector3(); P.piv.getWorldPosition(pw);
    const tip = hook.clone(); tip.y = Math.max(hook.y + 3.2, pw.y + 2.2);
    const loc = G.worldToLocal(tip.clone()), locT = G.worldToLocal(P.torre.getWorldPosition(new T.Vector3()));
    P.torre.rotation.y = Math.atan2(-(loc.z - locT.z), loc.x - locT.x); P.torre.updateMatrixWorld(true);
    const lp = P.torre.worldToLocal(tip.clone()), dh = Math.hypot(lp.x - P.piv.position.x, lp.z - P.piv.position.z), dv = lp.y - P.piv.position.y, L = Math.max(6, Math.hypot(dh, dv));
    P.piv.rotation.z = Math.atan2(dv, dh);
    // tramos: el 1 fijo (6,5 m), el 2 y el 3 se reparten la extensión
    const L1 = 6.5, ext = Math.max(0, L - L1 + 0.6), e2 = Math.min(ext, 5.6), e3 = Math.max(0, ext - e2);
    [[L1, 0], [Math.min(6.2, 0.8 + e2), 0.4 + e2 - Math.min(6.2, 0.8 + e2) / 2 + Math.min(6.2, 0.8 + e2) / 2], [Math.min(6.2, 0.6 + e3 + 0.4), 0]].forEach(() => {});
    P.tramos[0].scale.x = L1; P.tramos[0].position.x = L1 / 2 - 0.4;
    const l2 = 6.0; P.tramos[1].scale.x = l2; P.tramos[1].position.x = L1 - 0.4 - l2 + 0.3 + e2 + l2 / 2 - 0.0;
    const l3 = 5.6; P.tramos[2].scale.x = l3; P.tramos[2].position.x = Math.max(P.tramos[1].position.x + l2 / 2 - l3 / 2 - 0.2, L - l3 / 2);
    P.punta.position.set(L, 0, 0);
    // cilindro de elevación: de la torreta al primer tramo
    const a = new T.Vector3(0.6, 0.4, 0).applyMatrix4(P.torre.matrixWorld), b = new T.Vector3(3.0, -0.45, 0).applyMatrix4(P.piv.matrixWorld);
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

  // ---------- prensa multiplatos de n huecos (línea elevada: el paquete baja por debajo de la cota de rodillos) ----------
  // Platos de lp (x) × ap (z). El paquete de platos móviles baja para poner cada hueco a la altura yR de los rodillos; el plato
  // superior queda fijo bajo la corona. pose(d, cierre): d = desplazamiento del paquete (≤ 0 baja), cierre 0..1.
  K.prensaMulti = function (p, o = {}) {
    const Mt = K.mats(), Dm = K.matsD(), g = new T.Group(); p.add(g); const n = o.n || 10, lp = o.lp || 2.9, ap = o.ap || 1.7, hp = o.hp || 0.06, ab = o.ab || 0.12, yR = o.yR || 3.6, frio = !!o.frio, cieG = o.cieG || 0.055;
    const col = mS(o.color || (frio ? 0x2f6f9e : 0x1f3a6b), { roughness: 0.4, metalness: 0.35 }), borde = frio ? K.brillo(0x6fb8ff, 2.2) : K.brillo(0xff6a1a, 3);
    const paso = hp + ab, Yc = yR + paso, yAlto = Yc + hp + 0.9, xb = lp / 2 + 0.35, zb = ap / 2 + 0.1;
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => { caja(0.32, yAlto, 0.42, col, sx * xb, yAlto / 2, sz * (zb + 0.25), g); caja(0.6, 0.12, 0.7, Mt.oscuro, sx * xb, 0.06, sz * (zb + 0.25), g); }));
    [-1, 1].forEach(sz => { for (let y = 0.8; y < yAlto - 0.8; y += 1.1) caja(2 * xb, 0.06, 0.06, col, 0, y, sz * (zb + 0.25), g).castShadow = false; });
    caja(2 * xb + 0.5, 0.9, ap + 1.2, col, 0, yAlto - 0.1, 0, g); [-0.7, 0.7].forEach(x => cil(0.3, 0.3, 0.6, Mt.inox, x, yAlto + 0.6, 0, g, 16));
    caja(lp, hp, ap, Mt.acero, 0, Yc + hp / 2, 0, g); caja(lp + 0.02, 0.016, ap + 0.02, borde, 0, Yc + hp / 2, 0, g).castShadow = false;
    caja(2 * xb + 0.8, 0.25, ap + 1.4, Mt.hormigon, 0, 0.12, 0, g); // bancada
    const cils = [-0.8, 0.8].map(x => { cil(0.3, 0.3, 0.9, Mt.oscuro, x, 0.7, 0, g, 16); const v = cil(0.17, 0.17, 1, Mt.inox, x, 0, 0, g, 14); v.userData.x = x; return v; });
    const paquete = new T.Group(); g.add(paquete);
    const platos = []; for (let i = 0; i < n; i++) { const pl = new T.Group(); paquete.add(pl); caja(lp, hp, ap, Mt.acero, 0, hp / 2, 0, pl); const b = caja(lp + 0.02, 0.014, ap + 0.02, borde, 0, hp / 2, 0, pl); b.castShadow = false;
      [-1, 1].forEach(sx => caja(xb - lp / 2 - 0.17, hp, 0.26, Mt.gris, sx * (lp / 2 + (xb - lp / 2 - 0.17) / 2), hp / 2, zb + 0.02, pl)); platos.push(pl); }
    const mang = []; for (let i = 0; i < n; i++) { const m = cil(0.022, 0.022, 1, frio ? mS(0x2b6fb3) : mS(0x8a2a1a), 0, 0, 0, g, 5); m.castShadow = false; mang.push(m); }
    const xC = -xb - 0.55; caja(0.18, n * paso + 0.6, 0.18, frio ? mS(0x2b6fb3) : mS(0x8a2a1a), xC, Yc - n * paso / 2, -ap / 2 + 0.15, g);
    caja(1.1, 1.3, 1.0, frio ? Mt.blanco : Mt.oscuro, xC - 0.9, 0.65, -ap / 2 - 0.8, g); K.armario(g, xb + 0.8, 0, -ap / 2 - 0.9, 0, 0.7, 1.7);
    const yPlato = (i, d, c) => Yc - (n - i) * (hp + lerp(ab, cieG, c)) + d;
    const yTabla = (i, d, c) => yPlato(i, d, c) + hp;
    const dCarga = (i) => -(n - 1 - i) * paso;
    g.pose = (d, c) => { platos.forEach((pl, i) => { pl.position.y = yPlato(i, d, c); }); cils.forEach(v => K.entre(v, new T.Vector3(v.userData.x, 1.1, 0), new T.Vector3(v.userData.x, yPlato(0, d, c), 0)));
      mang.forEach((m, i) => { const y = yPlato(i, d, c) + hp / 2; K.entre(m, new T.Vector3(-lp / 2 - 0.02, y, -ap / 2 + 0.15), new T.Vector3(xC + 0.1, Yc - n * paso + 0.2 + i * paso, -ap / 2 + 0.15)); }); };
    g.calor = (k) => { borde.color.setRGB(...(frio ? [0.43, 0.72, 1] : [1, 0.42, 0.1])).multiplyScalar(0.5 + k * (frio ? 2 : 3)); };
    Object.assign(g, { n, yR, paso, yTabla, dCarga, lp, ap, hp, xb, zb, yAlto }); g.pose(0, 0); return g;
  };

  // ---------- pórtico robótico de montaje: rueda por carriles fuera del anillo; la viga pasa por encima de la casa y el mástil
  // telescópico baja en vertical a la pieza (nunca atraviesa muros). pose(x, z, yPunta, abre) ----------
  K.portico = function (p, x0, x1, z0, z1, H) {
    const Mt = K.mats(), Dm = K.matsD(), g = new T.Group(); p.add(g); const am = mS(0x1f3a6b, { roughness: 0.4, metalness: 0.35 }), W = z1 - z0;
    [z0, z1].forEach(z => { caja(x1 - x0, 0.18, 0.3, Mt.acero, (x0 + x1) / 2, 0.09, z, g); caja(x1 - x0, 0.05, 0.6, Dm.aviso, (x0 + x1) / 2, 0.02, z, g); });
    const puente = new T.Group(); g.add(puente);
    [z0, z1].forEach(z => { caja(0.35, H, 0.35, am, -0.6, H / 2, z, puente); caja(0.35, H, 0.35, am, 0.6, H / 2, z, puente); caja(1.6, 0.4, 0.8, am, 0, 0.35, z, puente); [-0.5, 0.5].forEach(x => { const r = cil(0.22, 0.22, 0.2, Mt.goma, x, 0.24, z, puente, 14); r.rotation.x = Math.PI / 2; }); caja(1.4, 0.2, 0.2, am, 0, H * 0.55, z, puente); });
    caja(0.5, 0.55, W + 0.6, am, 0, H + 0.2, (z0 + z1) / 2, puente); caja(0.52, 0.06, W + 0.6, Dm.aviso, 0, H + 0.5, (z0 + z1) / 2, puente);
    K.motor(puente, 0.2, H + 0.65, z0 + 0.6, 0, 0.8); const bal = caja(0.14, 0.1, 0.14, Dm.pilotoA, 0, H + 0.55, z1, puente); bal.castShadow = false;
    const carro = new T.Group(); puente.add(carro); caja(0.9, 0.5, 0.9, Mt.amarillo, 0, H + 0.6, 0, carro);
    const t1 = caja(0.22, 1, 0.22, Mt.inox, 0, 0, 0, carro), t2 = caja(0.16, 1, 0.16, Mt.acero, 0, 0, 0, carro);
    const pinza = new T.Group(); carro.add(pinza); caja(0.5, 0.08, 0.3, Mt.oscuro, 0, 0, 0, pinza); const dedos = [-1, 1].map(sg => caja(0.04, 0.22, 0.26, Mt.oscuro, sg * 0.2, -0.13, 0, pinza));
    const pieza = caja(0.4064, 0.1016, 0.2032, mS(0xa7acb5, { roughness: 0.88 }), 0, -0.3, 0, pinza);
    g.pose = (x, z, y, lleva) => { puente.position.x = x; carro.position.z = z; const yTop = H + 0.35, L = Math.max(0.3, yTop - y), l1 = Math.min(L, H * 0.55); t1.scale.y = l1; t1.position.y = yTop - l1 / 2; t2.scale.y = Math.max(0.2, L - l1 + 0.3); t2.position.y = yTop - l1 - (L - l1) / 2; pinza.position.y = y; pieza.visible = !!lleva; dedos.forEach((d, i) => d.position.x = (i ? 1 : -1) * (lleva ? 0.12 : 0.2)); };
    g.H = H; g.pose((x0 + x1) / 2, (z0 + z1) / 2, H - 1); return g;
  };

  // ---------- montón que se forma por lluvia de objetos ----------
  // Cono con talud natural (r, h) cuyo núcleo crece con k (0..1, volumen ∝ k). Cada objeto tiene su k de llegada: cae del cielo
  // dando vueltas, toca la superficie del montón en ese momento y se queda; los que llegan pronto quedan enterrados por los
  // siguientes (el núcleo opaco los tapa). La mitad de los objetos llega al final sobre la superficie definitiva (la piel).
  // capas: [{ geo, mat, pal, n }] comparten el mismo cono. pintar(k, t) solo recalcula lo que cambia (rebobinar: todo).
  K.montonLluvia = function (o) {
    const g = new T.Group(), r = o.r, h = o.h, alt = o.altura || Math.max(14, h * 2.2), dk = o.dk || 0.09, R = FX.rng(o.semilla || 9), dummy = new T.Object3D(), e = new T.Euler(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), nrm = new T.Vector3();
    const perfil = []; for (let k = 0; k <= 16; k++) { const s = k / 16; perfil.push(new T.Vector2(r * (1 - s) + 0.001, h * s * (1 + 0.035 * Math.sin(s * 9)))); }
    const nucMat = new T.MeshStandardMaterial({ color: o.nucleo || 0x9fb0b8, roughness: 0.85, map: OB.tex.bala() }); nucMat.map = nucMat.map.clone(); nucMat.map.repeat.set(6, 3); nucMat.map.wrapS = nucMat.map.wrapT = T.RepeatWrapping; nucMat.map.needsUpdate = true;
    const nuc = new T.Mesh(new T.LatheGeometry(perfil, 56), nucMat); nuc.castShadow = nuc.receiveShadow = true; g.add(nuc);
    const tal = Math.atan2(h, r);
    const capas = o.capas.map((c, ci) => { const n = c.n, im = OB.instancias(c.geo, c.mat, n, c.pal, (o.semilla || 9) * 7 + ci); im.castShadow = false; im.frustumCulled = false; g.add(im);
      const D = new Float32Array(n * 11); // k, x, y, z (llegada), rotación final (3), giro, desvío x, desvío z, ¿lluvia suelta?
      const ks = []; for (let i = 0; i < n; i++) ks.push(i < n * 0.5 ? R() * 0.86 : 0.86 + R() * 0.14); ks.sort((a, b) => a - b);
      for (let i = 0; i < n; i++) { const k = ks[i], piel = k >= 0.86, s = piel ? 1 : Math.cbrt(Math.max(0.002, k)), a = R() * Math.PI * 2, rho = Math.sqrt(R()) * 0.98, rr = r * s * rho, y = (r * s - rr) * Math.tan(tal) + 0.03;
        nrm.set(Math.cos(a) * Math.sin(tal), Math.cos(tal), Math.sin(a) * Math.sin(tal)); q.setFromUnitVectors(up, nrm); const tum = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2 * (R() < 0.75 ? 1 : 0), R() * 6.28, R() * 0.6)); q.multiply(tum); e.setFromQuaternion(q);
        const ra = R() * Math.PI * 2, rs = Math.sqrt(R()) * (o.chorro || 0.8);
        D.set([k, Math.cos(a) * rr, y, Math.sin(a) * rr, e.x, e.y, e.z, 2 + R() * 6, Math.cos(ra) * rs, Math.sin(ra) * rs, R() < (o.lluvia != null ? o.lluvia : 0.2) ? 1 : 0], i * 11); }
      return { im, n, D }; });
    let kPrev = -1; const dr = dk * 0.42, yApice = (k) => h * Math.cbrt(Math.max(0.001, k));
    // vertido: la mayoría cae en columna sobre el ápice del montón del momento y rueda talud abajo hasta su sitio (como un
    // árido que se vierte); una parte llueve suelta sobre todo el montón. Al llegar, un pequeño rebote.
    const poner = (C, i, k, t) => { const D = C.D, b = i * 11, ki = D[b], ta = ki - dk, tb = ki - dr;
      if (k < ta) { dummy.scale.setScalar(0.0001); dummy.position.set(0, -50, 0); }
      else if (D[b + 10] > 0.5 || k >= ki) { if (k < ki) { const tau = (k - ta) / dk, f = 1 - tau * tau; dummy.position.set(D[b + 1] + D[b + 8] * 4 * f, D[b + 2] + alt * f, D[b + 3] + D[b + 9] * 4 * f); const sp = D[b + 7] * f * 3; dummy.rotation.set(D[b + 4] + sp, D[b + 5] + sp * 0.7, D[b + 6] + sp * 0.4); }
        else { const reb = k - ki < 0.014 ? Math.abs(Math.sin((k - ki) / 0.014 * Math.PI * 2)) * 0.16 * (1 - (k - ki) / 0.014) : 0; dummy.position.set(D[b + 1], D[b + 2] + reb, D[b + 3]); dummy.rotation.set(D[b + 4], D[b + 5], D[b + 6]); } dummy.scale.setScalar(1); }
      else if (k < tb) { const tau = (k - ta) / (tb - ta), ya = yApice(tb) + 0.1; dummy.position.set(D[b + 8], lerp(ya + alt, ya, tau * tau), D[b + 9]); const sp = D[b + 7] * (1 - tau) * 4; dummy.rotation.set(sp + D[b + 4], sp * 0.6 + D[b + 5], sp * 0.3); dummy.scale.setScalar(1); }
      else { const tau = (k - tb) / dr, ya = yApice(tb) + 0.1, x0 = D[b + 8], z0 = D[b + 9], x1 = D[b + 1], z1 = D[b + 3], te = 1 - (1 - tau) * (1 - tau), dist = Math.hypot(x1 - x0, z1 - z0);
        dummy.position.set(lerp(x0, x1, te), lerp(ya, D[b + 2], te) + Math.abs(Math.sin(tau * Math.PI * 3)) * 0.35 * (1 - tau), lerp(z0, z1, te)); const rodar = te * dist / 0.18; dummy.rotation.set(D[b + 4] + rodar, D[b + 5], D[b + 6] + rodar * 0.3); dummy.scale.setScalar(1); }
      dummy.updateMatrix(); C.im.setMatrixAt(i, dummy.matrix); };
    const buscar = (D, n, k) => { let lo = 0, hi = n; while (lo < hi) { const m = (lo + hi) >> 1; if (D[m * 11] < k) lo = m + 1; else hi = m; } return lo; };
    g.pintar = (k, t) => { k = cl(k); const s = Math.max(0.0001, Math.cbrt(k)); nuc.scale.set(s, s, s); nuc.visible = k > 0.002; if (k === kPrev) return; const todo = kPrev < 0 || k < kPrev || k - kPrev > 0.12;
      capas.forEach(C => { if (todo) { for (let i = 0; i < C.n; i++) poner(C, i, k, t); } else { const a = buscar(C.D, C.n, kPrev - 0.001), b = buscar(C.D, C.n, k + dk + 0.001); for (let i = a; i < Math.min(C.n, b); i++) poner(C, i, k, t); } C.im.instanceMatrix.needsUpdate = true; }); kPrev = k; };
    g.userData = { r, h }; g.pintar(0, 0); return g;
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
