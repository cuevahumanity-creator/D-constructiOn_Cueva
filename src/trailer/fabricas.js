/* D-constructiOn · tráiler · fábricas (CC 3.6): PLASTICPeople, PLAEX e i-Slab.
   PLAEX, fiel a lo que publica plaex.ca (consulta 20-12-2026): PLAEX-crete™ con más del 90 % de residuo (plástico
   agrícola, marino e industrial más árido de construcción), equipos IMIX8 y MATEx modulares dentro de dos contenedores
   marítimos de 40' high-cube y jaulas de acero que quedan puestas durante la operación, sensores que escanean el residuo
   de entrada en tiempo real y software que ajusta la máquina, dos operarios por turno (uno alimenta, otro recoge), bloque
   A1 con cola de milano y montaje Brick&Panel sin mortero ni cortes. El interior de IMIX8 y MATEx no está publicado:
   se muestran cerrados; lecturas del escáner, ritmo de bloques y enfriado son ilustrativos ◇.
   PLASTICPeople: escama por colores → dosificado y extendido en bandeja → prensa caliente → prensa fría → desmoldeo →
   canteado CNC (el recorte vuelve a escama) → pila de tableros 2.400 × 1.200 en 6/12/20 mm (dato del fabricante en el
   catálogo de la plataforma); temperaturas y tiempos ◇.
   i-Slab: mesa de molde, encofrado lateral por robot, malla, anclajes y etiqueta RFID, distribuidor de HA-40 con árido RCD
   ◇ y fibras, vibrado, fratasado, curado y desmoldeo con ventosa; acopio de placas J. */
