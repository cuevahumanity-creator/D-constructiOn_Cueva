/* D-constructiOn · tráiler · PLASTICPeople: de escama a tablero con prensas multiplatos (CC 4.0).
   Referencia: la línea de tableros del gemelo del Puerto (CUEVA, mundo «planta»: marcos con etiqueta, preparadora que
   esparce la escama de la fórmula, prensa caliente y enfriadora multiplatos, transfer de pistones entre las dos, desmolde,
   corte de cantos y manipulador de vacío). CC 4.0: la línea va a 1,2 m del suelo y las bandejas SUBEN: el paquete empieza
   abajo con el hueco superior a cota de rodillos y sube un hueco por marco. Cada prensa tiene diez huecos ◇ (la referencia, cinco).
   Tiempo comprimido: un ciclo de prensa son segundos ◇. Formato y espesores del tablero: catálogo PLASTICPeople (dato). */
(function (root) {
  'use strict';
  const T = root.THREE, TR = root.TRAILER, FX = TR.fx, OB = TR.obj, K = TR.kit;
  const { cl, sm, lerp, rango, caja, cil } = K;

  TR.tablero = function (ctx) {
    const Mt = K.mats(), Dm = K.matsD(), V = TR.ctx.V, g = new T.Group(); g.visible = false; ctx.escena.add(g); const dummy = new T.Object3D();
    const PP = ((root.CC && root.CC.pp && root.CC.pp.TABLEROS) || []).length ? root.CC.pp.TABLEROS : [{ id: 'SPA-BL', hex: '#2f5f9e' }];
    caja(76, 0.2, 44, K.mS(0xffffff, { roughness: 0.6, metalness: 0.05, map: OB.tex.hormigon(8) }), 0, -0.1, -2, g);
    const nave = K.nave(60, 24, 10.5, g, {}); nave.position.set(0, 0, -4);
    { const p = K.panelLED(12, 1.2, 1024); p.escribir(['PLASTICPeople · LÍNEA DE TABLERO', 'escama → tablero 2.400 × 1.200'], '#c6f432'); p.position.set(-10, 9.6, 8.1); g.add(p); }
    const yR = 1.2, PX = -17, HX = -4.2, CX = 2.6, EX0 = 4.6, DX = 10.8, TXs = 13.4, MX = 16.2, VEL = 9;
    const BL = 2.4, BA = 1.2, FL = 2.62, FA = 1.42, FH = 0.05; // tablero y marco
    // ---------- rodillos elevados (bancadas, rodillos instanciados que giran con lo que pasa) ----------
    const tramos = [[PX - 3.2, PX + 1.6], [PX + 1.6, HX - 1.9], [CX + 1.9, DX + 1.4], [DX + 1.4, MX + 1.0]];
    const nRod = tramos.reduce((a, [x0, x1]) => a + Math.floor((x1 - x0) / 0.3), 0), rods = new T.InstancedMesh(new T.CylinderGeometry(0.045, 0.045, 1.6, 10), Mt.inox, nRod); g.add(rods); let kr = 0;
    tramos.forEach(([x0, x1]) => { for (let x = x0 + 0.15; x < x1; x += 0.3) { dummy.position.set(x, yR - 0.05, 0); dummy.rotation.set(Math.PI / 2, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); rods.setMatrixAt(kr++, dummy.matrix); }
      [-1, 1].forEach(s => caja(x1 - x0, 0.16, 0.08, Mt.gris, (x0 + x1) / 2, yR - 0.12, s * 0.84, g)); for (let x = x0 + 0.4; x < x1; x += 2.2) [-1, 1].forEach(s => caja(0.12, yR - 0.2, 0.12, Mt.gris, x, (yR - 0.2) / 2, s * 0.8, g)); });
    rods.count = kr;
    // retorno de marcos vacíos (cota baja, al lado de la línea)
    const ZR = 2.5, YRET = 0.55; caja(DX + 1.8 - (PX - 3), 0.12, 1.5, Mt.gris, (DX + 1.8 + PX - 3) / 2, YRET - 0.1, ZR, g); for (let x = PX - 2.6; x < DX + 1.6; x += 2.5) [-1, 1].forEach(s => caja(0.1, YRET - 0.15, 0.1, Mt.gris, x, (YRET - 0.15) / 2, ZR + s * 0.7, g));
    [PX - 3.0, DX + 1.4].forEach(x => { [-1, 1].forEach(s => caja(0.18, yR + 0.4, 0.18, Mt.amarillo, x, (yR + 0.4) / 2, s * 0.95 + (x > 0 ? ZR / 2 : ZR / 2), g)); }); // elevadores de marcos
    // ---------- entreplanta de operación ----------
    // (CC 4.0) línea a 1,2 m: se opera desde el suelo, sin entreplanta
    // ---------- big-bags de escama por color y tornillo que alimenta la preparadora ----------
    const colores = PP.slice(0, 6).map(t => t.hex);
    colores.forEach((c, k) => { const b = new T.Group(); b.position.set(-28 + (k % 3) * 1.7, 0, -6 + Math.floor(k / 3) * 1.8); g.add(b); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, z]) => caja(0.08, 2.6, 0.08, Mt.amarillo, a * 0.7, 1.3, z * 0.7, b)); const s = new T.Mesh(OB.bigbag(), K.mS(c, { roughness: 0.85 })); s.position.y = 1.0; s.castShadow = true; b.add(s); });
    const tornillo = K.cinta([-24.5, 0.6, -5.1], [PX - 0.4, yR + 2.2, -0.2], 0.4, g, { color: Mt.azul }); K.motor(g, -24.5, 0.6, -5.8, 0, 0.9);
    // ---------- preparadora: pórtico con tolva dosificadora que recorre el marco ----------
    const prep = new T.Group(); prep.position.set(PX, 0, 0); g.add(prep); [-1, 1].forEach(sx => [-1, 1].forEach(sz => caja(0.18, yR + 2.4, 0.18, Mt.amarillo, sx * 1.7, (yR + 2.4) / 2, sz * 1.1, prep))); [-1, 1].forEach(sz => caja(3.6, 0.2, 0.2, Mt.amarillo, 0, yR + 2.4, sz * 1.1, prep));
    const carroP = new T.Group(); prep.add(carroP); caja(0.5, 0.3, 2.4, Mt.amarillo, 0, yR + 2.5, 0, carroP); const tolP = K.tolva([0.12, 0.65], [0.4, 0.8], 0.9, K.mS(0xc9d0d6, { side: T.DoubleSide, metalness: 0.7, roughness: 0.3 })); tolP.position.set(0, yR + 1.2, 0); carroP.add(tolP); K.armario(prep, -2.4, 0, -1.5, Math.PI / 2, 0.6, 1.5);
    const lluvia = FX.emisor({ n: 700, geo: FX.geoEscama(), colores, semilla: 101 }); g.add(lluvia);
    // ---------- prensas multiplatos de diez huecos ----------
    const PC = K.prensaMulti(g, { n: 10, yR, frio: false }); PC.position.x = HX; const PF = K.prensaMulti(g, { n: 10, yR, frio: true }); PF.position.x = CX;
    const panC = K.panelLED(2.4, 0.9, 384), panF = K.panelLED(2.4, 0.9, 384); panC.position.set(HX, PC.yAlto + 1.3, 1.1); panF.position.set(CX, PF.yAlto + 1.3, 1.1); g.add(panC, panF);
    // transfer de diez brazos entre la caliente y la fría
    const TRX = (HX + CX) / 2, trans = new T.Group(); g.add(trans); [-1, 1].forEach(s => { caja(0.16, PC.yAlto, 0.16, Mt.gris, TRX, PC.yAlto / 2, s * 1.35, g); caja(CX - HX + 1, 0.14, 0.14, Mt.gris, TRX, PC.yAlto - 0.2, s * 1.35, g); });
    const brazos = []; for (let i = 0; i < 10; i++) { const b = new T.Group(); trans.add(b); [-1, 1].forEach(s => caja(1.4, 0.025, 0.04, Mt.acero, -0.7, 0, s * 1.25, b)); caja(0.04, 0.025, 2.5, Mt.acero, -1.4, 0, 0, b); brazos.push(b); }
    // ---------- marcos y tableros (20: dos lotes de diez) ----------
    const SEQ = PP.map(t => t.id);
    const mats = SEQ.map(id => { const m = V.matPP(id), c = m.clone(); c.emissive = new T.Color(0xff4a10); c.emissiveIntensity = 0; return { frio: m, cal: c }; });
    const lecho = SEQ.map((id, k) => { const tt = PP[k], tonos = [tt.hex].concat(tt.tonos || []); const tx = FX.canvas('lecho-' + id, 256, (x, n) => { const R = FX.rng(k + 3); x.fillStyle = tonos[0]; x.fillRect(0, 0, n, n); for (let i = 0; i < 900; i++) { x.fillStyle = tonos[Math.floor(R() * tonos.length)]; x.globalAlpha = 0.6 + R() * 0.4; const s2 = 3 + R() * 9; x.save(); x.translate(R() * n, R() * n); x.rotate(R() * 6); x.fillRect(-s2 / 2, -s2 / 4, s2, s2 / 2); x.restore(); } x.globalAlpha = 1; }, 1).clone(); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(3, 1.5); tx.needsUpdate = true; return K.mS(0xffffff, { map: tx, roughness: 0.95 }); });
    const geoMarco = (() => { const gs = [new T.BoxGeometry(FL, 0.012, FA).translate(0, 0.006, 0)]; [-1, 1].forEach(s => { gs.push(new T.BoxGeometry(FL, FH, 0.06).translate(0, FH / 2, s * (FA / 2 - 0.03))); gs.push(new T.BoxGeometry(0.06, FH, FA).translate(s * (FL / 2 - 0.03), FH / 2, 0)); }); return T.mergeGeometries(gs.map(x => x.toNonIndexed())); })();
    const NM = 20, marcos = new T.InstancedMesh(geoMarco, K.mS(0x8a96a3, { roughness: 0.4, metalness: 0.75 }), NM); marcos.castShadow = true; marcos.frustumCulled = false; g.add(marcos);
    const tags = new T.InstancedMesh(new T.BoxGeometry(0.12, 0.03, 0.06), K.brillo(0x56dce6, 2.2), NM); tags.frustumCulled = false; g.add(tags);
    const tabs = []; for (let i = 0; i < NM; i++) { const m = new T.Mesh(new T.BoxGeometry(BL, 1, BA), lecho[i % SEQ.length]); m.castShadow = true; g.add(m); tabs.push(m); }
    // ---------- desmolde (ventosas), sierra de cantos, manipulador de vacío y pila ----------
    const desm = new T.Group(); desm.position.set(DX, 0, 0); g.add(desm); [-1, 1].forEach(s => caja(0.16, yR + 2.0, 0.16, Mt.naranja, 0, (yR + 2.0) / 2, s * 1.2, desm)); caja(0.3, 0.25, 2.6, Mt.naranja, 0, yR + 2.0, 0, desm);
    const vent = new T.Group(); desm.add(vent); caja(2.2, 0.08, 1.0, Mt.amarillo, 0, 0, 0, vent); [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35], [0, 0]].forEach(([x, z]) => cil(0.09, 0.09, 0.06, Mt.goma, x, -0.07, z, vent, 10));
    const sierraG = new T.Group(); sierraG.position.set(TXs, 0, 0); g.add(sierraG); [-1, 1].forEach(s => caja(0.16, yR + 1.6, 0.16, Mt.blanco, 0, (yR + 1.6) / 2, s * 1.2, sierraG)); caja(0.3, 0.25, 2.6, Mt.blanco, 0, yR + 1.6, 0, sierraG); const cabS = new T.Group(); sierraG.add(cabS); caja(0.28, 0.45, 0.28, Mt.naranja, 0, yR + 1.2, 0, cabS); const disco = cil(0.16, 0.16, 0.01, Mt.inox, 0, yR + 0.95, 0, cabS, 20); disco.rotation.x = Math.PI / 2;
    const virutas = FX.emisor({ n: 300, geo: FX.geoEscama(), colores, semilla: 102 }); g.add(virutas);
    const man = new T.Group(); man.position.set(MX, 0, -2.0); g.add(man); cil(0.18, 0.22, yR + 2.2, Mt.amarillo, 0, (yR + 2.2) / 2, 0, man, 14); const brazoM = new T.Group(); brazoM.position.y = yR + 2.0; man.add(brazoM); caja(0.25, 0.25, 2.6, Mt.amarillo, 0, 0, 1.0, brazoM);
    const ventM = new T.Group(); g.add(ventM); caja(2.0, 0.08, 0.9, Mt.amarillo, 0, 0, 0, ventM); [[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]].forEach(([x, z]) => cil(0.08, 0.08, 0.05, Mt.goma, x, -0.06, z, ventM, 10)); const cabM = cil(0.015, 0.015, 1, Dm.cable, 0, 0, 0, g, 5);
    const palet = caja(2.6, 0.14, 1.4, Mt.madera, MX, 0.07, -4.0, g); const NP = 40, pila = new T.InstancedMesh(new T.BoxGeometry(BL, 0.012, BA), K.mS(0xffffff, { roughness: 0.6 }), NP); pila.castShadow = true; g.add(pila);
    { const c = new T.Color(); for (let i = 0; i < NP; i++) { c.set(PP[i % PP.length].hex); pila.setColorAt(i, c); } }
    const arco = K.arcoRFID(g, MX - 1.6, yR - 0.2, 0, Math.PI / 2, 2.2, 1.6);
    const muestras = new T.Group(); muestras.position.set(22, 0, -9); g.add(muestras); PP.slice(0, 12).forEach((tt, k) => { const m = new T.Mesh(new T.BoxGeometry(1.0, 1.0, 0.02), V.matPP(tt.id)); m.position.set((k % 4) * 1.1, 1.0 + Math.floor(k / 4) * 1.1, 0); m.castShadow = true; muestras.add(m); });
    { const p = K.panelLED(4.4, 0.7, 640); p.escribir(['Muestrario PLASTICPeople', '2.400 × 1.200 · 1.000 × 1.000'], '#c6f432'); p.position.set(23.6, 4.4, -9); g.add(p); }
    const ops = [0, 1, 2].map(i => { const o = K.operario(i === 1 ? 0xc6f432 : 0xf59e0b); g.add(o); return o; }); const lector = K.lectorMano(); ops[2].add(lector); lector.position.set(0.35, 1.15, -0.25);
    [prep, PC, PF, desm, sierraG, man].forEach(o => K.bim(o));

    // ---------- guion: dos lotes de diez marcos (A se prensa, enfría y sale; B entra en la caliente) ----------
    const P0 = 0.75, FILL = 0.4, IN = (HX - PX) / VEL; // periodo de marco, llenado, viaje a la prensa
    const LOTE = [0.6, 15.4].map(F0 => { const F = [...Array(10)].map((_, j) => F0 + j * P0), E = F.map(f => f + FILL + IN); return { F, E, e9: E[9], cierre0: E[9] + 0.9, cierre1: E[9] + 1.3, abre0: E[9] + 4.8, abre1: E[9] + 5.2 }; });
    const A = LOTE[0], B = LOTE[1], TR0 = A.abre1 + 0.1, TR1 = TR0 + 1.1, FC0 = TR1 + 0.2, FC1 = FC0 + 0.4, FA0 = FC1 + 2.4, FA1 = FA0 + 0.3, FD1 = FA1 + 0.7, U0 = FD1 + 0.1, UP = 0.4;
    const DLC = PC.dAbajo, DLF = PF.dAbajo; // paquete abajo: hueco superior a cota de rodillos
    const Ui = (j) => U0 + j * UP;
    function paqueteCaliente(t) { // d y cierre de la caliente: carga subiendo (hueco 9 → 0), cierra, abre, transfer y vuelve abajo
      const L = t < TR1 ? A : B; let d = 0, c = 0;
      if (L === B && t < B.E[0] - 0.25) d = lerp(0, DLC, sm(cl((t - TR1 - 0.05) / 0.8)));
      else if (t < L.E[0] - 0.25) d = DLC;
      else if (t < L.e9 + 0.2) { let j = 0; while (j < 9 && t > L.E[j] + 0.1) j++; const dj = PC.dCarga(9 - j), dp = j ? PC.dCarga(10 - j) : DLC, t0 = j ? L.E[j - 1] + 0.1 : L.E[0] - 0.6; d = lerp(dp, dj, sm(cl((t - t0) / Math.max(0.05, L.E[j] - 0.25 - t0)))); }
      else { d = 0; c = t < L.cierre0 ? 0 : t < L.cierre1 ? sm((t - L.cierre0) / 0.4) : t < L.abre0 ? 1 : 1 - sm(cl((t - L.abre0) / 0.4)); }
      return { d, c, calor: t > L.cierre1 && t < L.abre0 ? 1 : t > L.cierre0 && t < L.abre1 ? 0.5 : 0.15 };
    }
    function paqueteFrio(t) { let d = 0, c = 0; // recibe a cota (hueco 0 arriba), cierra, abre, baja y descarga subiendo (hueco 9 → 0)
      if (t > FC0 && t < FA1) c = t < FC1 ? sm((t - FC0) / 0.4) : t < FA0 ? 1 : 1 - sm((t - FA0) / 0.3);
      if (t > FA1) d = lerp(0, DLF, sm(cl((t - FA1) / (FD1 - FA1))));
      if (t > U0 - 0.2) { let k = 0; while (k < 9 && t > Ui(k) + 0.05) k++; const dk = PF.dCarga(9 - k), dp = k ? PF.dCarga(10 - k) : DLF, t0 = k ? Ui(k - 1) + 0.05 : U0 - 0.25; d = lerp(dp, dk, sm(cl((t - t0) / Math.max(0.05, Ui(k) - 0.2 - t0)))); }
      return { d, c, frio: t > FC1 && t < FA0 ? 1 : 0.2 }; }
    // estado de un marco b (0 lote A, 1 lote B), j: posición del marco y del tablero, estado del material
    const pm = new T.Vector3();
    function marco(b, j, t, pc, pf) {
      const L = LOTE[b], F = L.F[j], E = L.E[j], i = 9 - j; let x, y = yR, z = 0, vis = t > F - 0.3, est = 'lecho', lleno = 0, tabla = null;
      if (t < F) { x = lerp(PX - 2.8, PX, sm(cl((t - (F - 0.3)) / 0.3))); }
      else if (t < F + FILL) { x = PX; lleno = (t - F) / FILL; }
      else if (t < E) { x = lerp(PX, HX, (t - F - FILL) / IN); lleno = 1; }
      else if (b === 1 || t < TR0) { x = HX; y = PC.yTabla(i, pc.d, pc.c); lleno = 1; if (t > L.cierre1) est = t < L.abre0 ? 'caliente' : 'templado'; }
      else if (t < TR1) { x = lerp(HX, CX, sm((t - TR0) / (TR1 - TR0))); y = PC.yTabla(i, 0, 0); lleno = 1; est = 'templado'; }
      else if (t < Ui(j)) { x = CX; y = PF.yTabla(i, pf.d, pf.c); lleno = 1; est = t > FA0 ? 'frio' : 'templado'; }
      else { const s = (t - Ui(j)) * VEL; lleno = 1; est = 'frio'; x = CX + s; // sale a rodillos; en el desmolde el tablero sube y el marco baja al retorno
        if (x >= DX) { const ta = Ui(j) + (DX - CX) / VEL, td = t - ta; tabla = { td };
          if (td < 0.25) { x = DX; } else { const r = (td - 0.25); y = lerp(yR, YRET, sm(cl(r / 0.3))); z = lerp(0, ZR, sm(cl((r - 0.1) / 0.3))); x = DX + 0.6 * sm(cl(r / 0.3)) - Math.max(0, r - 0.45) * VEL; if (x < PX - 3) vis = false; } } }
      return { x, y, z, vis, est, lleno, tabla }; }
    function tableroDesde(st, j, t) { // tras el desmolde: ventosa → sierra → manipulador → pila
      const td = st.tabla.td; let x = DX, y = yR + 0.012, z = 0, ry = 0, vis = true, enPila = false;
      if (td < 0.25) { y = yR + 0.012 + sm(td / 0.25) * 0.35; }
      else if (td < 0.25 + 0.3) { y = yR + 0.36 - sm((td - 0.25) / 0.3) * 0.35; x = DX; }
      else if (td < 0.55 + (TXs - DX) / VEL) x = DX + (td - 0.55) * VEL;
      else if (td < 0.55 + (TXs - DX) / VEL + 0.12) x = TXs;
      else { const t2 = td - 0.67 - (TXs - DX) / VEL; x = Math.min(MX, TXs + t2 * VEL); if (x >= MX) { const t3 = t2 - (MX - TXs) / VEL; if (t3 > 0.35) enPila = true; else { const k = sm(t3 / 0.35), a = -k * Math.PI; ry = 0; x = MX - Math.sin(a) * 0; const r = 2.0; x = MX; z = lerp(0, -4.0, k); y = lerp(yR + 0.012, 0.16, k) + Math.sin(k * Math.PI) * 0.6; } } }
      return { x, y, z, ry, vis, enPila }; }
    const K0 = [[0, -27, 8, 15, -13, 1.2, 0], [0.1, -21, 3.4, 5.4, -16.5, 1.5, 0], [0.24, -9.0, 2.9, 6.6, -4.4, 1.5, 0], [0.4, -2.8, 2.4, 5.2, -4.2, 1.5, 0], [0.56, 0.8, 2.6, 5.8, -0.6, 1.6, 0], [0.72, 5.4, 2.9, 6.8, 3.0, 1.4, 0], [0.86, 13.5, 3.6, 7.0, 14.0, 0.9, -1.4], [1, 0, 10, 21, -3, 1.2, 0]];
    const CHIPS = ['Escama', 'Preparadora', 'Caliente · 10 huecos', 'Transfer', 'Fría · 10 huecos', 'Desmolde y cantos', 'Pila y pasaporte'];
    const tramo = (tc) => tc < 1.0 ? 0 : tc < 6 ? 1 : tc < A.abre1 ? 2 : tc < TR1 ? 3 : tc < FA1 ? 4 : tc < U0 + 2.4 ? 5 : 6;
    const TX = [['Escama por colores', 'Llega del centro de gestión en big-bag, separada por color y polímero; un tornillo la sube a la preparadora. El color del tablero sale del residuo ◇.', 'hip'],
      ['Preparadora y marco con etiqueta', 'Cada tablero nace en un marco con su etiqueta: el pórtico esparce la fórmula de escama a lo largo del marco y los rodillos lo llevan a la prensa.', 'hip'],
      ['Prensa caliente de diez huecos', 'Línea a 1,2 m del suelo, como el gemelo. El paquete empieza abajo y sube un hueco por cada marco que entra a la altura de los rodillos; con los diez cargados sigue subiendo y cierra contra la corona: diez tableros a la vez. Temperatura y tiempo: ilustrativos ◇.', 'hip'],
      ['Transfer de diez brazos', 'Los diez marcos pasan juntos de la caliente a la fría, cada uno a su hueco.', 'hip'],
      ['Prensa fría de diez huecos', 'Enfriado bajo presión para que el tablero no alabee; después el paquete baja y suelta los marcos uno a uno, subiendo hueco a hueco.', 'hip'],
      ['Desmolde y corte de cantos', 'Las ventosas levantan el tablero, el marco baja al retorno y vuelve a la preparadora; la sierra escuadra los cantos y el recorte vuelve a escama ◇.', 'hip'],
      ['Pila con pasaporte', 'El arco lee la etiqueta y el manipulador de vacío apila. Formatos 2.400 × 1.200 y 1.000 × 1.000 mm en 6, 12 y 20 mm; 5,7, 11,4 y 19 kg/m².', 'doc']];
    let panPrev = '';
    function actualizar(u, t) {
      g.visible = true; const tc = u * 24, pc = paqueteCaliente(tc), pf = paqueteFrio(tc); PC.pose(pc.d, pc.c); PF.pose(pf.d, pf.c); PC.calor(pc.calor); PF.calor(pf.frio);
      // transfer: los brazos entran en la caliente, arrastran los diez marcos a la fría y vuelven
      const kt = tc < TR0 - 0.3 ? 0 : tc < TR0 ? sm((tc - TR0 + 0.3) / 0.3) * -1 : tc < TR1 ? -1 + sm((tc - TR0) / (TR1 - TR0)) * 2 : tc < TR1 + 0.4 ? 1 - sm((tc - TR1) / 0.4) : 0;
      brazos.forEach((b, i) => { b.position.set(TRX + kt * (CX - HX) / 2 + (kt < 0 ? 0 : 0) + 1.4, PC.yTabla(9 - i, 0, 0) + 0.06, 0); b.visible = tc > TR0 - 0.4 && tc < TR1 + 0.5; });
      // marcos y tableros
      let enPila = 0, nCal = 0, nFri = 0;
      for (let b = 0; b < 2; b++) for (let j = 0; j < 10; j++) { const k = b * 10 + j, st = marco(b, j, tc, pc, pf), M = tabs[k], id = (b * 10 + j) % SEQ.length;
        dummy.position.set(st.x, st.y, st.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(st.vis ? 1 : 0.0001); dummy.updateMatrix(); marcos.setMatrixAt(k, dummy.matrix);
        dummy.position.set(st.x + FL / 2 - 0.12, st.y + FH + 0.012, st.z + FA / 2 - 0.08); dummy.updateMatrix(); tags.setMatrixAt(k, dummy.matrix);
        if (st.vis && st.x === HX) nCal++; if (st.vis && st.x === CX) nFri++;
        if (st.tabla) { const tb = tableroDesde(st, j, tc); if (tb.enPila) { enPila++; M.visible = false; } else { M.visible = true; M.position.set(tb.x, tb.y + 0.006, tb.z); M.scale.set(1, 0.012, 1); M.rotation.set(0, tb.ry, 0); M.material = mats[id].frio; } }
        else { M.visible = st.vis && st.lleno > 0.001; const esp = st.est === 'lecho' ? 0.05 * Math.max(0.05, st.lleno) : 0.012; M.scale.set(st.est === 'lecho' ? Math.max(0.05, st.lleno) : 1, esp, 1); M.position.set(st.x - (st.est === 'lecho' ? (1 - st.lleno) * BL / 2 : 0), st.y + 0.012 + esp / 2, st.z);
          M.material = st.est === 'lecho' ? lecho[id] : st.est === 'frio' ? mats[id].frio : mats[id].cal; if (st.est !== 'lecho' && st.est !== 'frio') mats[id].cal.emissiveIntensity = st.est === 'caliente' ? 0.55 : 0.18; } }
      marcos.instanceMatrix.needsUpdate = tags.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < NP; i++) { dummy.position.set(MX, 0.14 + 0.006 + i * 0.013, -4.0); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(i < 6 + enPila ? 1 : 0.0001); dummy.updateMatrix(); pila.setMatrixAt(i, dummy.matrix); } pila.instanceMatrix.needsUpdate = true;
      // preparadora: pórtico y lluvia de escama sobre el marco que se llena
      const lot = tc < B.F[0] - 0.4 ? A : B; let jf = -1; lot.F.forEach((F, j) => { if (tc > F && tc < F + FILL) jf = j; }); const kf = jf >= 0 ? (tc - lot.F[jf]) / FILL : 0;
      carroP.position.x = jf >= 0 ? lerp(-1.2, 1.2, kf) : -1.4; lluvia.pintar(tc, { origen: [PX + carroP.position.x, yR + 1.1, 0], caja: [0.12, 0.05, 1.2], vel: [0, -1.2, 0], disp: [0.15, 0.2, 0.15], g: -9.81, vidaA: 0.25, vidaB: 0.35, densidad: jf >= 0 ? 1 : 0, tope: yR + 0.06, escala: 0.04, giro: 6 }); tornillo.mover(t, 0.6);
      // desmolde, sierra, manipulador
      let ocupado = null; for (let j = 0; j < 10; j++) { const st = marco(0, j, tc, pc, pf); if (st.tabla && st.tabla.td < 0.55) ocupado = st.tabla.td; }
      vent.position.y = yR + 1.6 - (ocupado != null ? (ocupado < 0.1 ? sm(ocupado / 0.1) : ocupado < 0.25 ? 1 - (ocupado - 0.1) / 0.15 * 0.25 : 0.75) * 1.5 : 0);
      let corte = -1; for (let j = 0; j < 10; j++) { const st = marco(0, j, tc, pc, pf); if (st.tabla) { const td = st.tabla.td, a0 = 0.55 + (TXs - DX) / VEL; if (td > a0 && td < a0 + 0.12) corte = (td - a0) / 0.12; } }
      cabS.position.z = corte >= 0 ? lerp(-0.62, 0.62, corte) : -1.0; disco.rotation.y = t * 60; virutas.pintar(tc, { origen: [TXs, yR + 0.1, cabS.position.z], caja: [0.05, 0.05, 0.1], vel: [0, 1.2, 0], disp: [1.2, 0.6, 1.2], g: -9.81, vidaA: 0.4, vidaB: 0.6, densidad: corte >= 0 ? 1 : 0, tope: 0.1, escala: 0.02, giro: 9 });
      let km = 0; for (let j = 0; j < 10; j++) { const st = marco(0, j, tc, pc, pf); if (st.tabla) { const t3 = st.tabla.td - 0.67 - (TXs - DX) / VEL - (MX - TXs) / VEL; if (t3 > 0 && t3 < 0.4) km = t3 < 0.35 ? sm(t3 / 0.35) : 1 - (t3 - 0.35) / 0.05; } }
      brazoM.rotation.y = 0; const zv = lerp(0, -4.0, km), yv = lerp(yR + 0.1, 0.3 + (6 + enPila) * 0.013, km) + Math.sin(km * Math.PI) * 0.6;
      brazoM.position.y = yR + 2.0; brazoM.children[0].scale.z = 1; brazoM.children[0].position.z = 2.0 + (zv + 2.0) / 2 - 1.0; ventM.position.set(MX, yv + 0.08, zv); K.entre(cabM, new T.Vector3(MX, yv + 0.1, zv), new T.Vector3(MX, yR + 1.9, zv));
      arco.leer(km > 0.05 && km < 0.6 ? 1 : 0);
      // paneles de las prensas
      const txt = [pc.c > 0.9 ? 'CALIENTE · PRENSANDO' : pc.d < -0.01 ? 'CALIENTE · CARGANDO' : 'CALIENTE · ABIERTA', `${Math.min(10, nCal)} / 10 huecos`, 'ciclo ilustrativo ◇', '|', pf.c > 0.9 ? 'FRÍA · ENFRIANDO' : pf.d < -0.01 ? 'FRÍA · DESCARGANDO' : 'FRÍA · ABIERTA', `${Math.min(10, nFri)} / 10 huecos`, 'ciclo ilustrativo ◇'].join('#');
      if (txt !== panPrev) { const [a, b2] = txt.split('#|#'); panC.escribir(a.split('#'), '#ff8a4a'); panF.escribir(b2.split('#'), '#6fb8ff'); panPrev = txt; }
      // operarios
      ops[0].position.set(PX - 0.2, 0, -1.9); ops[0].rotation.y = Math.PI / 2; ops[0].pose(jf >= 0 ? 'mando' : 'pie', t * 0.8);
      ops[1].position.set(DX + 0.6, 0, -2.0); ops[1].rotation.y = Math.PI / 2; ops[1].pose('senalar');
      ops[2].position.set(MX + 1.6, 0, -4.4); ops[2].rotation.y = Math.PI; ops[2].pose('leer');
      const i = tramo(tc);
      const kpis = [{ l: 'Formato', v: '2.400 × 1.200', c: 'y 1.000 × 1.000 mm · catálogo', col: 'blanco' }, { l: 'Huecos por prensa', v: '10', c: 'caliente y fría · disposición ◇', col: 'cian' },
        { l: 'Tableros en prensa', v: String(Math.min(20, nCal + nFri)), c: 'a la vez, en las dos prensas', col: 'lima' }, { l: 'Tableros en pila', v: String(6 + enPila), c: 'tiempo comprimido ◇', col: 'ambar' }];
      const pts = [];
      if (i === 1) pts.push({ p: new T.Vector3(PX, yR + 2.8, 0), t: 'Preparadora', d: 'Fórmula de escama por marco' }, { p: new T.Vector3(PX + FL / 2, yR + 0.3, FA / 2), t: 'Etiqueta del marco', d: 'El tablero tiene identidad antes de existir' });
      if (i === 2) pts.push({ p: new T.Vector3(HX, PC.yAlto + 0.8, 0), t: 'Prensa caliente', d: '10 huecos · el paquete sube hueco a hueco' });
      if (i === 3) pts.push({ p: new T.Vector3(TRX, PC.yAlto, 0), t: 'Transfer', d: 'Diez brazos, diez marcos' });
      if (i === 4) pts.push({ p: new T.Vector3(CX, PF.yAlto + 0.8, 0), t: 'Prensa fría', d: 'Enfría bajo presión' });
      if (i === 5) pts.push({ p: new T.Vector3(DX, yR + 2.4, 0), t: 'Desmolde', d: 'Ventosas · el marco vuelve' }, { p: new T.Vector3(TXs, yR + 2.0, 0), t: 'Sierra de cantos', d: 'Recorte → escama ◇' });
      if (i === 6) pts.push({ p: new T.Vector3(MX - 1.6, yR + 1.8, 0), t: 'Arco RFID', d: 'Alta del tablero con su lote' });
      return { K: K0, amb: ['taller', 'taller', 0], rs: 18, h: { ceja: 'PLASTICPeople · tablero', titulo: 'Diez tableros por prensa.', chips: CHIPS, chip: i, sub: TX[i][0], texto: TX[i][1], ev: TX[i][2], kpis, puntos: pts, fuente: 'Proceso según el gemelo del Puerto (CUEVA) · huecos y tiempos ◇' } };
    }
    return { g, actualizar };
  };
})(window);
