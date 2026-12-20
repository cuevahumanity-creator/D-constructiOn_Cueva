/* D-constructiOn · tráiler · prefabricador i-Slab / iPath (CC 3.7).
   Referencia: el mundo «prefabricador» de la presentación del Puerto (CUEVA): las planchas recicladas de PLASTICPeople
   (3 × 1,5 m, 20 mm, etiquetadas) son la base, el molde perdido y la matriz de fabricación de la pieza; tabicas que cierran
   el canto, lectura de etiquetas en la nave, hormigón con fibra vertido sobre las planchas, curado, desmoldeo por anclajes
   con el puente grúa, la pieza por dentro, acopio por formatos y expedición bajo el arco lector.
   Dos mesas: una placa i-Slab J4 (3 × 3 m, 180 mm) sobre dos planchas ◇ (propuesta CC: i-Slab con base de plancha) y una
   pieza iPath J2 (3 × 1,5 m, ≈8 cm peatonal) sobre una plancha (iPath: dato del catálogo y del modelo material de Aspe). */
(function (root) {
  'use strict';
  const T = root.THREE, TR = root.TRAILER, FX = TR.fx, OB = TR.obj, K = TR.kit;
  const { cl, sm, lerp, rango, caja, cil } = K;

  TR.islab = function (ctx) {
    const Mt = K.mats(), Dm = K.matsD(), V = TR.ctx.V, MATS = TR.ctx.MATS, CC = root.CC, g = new T.Group(); g.visible = false; ctx.escena.add(g); const dummy = new T.Object3D();
    const PP = (CC && CC.pp && CC.pp.TABLEROS) || [{ id: 'SPA-BL', hex: '#2f5f9e' }], IP = (CC && CC.ipath) || { MODELO_M2: { plasticoKg: 25, masaKg: 225 } };
    caja(80, 0.2, 46, K.mS(0xffffff, { roughness: 0.6, metalness: 0.05, map: OB.tex.hormigon(8) }), 2, -0.1, 0, g);
    const nave = K.nave(62, 26, 11, g, {}); nave.position.set(0, 0, -4);
    { const p = K.panelLED(13, 1.2, 1024); p.escribir(['PREFABRICADO · i-Slab · iPath', 'la plancha reciclada es el molde'], '#c6f432'); p.position.set(-8, 10.0, 8.6); g.add(p); }
    const pg = K.puenteGrua(g, -24, 28, 18, 8.4); pg.position.z = -2; const Z0 = -2; // el puente se mueve en z local = z mundo − Z0
    const matLosa = K.matIPath(1.5, 1.5); // superficie iPath: árido fino, estriado y fibra que asoma (no la cuadrícula)
    const matIP = K.matIPath(1.5, 0.75);
    const geoBase = K.geoBaseNervada(3.0, 1.5, 0.02), matsPP = PP.slice(0, 8).map(t => V.matPP(t.id));
    // ---------- acopio de planchas PLASTICPeople (llegan cortadas y etiquetadas) ----------
    const SX = -18, SZ = -8; caja(3.4, 0.12, 1.8, Mt.madera, SX, 0.06, SZ, g);
    const pilaP = []; for (let i = 0; i < 9; i++) { const m = new T.Mesh(geoBase, matsPP[i % matsPP.length]); m.position.set(SX, 0.15 + i * 0.055, SZ); m.castShadow = true; g.add(m); pilaP.push(m); }
    { const p = K.panelLED(3.4, 0.7, 384); p.escribir(['Planchas PLASTICPeople', '3 × 1,5 m · 20 mm · RFID'], '#c6f432'); p.position.set(SX, 2.6, SZ - 1.2); g.add(p); }
    // ---------- dos mesas de molde ----------
    const tag = () => { const m = caja(0.14, 0.012, 0.08, K.brillo(0x56dce6, 2.0), 0, 0, 0); m.castShadow = false; return m; };
    function mesa(x, z, o) { const G = new T.Group(); G.position.set(x, 0, z); g.add(G); const YT = 0.85;
      caja(o.L + 0.8, 0.78, o.A + 0.8, Mt.azul, 0, 0.39, 0, G); caja(o.L + 0.6, 0.06, o.A + 0.6, Mt.acero, 0, 0.82, 0, G); K.motor(G, -o.L / 2 - 0.6, 0.35, 0, 0, 0.8); // vibrador
      const pieza = new T.Group(); g.add(pieza); // la pieza (planchas, armado, hormigón) vive en coordenadas de mundo
      const planchas = [...Array(o.np)].map((_, k) => { const m = new T.Mesh(geoBase, matsPP[(k + o.semilla) % matsPP.length]); m.castShadow = m.receiveShadow = true; pieza.add(m); m.userData.loc = new T.Vector3(0, 0.02 + 0.015, o.np === 2 ? (k ? 0.75 : -0.75) : 0); return m; });
      const tags = planchas.map(pl => { const tg = tag(); pieza.add(tg); tg.userData.loc = pl.userData.loc.clone().add(new T.Vector3(1.2, 0.03, 0.5)); return tg; });
      const losa = new T.Mesh(new T.BoxGeometry(o.L, 1, o.A), o.armado ? matLosa : matIP); losa.castShadow = losa.receiveShadow = true; pieza.add(losa);
      let malla = null, anc = []; if (o.armado) { const b = []; for (let k = 0; k <= 12; k++) { const s = -o.L / 2 + 0.1 + k * (o.L - 0.2) / 12; b.push(new T.CylinderGeometry(0.006, 0.006, o.A - 0.1, 5).rotateX(Math.PI / 2).translate(s, 0, 0)); b.push(new T.CylinderGeometry(0.006, 0.006, o.L - 0.1, 5).rotateZ(Math.PI / 2).translate(0, 0.012, -o.A / 2 + 0.1 + k * (o.A - 0.2) / 12)); }
        malla = new T.Mesh(T.mergeGeometries(b), K.mS(0x6b4a3a, { roughness: 0.6, metalness: 0.6 })); malla.castShadow = true; pieza.add(malla); }
      anc = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, c]) => { const m = new T.Mesh(new T.TorusGeometry(0.05, 0.015, 6, 10), Mt.inox); m.userData.loc = new T.Vector3(a * o.L * 0.33, 0, c * o.A * 0.33); pieza.add(m); return m; });
      const tabicas = [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([a, c]) => { const m = caja(a ? 0.08 : o.L + 0.16, o.canto + 0.06, c ? 0.08 : o.A + 0.16, Dm.guarda, 0, 0, 0, g); m.userData.dest = new T.Vector3(x + a * (o.L / 2 + 0.04), YT + 0.02 + (o.canto + 0.06) / 2, z + c * (o.A / 2 + 0.04)); m.userData.dir = new T.Vector3(a, 0, c); return m; });
      return { G, x, z, YT, o, pieza, planchas, tags, losa, malla, anc, tabicas };
    }
    const M1 = mesa(-7, -2, { L: 3, A: 3, np: 2, canto: 0.18, armado: false, semilla: 0 }), M2 = mesa(1.5, -2, { L: 3, A: 1.5, np: 1, canto: 0.08, armado: false, semilla: 3 });
    // ---------- lectora de la nave (abanico que barre las mesas) ----------
    const lect = new T.Group(); lect.position.set(-3, 7.6, -2); g.add(lect); caja(0.6, 0.35, 0.6, Mt.oscuro, 0, 0, 0, lect); caja(0.62, 0.06, 0.62, K.brillo(0x56dce6, 2), 0, -0.2, 0, lect);
    const abanico = new T.Mesh(new T.ConeGeometry(2.6, 6.6, 4, 1, true), new T.MeshBasicMaterial({ color: 0x56dce6, transparent: true, opacity: 0.12, depthWrite: false, side: T.DoubleSide, toneMapped: false })); abanico.scale.set(1, 1, 0.08); abanico.position.y = -3.4; lect.add(abanico);
    // ---------- planta de hormigón: silo, amasadora y cubo del puente grúa ----------
    const silo = new T.Group(); silo.position.set(14, 0, 4.2); g.add(silo); cil(1.3, 1.3, 5.5, Mt.blanco, 0, 8.2, 0, silo, 24); cil(1.3, 0.25, 1.6, Mt.blanco, 0, 4.65, 0, silo, 24); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => caja(0.15, 5.6, 0.15, Mt.gris, a * 1.15, 2.8, c * 1.15, silo)); caja(2.6, 0.12, 2.6, Mt.gris, 0, 5.45, 0, silo);
    caja(2.4, 1.6, 1.8, Mt.amarillo, 2.6, 0.8, 0, silo); K.motor(silo, 2.6, 1.85, 0.6, 0, 1.1); K.armario(silo, 2.6, 0, -1.7, 0, 0.7, 1.7);
    // dosificador de fibra de acero de neumático reciclado (tolva vibrante que suelta la fibra en el cubo)
    const dos = new T.Group(); dos.position.set(11.2, 0, 4.2); g.add(dos); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => caja(0.12, 5.2, 0.12, Mt.gris, a * 0.6, 2.6, c * 0.6, dos));
    const tolF = K.tolva([0.25, 0.25], [0.8, 0.8], 1.1, K.mS(0x3a3f45, { side: T.DoubleSide, metalness: 0.6, roughness: 0.4 })); tolF.position.y = 5.2; dos.add(tolF); const canal = caja(1.9, 0.12, 0.3, Mt.inox, 1.1, 4.9, 0, dos); canal.rotation.z = -0.28; K.motor(dos, -0.8, 4.6, 0, 0, 0.7);
    { const p = K.panelLED(2.6, 0.6, 384); p.escribir(['Fibra de acero', 'de neumático reciclado'], '#c6f432'); p.position.set(0, 6.8, 0.4); dos.add(p); }
    const fibraD = FX.emisor({ n: 360, geo: new T.BoxGeometry(1, 0.06, 0.06), colores: ['#3a3f45', '#55606b', '#2a2e33'], semilla: 117 }); g.add(fibraD);
    const cubo = new T.Group(); g.add(cubo); cil(0.75, 0.75, 1.0, Mt.gris, 0, -0.9, 0, cubo, 18); cil(0.75, 0.18, 0.7, Mt.gris, 0, -1.75, 0, cubo, 18); [-1, 1].forEach(s => caja(0.06, 0.9, 0.06, Mt.amarillo, s * 0.7, -0.2, 0, cubo));
    const chorro = FX.emisor({ n: 700, geo: new T.IcosahedronGeometry(0.5, 0), colores: ['#9c978e', '#8f8a82', '#b1aca2', '#a7a297'], semilla: 111 }); g.add(chorro);
    const fibraC = FX.emisor({ n: 260, geo: new T.BoxGeometry(1, 0.06, 0.06), colores: ['#3a3f45', '#55606b'], semilla: 112 }); g.add(fibraC);
    const frat = new T.Group(); g.add(frat); const aspas = new T.Group(); frat.add(aspas); for (let k = 0; k < 4; k++) { const a = caja(0.8, 0.01, 0.16, Mt.acero, 0, 0, 0, aspas); a.rotation.y = k * Math.PI / 2; a.position.set(Math.cos(k * Math.PI / 2) * 0.4, 0, -Math.sin(k * Math.PI / 2) * 0.4); } cil(0.22, 0.28, 0.36, Mt.naranja, 0, 0.22, 0, frat, 14);
    const vapor = K.nube(220, 0xeef2f4, 0.1, 113); g.add(vapor);
    const lona = caja(3.6, 0.02, 3.6, K.mS(0x2e6b4a, { roughness: 0.8, side: T.DoubleSide }), -7, 1.4, -2, g);
    const balancin = new T.Group(); g.add(balancin); caja(2.8, 0.12, 0.12, Mt.amarillo, 0, 0, 0, balancin); caja(0.12, 0.12, 1.2, Mt.amarillo, 0, 0, 0, balancin); [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]].forEach(([x, z]) => { cil(0.1, 0.1, 0.06, Mt.goma, x, -0.5, z, balancin, 10); caja(0.03, 0.45, 0.03, Mt.oscuro, x, -0.25, z, balancin); });
    const esl = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(24), 3)), new T.LineBasicMaterial({ color: 0x2b3036 })); esl.frustumCulled = false; g.add(esl);
    // ---------- acopio por formatos J (misma serie que i-Slab) ----------
    const FMT = [['J1', 1.5, 1.5, 11], ['J2', 3, 1.5, 14.2], ['J4', 3, 3, 18.4], ['J6', 4.5, 3, 23.0], ['J8', 6, 3, 28.6]], ZS = -9;
    let nb = 0; const NB = FMT.length * 6, acoL = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), matLosa, NB), acoB = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mS(0xffffff, { roughness: 0.6 }), NB); acoL.castShadow = acoB.castShadow = true; acoL.receiveShadow = true; g.add(acoL, acoB);
    const cB = new T.Color(); FMT.forEach(([id, l, a, x], f) => { for (let k = 0; k < (id === 'J4' ? 4 : 5); k++) { const y = 0.12 + k * 0.26; dummy.position.set(x, y + 0.13, ZS); dummy.rotation.set(0, 0, 0); dummy.scale.set(l, 0.18, a); dummy.updateMatrix(); acoL.setMatrixAt(nb, dummy.matrix); dummy.position.y = y + 0.03; dummy.scale.set(l, 0.03, a); dummy.updateMatrix(); acoB.setMatrixAt(nb, dummy.matrix); cB.set(PP[(f + k) % PP.length].hex); acoB.setColorAt(nb, cB); nb++; }
      for (let k = 0; k < 5; k++) caja(0.1, 0.06, a + 0.2, Mt.madera, x, 0.03 + k * 0.26, ZS, g).castShadow = false;
      const p = K.panelLED(2.0, 0.55, 256); p.escribir([id, `${String(l).replace('.', ',')} × ${String(a).replace('.', ',')} m`], '#c6f432'); p.position.set(x, 2.3, ZS - a / 2 - 0.2); g.add(p); });
    acoL.count = acoB.count = nb;
    // pila iPath J2 para la obra y camión de expedición bajo el arco lector
    const NJ = 6, j2L = new T.InstancedMesh(new T.BoxGeometry(3, 0.08, 1.5), matIP, NJ * 2), j2B = new T.InstancedMesh(new T.BoxGeometry(3, 0.03, 1.5), K.mS(0xffffff, { roughness: 0.6 }), NJ * 2); j2L.castShadow = j2B.castShadow = true; g.add(j2L, j2B);
    const cam = K.camion({ color: 0x2e6b4a, largo: 10 }); g.add(cam); caja(7, 0.15, 2.4, Mt.oscuro, -1.4, 1.3, 0, cam); const carga = new T.Group(); cam.add(carga);
    for (let k = 0; k < 6; k++) { const pz = new T.Group(); pz.position.set(-3.2 + (k % 2) * 3.3, 1.42 + Math.floor(k / 2) * 0.13, 0); carga.add(pz); const b = new T.Mesh(new T.BoxGeometry(3, 0.03, 1.5), matsPP[k % matsPP.length]); b.position.y = 0.015; pz.add(b); const l = new T.Mesh(new T.BoxGeometry(3, 0.08, 1.5), matIP); l.position.y = 0.07; l.castShadow = true; pz.add(l); }
    const et = K.etiqueta('→ obra Natura · anillo perimetral iPath', '#c6f432'); et.position.set(0, 5.4, 0); cam.add(et);
    const arcoS = K.arcoRFID(g, 34, 0, 12, 0, 4.4, 4.8);
    caja(90, 0.02, 7, K.mS(0xffffff, { roughness: 0.95, map: OB.tex.asfalto(20) }), 20, 0.012, 12, g);
    const ops = [0, 1, 2].map(i => { const o = K.operario(i === 1 ? 0x56dce6 : 0xf59e0b); g.add(o); return o; }); const lector = K.lectorMano(); ops[2].add(lector); lector.position.set(0.35, 1.15, -0.25);
    [M1.G, M2.G, silo, lect].forEach(o => K.bim(o));

    // ---------- guion (s de capítulo) ----------
    const HK = [[0, -12, -2, 6], [0.6, SX, SZ, 6], [0.9, SX, SZ, 2.18], [1.3, SX, SZ, 6], [1.8, -7, -2.75, 6], [2.1, -7, -2.75, 2.47], [2.3, -7, -2.75, 6],
      [2.8, SX, SZ, 6], [3.1, SX, SZ, 2.12], [3.5, SX, SZ, 6], [4.0, -7, -1.25, 6], [4.3, -7, -1.25, 2.47], [4.5, -7, -1.25, 6],
      [5.0, SX, SZ, 6], [5.3, SX, SZ, 2.07], [5.7, SX, SZ, 6], [6.2, 1.5, -2, 6], [6.5, 1.5, -2, 2.47], [6.7, 1.5, -2, 6],
      [8.2, 14, 4.2, 6], [8.6, 14, 4.2, 4.0], [8.9, 14, 4.2, 6.2], [9.4, -7, -2, 4.6], [11.4, -7, -2, 4.6], [12.0, 1.5, -2, 4.6], [13.6, 1.5, -2, 4.6], [14.2, 14, 4.2, 6.2], [14.5, 14, 4.2, 4.0], [14.8, 14, 4.2, 7],
      [16.0, -7, -2, 7], [16.5, -7, -2, 3.25], [17.4, -7, -2, 6.6], [19.4, -7, -2, 6.6], [20.6, 18.4, ZS, 6.6], [21.2, 18.4, ZS, 3.45], [21.6, 18.4, ZS, 6.6], [24, 6, -2, 6.6]];
    const gancho = (tc) => { let i = 0; while (i < HK.length - 2 && tc > HK[i + 1][0]) i++; const a = HK[i], b = HK[i + 1], k = sm(cl((tc - a[0]) / Math.max(1e-3, b[0] - a[0]))); return new T.Vector3(lerp(a[1], b[1], k), lerp(a[3], b[3], k), lerp(a[2], b[2], k)); };
    // planchas: [mesa, índice, recogida, depósito]
    const PL = [[M1, 0, 0.95, 2.1], [M1, 1, 3.15, 4.3], [M2, 0, 5.35, 6.5]];
    const CHIPS = ['Planchas', 'Molde perdido', 'Lectura', 'Fibra de neumático', 'Vertido', 'Curado', 'Desmoldeo', 'Dentro de la pieza', 'Acopio J', 'Expedición'];
    const tramo = (tc) => tc < 1 ? 0 : tc < 6.8 ? 1 : tc < 8.2 ? 2 : tc < 9.2 ? 3 : tc < 14 ? 4 : tc < 16 ? 5 : tc < 17.4 ? 6 : tc < 19.4 ? 7 : tc < 21.6 ? 8 : 9;
    const aridoRCD = CC && CC.dcon && CC.dcon.opciones ? CC.dcon.opciones({}).aridoRCD : 0.3;
    const TX = [['Llegan las planchas', 'Planchas recicladas de PLASTICPeople de 3 × 1,5 m y 20 mm, ya cortadas y marcadas, cada una con su etiqueta RFID.', 'doc'],
      ['La plancha es el molde', 'El puente grúa las coloca en la mesa: son base, molde perdido y matriz de fabricación de la pieza. Las tabicas cierran el canto: ≈8 cm peatonal y ≈22 cm rodado en iPath; 180 mm en la placa i-Slab sobre plancha ◇.', 'hip'],
      ['La pieza nace con nombre', 'La lectora de la nave lee las etiquetas: la pieza existe en el gemelo antes de ser hormigón.', 'hip'],
      ['Fibra de neumático reciclado', 'Sin malla: el armado es fibra de acero recuperada de neumáticos fuera de uso, dosificada en la amasada. En iPath es dato (HA350 con fibra de neumático); en la placa i-Slab sustituye a la fibra metálica del catálogo ◇.', 'hip'],
      ['Vertido sobre la plancha', `Cubo del puente grúa con la fibra de neumático ya en la masa. iPath: HA350 con 40 kg/m³ de fibra. i-Slab: HA-40 (catálogo) con árido RCD del centro de gestión ${Math.round(aridoRCD * 100)} % ◇. La superficie sale con la textura iPath: estriado antideslizante sobre árido fino.`, 'hip'],
      ['Curado', 'Vibrado, fratasado y curado bajo lona con humedad controlada hasta la resistencia de desmoldeo ◇.', 'hip'],
      ['Desmoldeo e izado', 'Se abren las tabicas y el puente grúa iza por los anclajes: plancha y losa salen como una sola pieza bicomponente.', 'doc'],
      ['Dentro de la pieza', 'Losa de hormigón armada con fibra de acero de neumático reciclado, superficie iPath, anclajes y etiquetas embebidas, y planchas recicladas de 20 mm con nervios debajo. Sin malla: todo el acero es fibra recuperada.', 'doc'],
      ['Acopio por formatos J', 'J1 1,5 × 1,5 · J2 3 × 1,5 · J4 3 × 3 · J6 4,5 × 3 · J8 6 × 3 m: la misma serie de i-Slab y de iPath.', 'doc'],
      ['Expedición a obra', 'Las J2 iPath salen bajo el arco lector hacia la obra de la Natura: serán el anillo perimetral por el que circulan los robots de montaje.', 'hip']];
    const K0 = [[0, -22, 15, 26, -5, 1, -3], [0.1, -14, 5.6, 6.5, -10, 1.2, -4], [0.22, -11.5, 4.6, 4.4, -6.5, 1.2, -2], [0.32, -2.5, 5.0, 5.0, -3, 1.4, -2], [0.44, -9.8, 4.4, 3.4, -7, 1.1, -2],
      [0.58, 4.8, 3.8, 2.6, 1.5, 1.0, -2], [0.7, -1.5, 6.0, 7.5, -6, 4.2, -2], [0.8, -2.2, 5.2, 3.2, -7, 4.8, -2], [0.88, 10, 7.2, 3.5, 17, 2.4, -8], [0.93, 22, 6.5, 4, 24, 1.6, -6], [1, 40, 6.5, 24, 32, 2, 12]];
    let lePrev = -1;
    function actualizar(u, t) {
      g.visible = true; const tc = u * 24, H = gancho(tc); pg.mover(H.x, H.z - Z0, H.y);
      // planchas en el gancho o en su sitio
      const yBase = (M) => M.YT + 0.02 + 0.015;
      PL.forEach(([M, k, t0, t1], i) => { const pl = M.planchas[k], pila = pilaP[8 - i]; pila.visible = tc < t0;
        if (tc < t0) pl.visible = false; else if (tc < t1) { pl.visible = true; pl.position.set(H.x, H.y - 2.07 + 0.015, H.z); } else { pl.visible = true; pl.position.set(M.x, yBase(M), M.z + pl.userData.loc.z); } });
      const carga = PL.some(([, , t0, t1]) => tc > t0 && tc < t1); balancin.visible = tc < 6.8; balancin.position.set(H.x, H.y - 1.45, H.z);
      // tabicas
      [M1, M2].forEach((M, mi) => { const t0 = mi ? 6.0 : 4.6; M.tabicas.forEach((m, i) => { const k = sm(rango(tc, t0 + i * 0.18, t0 + 0.5 + i * 0.18)), ab = sm(rango(tc, 16.0 + mi * 0.2, 16.5 + mi * 0.2)); m.position.copy(m.userData.dest).addScaledVector(m.userData.dir, (1 - k) * 1.4 + ab * 0.9); m.position.y += (1 - k) * 0.5; m.visible = tc > t0 - 0.2; }); });
      // lectura
      const kl = rango(tc, 6.8, 8.2); abanico.visible = kl > 0 && kl < 1; lect.position.x = lerp(-9, 3.5, kl); const leidas = kl >= 1 || tc > 8.2;
      [M1, M2].forEach(M => M.tags.forEach(tg => { tg.material.color.setRGB(0.34, 0.86, 0.9).multiplyScalar(leidas || (kl > 0 && Math.abs(lect.position.x - M.x) < 1.6) ? 3.6 : 1.2); }));
      // pieza: armado, hormigón, anclajes, etiquetas
      const pour = [[M1, 9.4, 11.4], [M2, 12.0, 13.6]];
      let pieza1 = new T.Vector3(M1.x, 0, M1.z), expl = 0;
      if (tc > 16.5 && tc < 21.2) { pieza1.set(H.x, H.y - 2.2 - (yBase(M1) + 0.18), H.z); } // cuelga del gancho
      if (tc > 17.4 && tc < 19.4) expl = sm(rango(tc, 17.5, 18.2)) * (1 - sm(rango(tc, 18.9, 19.4)));
      [M1, M2].forEach((M, mi) => { const [, p0, p1] = pour[mi], kh = sm(rango(tc, p0, p1)), o = M.o, enGancho = mi === 0 && tc > 16.5, fuera = mi === 0 && tc >= 21.2;
        const ox = enGancho ? pieza1.x - M.x : 0, oy = enGancho ? pieza1.y : 0, oz = enGancho ? pieza1.z - M.z : 0, e = mi === 0 ? expl : 0;
        M.planchas.forEach(pl => { if (tc > PL.find(q => q[0] === M && M.planchas[q[1]] === pl)[3]) pl.position.set(M.x + ox, yBase(M) + oy - e * 0.7, M.z + pl.userData.loc.z + oz); pl.visible = pl.visible && !fuera; });
        M.tags.forEach((tg, k) => { const pl = M.planchas[k]; tg.position.set(pl.position.x + 1.2, pl.position.y + 0.03 + e * 0.45, pl.position.z + 0.5); tg.visible = pl.visible && tc > PL.find(q => q[0] === M && M.planchas[q[1]] === pl)[2]; });
        M.losa.visible = kh > 0.001 && !fuera; const hh = Math.max(0.001, kh * o.canto); M.losa.scale.set(1, hh, 1); M.losa.position.set(M.x + ox, yBase(M) + 0.02 + hh / 2 + oy + e * 0.9, M.z + oz);
        if (M.malla) { const km = sm(rango(tc, 8.3, 9.1)); M.malla.visible = tc > 8.2 && !fuera && (kh < 0.98 || e > 0.05); M.malla.position.set(M.x + ox, yBase(M) + 0.02 + 0.06 + (1 - km) * 2.5 + oy + e * 0.4, M.z + oz); }
        M.anc.forEach(a => { a.visible = (mi === 0 ? tc > 8.8 : tc > 13.6) && !fuera; a.position.set(M.x + ox + a.userData.loc.x, yBase(M) + 0.02 + o.canto + 0.03 + oy + e * 0.9, M.z + oz + a.userData.loc.z); a.rotation.x = Math.PI / 2; });
        // vibrado
        const vib = tc > p0 && tc < p1 + 0.6 ? Math.sin(t * 90) * 0.004 : 0; M.G.position.y = vib; });
      // cubo de hormigón y chorro con fibra
      const conCubo = tc > 8.6 && tc < 14.5; cubo.visible = tc > 7.5 && tc < 15.5; cubo.position.copy(conCubo ? H : new T.Vector3(14, 4.0, 4.2)); if (conCubo) cubo.position.y = H.y;
      let vert = null; pour.forEach(([M, p0, p1]) => { if (tc > p0 && tc < p1) { const k = (tc - p0) / (p1 - p0); vert = { M, k }; } });
      if (vert) { const M = vert.M, sw = Math.sin(vert.k * Math.PI * 3); cubo.position.x = M.x + sw * (M.o.L / 2 - 0.4); cubo.position.z = M.z + Math.cos(vert.k * Math.PI * 1.5) * (M.o.A / 2 - 0.4); pg.mover(cubo.position.x, cubo.position.z - Z0, cubo.position.y); }
      fibraD.pintar(tc, { origen: [13.3, 4.5, 4.2], caja: [0.2, 0.05, 0.2], vel: [0.5, -0.5, 0], disp: [0.2, 0.2, 0.2], g: -9.81, vidaA: 0.35, vidaB: 0.45, densidad: tc > 8.1 && tc < 8.95 ? 1 : 0, tope: 3.5, escala: 0.06, giro: 10 });
      const yC = vert ? yBase(vert.M) + 0.02 + vert.M.o.canto * vert.k : 0;
      chorro.pintar(tc, { origen: [cubo.position.x, cubo.position.y - 2.2, cubo.position.z], caja: [0.2, 0.05, 0.2], vel: [0, -1.5, 0], disp: [0.25, 0.2, 0.25], g: -9.81, vidaA: 0.25, vidaB: 0.35, densidad: vert ? 1 : 0, tope: yC, escala: 0.06, giro: 4 });
      fibraC.pintar(tc, { origen: [cubo.position.x, cubo.position.y - 2.2, cubo.position.z], caja: [0.15, 0.05, 0.15], vel: [0, -1.5, 0], disp: [0.3, 0.2, 0.3], g: -9.81, vidaA: 0.25, vidaB: 0.35, densidad: vert ? 1 : 0, tope: yC, escala: 0.035, giro: 9 });
      // fratasado, curado bajo lona, vapor
      const fr = tc > 13.8 && tc < 15.2 ? M2 : tc > 11.6 && tc < 13.0 ? M1 : null; frat.visible = !!fr; if (fr) { frat.position.set(fr.x + Math.sin(t * 0.9) * (fr.o.L / 2 - 0.5), yBase(fr) + 0.02 + fr.o.canto + 0.01, fr.z + Math.cos(t * 0.7) * (fr.o.A / 2 - 0.4)); aspas.rotation.y = t * 12; }
      const kL = sm(rango(tc, 14.0, 14.5)) * (1 - sm(rango(tc, 15.7, 16.0))); lona.visible = kL > 0.01; lona.position.y = lerp(4, 1.35, kL);
      vapor.pintar(tc, { origen: [-3, 1.2, -2], caja: [10, 0.3, 3.4], vel: [0, 0.4, 0.2], disp: [0.2, 0.2, 0.2], g: 0.05, vidaA: 2.5, vidaB: 3.5, t0: 14, escala: 0.8, crece: 0.6, giro: 0.2, densidad: tc > 14 && tc < 16.2 ? 1 : 0 });
      // eslingas a los anclajes mientras cuelga la placa
      const pos = esl.geometry.attributes.position; esl.visible = tc > 16.4 && tc < 21.3; if (esl.visible) { let k = 0; M1.anc.forEach(a => { pos.setXYZ(k++, H.x, H.y - 0.5, H.z); pos.setXYZ(k++, a.position.x, a.position.y, a.position.z); }); pos.needsUpdate = true; }
      // pila J4 recibe la placa; iPath J2 a camión
      for (let i = 0; i < NJ * 2; i++) { const pila = i < NJ ? 0 : 1, k = i % NJ, x = pila ? -14 : -18.5, y = 0.12 + k * 0.13; dummy.position.set(x, y + 0.07, 6.5); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(pila && k > 2 ? 0.0001 : 1); dummy.updateMatrix(); j2L.setMatrixAt(i, dummy.matrix); dummy.position.y = y + 0.015; dummy.updateMatrix(); j2B.setMatrixAt(i, dummy.matrix); j2B.setColorAt(i, cB.set(PP[i % PP.length].hex)); }
      j2L.instanceMatrix.needsUpdate = j2B.instanceMatrix.needsUpdate = true; if (j2B.instanceColor) j2B.instanceColor.needsUpdate = true;
      const kc = rango(tc, 21.4, 24), xc = lerp(6, 48, sm(kc) * sm(kc)); cam.position.set(xc, 0, 12); cam.rodar(xc); arcoS.leer(Math.abs(xc - 34) < 6 ? 1 : 0);
      // operarios
      ops[0].position.set(M1.x - 2.4, 0, M1.z + 1.6); ops[0].rotation.y = -0.6; ops[0].pose(tc > 11.6 && tc < 13 ? 'mando' : 'senalar', t * 0.6);
      ops[1].position.set(M2.x + 2.2, 0, M2.z + 1.3); ops[1].rotation.y = Math.PI + 0.5; ops[1].pose(tc > 13.8 && tc < 15.2 ? 'mando' : 'pie', t * 0.6);
      ops[2].position.set(15.5, 0, -6.4); ops[2].rotation.y = Math.PI / 2; ops[2].pose('leer');
      const i = tramo(tc);
      const kpis = [{ l: 'Plancha base', v: '20 mm', c: 'PLASTICPeople · molde perdido', col: 'blanco' }, { l: 'Fibra de neumático', v: '40 kg/m³', c: 'acero recuperado · HA350 iPath', col: 'cian' },
        { l: 'Modelo material', v: `${IP.MODELO_M2.plasticoKg} kg/m²`, c: `plástico · ${IP.MODELO_M2.masaKg} kg/m² de masa (Aspe)`, col: 'lima' }, { l: 'Árido RCD', v: Math.round(aridoRCD * 100) + ' %', c: 'del árido grueso de i-Slab ◇', col: 'ambar' }];
      const pts = [];
      if (i === 0) pts.push({ p: new T.Vector3(SX, 1.4, SZ), t: 'Planchas etiquetadas', d: '3 × 1,5 m · RFID' });
      if (i === 1) pts.push({ p: new T.Vector3(M1.x, 1.6, M1.z), t: 'Mesa i-Slab J4', d: 'dos planchas como molde ◇' }, { p: new T.Vector3(M2.x, 1.4, M2.z), t: 'Mesa iPath J2', d: 'una plancha · 8 cm' });
      if (i === 2) pts.push({ p: new T.Vector3(lect.position.x, 7.2, -2), t: 'Lectora de nave', d: 'la pieza nace con nombre' });
      if (i === 4) pts.push({ p: cubo.position.clone().add(new T.Vector3(0, 0.4, 0)), t: 'Cubo', d: 'hormigón con fibra' });
      if (i === 3) pts.push({ p: new T.Vector3(11.2, 6.2, 4.2), t: 'Dosificador de fibra', d: 'acero de neumático reciclado' });
      if (i === 7) pts.push({ p: M1.losa.position.clone().add(new T.Vector3(0, 0.5, 0)), t: 'Losa con fibra de neumático', d: 'superficie iPath · sin malla' }, { p: M1.planchas[0].position.clone().add(new T.Vector3(0, -0.2, 0)), t: 'Planchas con nervios', d: '20 mm · etiquetas embebidas' });
      if (i === 8) pts.push({ p: new T.Vector3(18.4, 2.0, ZS), t: 'Pila J4', d: 'acopio por formato' });
      if (i === 9) pts.push({ p: new T.Vector3(34, 5.4, 12), t: 'Arco lector', d: 'salida identificada' });
      return { K: K0, amb: ['taller', 'taller', 0], rs: 20, h: { ceja: 'i-Slab · iPath · prefabricado', titulo: 'La plancha es el molde.', chips: CHIPS, chip: i, sub: TX[i][0], texto: TX[i][1], ev: TX[i][2], kpis, puntos: pts, fuente: 'Proceso según el prefabricador del Puerto (CUEVA) · iPath: catálogo y Aspe v21' } };
    }
    return { g, actualizar };
  };
})(window);