(function (root) {
  'use strict';
  const T = root.THREE, TR = root.TRAILER, FX = TR.fx, OB = TR.obj, K = TR.kit;
  const { cl, sm, lerp, rango, caja, cil } = K;
  const fmt = (x, d = 0) => x.toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: d });

  // ===================================================================== PLAEX
  TR.plaex = function (ctx) {
    const Mt = K.mats(), OM = OB.materiales(), V = TR.ctx.V, MATS = TR.ctx.MATS, g = new T.Group(); g.visible = false; ctx.escena.add(g); const dummy = new T.Object3D();
    caja(110, 0.2, 60, K.mS(0xffffff, { roughness: 0.92, metalness: 0, map: OB.tex.hormigon(12) }), 8, -0.1, 0, g);
    // marquesina ligera sobre la línea (pórtico abierto)
    const marq = new T.Group(); g.add(marq); for (let x = -12; x <= 36; x += 8) [-5, 5].forEach(z => caja(0.25, 6.2, 0.25, Mt.gris, x, 3.1, z, marq)); for (let x = -12; x <= 36; x += 8) caja(0.2, 0.4, 10.4, Mt.gris, x, 6.3, 0, marq); [-5, 5].forEach(z => caja(48.4, 0.3, 0.2, Mt.gris, 12, 6.3, z, marq));
    // contenedores IMIX8 y MATEx (40' HC) con jaula
    const IM = K.contenedor40(0x34424e, 'IMIX8'); IM.position.set(4, 0, 0); g.add(IM);
    const MA = K.contenedor40(0x34424e, 'MATEx'); MA.position.set(20, 0, 0); g.add(MA); MA.abrir(1);
    // rejillas de ventilación y pilotos de estado
    const pilotos = []; [IM, MA].forEach((C, k) => { for (let i = 0; i < 3; i++) { const p = caja(0.5, 0.18, 0.04, Mt.verdeLed, -4 + i * 0.7, 2.4, -C.W / 2 - 0.03, C); p.castShadow = false; pilotos.push(p); } const v = caja(1.6, 0.6, 0.05, Mt.oscuro, 3.6, 2.2, -C.W / 2 - 0.03, C); });
    const panelC = new T.Group(); panelC.position.set(-3.6, 0, -2.6); g.add(panelC); caja(0.9, 1.9, 0.5, Mt.blanco, 0, 0.95, 0, panelC); const pantC = K.panelLED(0.7, 0.5, 256); pantC.position.set(0, 1.45, 0.26); panelC.add(pantC);
    // transferencia entre contenedores: transportador cerrado
    const tubo = cil(0.35, 0.35, 4.2, Mt.inox, 12, 2.4, -0.5, g, 16); tubo.rotation.z = Math.PI / 2;
    // materia: big-bags de plástico (del centro de gestión) y acopio de árido RCD con tolva dosificadora
    const bb = OB.instancias(OB.bigbag(), OM.bigbag, 10, ['#ffffff', '#f4f1ea'], 5); g.add(bb); for (let i = 0; i < 10; i++) { dummy.position.set(-17 + (i % 5) * 1.3, 0, -7.6 + Math.floor(i / 5) * 1.3); dummy.rotation.set(0, i * 0.3, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); bb.setMatrixAt(i, dummy.matrix); }
    const arido = new T.Mesh(new T.ConeGeometry(2.2, 1.5, 36, 4), K.mS(0xb9b1a4, { roughness: 1, map: OB.tex.tierra(4) })); arido.position.set(-16, 0.75, 6.8); arido.castShadow = arido.receiveShadow = true; g.add(arido);
    { const p = K.panelLED(3.4, 0.8, 512); p.escribir(['Árido de construcción', 'RCD 0/6 · del centro de gestión'], '#E8894A'); p.position.set(-16, 1.2, 9.4); g.add(p); const p2 = K.panelLED(3.4, 0.8, 512); p2.escribir(['Plástico mixto', 'agrícola · marino · industrial'], '#56DCE6'); p2.position.set(-14.4, 3.2, -9.4); g.add(p2); }
    // estación de alimentación: bastidor de big-bag, tolva de árido con tornillo, cinta de alimentación y arco escáner
    const est = new T.Group(); est.position.set(-8.5, 0, 0); g.add(est); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.12, 4.2, 0.12, Mt.amarillo, a * 0.9, 2.1, b * 0.9, est)); caja(2.0, 0.12, 2.0, Mt.amarillo, 0, 4.1, 0, est);
    const bbE = new T.Mesh(OB.bigbag(), OM.bigbag); bbE.position.set(0, 2.2, 0); bbE.castShadow = true; est.add(bbE); const tolvaE = K.tolva([0.5, 0.5], [0.9, 0.9], 0.8, K.mS(0x1f3a6b, { side: T.DoubleSide })); tolvaE.position.set(0, 1.2, 0); est.add(tolvaE);
    const tolvaA = K.tolva([0.4, 0.4], [1.0, 1.0], 1.0, K.mS(0xe8894a, { side: T.DoubleSide })); tolvaA.position.set(-8.5, 1.4, 3.2); g.add(tolvaA); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.1, 1.4, 0.1, Mt.gris, -8.5 + a * 0.8, 0.7, 3.2 + b * 0.8, g));
    const tornillo = cil(0.18, 0.18, 3.4, Mt.inox, -8.5, 1.1, 1.6, g, 12); tornillo.rotation.x = Math.PI / 2;
    const cIn = K.cinta([-8.5, 1.0, 0], [-2.4, 2.6, 0], 0.9, g, { faldon: true, color: Mt.amarillo });
    const arcoE = new T.Group(); arcoE.position.set(-5.2, 0, 0); g.add(arcoE); [-1, 1].forEach(s => caja(0.25, 3.4, 0.25, Mt.blanco, 0, 1.7, s * 0.9, arcoE)); caja(0.6, 0.4, 2.05, Mt.blanco, 0, 3.4, 0, arcoE); caja(0.62, 0.12, 2.07, Mt.lima, 0, 3.62, 0, arcoE);
    const laser = new T.Mesh(new T.PlaneGeometry(1.6, 1.0), new T.MeshBasicMaterial({ color: 0xff3a3a, transparent: true, opacity: 0.22, toneMapped: false, depthWrite: false, side: T.DoubleSide })); laser.rotation.y = Math.PI / 2; arcoE.add(laser);
    const lineaL = caja(0.03, 0.02, 0.85, Mt.laser, 0, 0, 0, arcoE); lineaL.castShadow = false;
    const pantE = K.panelLED(2.2, 1.5, 512); pantE.position.set(-5.2, 3.1, -1.9); g.add(pantE); caja(0.12, 2.4, 0.12, Mt.gris, -5.2, 1.2, -1.95, g);
    // operario 1 (alimentación) y operario 2 (salida): «2 direct workers on the machine per shift»
    const op1 = K.operario(0xf59e0b); op1.position.set(-8.5, 0, -1.6); g.add(op1);
    const op2 = K.operario(0xc6f432); g.add(op2);
    // salida de MATEx: camino de rodillos, bloque que sale caliente y se enfría, palé por hilada
    const XS = 26.4, geoB = V.geoBloque(0.4064, 0.1016, 0.2032, 2);
    const rod = new T.InstancedMesh(new T.CylinderGeometry(0.04, 0.04, 0.7, 8), Mt.inox, 30); for (let k = 0; k < 30; k++) { dummy.position.set(XS + k * 0.16, 0.9, 0); dummy.rotation.set(Math.PI / 2, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); rod.setMatrixAt(k, dummy.matrix); } g.add(rod);
    caja(4.9, 0.06, 0.8, Mt.gris, XS + 2.4, 0.84, 0, g); [0.4, 4.4].forEach(x => [-0.35, 0.35].forEach(z => caja(0.06, 0.84, 0.06, Mt.gris, XS + x, 0.42, z, g)));
    const matCal = MATS.plaex.clone(); matCal.emissive = new T.Color(0xff6a1a); matCal.emissiveIntensity = 0.9;
    const NSAL = 5, salen = []; for (let k = 0; k < NSAL; k++) { const m = new T.Mesh(geoB, matCal.clone()); m.castShadow = true; g.add(m); salen.push(m); }
    const PAL = new T.Vector3(XS + 6.2, 0, 1.6); caja(1.2, 0.14, 1.0, Mt.madera, PAL.x, 0.07, PAL.z, g);
    const NB = 64, palet = new T.InstancedMesh(geoB, MATS.plaex, NB); palet.castShadow = true; g.add(palet);
    const enPalet = (i, o) => { const c = Math.floor(i / 8), col = i % 8; o.position.set(PAL.x - 0.3 + (col % 2) * 0.6 - 0.1 + 0.1, 0.14 + 0.0508 + c * 0.1016, PAL.z - 0.375 + Math.floor(col / 2) * 0.25); o.rotation.set(0, 0, 0); return o; };
    const tag = caja(0.06, 0.06, 0.02, Mt.led, PAL.x + 0.6, 0.3, PAL.z, g); tag.castShadow = false;
    // acopio de palés-kit y carretilla
    const acop = new T.InstancedMesh(geoB, MATS.plaex, 64 * 6); acop.castShadow = acop.receiveShadow = true; g.add(acop); const palets6 = new T.InstancedMesh(new T.BoxGeometry(1.2, 0.14, 1.0), Mt.madera, 6); g.add(palets6);
    for (let p = 0; p < 6; p++) { const cx = 36 + (p % 3) * 1.6, cz = 4 + Math.floor(p / 3) * 1.4; dummy.position.set(cx, 0.07, cz); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); palets6.setMatrixAt(p, dummy.matrix);
      for (let i = 0; i < 64; i++) { const c = Math.floor(i / 8), col = i % 8; dummy.position.set(cx - 0.3 + (col % 2) * 0.6, 0.14 + 0.0508 + c * 0.1016, cz - 0.375 + Math.floor(col / 2) * 0.25); dummy.updateMatrix(); acop.setMatrixAt(p * 64 + i, dummy.matrix); } }
    const carr = K.carretilla(0xf2b705); g.add(carr); const paletC = new T.InstancedMesh(geoB, MATS.plaex, 64); paletC.castShadow = true; g.add(paletC); const tabC = caja(1.2, 0.14, 1.0, Mt.madera, 0, 0, 0, g);
    // Brick&Panel: esquina que se monta en seco (bloques que bajan por la cola de milano) y panel que se encaja
    const BP = new T.Group(); BP.position.set(38, 0, -6); g.add(BP); caja(3.4, 0.2, 3.4, Mt.hormigon, 0.6, 0.1, 0.6, BP);
    const muro = []; for (let c = 0; c < 10; c++) { const y = 0.2 + 0.0508 + c * 0.1016; for (let k = 0; k < 5; k++) { const x0 = -0.9016 + (c % 2 ? 0.2032 : 0) + k * 0.4064; if (x0 > 1.4) continue; /* CC 4.4: esquina trabada (ejes de ambos muros a −0,8): en pares pasa el muro x, en impares el z */ const m = new T.Mesh(geoB, c % 3 ? MATS.plaex : MATS.plaexC); m.position.set(x0 + 0.2032, y, -0.8); m.userData.y = y; m.castShadow = true; BP.add(m); muro.push(m); }
      for (let k = 0; k < 4; k++) { const z0 = -0.9016 + (c % 2 ? 0 : 0.2032) + k * 0.4064; if (z0 > 1.3) continue; const m = new T.Mesh(geoB, c % 3 ? MATS.plaex : MATS.plaexC); m.rotation.y = Math.PI / 2; m.position.set(-0.8, y, z0 + 0.2032); m.userData.y = y; m.castShadow = true; BP.add(m); muro.push(m); } }
    const panelP = caja(2.2, 1.0, 0.03, K.mS(0xd8d2c4, { roughness: 0.75 }), 0.3, 0.72, -0.93, BP);
    const opBP = K.operario(0x56dce6); opBP.position.set(1.2, 0.2, 0.6); BP.add(opBP);
    // flujos y partículas
    const esc = FX.geoEscama();
    const fIn = FX.flujo({ n: 700, puntos: [[-8.5, 1.1, 0], [-2.4, 2.7, 0]], vel: 0.8, ancho: 0.6, alto: 0.06, escala: 0.09, geo: esc, colores: ['#e9eef2', '#2f5f9e', '#7a7f86', '#e0a12b', '#2e6b4a', '#b9b1a4', '#a8a093'] }); g.add(fIn);
    const caidaBB = FX.emisor({ n: 300, geo: esc, colores: ['#e9eef2', '#2f5f9e', '#7a7f86', '#2e6b4a'], semilla: 91 }); g.add(caidaBB);
    const aridoC = FX.emisor({ n: 200, geo: new T.IcosahedronGeometry(0.5, 0), colores: OB.PALETA.rcd, semilla: 92 }); g.add(aridoC);
    const calorV = K.nube(140, 0xeef2f4, 0.06, 93); g.add(calorV);
    [IM, MA, est, arcoE, panelC].forEach(o => K.bim(o));

    const CICLO = 2.4; // s por bloque en el clip (ilustrativo ◇: el ritmo real no está publicado)
    const K0 = [[0, -40, 22, 34, 6, 1, 0], [0.12, -22, 6, 14, -13, 1.2, 0], [0.24, -9, 3.4, 6.5, -5.2, 2.2, 0], [0.36, 2, 8.5, 15, 8, 1.6, 0], [0.48, 14, 9.5, 17, 14, 1.4, 0],
      [0.6, XS + 1, 2.4, 4.2, XS + 3, 1.0, 0.4], [0.72, XS + 4.5, 2.8, 5.2, PAL.x, 0.6, PAL.z], [0.84, 40.8, 2.1, -2.4, 38.3, 0.7, -6.4], [1, 50, 16, 22, 26, 1, -2]];
    const CHIPS = ['Materia', 'Escaneo', 'IMIX8', 'MATEx', 'Bloque A1', 'Kit por hilada', 'Brick&Panel'];
    const tramo = (u) => u < 0.16 ? 0 : u < 0.3 ? 1 : u < 0.42 ? 2 : u < 0.54 ? 3 : u < 0.66 ? 4 : u < 0.78 ? 5 : 6;
    const TX = [['PLAEX-crete', 'Plástico de difícil reciclaje —agrícola, marino, industrial— y árido de construcción. Más del 90 % del material es residuo, según PLAEX.', 'doc'],
      ['Sensores en la entrada', 'La máquina escanea el residuo que entra en tiempo real y el software ajusta sus parámetros sobre la marcha. Lecturas del panel: ilustrativas ◇.', 'doc'],
      ['IMIX8', 'Equipo modular dentro de un contenedor de 40\' high-cube, con jaula de acero que permanece puesta durante la operación. Su interior no está publicado: se muestra cerrado.', 'doc'],
      ['MATEx', 'Segundo contenedor: conforma el bloque. Una persona alimenta y otra recoge: dos operarios directos por turno.', 'doc'],
      ['Bloque A1', '406,4 × 203,2 × 101,6 mm, dos núcleos, cola de milano y collarín. Sale del molde y se enfría antes de paletizar ◇.', 'doc'],
      ['Un palé por hilada', 'El palé es un kit de montaje: lleva las piezas de una hilada en el orden de colocación y su etiqueta RFID.', 'hip'],
      ['Brick&Panel', 'Los bloques bajan por la cola de milano sin mortero ni cortes; el panel cruza las juntas. Se desmonta igual que se monta.', 'doc']];

    function actualizar(u, t) {
      g.visible = true; const tc = u * 26; cIn.mover(t, 0.8); fIn.pintar(tc, { t0: 0.5 });
      caidaBB.pintar(tc, { origen: [-8.5, 1.4, 0], caja: [0.3, 0.05, 0.3], vel: [0, -1.2, 0], disp: [0.2, 0.2, 0.2], g: -9.81, vidaA: 0.25, vidaB: 0.35, t0: 0, tope: 1.05, escala: 0.08, giro: 6 });
      aridoC.pintar(tc, { origen: [-8.5, 1.0, 0.25], caja: [0.25, 0.05, 0.2], vel: [0, -0.6, -0.3], disp: [0.1, 0.1, 0.1], g: -9.81, vidaA: 0.2, vidaB: 0.3, t0: 0, tope: 1.05, escala: 0.04, giro: 4 });
      tornillo.rotation.y = t * 6; bbE.scale.y = 0.75 + 0.25 * Math.cos(tc * 0.2);
      op1.pose(u < 0.3 ? 'cargar' : 'pie', tc * 0.4); op1.rotation.y = -0.4;
      // escáner: línea de barrido y panel con composición que cambia
      const s = Math.sin(t * 4.2); lineaL.position.set(0, 2.2 + s * 0.5, 0); laser.position.y = 2.2 + s * 0.5; laser.scale.y = 0.2;
      const q = (k) => 0.5 + 0.5 * Math.sin(tc * 0.7 + k * 1.9), pe = 34 + 8 * q(0), pp = 22 + 6 * q(1), ar = 12 + 4 * q(2), ot = 100 - pe - pp - ar, hum = 0.4 + 0.5 * q(3);
      pantE.escribir(['ESCÁNER · TIEMPO REAL ◇', `PE ${fmt(pe)} %   PP ${fmt(pp)} %`, `otros ${fmt(ot)} %   árido ${fmt(ar)} %`, `humedad ${fmt(hum, 1)} % → ajuste auto`], '#c6f432');
      pantC.escribir(['IMIX8 · MATEx', 'EN MARCHA', `bloques ${Math.max(0, Math.floor((tc - 7) / CICLO))}`], '#29BC29');
      pilotos.forEach((p, i) => p.visible = Math.floor(t * 2 + i * 0.7) % 3 !== 0);
      calorV.pintar(tc, { origen: [6.5, 3.0, -1.4], caja: [2.4, 0.1, 0.6], vel: [0, 0.6, -0.2], disp: [0.2, 0.2, 0.2], g: 0.1, vidaA: 2.5, vidaB: 3.5, t0: 0, escala: 0.5, crece: 0.7, giro: 0.3 });
      // salida de bloques: uno cada CICLO s desde tc = 7; avanza por los rodillos, se enfría, el operario lo coge y lo coloca en el palé
      const tb = Math.max(0, tc - 7), n = Math.floor(tb / CICLO), f = (tb % CICLO) / CICLO, base = 40; // el palé ya lleva bloques al empezar
      for (let k = 0; k < NSAL; k++) { const m = salen[k], edad = (f + k) * CICLO; m.visible = tc > 7 && k < 3; const x = XS + 0.2 + Math.min(4.4, edad * 0.9); m.position.set(x, 0.98, 0); m.rotation.set(0, 0, 0); m.material.emissiveIntensity = Math.max(0, 0.9 - edad * 0.12); }
      const colocados = Math.min(NB, base + n), fc = f; for (let i = 0; i < NB; i++) { enPalet(i, dummy); dummy.scale.setScalar(i < colocados ? 1 : 0.0001); dummy.updateMatrix(); palet.setMatrixAt(i, dummy.matrix); } palet.instanceMatrix.needsUpdate = true;
      op2.position.set(XS + 5.4, 0, 0.8); op2.rotation.y = fc < 0.5 ? Math.PI * 0.75 : -Math.PI * 0.4; op2.pose('coger', fc < 0.5 ? Math.sin(fc * Math.PI * 2) * 0.8 : Math.sin((fc - 0.5) * Math.PI * 2) * 0.6);
      tag.material = colocados >= NB ? Mt.verdeLed : Mt.led;
      // carretilla: lleva un palé completo al acopio
      const tcar = rango(u, 0.62, 0.82), ida = tcar < 0.5; const x0 = PAL.x + 2.4, x1 = 36 + 1.6, xx = lerp(x0, x1, sm(ida ? tcar * 2 : 1 - (tcar - 0.5) * 2));
      carr.position.set(xx, 0, PAL.z + 2.6); carr.rotation.y = ida ? Math.PI : 0; carr.horquilla(ida ? 0.3 : 0.05); carr.baliza.visible = Math.floor(t * 3) % 2 === 0; carr.op.pose('pie');
      tabC.visible = ida && tcar > 0; tabC.position.set(xx - 1.1, 0.37, PAL.z + 2.6); for (let i = 0; i < 64; i++) { const c = Math.floor(i / 8), col = i % 8; dummy.position.set(xx - 1.4 + (col % 2) * 0.6, 0.44 + 0.0508 + c * 0.1016, PAL.z + 2.6 - 0.375 + Math.floor(col / 2) * 0.25); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(tabC.visible ? 1 : 0.0001); dummy.updateMatrix(); paletC.setMatrixAt(i, dummy.matrix); } paletC.instanceMatrix.needsUpdate = true;
      // Brick&Panel
      const ub = rango(u, 0.7, 0.95); muro.forEach((m, i) => { const k = sm(rango(ub, i / muro.length * 0.8, i / muro.length * 0.8 + 0.08)); m.visible = k > 0.001; m.position.y = m.userData.y + (1 - k) * 0.55; });
      panelP.visible = ub > 0.85; panelP.position.z = -0.93 - (1 - sm(rango(ub, 0.85, 0.98))) * 0.6; opBP.pose('coger', 0.3 + 0.3 * Math.sin(t * 2));
      const i = tramo(u);
      const kpis = [{ l: 'Residuo en PLAEX-crete', v: '> 90 %', c: 'plaex.ca · plástico + árido', col: 'lima' }, { l: 'Operarios por turno', v: '2', c: 'uno alimenta, otro recoge', col: 'blanco' },
        { l: 'Equipos', v: "2 × 40'", c: 'IMIX8 + MATEx · jaula de acero', col: 'cian' }, { l: 'CO₂ desviado', v: '1,65 t', c: 'por t de PLAEX-crete · declarado', col: 'ambar' }];
      const pts = [];
      if (i === 1) pts.push({ p: new T.Vector3(-5.2, 3.9, 0), t: 'Escáner de entrada', d: 'Lectura continua del residuo' });
      if (i === 2) pts.push({ p: new T.Vector3(4, 3.6, 0), t: 'IMIX8', d: "40' HC · interior no publicado" });
      if (i === 3) pts.push({ p: new T.Vector3(20, 3.6, 0), t: 'MATEx', d: 'Conformado del bloque' });
      if (i === 4) pts.push({ p: new T.Vector3(XS + 2, 1.4, 0), t: 'Bloque A1', d: '406 × 203 × 102 mm · 11,3 kg' });
      if (i === 5) pts.push({ p: new T.Vector3(PAL.x, 1.2, PAL.z), t: 'Palé-kit', d: 'Una hilada · RFID' });
      if (i === 6) pts.push({ p: new T.Vector3(38.3, 1.6, -6.8), t: 'Cola de milano', d: 'Sin mortero · desmontable' });
      return { K: K0, amb: ['dia', 'oro', sm(rango(u, 0.6, 1))], rs: u < 0.1 || u > 0.95 ? 40 : 18, h: { ceja: 'PLAEX · Brick&Panel', titulo: 'Bloque de residuo, sin mortero.', chips: CHIPS, chip: i, sub: TX[i][0], texto: TX[i][1], ev: TX[i][2], kpis, puntos: pts, fuente: 'plaex.ca · consulta 20-12-2026' } };
    }
    return { g, actualizar };
  };

  // ===================================================================== PLASTICPeople
  TR.tablero = function (ctx) {
    const Mt = K.mats(), OM = OB.materiales(), V = TR.ctx.V, g = new T.Group(); g.visible = false; ctx.escena.add(g); const dummy = new T.Object3D();
    caja(70, 0.2, 40, K.mS(0xffffff, { roughness: 0.6, metalness: 0.05, map: OB.tex.hormigon(8) }), 4, -0.1, -2, g);
    const nave = K.nave(60, 22, 9, g, {}); nave.position.set(4, 0, -4);
    const PP = CC_PP(); // tableros del catálogo
    // big-bags de escama por color
    const colores = ['#2f5f9e', '#c0392b', '#e9e2cc', '#2e6b4a', '#e0a12b', '#37474f'];
    colores.forEach((c, k) => { const s = new T.Mesh(OB.bigbag(), K.mS(c, { roughness: 0.85 })); s.position.set(-20 + k * 1.4, 0, -11); s.castShadow = true; g.add(s); });
    // mesa de dosificado con extendedor (pórtico) sobre la bandeja
    const BX = -12, bandeja = new T.Group(); g.add(bandeja); caja(2.6, 0.08, 1.4, Mt.acero, 0, 0, 0, bandeja); [-1, 1].forEach(s => caja(2.6, 0.06, 0.04, Mt.acero, 0, 0.05, s * 0.68, bandeja));
    const capa = new T.Mesh(new T.BoxGeometry(2.44, 0.05, 1.24), K.mS(0xffffff, { roughness: 0.6, map: OB.tex.bala() })); capa.position.y = 0.06; bandeja.add(capa);
    const mesa = new T.Group(); mesa.position.set(BX, 0, 0); g.add(mesa); caja(3.2, 0.9, 1.8, Mt.gris, 0, 0.45, 0, mesa);
    const extend = new T.Group(); mesa.add(extend); [-1, 1].forEach(s => caja(0.12, 2.4, 0.12, Mt.amarillo, 0, 1.2, s * 1.0, extend)); caja(0.6, 0.6, 2.2, Mt.amarillo, 0, 2.4, 0, extend); const tolvaX = K.tolva([0.1, 0.9], [0.35, 1.0], 0.5, K.mS(0xf2b705, { side: T.DoubleSide })); tolvaX.position.set(0, 1.6, 0); extend.add(tolvaX);
    const lluvia = FX.emisor({ n: 600, geo: FX.geoEscama(), colores, semilla: 101 }); g.add(lluvia);
    // prensa caliente y prensa fría (una abertura cada una), rodillos de traslado
    const prensa = (x, col, calor) => { const p = new T.Group(); p.position.set(x, 0, 0); g.add(p); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.3, 3.8, 0.3, col, a * 1.6, 1.9, b * 0.95, p)); caja(3.6, 0.6, 2.2, col, 0, 3.7, 0, p); caja(3.6, 0.8, 2.2, col, 0, 0.4, 0, p);
      const sup = caja(3.0, 0.25, 1.7, Mt.acero, 0, 2.4, 0, p); const borde = caja(2.9, 0.03, 0.02, calor ? Mt.calor : K.brillo(0x56a8ff, 4), 0, -0.14, 0.86, sup); borde.castShadow = false; caja(3.0, 0.15, 1.7, Mt.acero, 0, 0.88, 0, p); const vast = cil(0.18, 0.18, 1, Mt.inox, 0, 3.0, 0, p, 12); p.sup = sup; p.vast = vast; return p; };
    const PC = prensa(-4, Mt.azul, true), PF = prensa(3, K.mS(0x2f6f9e, { roughness: 0.4, metalness: 0.3 }), false);
    caja(20.5, 0.88, 1.5, Mt.gris, -0.3, 0.44, 0, g); // bancada del camino de rodillos
    const rods = new T.InstancedMesh(new T.CylinderGeometry(0.04, 0.04, 1.6, 8), Mt.inox, 80); for (let k = 0; k < 80; k++) { dummy.position.set(-10 + k * 0.25, 0.96, 0); dummy.rotation.set(Math.PI / 2, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); rods.setMatrixAt(k, dummy.matrix); } g.add(rods);
    // tablero que sale: material del catálogo PLASTICPeople (mármol de escamas)
    const SEQ = ['SPA-BL', 'SPA-RD', 'STN-ON', 'SPA-GY', 'TPA-SV'].filter(id => PP.some(t => t.id === id)); if (!SEQ.length) SEQ.push(PP[0].id);
    const tab = new T.Mesh(new T.BoxGeometry(2.44, 0.02, 1.22), V.matPP(SEQ[0])); tab.castShadow = true; g.add(tab);
    // CNC de canteado: pórtico que recorre el borde con husillo y polvo
    const CX = 11, cnc = new T.Group(); cnc.position.set(CX, 0, 0); g.add(cnc); caja(3.4, 0.9, 1.9, Mt.gris, 0, 0.45, 0, cnc); const port = new T.Group(); cnc.add(port); [-1, 1].forEach(s => caja(0.2, 1.6, 0.2, Mt.blanco, 0, 1.7, s * 1.1, port)); caja(0.4, 0.3, 2.4, Mt.blanco, 0, 2.5, 0, port); const cab = new T.Group(); port.add(cab); caja(0.3, 0.6, 0.3, Mt.naranja, 0, 2.1, 0, cab); cil(0.03, 0.03, 0.2, Mt.acero, 0, 1.7, 0, cab, 8);
    const virutas = FX.emisor({ n: 300, geo: FX.geoEscama(), colores, semilla: 102 }); g.add(virutas);
    // pila de tableros y retorno de recortes a escama
    const NT = 30, pila = new T.InstancedMesh(new T.BoxGeometry(2.44, 0.02, 1.22), K.mS(0xffffff, { roughness: 0.6 }), NT); pila.castShadow = true; g.add(pila); caja(2.6, 0.14, 1.3, Mt.madera, 17, 0.07, 0, g);
    { const c = new T.Color(); for (let i = 0; i < NT; i++) { c.set((PP.find(t => t.id === SEQ[i % SEQ.length]) || PP[0]).hex); pila.setColorAt(i, c); } }
    const muestras = new T.Group(); muestras.position.set(20, 0, -6); g.add(muestras); PP.slice(0, 8).forEach((tt, k) => { const m = new T.Mesh(new T.BoxGeometry(1.0, 1.0, 0.02), V.matPP(tt.id)); m.position.set((k % 4) * 1.1, 1.0 + Math.floor(k / 4) * 1.1, 0); m.castShadow = true; muestras.add(m); });
    { const p = K.panelLED(4.4, 0.7, 640); p.escribir(['Muestrario PLASTICPeople', '2.400 × 1.200 · 1.000 × 1.000'], '#c6f432'); p.position.set(21.6, 3.2, -6); g.add(p); }
    const ops = [0, 1].map(i => { const o = K.operario(i ? 0xc6f432 : 0xf59e0b); g.add(o); return o; });
    [mesa, PC, PF, cnc].forEach(o => K.bim(o));
    const K0 = [[0, -26, 12, 18, -6, 1, -2], [0.14, -14, 3.6, 5.5, -12, 1.0, 0], [0.32, -9, 4.6, 9, -3.5, 1.4, 0], [0.5, -1, 4.6, 9, 3, 1.4, 0], [0.66, 8, 4.4, 7, 11, 1.1, 0], [0.82, 15, 3.2, 5, 17, 0.6, 0], [1, 30, 8, 12, 20, 1.6, -4]];
    const CHIPS = ['Escama', 'Dosificado', 'Prensa caliente', 'Prensa fría', 'Canteado', 'Tablero'];
    const tramo = (u) => u < 0.1 ? 0 : u < 0.26 ? 1 : u < 0.44 ? 2 : u < 0.6 ? 3 : u < 0.76 ? 4 : 5;
    const TX = [['Escama por colores', 'Llega del centro de gestión en big-bag, separada por color y polímero: el color del tablero sale del residuo, sin pigmentar ◇.', 'hip'],
      ['Dosificado y extendido', 'La bandeja recibe una capa uniforme de escama: la mezcla de colores dibuja el mármol de cada tablero.', 'hip'],
      ['Prensa caliente', 'Calor y presión funden la escama en una placa continua. Temperatura y tiempo de ciclo: ilustrativos ◇.', 'hip'],
      ['Prensa fría', 'Se enfría bajo presión para que la placa no alabee.', 'hip'],
      ['Canteado', 'El CNC escuadra el borde. El recorte vuelve a escama: no hay merma que salga de la fábrica ◇.', 'hip'],
      ['Tablero PLASTICPeople', 'Formatos de 2.400 × 1.200 y 1.000 × 1.000 mm en 6, 12 y 20 mm; 5,7, 11,4 y 19 kg/m². Bajo pedido en unas tres semanas.', 'doc']];
    function actualizar(u, t) {
      g.visible = true; const tc = u * 22, ciclo = 7.0, tt = Math.max(0, tc - 1.5), k = Math.floor(tt / ciclo), f = (tt % ciclo) / ciclo;
      // posición de la bandeja en el ciclo: dosificado (0–0.25) → prensa caliente (0.3–0.55) → fría (0.6–0.78) → desmoldeo → CNC (0.82–1)
      const xB = f < 0.25 ? BX : f < 0.3 ? lerp(BX, -4, sm((f - 0.25) / 0.05)) : f < 0.55 ? -4 : f < 0.6 ? lerp(-4, 3, sm((f - 0.55) / 0.05)) : f < 0.8 ? 3 : lerp(3, CX, sm((f - 0.8) / 0.06));
      bandeja.position.set(Math.min(xB, 3), 1.0, 0); bandeja.visible = f < 0.82;
      capa.scale.y = f < 0.25 ? Math.max(0.05, f / 0.25) : f < 0.55 ? lerp(1, 0.4, sm((f - 0.3) / 0.25)) : 0.4; capa.material.color.set(f < 0.3 ? 0xffffff : 0xd8d0c8);
      extend.position.x = f < 0.25 ? Math.sin(f / 0.25 * Math.PI * 3) * 1.0 : 0;
      lluvia.pintar(tc, { origen: [BX + extend.position.x, 1.6, 0], caja: [0.2, 0.05, 1.8], vel: [0, -1, 0], disp: [0.2, 0.2, 0.2], g: -9.81, vidaA: 0.2, vidaB: 0.3, densidad: f < 0.25 ? 1 : 0, tope: 1.08, escala: 0.05, giro: 6 });
      const cierraC = f > 0.31 && f < 0.53 ? 1 : f > 0.3 && f < 0.55 ? 0.5 : 0, cierraF = f > 0.61 && f < 0.77 ? 1 : 0;
      PC.sup.position.y = lerp(2.4, 1.24, cierraC); PC.vast.scale.y = 1 + cierraC * 1.2; PC.vast.position.y = 3.0 - cierraC * 0.55; PF.sup.position.y = lerp(2.4, 1.24, cierraF); PF.vast.scale.y = 1 + cierraF * 1.2; PF.vast.position.y = 3.0 - cierraF * 0.55;
      // tablero desmoldeado: del CNC a la pila
      tab.visible = f > 0.78; tab.material = V.matPP(SEQ[k % SEQ.length]); tab.position.set(f < 0.86 ? lerp(3, CX, sm((f - 0.78) / 0.08)) : f < 0.97 ? CX : lerp(CX, 17, sm((f - 0.97) / 0.03)), 1.0, 0);
      const fc = rango(f, 0.86, 0.97); port.position.x = lerp(-1.2, 1.2, fc); cab.position.z = Math.sin(fc * Math.PI * 4) * 0.62;
      virutas.pintar(tc, { origen: [CX + port.position.x, 1.05, cab.position.z], caja: [0.1, 0.05, 0.1], vel: [0, 1.2, 0], disp: [1.4, 0.8, 1.4], g: -9.81, vidaA: 0.4, vidaB: 0.6, densidad: fc > 0 && fc < 1 ? 1 : 0, tope: 0.9, escala: 0.02, giro: 9 });
      const n = Math.min(NT, 8 + k); for (let i = 0; i < NT; i++) { dummy.position.set(17, 0.15 + i * 0.022, 0); dummy.rotation.set(0, (i % 3 - 1) * 0.01, 0); dummy.scale.setScalar(i < n ? 1 : 0.0001); dummy.updateMatrix(); pila.setMatrixAt(i, dummy.matrix); } pila.instanceMatrix.needsUpdate = true;
      ops[0].position.set(BX - 0.4, 0, -1.6); ops[0].rotation.y = Math.PI / 2; ops[0].pose('coger', f < 0.25 ? 0.4 + 0.3 * Math.sin(t * 3) : 0);
      ops[1].position.set(16, 0, 1.4); ops[1].rotation.y = Math.PI / 2; ops[1].pose(f > 0.95 ? 'coger' : 'pie', 0.6);
      const i = tramo(u), T1 = PP[0];
      const kpis = [{ l: 'Formato', v: '2.400 × 1.200', c: 'y 1.000 × 1.000 mm', col: 'blanco' }, { l: 'Espesores', v: '6 · 12 · 20', c: 'mm · 5,7 · 11,4 · 19 kg/m²', col: 'cian' }, { l: 'Plazo', v: '3 sem.', c: 'bajo pedido · fabricante', col: 'lima' }, { l: 'Tableros en el clip', v: String(Math.max(0, k)), c: 'ciclo ilustrativo ◇', col: 'ambar' }];
      const pts = []; if (i === 2) pts.push({ p: new T.Vector3(-4, 4.2, 0), t: 'Prensa caliente', d: 'Fusión de la escama ◇' }); if (i === 4) pts.push({ p: new T.Vector3(CX, 3.0, 0), t: 'CNC', d: 'Recorte → escama' }); if (i === 5) pts.push({ p: new T.Vector3(17, 1.4, 0), t: 'Pila', d: 'Tableros del catálogo' });
      return { K: K0, amb: ['taller', 'taller', 0], rs: 16, h: { ceja: 'PLASTICPeople · tablero', titulo: 'De escama a tablero.', chips: CHIPS, chip: i, sub: TX[i][0], texto: TX[i][1], ev: TX[i][2], kpis, puntos: pts } };
    }
    return { g, actualizar };
  };
  function CC_PP() { const L = (root.CC && root.CC.pp && root.CC.pp.TABLEROS) || []; return L.length ? L : [{ id: 'SPA-BL', hex: '#2f5f9e' }]; }

  // ===================================================================== i-Slab
  TR.islab = function (ctx) {
    const Mt = K.mats(), V = TR.ctx.V, MATS = TR.ctx.MATS, CC = root.CC, g = new T.Group(); g.visible = false; ctx.escena.add(g); const dummy = new T.Object3D();
    caja(70, 0.2, 40, K.mS(0xffffff, { roughness: 0.6, metalness: 0.05, map: OB.tex.hormigon(8) }), 4, -0.1, -2, g);
    const nave = K.nave(60, 24, 10, g, {}); nave.position.set(4, 0, -4);
    // mesa de molde vibrante 4 × 4 m
    const MX = 0, mesa = new T.Group(); mesa.position.set(MX, 0, 0); g.add(mesa); caja(4.4, 0.8, 4.4, Mt.azul, 0, 0.4, 0, mesa); const tapa = caja(4.2, 0.06, 4.2, Mt.acero, 0, 0.83, 0, mesa);
    const PL = 3.0, HPL = 0.18; // placa de 3,0 × 3,0 × 0,18 m (como el despiece de «Sistema»)
    const tabicas = [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([a, b]) => { const m = caja(a ? 0.08 : PL + 0.16, 0.22, b ? 0.08 : PL + 0.16, Mt.amarillo, 0, 0, 0, g); m.userData.dest = new T.Vector3(MX + a * (PL / 2 + 0.04), 0.97, b * (PL / 2 + 0.04)); return m; });
    // malla de armado (barras fusionadas)
    const barras = []; for (let k = 0; k <= 15; k++) { const s = -PL / 2 + 0.1 + k * (PL - 0.2) / 15; const a = new T.CylinderGeometry(0.006, 0.006, PL - 0.1, 5); a.rotateX(Math.PI / 2); a.translate(s, 0, 0); barras.push(a); const b = new T.CylinderGeometry(0.006, 0.006, PL - 0.1, 5); b.rotateZ(Math.PI / 2); b.translate(0, 0.012, s); barras.push(b); }
    const malla = new T.Mesh(T.mergeGeometries(barras), K.mS(0x6b4a3a, { roughness: 0.6, metalness: 0.6 })); malla.castShadow = true; g.add(malla);
    const anclajes = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cil(0.03, 0.03, 0.2, Mt.inox, MX + a * 1.0, 0, b * 1.0, g, 8)); const rfid = caja(0.1, 0.02, 0.06, Mt.led, MX + 1.2, 0, -1.2, g); rfid.castShadow = false;
    // pórtico robot de encofrado y grúa puente con ventosa
    const portico = new T.Group(); g.add(portico); [-1, 1].forEach(s => caja(0.25, 4.6, 0.25, Mt.amarillo, 0, 2.3, s * 3.2, portico)); caja(0.4, 0.4, 6.8, Mt.amarillo, 0, 4.6, 0, portico); const carroR = new T.Group(); portico.add(carroR); caja(0.6, 0.5, 0.6, Mt.oscuro, 0, 4.2, 0, carroR); const brazoR = cil(0.06, 0.06, 1, Mt.inox, 0, 3.4, 0, carroR, 8);
    // distribuidor de hormigón (tolva en carro) y chorro
    const dist = new T.Group(); g.add(dist); caja(0.3, 0.3, 4.6, Mt.gris, 0, 3.6, 0, dist); const tolD = K.tolva([0.3, 1.6], [0.8, 1.9], 1.1, K.mS(0x8a96a3, { side: T.DoubleSide, metalness: 0.7 })); tolD.position.set(0, 2.2, 0); dist.add(tolD);
    const hormigon = caja(PL, 1, PL, MATS.islab.clone(), MX, 0.9, 0, g); hormigon.material.map = hormigon.material.map ? hormigon.material.map.clone() : null; if (hormigon.material.map) { hormigon.material.map.repeat.set(4, 4); hormigon.material.map.needsUpdate = true; }
    const chorro = FX.emisor({ n: 600, geo: new T.IcosahedronGeometry(0.5, 0), colores: ['#9c978e', '#8f8a82', '#b1aca2'], semilla: 111 }); g.add(chorro);
    // fratasadora (aspas que giran)
    const frat = new T.Group(); g.add(frat); const aspas = new T.Group(); frat.add(aspas); for (let k = 0; k < 4; k++) { const a = caja(0.9, 0.01, 0.18, Mt.acero, 0, 0, 0, aspas); a.rotation.y = k * Math.PI / 2; a.position.set(Math.cos(k * Math.PI / 2) * 0.45, 0, -Math.sin(k * Math.PI / 2) * 0.45); } cil(0.25, 0.3, 0.4, Mt.naranja, 0, 0.25, 0, frat, 14); cil(0.02, 0.02, 1.2, Mt.oscuro, 0.5, 0.7, 0, frat, 6).rotation.z = 0.8;
    // cámara de curado (estanterías con placas) y acopio de placas J
    const cur = new T.Group(); cur.position.set(10, 0, -6); g.add(cur); caja(5, 3.6, 0.15, Mt.chapa, 0, 1.8, -2.2, cur); caja(0.15, 3.6, 4.4, Mt.chapa, -2.5, 1.8, 0, cur); caja(0.15, 3.6, 4.4, Mt.chapa, 2.5, 1.8, 0, cur); caja(5, 0.15, 4.4, Mt.chapa, 0, 3.6, 0, cur);
    for (let k = 0; k < 5; k++) caja(3.2, 0.18, 3.2, MATS.islab, 0, 0.3 + k * 0.62, 0, cur);
    const vapor = K.nube(200, 0xeef2f4, 0.1, 112); g.add(vapor);
    const placa = new T.Mesh(V.geoPlaca(PL, PL, 'M', HPL), MATS.islab); placa.castShadow = placa.receiveShadow = true; g.add(placa);
    const ventosa = new T.Group(); g.add(ventosa); caja(2.6, 0.12, 2.6, Mt.amarillo, 0, 0, 0, ventosa); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cil(0.18, 0.18, 0.12, Mt.goma, a * 1.0, -0.12, b * 1.0, ventosa, 12)); const cableV = cil(0.02, 0.02, 1, Mt.oscuro, 0, 0, 0, g, 6);
    const NJ = 12, acopio = new T.InstancedMesh(V.geoPlaca(PL, PL, 'M', HPL), MATS.islab, NJ); acopio.castShadow = acopio.receiveShadow = true; g.add(acopio);
    for (let i = 0; i < NJ; i++) { dummy.position.set(16 + Math.floor(i / 6) * 3.6, 0.1 + 0.09 + (i % 6) * 0.22, 4); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); acopio.setMatrixAt(i, dummy.matrix); }
    for (let i = 0; i < 2; i++) for (let k = 0; k < 6; k++) caja(3.0, 0.04, 0.1, Mt.madera, 16 + i * 3.6, 0.02 + k * 0.22, 4 - 1.0, g);
    { const p = K.panelLED(4.2, 0.9, 640); p.escribir(['Placas J · trama 750 mm', 'HA-40 · fibras · árido RCD ◇'], '#c6f432'); p.position.set(17.8, 3.2, 1.6); g.add(p); }
    const ops = [0, 1].map(i => { const o = K.operario(i ? 0x56dce6 : 0xf59e0b); g.add(o); return o; });
    [mesa, portico, dist, cur].forEach(o => K.bim(o));
    const aridoRCD = CC && CC.dcon && CC.dcon.opciones ? CC.dcon.opciones({}).aridoRCD : 0.3; const MAT = (CC && CC.datos && CC.datos.ISLAB && CC.datos.ISLAB.MATERIAL) || (CC && CC.islab && CC.islab.MATERIAL) || { nombre: 'HA-40/P/12/I · CEM I 42,5 R · 20 kg/m³ fibras metálicas' };
    const K0 = [[0, -14, 9, 12, 2, 1, 0], [0.16, -4.5, 4.2, 5.5, 0, 1, 0], [0.34, 3.5, 4.4, 5.2, 0, 1, 0], [0.52, -3, 3.2, 4.2, 0, 1, 0], [0.68, 6, 4.6, 3, 9, 1.6, -5], [0.84, 13, 4.4, 9, 17, 1, 4], [1, 26, 10, 18, 10, 1, 0]];
    const CHIPS = ['Molde', 'Armado', 'Hormigonado', 'Vibrado y fratasado', 'Curado', 'Desmoldeo y acopio'];
    const tramo = (u) => u < 0.14 ? 0 : u < 0.3 ? 1 : u < 0.48 ? 2 : u < 0.62 ? 3 : u < 0.78 ? 4 : 5;
    const TX = [['Mesa de molde', 'Un pórtico robot coloca las tabicas magnéticas: cada placa sale de la trama de 750 mm, sin cortes en obra.', 'hip'],
      ['Malla, anclajes y etiqueta', 'Malla B 500 S, anclajes de izado y la etiqueta RFID que acompañará a la placa toda su vida.', 'doc'],
      ['Hormigón con árido reciclado', `${MAT.nombre}. Sustitución de árido grueso por RCD del centro de gestión: ${Math.round(aridoRCD * 100)} % ◇.`, 'hip'],
      ['Vibrado y fratasado', 'Cara de molde lisa abajo, superior fratasada. Recubrimiento de 15 mm.', 'doc'],
      ['Curado', 'Cámara con humedad controlada hasta la resistencia de desmoldeo ◇.', 'hip'],
      ['Placas J', 'Ventosa, volteo y acopio por tipos J1–J12, con su pasaporte de pieza.', 'doc']];
    function actualizar(u, t) {
      g.visible = true; const tc = u * 20;
      const kE = (i) => sm(rango(u, 0.03 + i * 0.025, 0.1 + i * 0.025)); tabicas.forEach((m, i) => { const k = kE(i); m.position.copy(m.userData.dest).add(new T.Vector3(0, (1 - k) * 2.6, (1 - k) * -3)); m.visible = u < 0.8; });
      carroR.position.z = lerp(-3, 0, kE(0)) * (u < 0.14 ? 1 : 0); portico.position.x = MX + (u < 0.14 ? 0 : lerp(0, -4.5, sm(rango(u, 0.14, 0.18))));
      const km = sm(rango(u, 0.15, 0.24)); malla.position.set(MX, 0.92 + 0.05 + (1 - km) * 3, 0); malla.visible = u > 0.13 && u < 0.8; anclajes.forEach(a => { a.position.y = 0.97 + 0.1; a.visible = u > 0.24 && u < 0.8; }); rfid.position.y = 1.0; rfid.visible = u > 0.26 && u < 0.8;
      const kh = sm(rango(u, 0.31, 0.47)); dist.position.set(MX + lerp(-1.4, 1.4, (Math.sin(rango(u, 0.31, 0.47) * Math.PI * 3 - Math.PI / 2) + 1) / 2), 0, 0); dist.visible = u > 0.28 && u < 0.5;
      hormigon.visible = u > 0.31 && u < 0.8; hormigon.scale.y = Math.max(0.001, kh * HPL); hormigon.position.y = 0.86 + hormigon.scale.y / 2;
      chorro.pintar(tc, { origen: [dist.position.x, 2.1, 0], caja: [0.4, 0.05, 3.0], vel: [0, -1.5, 0], disp: [0.1, 0.2, 0.1], g: -9.81, vidaA: 0.25, vidaB: 0.35, densidad: u > 0.31 && u < 0.47 ? 1 : 0, tope: 0.9 + hormigon.scale.y, escala: 0.05, giro: 4 });
      const vib = u > 0.46 && u < 0.56 ? Math.sin(t * 90) * 0.004 : 0; mesa.position.y = vib; hormigon.position.y += vib;
      frat.visible = u > 0.52 && u < 0.64; frat.position.set(MX + Math.sin(t * 0.8) * 1.1, 0.86 + HPL + 0.01, Math.cos(t * 0.6) * 1.0); aspas.rotation.y = t * 12;
      // desmoldeo → curado → acopio: la ventosa levanta la placa terminada
      const kd = rango(u, 0.64, 0.95); placa.visible = u > 0.62; ventosa.visible = u > 0.6;
      const pA = new T.Vector3(MX, 0.86 + HPL / 2, 0), pB = new T.Vector3(10, 2.0, -6), pC = new T.Vector3(16 + 3.6, 0.19 + 6 * 0.22, 4);
      let pp; if (kd < 0.15) pp = pA.clone(); else if (kd < 0.45) { const s = sm((kd - 0.15) / 0.3); pp = pA.clone().lerp(pB, s); pp.y += Math.sin(s * Math.PI) * 2.4; } else if (kd < 0.6) pp = pB.clone(); else { const s = sm((kd - 0.6) / 0.4); pp = pB.clone().lerp(pC, s); pp.y += Math.sin(s * Math.PI) * 2.6; }
      placa.position.copy(pp); ventosa.position.copy(pp).add(new T.Vector3(0, HPL / 2 + 0.18, 0)); K.entre(cableV, ventosa.position.clone().add(new T.Vector3(0, 0.06, 0)), new T.Vector3(ventosa.position.x, 9.4, ventosa.position.z));
      if (u > 0.62) { hormigon.visible = false; malla.visible = false; anclajes.forEach(a => a.visible = false); rfid.visible = false; }
      vapor.pintar(tc, { origen: [10, 2.4, -5], caja: [3.6, 1.5, 3.0], vel: [0, 0.3, 0.3], disp: [0.2, 0.2, 0.2], g: 0.05, vidaA: 3, vidaB: 4, t0: 0, escala: 0.8, crece: 0.6, giro: 0.2 });
      ops[0].position.set(MX - 2.8, 0, 1.4); ops[0].rotation.y = -0.4; ops[0].pose(u > 0.52 && u < 0.64 ? 'cargar' : 'pie'); ops[1].position.set(MX + 2.6, 0, -2.4); ops[1].rotation.y = 2.4; ops[1].pose('senalar');
      const i = tramo(u);
      const kpis = [{ l: 'Hormigón', v: 'HA-40', c: 'CEM I 42,5 R · fibras 20 kg/m³', col: 'blanco' }, { l: 'Trama', v: '750 mm', c: 'placas J1–J12', col: 'cian' }, { l: 'Árido RCD', v: Math.round(aridoRCD * 100) + ' %', c: 'del árido grueso ◇', col: 'ambar' }, { l: 'Recubrimiento', v: '15 mm', c: 'B 500 S', col: 'lima' }];
      const pts = []; if (i === 1) pts.push({ p: new T.Vector3(MX + 1.2, 1.3, -1.2), t: 'RFID en molde', d: 'Identidad desde el hormigonado' }); if (i === 4) pts.push({ p: new T.Vector3(10, 4.0, -6), t: 'Curado', d: 'Humedad controlada ◇' }); if (i === 5) pts.push({ p: new T.Vector3(17.8, 2.0, 4), t: 'Acopio J', d: 'Por tipo de placa' });
      return { K: K0, amb: ['taller', 'taller', 0], rs: 16, h: { ceja: 'i-Slab · matriz de hormigón', titulo: 'La placa que lo ordena todo.', chips: CHIPS, chip: i, sub: TX[i][0], texto: TX[i][1], ev: TX[i][2], kpis, puntos: pts } };
    }
    return { g, actualizar };
  };
})(window);
