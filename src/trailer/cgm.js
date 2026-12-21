/* D-constructiOn · tráiler · centro de gestión de residuos (CC 3.7: maniobras sin pilares, trómel sobre su eje, línea de palas · CC 4.0: RCD, hormigón y hub).
   Todo llega en bruto y sale en formato de fábrica. Proceso tipo gestor autorizado (operación del piloto CUEVA Waste
   Manager con CGM ◇): báscula con arco RFID y documento de identificación por código LER → playa de descarga con dos
   camiones que vuelcan por física (RCD mixto y plástico mixto; sólidos rígidos horneados al cargar, en el marco del
   camión parado) → pulpo con cinemática de dos segmentos que alimenta la tolva → alimentador de placas → trómel → separador
   magnético (overband) → separador óptico NIR con soplado → cabina de triaje manual → búnkeres por fracción → prensa
   embaladora (balas por polímero) → línea de granza (triturado, lavado, extrusión, filtro, corte en cabeza) → planta de RCD en
   dos etapas en circuito cerrado y planta de hormigón al lado (CC 4.0) → hub integral: PLASTICPeople, PLAEX e i-Slab · iPath
   pegados al gestor y servidos por vehículos (CC 4.1: camión, plataforma autónoma, volquete y hormigonera; sin cintas entre naves).
   Porcentajes, masas y tiempos ilustrativos ◇; códigos LER y operaciones R según la normativa citada (dato documentado). */
(function (root) {
  'use strict';
  const T = root.THREE, TR = root.TRAILER, FX = TR.fx, OB = TR.obj, FIS = TR.fisica, K = TR.kit;
  const { cl, sm, lerp, rango, caja, cil } = K;

  // ---------- ruta de vehículo: polilínea muestreada con rumbo; marcha atrás = morro opuesto al avance ----------
  function ruta(tramos) { // tramos: [{recta:[x0,z0,x1,z1]} | {arco:[cx,cz,r,a0,a1]}, atras]
    const P = []; tramos.forEach(([tr, atras]) => { const n = tr.recta ? 12 : 28; for (let i = 0; i <= n; i++) { const k = i / n; let x, z; if (tr.recta) { const [x0, z0, x1, z1] = tr.recta; x = lerp(x0, x1, k); z = lerp(z0, z1, k); } else { const [cx, cz, r, a0, a1] = tr.arco, a = lerp(a0, a1, k); x = cx + Math.cos(a) * r; z = cz + Math.sin(a) * r; } if (P.length && i === 0) continue; P.push({ x, z, atras: !!atras }); } });
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z));
    const total = L[L.length - 1];
    const en = (s, obj) => { s = cl(s, 0, total); let i = 1; while (i < P.length - 1 && L[i] < s) i++; const a = P[i - 1], b = P[i], k = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); const dx = b.x - a.x, dz = b.z - a.z;
      let ang = Math.atan2(-dz, dx); if (b.atras) ang += Math.PI; obj.position.set(lerp(a.x, b.x, k), 0, lerp(a.z, b.z, k)); obj.rotation.set(0, ang, 0); return obj; };
    return { en, total, L, P };
  }
  // ---------- camión volquete con caja (o contenedor de obra en brazo de gancho) y su física de vertido ----------
  function camionVolcador(g, o) {
    const Mt = K.mats(), cam = K.camion({ color: o.color, largo: 8.4 }); g.add(cam);
    const VL = o.VL || 5.8, VW = 2.3, VH = o.VH || 1.5, volq = new T.Group(); volq.position.set(-4.0, 1.25, 0); cam.add(volq);
    const mc = K.mS(o.colorCaja, { roughness: 0.55, metalness: 0.35 });
    caja(VL, 0.12, VW, mc, VL / 2, 0.06, 0, volq); [-1, 1].forEach(s => caja(VL, VH, 0.1, mc, VL / 2, VH / 2, s * (VW / 2 + 0.05), volq)); caja(0.12, VH + 0.3, VW + 0.2, mc, VL - 0.06, (VH + 0.3) / 2, 0, volq);
    for (let x = 0.6; x < VL; x += 1.0) [-1, 1].forEach(s => caja(0.08, VH, 0.06, mc, x, VH / 2, s * (VW / 2 + 0.12), volq));
    if (o.rotulo) { const p = K.panelLED(1.4, 0.5, 256); p.escribir(o.rotulo, '#c6f432'); p.position.set(VL / 2, VH * 0.55, VW / 2 + 0.16); volq.add(p); }
    const piston = cil(0.09, 0.09, 1, Mt.inox, 0, 0, 0, cam, 10);
    // física: carga suelta en el marco del camión parado (x hacia la cabina, z lateral); suelo y muros de la bahía
    const W = FIS.mundo({ dt: 1 / 60, iter: 3, friccion: o.mu || 0.7 }); W.suelo(0); const SIM0 = 2.2, hb = [-4.0, 1.25, 0];
    const angB = (s) => sm(rango(s, SIM0 + 0.6, SIM0 + 3.6)) * 0.92;
    const poseCaja = (lx, ly, lz) => (s) => { const a = angB(s), q = [0, 0, Math.sin(a / 2), Math.cos(a / 2)], d = FIS.qrot(q, [lx, ly, lz]); return { c: [hb[0] + d[0], hb[1] + d[1], hb[2] + d[2]], q }; };
    W.caja({ h: [VL / 2, 0.08, VW / 2], pose: poseCaja(VL / 2, -0.02, 0) }); W.caja({ h: [VL / 2, VH / 2, 0.1], pose: poseCaja(VL / 2, VH / 2, VW / 2 + 0.1) }); W.caja({ h: [VL / 2, VH / 2, 0.1], pose: poseCaja(VL / 2, VH / 2, -VW / 2 - 0.1) }); W.caja({ h: [0.12, VH, VW / 2 + 0.1], pose: poseCaja(VL, VH / 2, 0) });
    (o.muros || []).forEach(m => W.caja(m));
    const RF = FX.rng(o.semilla || 7), tipos = o.carga; let nC = 0;
    tipos.forEach(([tipo, n, formas]) => { for (let i = 0; i < n; i++, nC++) W.cuerpo({ tipo, esferas: formas || FIS.FORMAS[tipo], pos: [hb[0] + 0.5 + RF() * (VL - 1.2), hb[1] + 0.35 + Math.floor(nC / 18) * 0.4 + RF() * 0.2, (RF() - 0.5) * (VW - 0.6)], quat: [RF() - 0.5, RF() - 0.5, RF() - 0.5, 1].map((v, j) => j === 3 ? v : v * 0.6), t0: 0 }); });
    W.reposo = (s) => s > 7.5; const H = FIS.hornear(W, 12, 15);
    // instancias por tipo (geometría y material de cada uno)
    const cargaG = new T.Group(); g.add(cargaG); const S = {}, dummy = new T.Object3D(), OM = OB.materiales();
    tipos.forEach(([tipo, , , geo, mat, pal]) => { if (S[tipo]) return; const idx = H.cuerpos.map((c, i) => c.tipo === tipo ? i : -1).filter(i => i >= 0); const im = OB.instancias(geo, mat, idx.length, pal, 30 + idx.length); cargaG.add(im); S[tipo] = { im, idx }; });
    // centro del montón al final (marco del camión) para el pulpo
    const fin = new T.Vector3(); let nf = 0; H.cuerpos.forEach((c, i) => { if (FIS.pose(H, i, 11.9, dummy)) { fin.add(dummy.position); nf++; } }); fin.multiplyScalar(1 / Math.max(1, nf));
    return { cam, volq, piston, H, S, cargaG, SIM0, angB, centroLocal: fin,
      pintar(sim, angulo) { volq.rotation.z = angulo; volq.updateMatrixWorld(true); const pa = new T.Vector3(-1.4, 1.0, 0), pb = new T.Vector3(2.0, 0.15, 0).applyMatrix4(volq.matrix); K.entre(piston, pa, pb);
        Object.values(S).forEach(X => { for (let j = 0; j < X.idx.length; j++) { const vis = FIS.pose(H, X.idx[j], sim, dummy); dummy.scale.setScalar(vis ? 1 : 0.0001); dummy.updateMatrix(); X.im.setMatrixAt(j, dummy.matrix); } X.im.instanceMatrix.needsUpdate = true; }); } };
  }

  // ---------- palas de aerogenerador en el gestor: corte en húmedo con hilo diamantado, insertos al imán, tramo sano como
  // perfil (ensayo de lote ◇), resto a trituración de dos ejes → molino → ciclón → fibra de vidrio y finos de resina en big-bag ----------
  function palas(g, Mt) {
    // CC 4.1: en nave cerrada propia, pegada a PLASTICPeople (al oeste del hub), con portón seccional y lucernarios
    const OM = OB.materiales(), BLX = -86, BLZ = -70, L = 26, nR = 40, Lp = new T.Group(); g.add(Lp); const dummy = new T.Object3D();
    caja(72, 0.2, 38, K.mS(0xa9a6a0, { roughness: 0.92, metalness: 0, map: OB.tex.hormigon(12) }), BLX + 4.5, -0.1, BLZ, Lp);
    const naveP = K.nave(66, 32, 12.5, Lp, {}); naveP.position.set(BLX + 4.5, 0, BLZ); { const Mt2 = K.mats(); caja(66, 12.5, 0.2, Mt2.chapa, 0, 6.25, 16, naveP); [[-12, 8], [14, 8]].forEach(([x, w]) => { caja(w, 6.5, 0.12, K.mS(0xd9dde0, { roughness: 0.5, metalness: 0.4 }), x, 3.25, 16.12, naveP); for (let y = 0.6; y < 6.4; y += 0.55) caja(w, 0.03, 0.03, Mt2.gris, x, y, 16.2, naveP).castShadow = false; }); }
    naveP.userData.cubierta.forEach(te => { te.material = te.material.clone(); te.material.transparent = false; }); for (let x = -26; x <= 26; x += 13) caja(3.4, 0.05, 15, K.mS(0xe8f4f8, { roughness: 0.2, transparent: true, opacity: 0.55 }), x, 12.5 + 32 * 0.06 + 0.42, -8, naveP).castShadow = false;
    { const p = K.panelLED(12, 1.3, 1024); p.escribir(['PALAS DE AEROGENERADOR', 'nave cerrada · corte en húmedo · perfil · fibra'], '#B79CF2'); p.position.set(BLX + 4.5, 10.6, BLZ + 16.3); Lp.add(p); }
    const seccion = (s, esc = 1) => { const b = cl(1 - s / 0.14), c = s < 0.2 ? lerp(1.7, 2.5, s / 0.2) : lerp(2.5, 0.35, Math.pow((s - 0.2) / 0.8, 0.9)), tr = s < 0.2 ? lerp(0.95, 0.34, s / 0.2) : lerp(0.34, 0.13, (s - 0.2) / 0.8), tw = (1 - s) * 0.32, R0 = 0.82, out = [];
      for (let k = 0; k < nR; k++) { const th = k / nR * Math.PI * 2, xa = (1 + Math.cos(th)) / 2, sg = th < Math.PI ? 1 : -1, yt = 5 * tr * (0.2969 * Math.sqrt(xa) - 0.126 * xa - 0.3516 * xa * xa + 0.2843 * xa ** 3 - 0.1036 * xa ** 4);
        const ay = (xa - 0.32) * c, az = sg * yt * c, y = lerp(ay, Math.cos(th) * R0, b), z = lerp(az, Math.sin(th) * R0, b); out.push([(y * Math.cos(tw) - z * Math.sin(tw)) * esc, (y * Math.sin(tw) + z * Math.cos(tw)) * esc]); } return out; };
    const matPala = new T.MeshPhysicalMaterial({ color: 0xeeece6, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.3, side: T.DoubleSide }), matCorte = K.mS(0xd9cfa8, { roughness: 0.85 });
    const cortes = [0, 0.13, 0.27, 0.42, 0.58, 0.76, 1.0], segs = [];
    for (let q = 0; q < cortes.length - 1; q++) { const s0 = cortes[q], s1 = cortes[q + 1], n = 10, pos = [], idx = [];
      for (let r = 0; r <= n; r++) { const sv = lerp(s0, s1, r / n); seccion(sv).forEach(([y, z]) => pos.push(sv * L - L / 2, y, z)); }
      for (let r = 0; r < n; r++) for (let k = 0; k < nR; k++) { const a = r * nR + k, b2 = r * nR + (k + 1) % nR; idx.push(a, a + nR, b2, b2, a + nR, b2 + nR); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const gr = new T.Group(), me = new T.Mesh(geo, matPala); me.castShadow = me.receiveShadow = true; gr.add(me);
      [s0, s1].forEach((sv, j) => { if ((j === 0 && q === 0) || (j === 1 && q === cortes.length - 2)) return; const o = seccion(sv), i2 = seccion(sv, 0.86), p2 = [], id2 = []; o.forEach(([y, z]) => p2.push(sv * L - L / 2, y, z)); i2.forEach(([y, z]) => p2.push(sv * L - L / 2, y, z));
        for (let k = 0; k < nR; k++) { const a = k, b2 = (k + 1) % nR; id2.push(a, b2, a + nR, b2, b2 + nR, a + nR); } const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(p2, 3)); g2.setIndex(id2); g2.computeVertexNormals(); const m2 = new T.Mesh(g2, matCorte); gr.add(m2); });
      const cx = ((s0 + s1) / 2) * L - L / 2; gr.userData = { cx, s0, s1, x1: s1 * L - L / 2 }; gr.position.set(BLX, 1.55, BLZ); Lp.add(gr); segs.push(gr); }
    for (let i = 0; i < 7; i++) { const x = BLX - L / 2 + 1 + i * (L - 2) / 6; caja(0.5, 0.75, 2.4, Mt.oscuro, x, 0.38, BLZ, Lp); caja(0.6, 0.12, 1.2, Mt.goma, x, 0.8, BLZ, Lp); }
    // insertos metálicos de la raíz (corona de espárragos)
    const esp = new T.InstancedMesh(new T.CylinderGeometry(0.035, 0.035, 0.5, 6), Mt.acero, 28); esp.castShadow = true; Lp.add(esp);
    const contM = caja(1.8, 1.0, 1.4, Mt.gris, BLX - L / 2 - 2.6, 0.5, BLZ + 2.6, Lp);
    // sierra de hilo diamantado: pórtico que se desplaza en x; el hilo baja entre dos poleas
    const sierra = new T.Group(); Lp.add(sierra); [-1, 1].forEach(sz => { caja(0.35, 4.6, 0.35, Mt.naranja, 0, 2.3, sz * 2.3, sierra); caja(1.4, 0.3, 0.5, Mt.oscuro, 0, 0.15, sz * 2.3, sierra); });
    caja(0.5, 0.45, 5.0, Mt.naranja, 0, 4.7, 0, sierra); K.motor(sierra, 0.5, 4.3, 1.4, 0, 0.8); K.armario(sierra, -1.2, 0, -2.9, 0, 0.6, 1.4);
    const poleas = [-1, 1].map(sz => { const p = new T.Mesh(new T.TorusGeometry(0.34, 0.06, 8, 20), Mt.inox); p.position.z = sz * 2.0; sierra.add(p); return p; });
    const hilo = caja(0.03, 0.03, 4.0, K.brillo(0xc8d6e0, 1.6), 0, 0, 0, sierra); hilo.castShadow = false;
    const agua = K.nube(160, 0xdbe8ee, 0.18, 121); Lp.add(agua);
    // puente grúa sobre la marquesina y la trituradora
    const pg = K.puenteGrua(Lp, BLX - 16, BLX + 32, 11, 9.6); pg.position.z = BLZ; // más alto: el tramo pasa por encima de la boca nueva
    // trituradora de dos ejes, molino de martillos, ciclón y big-bags
    // trituradora de dos ejes para palas: boca de 8,4 × 4,4 m (el tramo más largo mide 6,2 m) y ejes de 7 m con discos de corte
    const trit = new T.Group(); trit.position.set(BLX + 24, 0, BLZ); Lp.add(trit); caja(8.6, 2.8, 5.0, K.mS(0x1f3a6b, { roughness: 0.4, metalness: 0.3 }), 0, 1.4, 0, trit); [-1, 1].forEach(s2 => caja(9.0, 0.5, 0.5, Mt.oscuro, 0, 2.9, s2 * 2.3, trit));
    const tolvaT = K.tolva([3.6, 1.6], [4.2, 2.2], 2.2, K.mS(0xf2b705, { side: T.DoubleSide, roughness: 0.5, metalness: 0.25 })); tolvaT.position.y = 2.8; trit.add(tolvaT); K.motor(trit, -4.8, 1.3, 1.0, Math.PI, 1.6); K.motor(trit, -4.8, 1.3, -1.0, Math.PI, 1.6);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.3, 5.0, 0.3, Mt.amarillo, a * 4.4, 2.5, b * 2.4, trit)); caja(9.2, 0.18, 0.18, Mt.amarillo, 0, 5.0, 2.4, trit); caja(9.2, 0.18, 0.18, Mt.amarillo, 0, 5.0, -2.4, trit);
    const ejes = [-0.6, 0.6].map((x, k) => { const r = new T.Group(); r.position.set(0, 2.8, x); trit.add(r); const c2 = cil(0.5, 0.5, 7.0, Mt.acero, 0, 0, 0, r, 16); c2.rotation.z = Math.PI / 2;
      for (let q = 0; q < 22; q++) for (let w = 0; w < 5; w++) { const a = w / 5 * Math.PI * 2 + q * 0.5 + k * 0.3, d = caja(0.14, 0.24, 0.14, Mt.oscuro, -3.3 + q * 0.31, Math.cos(a) * 0.6, Math.sin(a) * 0.6, r); d.rotation.x = a; d.castShadow = false; } return r; });
    const cF = K.cinta([BLX + 28.6, 0.6, BLZ], [BLX + 30.4, 2.6, BLZ], 0.8, Lp); const molino = caja(1.8, 2.0, 1.6, K.mS(0x2e6b4a, { roughness: 0.45 }), BLX + 31.4, 1.6, BLZ, Lp); K.motor(Lp, BLX + 31.4, 0.6, BLZ + 1.3, Math.PI / 2, 1.1);
    const cic = new T.Group(); cic.position.set(BLX + 33.6, 0, BLZ - 1.2); Lp.add(cic); cil(0.8, 0.8, 2.0, Mt.inox, 0, 5.2, 0, cic, 20); cil(0.8, 0.15, 2.0, Mt.inox, 0, 3.2, 0, cic, 20); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.1, 4.2, 0.1, Mt.gris, a * 0.75, 2.1, b * 0.75, cic));
    const tuboC = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(BLX + 31.2, 2.6, BLZ), new T.Vector3(BLX + 31.8, 6.0, BLZ), new T.Vector3(BLX + 33.6, 6.0, BLZ - 1.2)]), 16, 0.16, 8), Mt.inox); Lp.add(tuboC);
    const bbs = [['Fibra GFRP', '#e9e6dc', 0], ['Finos de resina', '#b9b3a6', 1]].map(([n, c, k]) => { const b = new T.Group(); b.position.set(BLX + 33.6 + k * 1.9 - 0.9, 0, BLZ + 1.6); Lp.add(b); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, z]) => caja(0.08, 2.6, 0.08, Mt.amarillo, a * 0.7, 1.3, z * 0.7, b)); const s2 = new T.Mesh(OB.bigbag(), K.mS(c, { roughness: 0.9 })); s2.castShadow = true; b.add(s2); const p = K.panelLED(1.6, 0.45, 256); p.escribir([n, k ? 'a valorización ◇' : 'a PLAEX · i-Slab ◇'], '#B79CF2'); p.position.set(0, 3.0, 0.8); b.add(p); b.saco = s2; return b; });
    const fibra = FX.emisor({ n: 600, geo: new T.BoxGeometry(1, 0.06, 0.14), colores: ['#ece9e1', '#dcd7cc', '#cfc8b8', '#bfb6a0'], semilla: 123 }); Lp.add(fibra);
    const flF = FX.flujo({ n: 500, puntos: [[BLX + 28.6, 0.7, BLZ], [BLX + 30.4, 2.7, BLZ]], vel: 1.2, ancho: 0.5, alto: 0.05, escala: 0.06, geo: new T.BoxGeometry(1, 0.1, 0.25), colores: ['#ece9e1', '#dcd7cc', '#cfc8b8'] }); Lp.add(flF);
    const polvoT = K.nube(120, 0xe6e1d4, 0.12, 124); Lp.add(polvoT);
    // estantería de perfiles de pala recuperados y carretilla que lleva el tramo sano
    const rack = new T.Group(); rack.position.set(BLX - 24, 0, BLZ + 1); Lp.add(rack); [-2, 0, 2].forEach(x => { caja(0.2, 3.2, 0.2, Mt.azul, x, 1.6, -1.3, rack); caja(0.2, 3.2, 0.2, Mt.azul, x, 1.6, 1.3, rack); [0.9, 2.1].forEach(y => caja(0.12, 0.12, 2.8, Mt.naranja, x, y, 0, rack)); });
    const enRack = []; for (let k = 0; k < 3; k++) { const m = new T.Mesh(segs[2].children[0].geometry, matPala); m.scale.setScalar(0.92); m.castShadow = true; m.position.set(-segs[2].userData.cx * 0.92, 1.0 + (k % 2) * 1.2, 0); m.rotation.set(0, 0, 0); rack.add(m); enRack.push(m); }
    { const p = K.panelLED(3.4, 0.6, 384); p.escribir(['Perfiles de pala', 'tramos sanos · ensayo de lote ◇'], '#B79CF2'); p.position.set(0, 3.7, 1.4); rack.add(p); }
    const carr = K.carretilla(0xf2b705); carr.scale.setScalar(1.15); Lp.add(carr);
    const opW = K.operario(0xc6f432); Lp.add(opW); const opL = K.operario(0xf59e0b); Lp.add(opL); const lector = K.lectorMano(); opL.add(lector); lector.position.set(0.3, 1.2, -0.2);
    const KP = [[0, BLX - 16, 7.2, BLZ + 11.5, BLX - 5, 1.4, BLZ], [0.36, BLX - 5, 7.4, BLZ + 11.5, BLX + 2, 1.4, BLZ], [0.66, BLX + 10, 8.6, BLZ + 12, BLX + 22, 2.4, BLZ], [1, BLX + 18, 9, BLZ + 12.5, BLX + 29, 2.4, BLZ]]; /* travelling lateral dentro de la nave, siempre en el mismo sentido */
    function pintar(tp, t) { // tp: segundos de la fase de palas (0..10,4)
      const xs = segs.map(sg => sg.userData.x1), nC = 5, kc = cl(tp / 3.6), ci = Math.min(nC - 1, Math.floor(kc * nC)), kl = kc * nC - ci, baja = tp < 3.6 ? Math.sin(cl(kl) * Math.PI) : 0;
      sierra.position.set(BLX + (tp < 3.6 ? xs[ci] : xs[4] + 2.5 * sm(cl((tp - 3.6) / 1))), 0, BLZ); const yH = lerp(3.2, 0.5, baja); poleas.forEach(p => p.position.y = yH); hilo.position.y = yH; hilo.visible = tp < 3.6; poleas.forEach(p => p.rotation.z = t * 20);
      agua.pintar(t, { origen: [sierra.position.x, Math.max(1.0, yH), BLZ], caja: [0.2, 0.2, 2.6], vel: [0, 0.4, 0], disp: [0.6, 0.4, 0.6], g: -0.6, vidaA: 1.2, vidaB: 1.8, densidad: tp < 3.6 && baja > 0.2 ? 1 : 0, escala: 0.5, crece: 0.8, giro: 0.4 });
      const sep = sm(cl((tp - 3.7) / 0.9)); segs.forEach((sg, q) => { const cortado = tp >= 3.6 || q < ci || (q === ci && kl > 0.95); sg.position.set(BLX + (q - 2.5) * 0.7 * sep * (cortado ? 1 : 0), 1.55, BLZ); sg.rotation.set(0, 0, 0); sg.visible = true; });
      // insertos de la raíz: salen hacia el contenedor del imán
      const ki = sm(cl((tp - 4.0) / 1.2)); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, x0 = BLX - L / 2 - 0.2 - 1.75 * sep, y0 = 1.55 + Math.cos(a) * 0.7, z0 = BLZ + Math.sin(a) * 0.7, x1 = BLX - L / 2 - 2.6 + (i % 4 - 1.5) * 0.3, y1 = 1.05 + Math.floor(i / 14) * 0.08, z1 = BLZ + 2.6 + (Math.floor(i / 4) % 4 - 1.5) * 0.25;
        dummy.position.set(lerp(x0, x1, ki), lerp(y0, y1, ki) + Math.sin(ki * Math.PI) * 1.2, lerp(z0, z1, ki)); dummy.rotation.set(0, 0, Math.PI / 2 * (1 - ki)); dummy.scale.setScalar(1); dummy.updateMatrix(); esp.setMatrixAt(i, dummy.matrix); } esp.instanceMatrix.needsUpdate = true;
      // tramo 4 al puente grúa → tolva de la trituradora
      const S4 = segs[4], s4x = BLX + (4 - 2.5) * 0.7 * sep + S4.userData.cx, kg = cl((tp - 4.6) / 2.6), yE = 9.6 - 1.8;
      let hx = s4x, hy = 3.6, sx4 = s4x, sy4 = 1.55, vis4 = true; const dest = BLX + 24;
      if (kg <= 0) { hx = s4x; hy = lerp(yE, 3.2, sm(cl((tp - 3.9) / 0.7))); }
      else if (kg < 0.25) { hy = lerp(3.2, yE, sm(kg / 0.25)); sy4 = hy - 1.65; }
      else if (kg < 0.7) { const k2 = sm((kg - 0.25) / 0.45); hx = lerp(s4x, dest, k2); hy = yE; sx4 = hx; sy4 = hy - 1.65; }
      else { const k2 = sm((kg - 0.7) / 0.3); hx = dest; hy = lerp(yE, 3.6, k2); sx4 = hx; sy4 = hy - 1.65 - k2 * 0.8; vis4 = k2 < 0.98; }
      if (tp > 7.2) { hx = dest; hy = lerp(3.6, yE, sm(cl((tp - 7.2) / 1))); vis4 = false; }
      pg.mover(hx, 0, hy); S4.position.set(sx4 - S4.userData.cx, sy4, BLZ); S4.visible = vis4; S4.rotation.z = kg > 0.7 && kg < 1 ? (kg - 0.7) * 0.3 : 0;
      ejes.forEach((r, k) => r.rotation.x = (k ? 1 : -1) * t * 2.2); /* contrarrotantes: arrastran hacia el centro */
      const kt = cl((tp - 7.0) / 3.4); fibra.pintar(tp, { origen: [BLX + 26.4, 1.1, BLZ], caja: [1.4, 0.1, 1.6], vel: [1.0, -0.6, 0], disp: [0.4, 0.2, 0.4], g: -9.81, vidaA: 0.35, vidaB: 0.5, t0: 7.0, densidad: kt > 0 && kt < 1 ? 1 : 0, tope: 0.62, escala: 0.06, giro: 6 });
      flF.pintar(tp, { t0: 7.2 }); cF.mover(t, 1.2); polvoT.pintar(tp, { origen: [BLX + 24, 2.8, BLZ], caja: [2, 0.4, 2], vel: [0, 0.5, 0], disp: [0.3, 0.3, 0.3], g: 0.05, vidaA: 2, vidaB: 3, t0: 7.0, escala: 0.6, crece: 0.8, giro: 0.3, densidad: kt > 0 ? 1 : 0 });
      bbs.forEach((b, k) => { b.saco.scale.set(1, 0.3 + 0.7 * sm(cl((tp - 8 - k * 0.4) / 2.2)), 1); });
      // tramo 2: la carretilla lo saca de lado y lo lleva a la estantería de perfiles
      const S2 = segs[2], s2x = BLX + (2 - 2.5) * 0.7 * sep + S2.userData.cx, kf = cl((tp - 4.8) / 4.0);
      let cx = s2x, cz = BLZ + 4.2, ry = Math.PI / 2, hh = 0.2, lleva = false;
      if (kf <= 0) { cz = BLZ + 6; }
      else if (kf < 0.2) { cz = lerp(BLZ + 6, BLZ + 2.0, sm(kf / 0.2)); hh = 0.4; }
      else if (kf < 0.32) { cz = BLZ + 2.0; hh = lerp(0.4, 1.5, sm((kf - 0.2) / 0.12)); lleva = true; }
      else if (kf < 0.45) { cz = lerp(BLZ + 2.0, BLZ + 5.2, sm((kf - 0.32) / 0.13)); hh = 1.5; lleva = true; }
      else if (kf < 0.55) { cz = BLZ + 5.2; ry = lerp(Math.PI / 2, Math.PI, sm((kf - 0.45) / 0.1)); hh = 1.5; lleva = true; }
      else if (kf < 0.88) { cz = BLZ + 5.2; ry = Math.PI; cx = lerp(s2x, BLX - 19.8, sm((kf - 0.55) / 0.33)); hh = 1.5; lleva = true; }
      else { cz = BLZ + 5.2; ry = Math.PI; cx = BLX - 19.8; hh = lerp(1.5, 2.0, sm((kf - 0.88) / 0.12)); lleva = kf < 0.97; }
      carr.position.set(cx, 0, cz); carr.rotation.y = ry; carr.horquilla(hh); carr.baliza.visible = Math.floor(t * 3) % 2 === 0;
      if (lleva) { carr.updateMatrixWorld(true); const th = ry - Math.PI / 2, pf = new T.Vector3(1.45, hh + 0.72, 0).applyMatrix4(carr.matrixWorld), c = S2.userData.cx;
        S2.rotation.set(0, th, 0); S2.position.set(pf.x - c * Math.cos(th), pf.y, pf.z + c * Math.sin(th)); S2.visible = true; }
      else if (kf >= 0.97) S2.visible = false;
      enRack.forEach((m, k) => m.visible = k < 2 || tp > 9.8);
      opW.position.set(BLX - 8, 0, BLZ - 3.2); opW.rotation.y = Math.PI / 2; opW.pose(tp < 3.6 ? 'mando' : 'senalar', t * 0.5);
      opL.position.set(BLX - L / 2 - 1.2, 0, BLZ + 3.6); opL.rotation.y = 0.4; opL.pose('leer');
    }
    return { g: Lp, pintar, KP, trit, sierra, BLX, BLZ };
  }

  // ---------- planta de RCD (CC 4.0): machaqueo en dos etapas en circuito cerrado y planta de hormigón al lado ----------
  // Alimentador vibrante con precribador (grizzly) → machacadora de mandíbulas → cinta 1 con overband (ferralla) y cabina de triaje
  // (madera, plástico, yeso) → molino de impactos → cinta 2 → criba vibrante de tres pisos → cintas radiales a 0/6, 6/12 y 12/20;
  // el rechazo grueso vuelve al molino por la cinta 3. Al lado, la planta de hormigón: tolvas de árido reciclado, cinta de pesaje,
  // cinta a la torre, dos silos de cemento con sinfín, agua y dosificador de fibra de acero de neumático, amasadora de doble eje y
  // cuba que lleva el hormigón a la prefabricadora i-Slab · iPath. Disposición y proporciones: de proyecto ◇.
  function plantaRCD(g, Mt) {
    const amar = K.mS(0xf2b705, { roughness: 0.42, metalness: 0.25 }), azul = Mt.azul, Dm = K.matsD(), dummy = new T.Object3D(), PR = OB.PALETA.rcd, ico = new T.IcosahedronGeometry(0.5, 0);
    const patas = (x, z, w, d, h, m = Mt.gris) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.24, h, 0.24, m, x + a * w / 2, h / 2, z + b * d / 2, g));
    const cartel = (txt, sub, col, x, y, z, w = 3.2, rot = 0) => { const p = K.panelLED(w, w * 0.22, 384); p.escribir([txt, sub], col); p.position.set(x, y, z); p.rotation.y = rot; g.add(p); return p; };
    caja(34, 0.06, 46, K.mS(0xffffff, { roughness: 0.97, map: OB.tex.tierra(10) }), 64, 0.02, -8, g).castShadow = false; // explanada de áridos
    // 1 · alimentador con precribador
    const FX0 = 53, FZ0 = -27; patas(FX0, FZ0, 2.6, 1.8, 2.5); const tolF = K.tolva([1.3, 0.8], [2.8, 2.2], 1.6, K.mS(0xf2b705, { side: T.DoubleSide, roughness: 0.5, metalness: 0.25 })); tolF.position.set(FX0, 2.6, FZ0); g.add(tolF);
    const bandeja = new T.Group(); bandeja.position.set(FX0 + 1.6, 2.45, FZ0); g.add(bandeja); caja(3.0, 0.16, 1.5, Mt.oscuro, 0, 0, 0, bandeja); for (let i = 0; i < 8; i++) caja(2.8, 0.05, 0.05, Mt.acero, 0, 0.1, -0.6 + i * 0.17, bandeja);
    cartel('PLANTA RCD', 'machaqueo en dos etapas', '#E8894A', FX0, 6.2, FZ0 - 1.6, 4.6);
    // 2 · machacadora de mandíbulas (primaria)
    const JX = 57, jaw = new T.Group(); jaw.position.set(JX, 0, FZ0); g.add(jaw); caja(3.0, 1.2, 2.8, Mt.gris, 0, 0.6, 0, jaw); caja(2.6, 2.0, 2.2, amar, 0, 2.2, 0, jaw);
    [-1, 1].forEach(s2 => caja(2.2, 2.0, 0.2, amar, 0.2, 2.6, s2 * 1.2, jaw)); const movJ = new T.Group(); movJ.position.set(-0.5, 3.6, 0); jaw.add(movJ); caja(0.35, 2.0, 2.0, Mt.acero, 0, -1.0, 0, movJ).rotation.z = -0.2;
    const volJ = [-1, 1].map(s2 => { const v = cil(0.95, 0.95, 0.22, Mt.oscuro, -0.4, 3.2, s2 * 1.5, jaw, 28); v.rotation.x = Math.PI / 2; return v; }); K.motor(jaw, 1.3, 1.25, 1.9, 0, 1.0);
    // 3 · cinta 1 (sube hacia +z) con overband y cabina de triaje manual
    const c1 = K.cinta([JX, 0.75, FZ0 + 1.6], [JX, 4.7, FZ0 + 10.6], 1.0, g, { faldon: true, color: azul }), yC1 = (z) => 0.75 + (z - (FZ0 + 1.6)) / 9.0 * 3.95;
    const OVZ = FZ0 + 4.4, ovb = new T.Group(); ovb.position.set(JX, yC1(OVZ) + 0.95, OVZ); g.add(ovb); caja(1.3, 0.6, 1.9, Mt.naranja, 0, 0, 0, ovb); const bandaOv = caja(2.9, 0.06, 1.4, Mt.cinta, 0.7, -0.36, 0, ovb);
    patas(JX, OVZ, 1.5, 1.9, yC1(OVZ) + 0.7, Mt.gris); caja(1.6, 0.9, 1.2, Mt.rojo, JX + 2.3, 0.45, OVZ, g);
    const CBZ = FZ0 + 7.4, yCab = yC1(CBZ) - 0.55, cab = new T.Group(); cab.position.set(JX, yCab, CBZ); g.add(cab); caja(3.4, 0.12, 2.6, Mt.gris, 0, 0, 0, cab); caja(3.4, 2.2, 0.06, Mt.vidrio, 0, 1.15, 1.3, cab); caja(3.4, 2.2, 0.06, Mt.vidrio, 0, 1.15, -1.3, cab); caja(0.06, 2.2, 2.6, Mt.vidrio, 1.7, 1.15, 0, cab); caja(0.06, 2.2, 2.6, Mt.vidrio, -1.7, 1.15, 0, cab); caja(3.6, 0.14, 2.8, Mt.blanco, 0, 2.3, 0, cab);
    patas(JX, CBZ, 3.2, 2.4, yCab, Mt.gris); const opsC = [-1, 1].map((s2, i) => { const o = K.operario(i ? 0xc6f432 : 0xf59e0b); o.position.set(s2 * 1.05, 0.06, 0); o.rotation.y = s2 > 0 ? Math.PI : 0; cab.add(o); return o; });
    [[-2.6, 0xa57a4e], [2.6, 0x2f5f9e]].forEach(([dx, c]) => caja(1.5, 1.0, 1.5, K.mS(c, { roughness: 0.8 }), JX + dx, 0.5, CBZ, g)); // madera · plástico
    // 4 · molino de impactos (secundario)
    const IZ = FZ0 + 13, imp = new T.Group(); imp.position.set(JX, 0, IZ); g.add(imp); caja(3.0, 1.2, 2.8, Mt.gris, 0, 0.6, 0, imp); caja(2.6, 2.2, 2.4, amar, 0, 2.3, 0, imp); const rotorI = cil(0.9, 0.9, 2.5, Mt.oscuro, 0, 2.3, 0, imp, 24); rotorI.rotation.x = Math.PI / 2;
    const tolI = K.tolva([0.8, 0.8], [1.5, 1.4], 1.1, K.mS(0xf2b705, { side: T.DoubleSide, roughness: 0.5 })); tolI.position.set(0, 3.4, 0); imp.add(tolI); K.motor(imp, 1.3, 1.25, -1.9, 0, 1.0);
    // 5 · cinta 2 hasta la criba (sube hacia +x)
    const SX = 66.6, SZ = IZ + 3, c2 = K.cinta([JX + 1.5, 0.75, IZ], [SX - 2.4, 6.0, SZ], 1.0, g, { color: azul });
    // 6 · criba vibrante de tres pisos sobre bastidor
    patas(SX, SZ, 4.0, 2.6, 5.2, Mt.verde); const criba = new T.Group(); criba.position.set(SX, 5.6, SZ); criba.rotation.z = -0.22; g.add(criba);
    [0, 1, 2].forEach(k => caja(4.4, 0.08, 2.1, K.mS(0x3a3f45, { roughness: 0.6, metalness: 0.5 }), 0, 0.25 - k * 0.32, 0, criba)); [-1, 1].forEach(s2 => caja(4.6, 1.0, 0.08, Mt.verde, 0, 0, s2 * 1.1, criba)); K.motor(g, SX - 1, 6.4, SZ + 1.6, 0, 0.9);
    cartel('Criba de 3 pisos', '0/6 · 6/12 · 12/20 · rechazo', '#E8894A', SX, 8.2, SZ - 1.5, 3.4);
    // 7 · cintas radiales y acopios de forma natural; 8 · retorno del rechazo grueso al molino (circuito cerrado)
    const FR = [['0/6', [SX - 0.6, 3.7, SZ - 1.0], [SX + 4.5, 6.4, SZ - 9.0], '#b9b1a4'], ['6/12', [SX + 0.6, 3.9, SZ], [SX + 7.4, 6.4, SZ], '#a8a093'], ['12/20', [SX + 1.6, 4.1, SZ + 1.0], [SX + 5.0, 6.4, SZ + 8.0], '#968f84']];
    const radiales = FR.map(([n, a, b2, col], k) => { const c = K.cinta(a, b2, 0.8, g, { color: Mt.gris }), d = new T.Vector3(b2[0] - a[0], 0, b2[2] - a[2]).normalize(), px = b2[0] + d.x * 1.2, pz = b2[2] + d.z * 1.2;
      const F = K.formaMonton({ r: 4.2, h: 2.7, semilla: 60 + k, lobulos: 2 }), m = new T.Mesh(F.geo, K.mS(col, { roughness: 1, map: OB.tex.tierra(4) })); m.position.set(px, 0, pz); m.castShadow = m.receiveShadow = true; g.add(m);
      cartel('Árido ' + n, 'mm · RCD reciclado', '#E8894A', px, 5.2, pz + (k === 1 ? 0 : 0), 2.2, -Math.atan2(d.z, d.x) - Math.PI / 2);
      const e = FX.emisor({ n: 320, geo: ico, colores: PR, semilla: 90 + k }); g.add(e); const fl = FX.flujo({ n: 200, puntos: [[a[0], a[1] + 0.12, a[2]], [b2[0], b2[1] + 0.12, b2[2]]], vel: 1.6, ancho: 0.5, alto: 0.04, escala: 0.07, geo: ico, colores: PR }); g.add(fl);
      return { c, m, e, fl, b: b2, d }; });
    const c3 = K.cinta([SX + 2.3, 4.7, SZ - 1.3], [JX + 0.9, 5.0, IZ - 0.4], 0.7, g, { color: Mt.naranja });
    cartel('Retorno al molino', 'circuito cerrado', '#f2c14e', (SX + JX) / 2 + 1, 6.6, SZ - 2.6, 2.6);
    // flujos de material sobre las cintas y caídas en los trasvases
    const flC1 = FX.flujo({ n: 420, puntos: [[JX, 0.88, FZ0 + 1.8], [JX, 4.82, FZ0 + 10.4]], vel: 1.5, ancho: 0.7, alto: 0.08, escala: 0.11, geo: ico, colores: PR.concat(['#a57a4e', '#6b4a36']) }); g.add(flC1);
    const flC2 = FX.flujo({ n: 380, puntos: [[JX + 1.6, 0.88, IZ], [SX - 2.5, 6.12, SZ]], vel: 1.6, ancho: 0.7, alto: 0.06, escala: 0.08, geo: ico, colores: PR }); g.add(flC2);
    const flC3 = FX.flujo({ n: 160, puntos: [[SX + 2.2, 4.84, SZ - 1.3], [JX + 1.0, 5.14, IZ - 0.4]], vel: 1.2, ancho: 0.4, alto: 0.06, escala: 0.12, geo: ico, colores: PR }); g.add(flC3);
    const caeJ = FX.emisor({ n: 260, geo: ico, colores: PR, semilla: 81 }), caeI = FX.emisor({ n: 220, geo: ico, colores: PR, semilla: 82 }), ferra = FX.emisor({ n: 80, geo: new T.CylinderGeometry(0.02, 0.02, 1, 4), colores: ['#6b4a36', '#5a3e2c'], semilla: 83 }), polvo = K.nube(220, 0xd8d0c2, 0.12, 84);
    g.add(caeJ, caeI, ferra, polvo);
    // ---------- planta de hormigón: tolvas, cinta de pesaje, cinta a la torre, silos, amasadora y cuba ----------
    const BZ0 = 0.4, bins = ['0/6 RCD', '6/12 RCD', '12/20 RCD', 'Arena 0/4'].map((n, k) => { const x = 54 + k * 3.2; patas(x, BZ0, 2.4, 2.2, 1.7, Mt.azul); const tv = K.tolva([0.5, 0.5], [1.45, 1.35], 1.6, K.mS(0x1f6fb3, { side: T.DoubleSide, roughness: 0.5, metalness: 0.3 })); tv.position.set(x, 1.7, BZ0); g.add(tv);
      const ar = new T.Mesh(new T.ConeGeometry(1.2, 0.5, 20), K.mS(k === 3 ? 0xd9c49a : ['#b9b1a4', '#a8a093', '#968f84'][k], { roughness: 1, map: OB.tex.tierra(3) })); ar.position.set(x, 3.3, BZ0); g.add(ar); cartel(n, 'tolva de árido', k === 3 ? '#f2c14e' : '#E8894A', x, 4.3, BZ0 - 1.5, 2.1); return ar; });
    const cPes = K.cinta([52.4, 1.2, BZ0], [65.6, 1.2, BZ0], 0.8, g, { color: Mt.gris }), TX0 = 71, TZ0 = 6.6, c5 = K.cinta([65.6, 1.2, BZ0], [TX0 - 1.8, 6.9, TZ0 - 0.9], 0.8, g, { color: azul, faldon: true });
    const torre = new T.Group(); torre.position.set(TX0, 0, TZ0); g.add(torre); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.3, 9.4, 0.3, Mt.blanco, a * 2, 4.7, b * 2, torre)); caja(4.5, 0.2, 4.5, Mt.gris, 0, 6.2, 0, torre); caja(4.5, 0.2, 4.5, Mt.blanco, 0, 9.4, 0, torre);
    [-1, 1].forEach(s2 => caja(4.3, 3.0, 0.06, Mt.chapa, 0, 7.8, s2 * 2.1, torre)); caja(0.06, 3.0, 4.3, Mt.chapa, 2.1, 7.8, 0, torre);
    caja(2.6, 1.3, 1.6, Mt.gris, 0, 6.95, 0, torre); const ejesA = [-0.38, 0.38].map(z => { const e = cil(0.12, 0.12, 3.0, Mt.inox, 0, 6.95, z, torre, 12); e.rotation.z = Math.PI / 2; return e; });
    const bocaA = cil(0.45, 0.25, 1.6, Mt.gris, 0, 5.3, 0, torre, 14); K.barandilla(torre, [[-2.2, 2.2], [2.2, 2.2]], 6.3); cartel('Planta de hormigón', 'árido RCD · fibra de neumático', '#c6f432', TX0, 10.6, TZ0 + 2.4, 4.4);
    const silos = [3.0, 7.9].map(z => { const sg = new T.Group(); sg.position.set(76, 0, z); g.add(sg); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.2, 3.0, 0.2, Mt.gris, a * 1.0, 1.5, b * 1.0, sg)); cil(0.3, 1.4, 2.2, Mt.blanco, 0, 4.1, 0, sg, 24); cil(1.4, 1.4, 9.5, Mt.blanco, 0, 9.95, 0, sg, 24); cil(1.45, 1.45, 0.3, Mt.gris, 0, 14.8, 0, sg, 24);
      const sf = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 1, 10), Mt.gris); g.add(sf); K.entre(sf, new T.Vector3(75.4, 3.4, z), new T.Vector3(TX0 + 1.0, 7.6, TZ0 + (z - TZ0) * 0.25)); return sg; });
    cartel('Cemento', 'silos · sinfín', '#e9eef2', 76, 15.6, 5.4, 2.4);
    const agua = cil(0.9, 0.9, 2.0, Mt.inox, 67.6, 1.0, 10.0, g, 18); const fibra = new T.Group(); fibra.position.set(TX0 - 1.2, 6.3, TZ0 - 1.4); g.add(fibra); const tvF = K.tolva([0.25, 0.25], [0.6, 0.6], 0.7, K.mS(0x56dce6, { side: T.DoubleSide })); fibra.add(tvF); caja(0.9, 0.5, 0.7, Mt.oscuro, 0, -0.2, 0, fibra);
    cartel('Fibra de neumático', 'acero reciclado · dosificador', '#56DCE6', TX0 - 3.2, 8.4, TZ0 - 2.4, 2.8);
    const flPes = FX.flujo({ n: 260, puntos: [[52.6, 1.32, BZ0], [65.4, 1.32, BZ0]], vel: 1.4, ancho: 0.5, alto: 0.05, escala: 0.06, geo: ico, colores: PR.concat(['#d9c49a']) }); g.add(flPes);
    const fl5 = FX.flujo({ n: 300, puntos: [[65.8, 1.34, BZ0], [TX0 - 1.9, 7.02, TZ0 - 0.9]], vel: 1.5, ancho: 0.5, alto: 0.05, escala: 0.06, geo: ico, colores: PR.concat(['#d9c49a']) }); g.add(fl5);
    // (CC 4.1) la hormigonera que lleva el hormigón a i-Slab · iPath va con la logística del hub
    // pala cargadora: de los acopios a las tolvas (lado norte de las tolvas)
    const cargadora = (() => { const c = new T.Group(); g.add(c); const am = K.mS(0xf2b705, { roughness: 0.42, metalness: 0.25 });
      caja(2.6, 1.2, 2.0, am, -1.4, 1.5, 0, c); caja(0.5, 1.0, 2.1, Mt.oscuro, -2.8, 1.4, 0, c); caja(1.6, 0.25, 2.2, am, -1.3, 2.2, 0, c);
      const cb = new T.Group(); cb.position.set(-0.3, 2.3, 0); c.add(cb); caja(1.35, 1.55, 1.5, am, 0, 0.78, 0, cb); caja(1.37, 1.0, 1.52, Mt.cristal, 0.05, 0.95, 0, cb); caja(1.5, 0.1, 1.6, Mt.oscuro, 0, 1.6, 0, cb);
      caja(1.6, 0.7, 1.4, am, 1.1, 1.2, 0, c); [[-1.5, 1], [-1.5, -1], [1.5, 1], [1.5, -1]].forEach(([x, s2]) => { const r = K.rueda(0.82, 0.55); r.position.set(x, 0.82, s2 * 1.15); c.add(r); });
      const br = new T.Group(); br.position.set(1.4, 1.7, 0); c.add(br); [-0.7, 0.7].forEach(z => caja(2.6, 0.3, 0.22, am, 1.3, 0, z, br)); const cu = new T.Group(); cu.position.set(2.6, 0, 0); br.add(cu);
      caja(0.12, 1.0, 2.7, Mt.oscuro, 0.5, -0.3, 0, cu); caja(0.9, 0.1, 2.7, Mt.oscuro, 0.95, -0.8, 0, cu); [-1.33, 1.33].forEach(z => caja(0.9, 0.9, 0.08, Mt.oscuro, 0.85, -0.38, z, cu));
      const carga = new T.Mesh(new T.SphereGeometry(0.75, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), K.mS(0xa8a093, { roughness: 1, map: OB.tex.tierra(2) })); carga.scale.set(0.7, 0.6, 1.6); carga.position.set(0.85, -0.75, 0); cu.add(carga);
      c.levantar = (k) => { br.rotation.z = lerp(-0.42, 0.62, k); cu.rotation.z = lerp(0.15, -0.5 * (k > 0.9 ? (k - 0.9) * 10 : 0), k); }; c.carga = carga; return c; })();
    const bim = [jaw, imp, criba, cab, torre, ovb];
    const P = (x, y, z) => new T.Vector3(x, y, z);
    function pintar(TC, t) {
      const on = TC > 28 ? 1 : 0, kp = 0.45 + 0.55 * sm(cl((TC - 28) / 24));
      movJ.rotation.z = Math.sin(t * 2 * Math.PI * 4.5) * 0.035; volJ.forEach(v => v.rotation.y = t * 28); rotorI.rotation.y = t * 30; bandeja.position.y = 2.45 + Math.sin(t * 2 * Math.PI * 14) * 0.012; criba.position.y = 5.6 + Math.sin(t * 2 * Math.PI * 16) * 0.015; bandaOv.position.x = 0.7;
      [c1, c2, c3, cPes, c5].forEach(c => c.mover(t, 1.5)); radiales.forEach(R2 => R2.c.mover(t, 1.4));
      flC1.pintar(t, {}); flC2.pintar(t, {}); flC3.pintar(t, {}); flPes.pintar(t, {}); fl5.pintar(t, {});
      caeJ.pintar(t, { origen: [JX, 1.4, FZ0 + 0.6], caja: [1.2, 0.1, 0.4], vel: [0, -0.6, 0.6], disp: [0.3, 0.2, 0.3], g: -9.81, vidaA: 0.35, vidaB: 0.5, tope: 0.8, escala: 0.12, giro: 5 });
      caeI.pintar(t, { origen: [JX + 0.6, 4.7, IZ - 1.1], caja: [0.5, 0.1, 0.5], vel: [0, -0.8, 0.4], disp: [0.2, 0.2, 0.2], g: -9.81, vidaA: 0.3, vidaB: 0.4, tope: 3.6, escala: 0.1, giro: 6 });
      ferra.pintar(t, { origen: [JX, yC1(OVZ) + 0.4, OVZ], caja: [0.6, 0.1, 0.6], vel: [1.6, 0.4, 0], disp: [0.3, 0.3, 0.3], g: -9.81, vidaA: 0.6, vidaB: 0.8, tope: 0.9, escala: 0.6, giro: 4, densidad: 0.5 });
      radiales.forEach((R2, k) => { R2.e.pintar(t, { origen: [R2.b[0] + R2.d.x * 0.5, R2.b[1] - 0.2, R2.b[2] + R2.d.z * 0.5], caja: [0.3, 0.1, 0.3], vel: [R2.d.x * 1.2, -0.2, R2.d.z * 1.2], disp: [0.3, 0.2, 0.3], g: -9.81, vidaA: 1.0, vidaB: 1.2, tope: 0.2, escala: 0.06 + k * 0.025, giro: 4 }); R2.fl.pintar(t, {}); R2.m.scale.setScalar(kp); });
      polvo.pintar(t, { origen: [JX, 2.2, FZ0], caja: [3, 0.6, 3], vel: [0.3, 0.5, 0.2], disp: [0.5, 0.3, 0.5], g: 0.05, vidaA: 2.5, vidaB: 3.5, escala: 0.9, crece: 0.9, giro: 0.4 });
      opsC.forEach((o, i) => o.pose('triar', t * 0.9 + i * 0.4)); ejesA.forEach((e, i) => e.rotation.x = (i ? 1 : -1) * t * 6);
      // pala cargadora: acopio 12/20 ↔ tolvas (ida, carga, vuelta, vierte)
      { const cc = (t % 12) / 12, ida = cc < 0.5, k = ida ? sm(cc / 0.5) : sm((cc - 0.5) / 0.5), xA = 70, xB = 57.5 + Math.floor(t / 12) % 3 * 3.2, x = ida ? lerp(xA, xB, k) : lerp(xB, xA, k);
        cargadora.position.set(x, 0, BZ0 - 3.6); cargadora.rotation.y = ida ? Math.PI : 0; cargadora.levantar(ida ? cl((k - 0.55) / 0.45) : 0.1); cargadora.carga.visible = ida; }
    }
    // CC 4.1 · tres planos tranquilos (travelling lento, sin rebotes) con corte y fundido corto entre ellos: primaria y triaje,
    // criba y acopios, planta de hormigón
    const SH = [[[0, 47.5, 15, 2, 56, 2.5, -23], [1, 46.5, 12.5, -7, 57, 3, -19]], [[0, 86, 12, -20, 68, 4, -14], [1, 84, 10.5, -8, 68, 4.5, -10]], [[0, 54, 9, 26, 64, 4, 4], [1, 62, 8.5, 24, 70, 5, 6]]];
    const pts = (i) => i === 8 ? [{ p: P(JX, 4.8, FZ0), t: 'Machacadora de mandíbulas', d: 'primaria · precribador delante' }, { p: P(JX, 5.2, OVZ), t: 'Overband', d: 'ferralla al contenedor' }, { p: P(JX, yCab + 2.6, CBZ), t: 'Triaje manual', d: 'madera · plástico · yeso' }, { p: P(JX, 4.6, IZ), t: 'Molino de impactos', d: 'secundario · cubicidad' }, { p: P(SX, 7.2, SZ), t: 'Criba de 3 pisos', d: 'rechazo grueso de vuelta al molino' }]
      : i === 9 ? [{ p: P(57, 4.4, BZ0), t: 'Tolvas de árido', d: '0/6 · 6/12 · 12/20 RCD + arena' }, { p: P(TX0, 9.8, TZ0), t: 'Amasadora de doble eje', d: 'cemento, agua, aditivo, fibra' }, { p: P(76, 15.6, 5.4), t: 'Silos de cemento', d: 'sinfín a la amasadora' }, { p: P(TX0, 3.2, 30), t: 'Cuba a i-Slab · iPath', d: 'al otro lado del vial' }] : [];
    return { pintar, SH, pts, bim };
  }

  // ---------- hub integral (CC 4.1): las fábricas pegadas al gestor; la materia prima va en vehículos, no en cintas ----------
  // Camión de big-bags con retorno cargado: granza y escama del gestor a PLASTICPeople y, de vuelta, tablero PLASTICPeople a i-Slab ·
  // iPath (base y molde perdido). Plataforma autónoma con fardos de plástico mixto por el portón trasero a PLAEX. Volquete con árido
  // RCD 0/6 a PLAEX. Hormigonera de la planta de hormigón a i-Slab · iPath. Cada vehículo tiene su carril: no se cruzan.
  function hub(g, Mt) {
    const SITIO = { tablero: { x: -10, z: -66 }, plaex: { x: 92, z: -76 }, islab: { x: 106, z: 62 } }; /* centros de cada módulo (su origen local) */
    const asf = K.mS(0xffffff, { roughness: 0.95, map: OB.tex.asfalto(24) }), raya = K.brillo(0xf2f2f2, 0.8);
    const curva = (pts) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'catmullrom', 0.12);
    const pista = (pts, ancho = 6) => { const cur = curva(pts), n = Math.max(8, Math.round(cur.getLength() / 1.5)), pos = [], idx = [];
      for (let i = 0; i <= n; i++) { const p = cur.getPointAt(i / n), tg = cur.getTangentAt(i / n), nx = -tg.z, nz = tg.x; pos.push(p.x + nx * ancho / 2, 0.02, p.z + nz * ancho / 2, p.x - nx * ancho / 2, 0.02, p.z - nz * ancho / 2); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(pos.filter((_, i) => i % 3 !== 1).map(v => v / 8), 2)); geo.setIndex(idx); const me = new T.Mesh(geo, asf); me.material.side = T.DoubleSide; me.receiveShadow = true; g.add(me); }; /* normales siempre hacia arriba (antes, según el sentido, quedaban hacia abajo: asfalto negro) */
    // recorrido con paradas: puntos, índices de parada y tiempos [parada, tramo, parada, tramo, …, vuelta]; vuelve marcha adelante
    const recorrido = (obj, pts, paradas, tiempos, fase = 0) => { const cur = curva(pts), Lc = cur.getLength(), N = 600, S = [...Array(N + 1)].map((_, i) => cur.getPointAt(i / N));
      const uDe = (i) => { const q = new T.Vector3(pts[i][0], 0, pts[i][1]); let b = 0, bd = 1e9; S.forEach((p, k) => { const d = p.distanceToSquared(q); if (d < bd) { bd = d; b = k; } }); return b / N; };
      const U = paradas.map(uDe), P = tiempos.reduce((a, b) => a + b, 0); obj.rotation.order = 'YXZ'; g.add(obj);
      return (t) => { let cc = ((t + fase) % P + P) % P, i = 0, u = 0, dir = 1, tramo = -1, kk = 0;
        for (; i < tiempos.length; i++) { if (cc < tiempos[i]) break; cc -= tiempos[i]; } kk = cl(cc / tiempos[Math.min(i, tiempos.length - 1)]);
        const nP = U.length; if (i % 2 === 0) { const pi = i / 2; u = pi < nP ? U[pi] : U[0]; tramo = -1; } else { const a = (i - 1) / 2; if (a < nP - 1) { u = lerp(U[a], U[a + 1], sm(kk)); tramo = a; } else { u = lerp(U[nP - 1], U[0], sm(kk)); dir = -1; tramo = nP - 1; } }
        const p = cur.getPointAt(cl(u)), tg = cur.getTangentAt(cl(u)); obj.position.set(p.x, 0, p.z); obj.rotation.y = Math.atan2(-tg.z, tg.x) + (dir < 0 ? Math.PI : 0); if (obj.rodar) obj.rodar(u * Lc);
        return { parada: i % 2 === 0 ? i / 2 : -1, tramo, k: kk, vuelta: dir < 0 }; }; };
    const etiqueta = (obj, txt, col, y = 4.8) => { const e = K.etiqueta(txt, col); e.position.set(0, y, 0); obj.add(e); return e; };
    // 1 · camión de big-bags con retorno de tablero: gestor (frente) → PLASTICPeople (patio oeste) → i-Slab · iPath → gestor
    const cam1 = K.camion({ color: 0x2f6f9e, largo: 9 }); caja(6.2, 0.15, 2.4, Mt.oscuro, -1.2, 1.3, 0, cam1); const sacos = new T.Group(), tabl = new T.Group(); cam1.add(sacos, tabl);
    for (let i = 0; i < 4; i++) { const sb = new T.Mesh(OB.bigbag(), OB.materiales().bigbag); sb.position.set(-3.4 + i * 1.45, 1.38, 0); sb.castShadow = true; sacos.add(sb); }
    { const c = new T.Color(); for (let i = 0; i < 16; i++) { const m = new T.Mesh(new T.BoxGeometry(2.44, 0.02, 1.22), K.mS(0xffffff, { roughness: 0.6 })); m.material.color.copy(c.set(CC.pp.TABLEROS[i % CC.pp.TABLEROS.length].hex)); m.position.set(-2.4 + (i % 2) * 2.5, 1.4 + Math.floor(i / 2) * 0.025, 0); m.castShadow = true; tabl.add(m); } }
    const e1a = etiqueta(cam1, 'Granza y escama → PLASTICPeople', '#56DCE6'), e1b = etiqueta(cam1, 'Tablero → i-Slab · iPath (molde perdido)', '#c6f432');
    const R1 = [[24, 12.6], [8, 11.8], [-38, 12], [-50, 10.5], [-50, -36], [-45, -46], [-36, -52], [-28, -48], [-34, -42], [-52.5, -36], [-52.5, 6], [-44, 11], [0, 11.5], [8, 22.5], [52, 22.5], [58, 30], [58, 39]];
    const v1 = recorrido(cam1, R1, [0, 6, 16], [2.5, 12, 3.5, 15, 3, 20], 3);
    // 2 · plataforma autónoma con fardos: portón trasero del gestor → patio de entrada de PLAEX
    const agv = new T.Group(); caja(3.4, 0.45, 2.1, K.mS(0x2a2f35, { roughness: 0.5, metalness: 0.4 }), 0, 0.35, 0, agv); caja(3.42, 0.06, 2.12, K.brillo(0x56dce6, 2), 0, 0.2, 0, agv).castShadow = false; cil(0.09, 0.09, 0.12, Mt.oscuro, 1.6, 0.66, 0, agv, 12);
    [[-1.2, 1], [1.2, 1], [-1.2, -1], [1.2, -1]].forEach(([x, s2]) => { const r = cil(0.22, 0.22, 0.16, Mt.goma, x, 0.22, s2 * 0.98, agv, 14); r.rotation.x = Math.PI / 2; });
    const fardos = new T.Group(); agv.add(fardos); const balaG = OB.bala(), balaM = K.balaMat('#7a7f86'); for (let i = 0; i < 4; i++) { const b = new T.Mesh(balaG, balaM); b.position.set(-0.6 + (i % 2) * 1.15, 0.6 + Math.floor(i / 2) * 0.76, 0); b.castShadow = true; fardos.add(b); }
    etiqueta(agv, 'Fardos de mixto → PLAEX · plataforma autónoma', '#c6f432', 3.6);
    const R2 = [[40, -15.2], [40, -26], [50, -42], [64, -62], [69, -78]], v2 = recorrido(agv, R2, [0, 4], [3, 13, 3, 12], 7);
    const pilaPLAEX = new T.Group(); pilaPLAEX.position.set(66, 0, -84); g.add(pilaPLAEX); const fardosDest = []; for (let i = 0; i < 12; i++) { const b = new T.Mesh(balaG, balaM); b.position.set((i % 4) * 1.15, Math.floor(i / 4) * 0.76, 0); b.castShadow = true; pilaPLAEX.add(b); fardosDest.push(b); }
    // 3 · volquete de árido RCD 0/6 a PLAEX (bascula la caja en destino)
    const volq = K.camion({ color: 0xe8ecef, largo: 8 }); const caja3 = new T.Group(); caja3.position.set(-3.6, 1.35, 0); volq.add(caja3); [-1, 1].forEach(s2 => caja(5.4, 1.0, 0.08, K.mS(0xe8894a), 2.7, 0.55, s2 * 1.15, caja3)); caja(5.4, 0.1, 2.3, K.mS(0xe8894a), 2.7, 0.05, 0, caja3); caja(0.08, 1.0, 2.3, K.mS(0xe8894a), 5.4, 0.55, 0, caja3);
    const aridoC = caja(5.2, 0.7, 2.1, K.mS(0xb9b1a4, { roughness: 1, map: OB.tex.tierra(3) }), 2.7, 0.45, 0, caja3); etiqueta(volq, 'Árido RCD 0/6 → PLAEX-crete', '#E8894A');
    const caeV = FX.emisor({ n: 260, geo: new T.IcosahedronGeometry(0.5, 0), colores: OB.PALETA.rcd, semilla: 140 }); g.add(caeV);
    const R3 = [[80, -28], [82, -42], [78, -56], [72, -66]], v3 = recorrido(volq, R3, [0, 3], [3, 8, 4, 8], 11);
    // 4 · hormigonera: torre de la planta de hormigón → i-Slab · iPath (calle propia, x = 71)
    const horm = K.camion({ color: 0xe8ecef, largo: 8 }); const tambor = new T.Group(); tambor.position.set(-1.4, 2.5, 0); horm.add(tambor); const tb = cil(1.0, 1.15, 4.2, K.mS(0xf2b705, { roughness: 0.45 }), 0, 0, 0, tambor, 18); tb.rotation.z = Math.PI / 2 - 0.18;
    for (let i = 0; i < 3; i++) { const h = new T.Mesh(new T.TorusGeometry(1.05, 0.04, 4, 20), Mt.oscuro); h.rotation.y = Math.PI / 2; h.position.x = -1.4 + i * 1.4; tambor.add(h); } etiqueta(horm, 'Hormigón con árido RCD → i-Slab · iPath', '#c6f432', 5.2);
    const hormigon = FX.emisor({ n: 260, geo: new T.SphereGeometry(0.5, 6, 4), colores: ['#8f8b84', '#9a958d', '#85817a'], semilla: 86 }); g.add(hormigon);
    const R4 = [[71, 6.6], [71, 16], [71, 28], [71, 40]], v4 = recorrido(horm, R4, [0, 3], [4, 5, 2.5, 5]);
    // calles de servicio fuera de la solera (la solera del gestor ya es firme)
    pista([[-51, -34], [-51, -46], [-40, -50]], 9); pista([[40, -34], [50, -42], [64, -62], [69, -80]], 5); pista([[82, -34], [82, -42], [78, -56], [72, -66]], 6); pista([[71, 34], [71, 41]], 6); pista([[58, 25], [58, 40]], 6);
    const P = (x, y, z) => new T.Vector3(x, y, z);
    function pintar(TC, t) { const on = TC > 31; [cam1, agv, volq, horm].forEach(o => o.visible = on);
      const r1 = v1(t); sacos.visible = (r1.parada === 0 && r1.k > 0.5) || r1.tramo === 0 || (r1.parada === 1 && r1.k < 0.45); tabl.visible = (r1.parada === 1 && r1.k > 0.55) || r1.tramo === 1 || (r1.parada === 2 && r1.k < 0.5); e1a.visible = sacos.visible && !tabl.visible; e1b.visible = tabl.visible;
      const r2 = v2(t); fardos.visible = (r2.parada === 0 && r2.k > 0.5) || r2.tramo === 0 || (r2.parada === 1 && r2.k < 0.5); const viajes = Math.floor((t + 7) / 31); fardosDest.forEach((b, i) => b.visible = i < 4 + (viajes % 3) * 4);
      const r3 = v3(t), bas = r3.parada === 1 ? Math.sin(cl(r3.k) * Math.PI) : 0; caja3.rotation.z = bas * 0.75; aridoC.visible = r3.tramo === 0 || (r3.parada === 1 && r3.k < 0.55) || (r3.parada === 0 && r3.k > 0.5);
      volq.updateMatrixWorld(true); const pc = new T.Vector3(-3.8, 1.2, 0).applyMatrix4(volq.matrixWorld); caeV.pintar(t, { origen: [pc.x, pc.y, pc.z], caja: [0.4, 0.2, 1.8], vel: [0, -0.5, 0], disp: [0.6, 0.3, 0.6], g: -9.81, vidaA: 0.4, vidaB: 0.6, tope: 0.15, escala: 0.08, giro: 5, densidad: r3.parada === 1 && r3.k > 0.2 && r3.k < 0.7 && on ? 1 : 0 });
      const r4 = v4(t); tambor.rotation.x = t * (r4.parada === 0 ? 3 : 1); hormigon.pintar(t, { origen: [71, 4.4, 6.6], caja: [0.3, 0.1, 0.3], vel: [0, -1, 0], disp: [0.1, 0.1, 0.1], g: -9.81, vidaA: 0.3, vidaB: 0.4, tope: 2.2, escala: 0.14, giro: 2, densidad: r4.parada === 0 && on ? 1 : 0 }); }
    const KH = [[0, -36, 30, -12, -70, 3, -66], [0.3, -26, 72, 92, -10, 0, -40], [0.66, 40, 142, 202, 30, 0, -12], [1, 30, 175, 225, 32, 0, -14]];
    const pts = () => [{ p: P(0, 14, -4), t: 'Centro de gestión', d: 'todo entra en bruto' }, { p: P(SITIO.tablero.x, 16, SITIO.tablero.z), t: 'PLASTICPeople', d: 'escama → tablero' }, { p: P(-81, 16, -70), t: 'Palas · nave cerrada', d: 'pegada a PLASTICPeople' }, { p: P(SITIO.plaex.x, 12, SITIO.plaex.z), t: 'PLAEX', d: 'mixto + árido → bloque A1' },
      { p: P(SITIO.islab.x, 16, SITIO.islab.z), t: 'i-Slab · iPath', d: 'placa J y pieza iPath' }, { p: P(64, 12, -12), t: 'Planta RCD', d: 'árido 0/6 · 6/12 · 12/20' }, { p: P(73, 16, 6), t: 'Planta de hormigón', d: 'hormigonera a i-Slab' }];
    return { SITIO, pintar, KH, pts };
  }

  TR.cgm = function (ctx) {
    const Mt = K.mats(), OM = OB.materiales(), g = new T.Group(); g.visible = false; ctx.escena.add(g); const dummy = new T.Object3D();
    // ---------- terreno, viales y nave ----------
    const solera = caja(150, 0.2, 70, K.mS(0xa9a6a0, { roughness: 0.92, metalness: 0, map: OB.tex.hormigon(14) }), 5, -0.1, 0, g);
    const vial = caja(200, 0.02, 7, K.mS(0xffffff, { roughness: 0.95, map: OB.tex.asfalto(30) }), -10, 0.01, 16, g);
    for (let x = -100; x < 90; x += 6) caja(3, 0.012, 0.15, K.mS(0xf2f2f2, { roughness: 0.6 }), x, 0.03, 16, g).castShadow = false;
    const nave = K.nave(90, 26, 11, g, { huecos: [[-42.5, -36.5], [-29.5, -23.5]], puertaFondo: [37, 43, 5.2] }); /* portón trasero: salida de fardos a PLAEX */ /* portones de las bahías: sin pilar en el paso del camión */ nave.position.set(0, 0, -4);
    caja(90, 0.5, 0.25, K.mS(0xc6f432, { roughness: 0.5 }), 0, 10.5, 9.0, g); // dintel frontal con banda de color
    // rótulo de la nave
    { const p = K.panelLED(14, 1.4, 1024); p.escribir(['CENTRO DE GESTIÓN DE RESIDUOS', 'Recepción · triaje · granza · árido'], '#c6f432'); p.position.set(-26, 12.3, 9.2); g.add(p); }
    // bahías de recepción: muros de bloques de hormigón tipo «lego» (1,6 × 0,8 × 0,8 m)
    const BAH = [{ x: -40, n: 'RCD mixto · LER 17 09 04', c: '#E8894A' }, { x: -26, n: 'Plástico mixto · LER 17 02 03 / 15 01 02', c: '#56DCE6' }];
    const lego = new T.InstancedMesh(new T.BoxGeometry(1.6, 0.8, 0.8), K.mS(0xb9b4aa, { roughness: 0.95, map: OB.tex.hormigon(1) }), 220); lego.castShadow = lego.receiveShadow = true; g.add(lego); let nl = 0;
    const legoEn = (x, y, z, rot) => { dummy.position.set(x, y, z); dummy.rotation.set(0, rot, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); lego.setMatrixAt(nl++, dummy.matrix); };
    [-47, -33, -19].forEach(x => { for (let z = -9; z < 2.5; z += 1.6) for (let h = 0; h < 4; h++) legoEn(x, 0.4 + h * 0.8, z + 0.8 + (h % 2) * 0.4 * 0, Math.PI / 2); });
    for (let x = -47; x < -19; x += 1.6) for (let h = 0; h < 4; h++) legoEn(x + 0.8, 0.4 + h * 0.8, -9.4, 0); lego.count = nl;
    BAH.forEach(b => { const p = K.panelLED(4.6, 0.9, 512); p.escribir([b.n.split(' · ')[0], b.n.split(' · ')[1]], b.c); p.position.set(b.x, 4.1, -8.9); g.add(p); });
    // ---------- báscula con arco RFID, barrera, caseta y panel ----------
    const BX = -46, BZ = 16; const bas = new T.Group(); bas.position.set(BX, 0, BZ); g.add(bas);
    caja(18, 0.25, 3.4, K.mS(0x6b7178, { roughness: 0.6, metalness: 0.5, map: OB.tex.chapa(1) }), 0, 0.12, 0, bas); [-1, 1].forEach(s => caja(18, 0.12, 0.12, Mt.amarillo, 0, 0.26, s * 1.7, bas));
    const arco = new T.Group(); bas.add(arco); [-1, 1].forEach(s => caja(0.35, 6, 0.35, Mt.blanco, 0, 3, s * 2.6, arco)); caja(0.5, 0.6, 5.6, Mt.blanco, 0, 6.1, 0, arco);
    const leds = []; [-1, 1].forEach(s => [1.4, 2.6, 3.8].forEach(y => { const l = caja(0.12, 0.5, 0.36, Mt.led, s * 0.0 + 0.2, y, s * 2.6, arco); l.castShadow = false; leds.push(l); }));
    const antena = (y, z) => caja(0.08, 0.7, 0.55, Mt.oscuro, 0.25, y, z, arco); antena(4.6, 2.4); antena(4.6, -2.4); antena(5.6, 0);
    const caseta = new T.Group(); caseta.position.set(-8.5, 0, 4.6); bas.add(caseta); caja(3.2, 2.8, 2.4, Mt.blanco, 0, 1.4, 0, caseta); caja(3.22, 0.9, 1.6, Mt.cristal, 0, 1.9, 0.1, caseta); caja(3.6, 0.15, 2.8, Mt.gris, 0, 2.88, 0, caseta);
    const panelB = K.panelLED(3.6, 2.0, 512); panelB.position.set(3, 3.2, 2.6); bas.add(panelB); caja(0.15, 3.0, 0.15, Mt.gris, 3, 1.5, 2.55, bas);
    const barrera = new T.Group(); barrera.position.set(9.6, 1.0, 2.2); bas.add(barrera); caja(0.4, 1.2, 0.4, Mt.amarillo, 0, -0.4, 0, barrera); const brazoB = new T.Group(); barrera.add(brazoB); caja(0.12, 0.12, 4.4, Mt.rojo, 0, 0.25, -2.2, brazoB);
    const opBas = K.operario(0x56dce6); opBas.position.set(-1.2, 0, 3.2); bas.add(opBas);
    // ---------- dos camiones con su física de vertido ----------
    const muro = (xw, zw, hx, hz, h = 1.7) => ({ xw, zw, hx, hz, h });
    const marco = (cx) => { const mm = new T.Matrix4().compose(new T.Vector3(cx, 0, 4), new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0)), new T.Vector3(1, 1, 1)); return mm; };
    const murosEn = (cx) => { // muros de la bahía en el marco del camión parado (x local = +z mundo, z local = −x mundo)
      const inv = marco(cx).clone().invert(), out = []; [[cx, -9.4, 14, 0.4], [cx - 7, -3.5, 0.4, 6.5], [cx + 7, -3.5, 0.4, 6.5]].forEach(([x, z, hx, hz]) => { const c = new T.Vector3(x, 1.6, z).applyMatrix4(inv); const ex = new T.Vector3(hx, 0, hz).applyMatrix4(new T.Matrix4().extractRotation(inv)); out.push({ h: [Math.abs(ex.x), 1.6, Math.abs(ex.z)], c: [c.x, c.y, c.z] }); }); return out; };
    const cascoGeo = [0, 1, 2, 3].map(v => OB.cascote(v));
    const tabla = (() => { const geo = new T.BoxGeometry(1.6, 0.05, 0.2); return geo; })();
    const C1 = camionVolcador(g, { color: 0xdfe4e8, colorCaja: 0xf2b705, semilla: 31, mu: 0.8, rotulo: ['LER 17 09 04', 'Obra · lote L-0412'], muros: murosEn(-40),
      carga: [['c0', 14, FIS.FORMAS.cascote, cascoGeo[0], OM.hormigon, OB.PALETA.rcd], ['c1', 14, FIS.FORMAS.cascote, cascoGeo[1], OM.hormigon, OB.PALETA.rcd], ['c2', 12, FIS.FORMAS.cascote, cascoGeo[2], OM.hormigon, OB.PALETA.rcd],
        ['tabla', 8, FIS.FORMAS.segmento(1.6, 0.08), tabla, K.mS(0xffffff, { roughness: 0.9 }), ['#a57a4e', '#8c6a46', '#b58e60']], ['bolsa', 8, FIS.FORMAS.bolsa, OB.bolsa(), OM.bolsa, OB.PALETA.bolsa], ['caja', 4, FIS.FORMAS.caja, OB.caja(), OM.pp, OB.PALETA.caja]] });
    const C2 = camionVolcador(g, { color: 0x2f6f9e, colorCaja: 0x1f3a6b, semilla: 47, mu: 0.6, VH: 1.9, rotulo: ['LER 17 02 03', 'Recogida · lote P-2291'], muros: murosEn(-26),
      carga: [['silla', 14, FIS.FORMAS.silla, OB.silla(true), OM.pp, OB.PALETA.silla], ['caja', 14, FIS.FORMAS.caja, OB.caja(), OM.pp, OB.PALETA.caja], ['bolsa', 16, FIS.FORMAS.bolsa, OB.bolsa(), OM.bolsa, OB.PALETA.bolsa],
        ['botella', 16, FIS.FORMAS.botella, OB.botella(), OM.pet, OB.PALETA.botella], ['bala', 6, FIS.FORMAS.bala, OB.bala(), OM.bala, ['#e9eef2', '#d9e2ea', '#f2ede4']]] });
    // maniobra real: pasa de largo, entra marcha atrás girando (r = 9 m) y termina recto en la bahía, por el portón sin pilar
    const R1 = ruta([[{ recta: [-110, 16, -31, 16] }], [{ arco: [-31, 7, 9, Math.PI / 2, Math.PI] }, true], [{ recta: [-40, 7, -40, 4] }, true]]), R2 = ruta([[{ recta: [-130, 16, -17, 16] }], [{ arco: [-17, 7, 9, Math.PI / 2, Math.PI] }, true], [{ recta: [-26, 7, -26, 4] }, true]]);
    const sBas1 = 110 - 46 - 0, sBas2 = 130 - 46; // distancia a la báscula (centro del camión sobre la plataforma)
    // salida: tras volcar, el camión avanza y se va por el vial (otra ruta)
    const S1 = ruta([[{ recta: [-40, 4, -40, 7] }], [{ arco: [-31, 7, 9, Math.PI, Math.PI / 2] }], [{ recta: [-31, 16, 120, 16] }]]), S2 = ruta([[{ recta: [-26, 4, -26, 7] }], [{ arco: [-17, 7, 9, Math.PI, Math.PI / 2] }], [{ recta: [-17, 16, 120, 16] }]]);
    // ---------- pulpo (manipulador de material) ----------
    const PX = -15.5, PZ = -2.5; const pulpo = new T.Group(); pulpo.position.set(PX, 0, PZ); g.add(pulpo);
    caja(4.2, 0.9, 3.4, Mt.oscuro, 0, 0.55, 0, pulpo); [-1.5, 1.5].forEach(z => { caja(4.6, 0.9, 0.7, Mt.goma, 0, 0.45, z, pulpo); });
    const sup = new T.Group(); sup.position.y = 1.1; pulpo.add(sup); caja(3.4, 1.2, 2.8, Mt.amarillo, -0.4, 0.6, 0, sup); caja(1.4, 1.4, 2.6, Mt.oscuro, -1.6, 0.9, 0, sup);
    const torreC = caja(0.5, 3.2, 0.5, Mt.amarillo, 0.6, 2.6, 0.9, sup); const cabP = new T.Group(); cabP.position.set(0.9, 4.4, 0.9); sup.add(cabP); caja(1.6, 1.8, 1.3, Mt.cabina, 0, 0.9, 0, cabP); caja(1.62, 1.1, 1.32, Mt.cristal, 0.05, 1.05, 0, cabP);
    const opP = K.operario(0xf59e0b); opP.scale.setScalar(0.9); opP.position.set(0, 0.1, 0); opP.pose('cargar', 0.25); cabP.add(opP);
    const L1 = 7.2, L2 = 5.6, hombro = new T.Group(); hombro.position.set(0.8, 1.4, -0.6); sup.add(hombro); const pluma = caja(L1, 0.6, 0.55, Mt.amarillo, L1 / 2, 0, 0, hombro);
    const codo = new T.Group(); codo.position.x = L1; hombro.add(codo); caja(L2, 0.45, 0.45, Mt.amarillo, L2 / 2, 0, 0, codo);
    const pinza = new T.Group(); pinza.position.x = L2; codo.add(pinza); const cabezaP = cil(0.35, 0.35, 0.6, Mt.oscuro, 0, -0.4, 0, pinza, 14);
    const garras = [0, 1, 2, 3, 4].map(k => { const a = new T.Group(); a.rotation.y = k / 5 * Math.PI * 2; pinza.add(a); const b = new T.Group(); b.position.set(0.3, -0.7, 0); a.add(b); caja(0.12, 1.2, 0.35, Mt.oscuro, 0.1, -0.55, 0, b); return b; });
    const cil1 = cil(0.1, 0.1, 1, Mt.inox, 0, 0, 0, g, 8);
    const cargaPulpo = new T.Group(); g.add(cargaPulpo); { const RR = FX.rng(5); for (let i = 0; i < 9; i++) { const tipo = ['silla', 'caja', 'bolsa', 'botella'][i % 4]; const m = new T.Mesh(tipo === 'silla' ? OB.silla(true) : tipo === 'caja' ? OB.caja() : tipo === 'bolsa' ? OB.bolsa() : OB.botella(), tipo === 'botella' ? OM.pet : tipo === 'bolsa' ? OM.bolsa : OM.pp); m.position.set((RR() - 0.5) * 0.8, -RR() * 0.8, (RR() - 0.5) * 0.8); m.rotation.set(RR() * 6, RR() * 6, RR() * 6); m.castShadow = true; cargaPulpo.add(m); } }
    // ---------- línea de triaje (z = −10) ----------
    const ZL = -10.5, HOP = new T.Vector3(-12.5, 0, ZL);
    const tolvaA = K.tolva([1.3, 1.0], [2.6, 2.0], 1.6, K.mS(0xf2b705, { side: T.DoubleSide, roughness: 0.5, metalness: 0.25 })); tolvaA.position.set(HOP.x, 2.6, ZL); g.add(tolvaA); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.25, 2.6, 0.25, Mt.gris, HOP.x + a * 1.2, 1.3, ZL + b * 0.9, g));
    const cAli = K.cinta([HOP.x, 2.3, ZL], [-5.6, 3.6, ZL], 1.4, g, { faldon: true, color: Mt.amarillo });
    // trómel: tambor perforado inclinado que gira
    const TRX = -2.2, trom = new T.Group(); trom.position.set(TRX, 3.0, ZL); trom.rotation.z = -0.06; g.add(trom);
    const perf = FX.canvas('perforado', 128, (x, n) => { x.fillStyle = '#9aa4ad'; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc((i + 0.5 + (j % 2) * 0.5) * n / 4, (j + 0.5) * n / 4, n / 11, 0, Math.PI * 2); x.fill(); } }, 1).clone(); perf.repeat.set(10, 4); perf.wrapS = perf.wrapT = T.RepeatWrapping; perf.needsUpdate = true;
    const tambor = new T.Mesh(new T.CylinderGeometry(1.3, 1.3, 7, 36, 1, true), new T.MeshStandardMaterial({ map: perf, alphaTest: 0.5, side: T.DoubleSide, metalness: 0.7, roughness: 0.4 })); tambor.rotation.z = Math.PI / 2; tambor.castShadow = true; trom.add(tambor);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, el = new T.Mesh(new T.BoxGeometry(0.08, 6.8, 0.22), Mt.acero); el.position.set(Math.cos(a) * 1.18, 0, Math.sin(a) * 1.18); el.rotation.y = -a; tambor.add(el); } // elevadores interiores (se ve el giro)
    [[-3.2, 1], [3.2, 1], [-3.2, -1], [3.2, -1]].forEach(([x, s]) => { const r = cil(0.22, 0.22, 0.2, Mt.oscuro, TRX + x, 1.86, ZL + s * 0.95, g, 14); r.rotation.z = Math.PI / 2; }); // rodillos de apoyo
    K.motor(g, TRX + 3.9, 2.1, ZL - 1.0, 0, 1.1);
    [-3.2, 3.2].forEach(x => { const r = new T.Mesh(new T.TorusGeometry(1.36, 0.08, 8, 40), Mt.acero); r.position.x = x; r.rotation.y = Math.PI / 2; trom.add(r); });
    [[-2.6, -1], [2.6, -1], [-2.6, 1], [2.6, 1]].forEach(([x, s]) => caja(0.3, 1.9, 0.3, Mt.azul, TRX + x, 0.95, ZL + s * 1.3, g)); caja(7.2, 0.3, 3.0, Mt.azul, TRX, 1.75, ZL, g);
    const finosM = new T.Mesh(new T.ConeGeometry(1, 1, 30, 3), K.mS(0x8c857a, { roughness: 1, map: OB.tex.tierra(3) })); finosM.position.set(TRX, 0, ZL + 2.6); finosM.castShadow = finosM.receiveShadow = true; g.add(finosM);
    const cT = K.cinta([1.6, 2.4, ZL], [10.8, 2.4, ZL], 1.2, g, { color: Mt.azul });
    // separador magnético overband: carcasa sobre la cinta y banda transversal
    const OVX = 4.4, over = new T.Group(); over.position.set(OVX, 3.5, ZL); g.add(over); caja(1.6, 0.7, 2.4, Mt.naranja, 0, 0, 0, over); const bandaO = caja(1.9, 0.08, 3.2, Mt.cinta, 0, -0.42, 0.3, over); [-1, 1].forEach(s => cil(0.2, 0.2, 2.0, Mt.acero, 0, -0.42, 0.3 + s * 1.5, over, 12).rotation.z = Math.PI / 2);
    [[-0.7, -1], [0.7, -1], [-0.7, 1], [0.7, 1]].forEach(([x, s]) => caja(0.1, 1.4, 0.1, Mt.gris, OVX + x, 4.4, ZL + s * 1.2, g)); caja(1.8, 0.1, 2.6, Mt.gris, OVX, 5.1, ZL, g);
    const contMet = caja(1.6, 0.9, 1.4, Mt.gris, OVX, 0.45, ZL + 2.7, g);
    // separador óptico NIR con campana, línea de escaneo y barra de soplado
    const NX = 9.2, nir = new T.Group(); nir.position.set(NX, 2.4, ZL); g.add(nir); caja(2.6, 1.2, 1.9, Mt.blanco, 0, 1.0, 0, nir); caja(2.62, 0.25, 1.92, Mt.lima, 0, 1.55, 0, nir);
    const lineaNIR = caja(0.06, 0.02, 1.3, Mt.nir, 0, 0.42, 0, nir); lineaNIR.castShadow = false; const haz = new T.Mesh(new T.PlaneGeometry(0.06, 0.95), new T.MeshBasicMaterial({ color: 0x6a7dff, transparent: true, opacity: 0.35, toneMapped: false, depthWrite: false, side: T.DoubleSide })); haz.position.set(0, 0.92, 0); haz.rotation.y = Math.PI / 2; nir.add(haz);
    const soplado = caja(0.15, 0.15, 1.3, Mt.inox, 1.6, 0.05, 0, nir); const tolvaN1 = K.tolva([0.6, 0.6], [0.9, 0.9], 1.2, K.mS(0xc9d0d6, { side: T.DoubleSide, metalness: 0.8, roughness: 0.3 })); tolvaN1.rotation.x = Math.PI; tolvaN1.position.set(NX + 2.6, 2.1, ZL); g.add(tolvaN1);
    // cabina de triaje elevada sobre la cinta de rechazo, con operarios
    const cE = K.cinta([11.6, 2.2, ZL], [14.8, 4.6, ZL], 1.0, g, { color: Mt.azul }), CBX = 19;
    const cabT = new T.Group(); cabT.position.set(CBX, 4.0, ZL); g.add(cabT); caja(8.4, 0.2, 5, Mt.gris, 0, 0, 0, cabT); caja(8.4, 2.6, 0.08, Mt.vidrio, 0, 1.4, 2.5, cabT); caja(8.4, 2.6, 0.08, Mt.vidrio, 0, 1.4, -2.5, cabT); caja(8.4, 0.2, 5, Mt.blanco, 0, 2.8, 0, cabT); caja(0.08, 2.6, 5, Mt.vidrio, 4.2, 1.4, 0, cabT);
    for (let x = -4; x <= 4; x += 2) [-2.5, 2.5].forEach(z => caja(0.12, 4.0, 0.12, Mt.gris, CBX + x, 2.0, ZL + z, g));
    const cTr = K.cinta([CBX - 4, 4.7, ZL], [CBX + 4.2, 4.7, ZL], 1.0, g, { color: Mt.azul });
    const opsT = [[-2.6, -1], [-0.6, 1], [1.4, -1], [3.0, 1]].map(([x, s], i) => { const o = K.operario(i % 2 ? 0xc6f432 : 0xf59e0b, i % 2 ? 0x56dce6 : 0xffffff); o.position.set(x, 0.1, s * 1.05); o.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; cabT.add(o); return o; });
    const FRAC = [['PE film', '#e9eef2', 0.28], ['PP rígido', '#2f5f9e', 0.22], ['PET', '#9fd3e6', 0.12], ['Mezcla → PLAEX', '#7a7f86', 0.18], ['Madera', '#a57a4e', 0.05], ['Rechazo', '#4a4440', 0.12], ['Metal', '#8a96a3', 0.03]];
    const bunk = FRAC.slice(0, 6).map(([n, c, p], i) => { const x = CBX - 3.6 + i * 1.45, b = new T.Group(); b.position.set(x, 0, ZL - 0.2); g.add(b); caja(0.12, 1.6, 2.4, Mt.hormigon, -0.68, 0.8, 0, b); const rel = caja(1.2, 1, 2.2, K.mS(c, { roughness: 0.85, map: OB.tex.bala() }), 0, 0.5, 0, b); const tubo = cil(0.18, 0.18, 2.2, Mt.inox, 0, 2.9, 0, b, 10); return { rel, p, n, c }; });
    // prensa embaladora horizontal: canal, tolva superior, empujador y balas con fleje
    const PBX = 28.5, prensa = new T.Group(); prensa.position.set(PBX, 0, ZL); g.add(prensa); caja(7.5, 1.6, 1.8, Mt.verde, 0, 1.0, 0, prensa); const tolvaP = K.tolva([0.8, 0.8], [1.3, 1.1], 1.4, K.mS(0x2e6b4a, { side: T.DoubleSide })); tolvaP.position.set(-1.2, 1.8, 0); prensa.add(tolvaP);
    caja(2.0, 1.4, 1.6, Mt.oscuro, -4.6, 0.9, 0, prensa); const emp = caja(0.4, 1.1, 1.1, Mt.inox, -2.8, 1.0, 0, prensa); const vastP = cil(0.12, 0.12, 1, Mt.inox, -3.4, 1.0, 0, prensa, 10); vastP.rotation.z = Math.PI / 2;
    const cP = K.cinta([23.4, 4.6, ZL], [27.0, 3.4, ZL], 0.9, g);
    const balaG = OB.bala(), balasCol = FRAC.slice(0, 4).map(([, c]) => K.balaMat(c)), ACOP = FRAC.slice(0, 4).map((f, k) => { const im = new T.InstancedMesh(balaG, balasCol[k], 12); im.castShadow = im.receiveShadow = true; g.add(im); return im; });
    const balaSale = new T.Mesh(balaG, balasCol[0]); balaSale.castShadow = true; g.add(balaSale);
    [0, 1, 2, 3].forEach(k => { const p = K.panelLED(2.6, 0.6, 384); p.escribir([FRAC[k][0], k === 3 ? 'a PLAEX' : 'a granza / PLASTICPeople'], FRAC[k][1] === '#e9eef2' ? '#c6f432' : '#56DCE6'); p.position.set(35 + k * 3.0, 2.9, -13.9); g.add(p); });
    // ---------- línea de granza (frente de la nave): triturador, lavado, extrusora, filtro, corte en cabeza, secado, big-bag ----------
    const ZG = 3.0, GX0 = 2;
    const trit = new T.Group(); trit.position.set(GX0, 0, ZG); g.add(trit); caja(2.2, 2.2, 2.0, Mt.azul, 0, 1.1, 0, trit); const tolvaT = K.tolva([0.9, 0.8], [1.5, 1.3], 1.2, K.mS(0xf2b705, { side: T.DoubleSide })); tolvaT.position.y = 2.2; trit.add(tolvaT);
    const balaIn = new T.Mesh(balaG, balasCol[1]); balaIn.castShadow = true; g.add(balaIn);
    const cLav = K.cinta([GX0 + 1.2, 0.8, ZG], [GX0 + 4.6, 2.2, ZG], 0.7, g);
    const lav = new T.Group(); lav.position.set(GX0 + 6, 0, ZG); g.add(lav); caja(2.4, 1.6, 1.6, Mt.inox, 0, 1.4, 0, lav); caja(2.42, 0.5, 1.62, Mt.lima, 0, 2.0, 0, lav);
    const ext = new T.Group(); ext.position.set(GX0 + 11, 0, ZG); g.add(ext); caja(5.2, 0.9, 1.2, Mt.verde, 0, 0.45, 0, ext); const barril = cil(0.28, 0.28, 4.6, Mt.inox, 0, 1.35, 0, ext, 20); barril.rotation.z = Math.PI / 2;
    const bandas = []; for (let k = 0; k < 6; k++) { const r = cil(0.34, 0.34, 0.3, Mt.calor, -1.9 + k * 0.7, 1.35, 0, ext, 20); r.rotation.z = Math.PI / 2; r.castShadow = false; bandas.push(r); }
    caja(0.9, 1.6, 1.1, Mt.oscuro, -2.9, 0.8, 0, ext); const tolvaE = K.tolva([0.2, 0.2], [0.6, 0.6], 0.8, K.mS(0x2e6b4a, { side: T.DoubleSide })); tolvaE.position.set(-1.9, 1.65, 0); ext.add(tolvaE);
    caja(0.5, 0.9, 0.9, Mt.acero, 2.6, 1.35, 0, ext); // cambiador de malla
    const corte = new T.Group(); corte.position.set(GX0 + 14.4, 1.35, ZG); g.add(corte); cil(0.55, 0.55, 0.6, Mt.inox, 0, 0, 0, corte, 24).rotation.z = Math.PI / 2; const cuch = new T.Group(); corte.add(cuch); for (let k = 0; k < 4; k++) { const c = caja(0.04, 0.8, 0.1, Mt.acero, 0.32, 0, 0, cuch); c.rotation.x = k * Math.PI / 4; }
    const sec = cil(0.6, 0.6, 2.2, Mt.inox, GX0 + 16.2, 1.6, ZG, g, 24); const tuboG = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(GX0 + 16.2, 2.7, ZG), new T.Vector3(GX0 + 16.4, 4.2, ZG), new T.Vector3(GX0 + 18.4, 4.2, ZG), new T.Vector3(GX0 + 19, 3.2, ZG)]), 24, 0.09, 8), Mt.inox); g.add(tuboG);
    const bbG = new T.Group(); bbG.position.set(GX0 + 19, 0, ZG); g.add(bbG); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.1, 3.1, 0.1, Mt.amarillo, a * 0.7, 1.55, b * 0.7, bbG)); caja(1.5, 0.1, 1.5, Mt.amarillo, 0, 2.6, 0, bbG);
    const sacoG = new T.Mesh(OB.bigbag(), OM.bigbag); sacoG.castShadow = true; bbG.add(sacoG); const sacosG = OB.instancias(OB.bigbag(), OM.bigbag, 6, ['#ffffff'], 3); g.add(sacosG);
    const pellet = new T.CylinderGeometry(0.5, 0.5, 0.9, 8);
    const granzaCae = FX.emisor({ n: 700, geo: pellet, colores: ['#3e4348', '#5a6168', '#e8e4da', '#2f5f9e'], semilla: 61 }); g.add(granzaCae);
    const vaporG = K.nube(160, 0xe8eef2, 0.08, 62); g.add(vaporG);
    // ---------- planta de RCD y planta de hormigón (CC 4.0) y hub integral con las fábricas ----------
    const RCD = plantaRCD(g, Mt), HUB = hub(g, Mt);
    // operarios en el patio
    const opsP = [0, 1, 2].map(i => { const o = K.operario(i ? 0xc6f432 : 0xf59e0b); g.add(o); return o; });
    // flujos de material en la línea
    const esc = FX.geoEscama(), pal = ['#e9eef2', '#d6dde3', '#2f5f9e', '#9fd3e6', '#b8322a', '#d8b14a', '#2e6b4a', '#7a7f86'];
    const fAli = FX.flujo({ n: 500, puntos: [[HOP.x + 0.3, 2.4, ZL], [-5.6, 3.7, ZL]], vel: 0.9, ancho: 1.0, alto: 0.15, escala: 0.16, geo: new T.IcosahedronGeometry(0.5, 0), colores: ['#e8ecef', '#d9d4c7', '#9aa3ab', '#3a5f8a', '#a33b32', '#c9a54a', '#7d8a5a', '#2b2f33', '#b8b2a6'] }); g.add(fAli);
    const enTrom = FX.emisor({ n: 600, geo: new T.IcosahedronGeometry(0.5, 0), colores: ['#e8ecef', '#d9d4c7', '#9aa3ab', '#3a5f8a', '#a33b32', '#c9a54a', '#7d8a5a', '#2b2f33', '#b8b2a6'], semilla: 81 }); g.add(enTrom);
    const finosC = FX.emisor({ n: 500, geo: new T.IcosahedronGeometry(0.5, 0), colores: ['#8c857a', '#a19a8e', '#6f6a62'], semilla: 82 }); g.add(finosC);
    const fT = FX.flujo({ n: 900, puntos: [[1.7, 2.5, ZL], [10.8, 2.5, ZL]], vel: 1.5, ancho: 0.8, alto: 0.06, escala: 0.14, geo: esc, colores: pal }); g.add(fT);
    const metales = FX.emisor({ n: 120, geo: new T.BoxGeometry(1, 0.4, 0.6), colores: ['#6f7a85', '#8a96a3', '#4a525a'], semilla: 83 }); g.add(metales);
    const soplo = FX.emisor({ n: 600, geo: esc, colores: ['#e9eef2', '#2f5f9e', '#9fd3e6', '#e0a12b'], semilla: 84 }); g.add(soplo);
    const resto = FX.emisor({ n: 400, geo: esc, colores: ['#7a7f86', '#4a4440', '#a57a4e'], semilla: 85 }); g.add(resto);
    const fE = FX.flujo({ n: 500, puntos: [[11.7, 2.3, ZL], [14.8, 4.7, ZL], [23.2, 4.8, ZL]], vel: 1.2, ancho: 0.7, alto: 0.06, escala: 0.14, geo: esc, colores: ['#7a7f86', '#4a4440', '#a57a4e', '#e9eef2'] }); g.add(fE);
    const caidaB = FX.emisor({ n: 500, geo: esc, colores: pal, semilla: 86 }); g.add(caidaB);
    const polvo = K.nube(300, 0xfff1d6, 0.14, 87); g.add(polvo);
    // detalle de planta: pasarela de mantenimiento, escaleras, motores de cabeza, armarios y bandeja de cables
    K.pasarela(g, -6, ZL - 2.3, 12.5, ZL - 2.3, 3.4, 0.9, { lados: 0 }); K.escalera(g, -6.6, ZL - 2.3, 0, 3.4, 0); K.escalera(g, CBX - 4.7, ZL + 2.9, 0, 4.0, Math.PI);
    K.motor(g, -5.3, 3.75, ZL + 1.0, 0); K.motor(g, 10.9, 2.55, ZL + 0.9, 0); K.motor(g, 15.0, 4.85, ZL + 0.85, 0, 0.9); K.motor(g, CBX + 4.4, 4.85, ZL + 0.85, 0, 0.9);
    K.armario(g, 6.6, 0, ZL + 3.4, 0); K.armario(g, 7.5, 0, ZL + 3.4, 0); K.armario(g, PBX - 4.8, 0, ZL + 1.6, 0); K.armario(g, GX0 + 8.6, 0, ZG + 1.4, 0);
    K.bandeja(g, [[-12, 6.8, ZL + 2.4], [30, 6.8, ZL + 2.4]]); K.bandeja(g, [[0, 6.8, ZG - 1.4], [GX0 + 20, 6.8, ZG - 1.4]]);
    K.barandilla(g, [[CBX - 4.2, ZL - 2.5], [CBX + 4.2, ZL - 2.5]], 4.1); K.barandilla(g, [[CBX - 4.2, ZL + 2.5], [CBX - 4.2 + 3.5, ZL + 2.5]], 4.1);
    // ---------- línea de palas de aerogenerador (zona exterior con marquesina y puente grúa) ----------
    const PAL = palas(g, Mt);
    // aristas BIM sobre las máquinas (gemelo)
    [trom, over, nir, cabT, prensa, trit, lav, ext, bas, pulpo, PAL.trit, PAL.sierra].concat(RCD.bim).forEach(o => K.bim(o));
    // hotspots
    const P = (x, y, z) => new T.Vector3(x, y, z), marcoO = new T.Object3D();
    caja(200, 0.02, 6, K.mS(0xffffff, { roughness: 0.95, map: OB.tex.asfalto(30) }), 40, 0.012, 22.5, g);

    // ---------- balance ilustrativo ◇ ----------
    const masa1 = 7840, masa2 = 4260; // kg (contenedor 30 m³ de RCD mixto y caja de 40 m³ de plástico mixto ◇)
    const KP = (u) => {
      const kg = u < 0.1 ? 0 : u < 0.21 ? masa1 * sm(cl((u - 0.1) / 0.03)) : masa1 + masa2 * sm(cl((u - 0.21) / 0.03));
      return kg; };
    const K0 = [ // cámara [u, px, py, pz, ox, oy, oz]
      [0, -120, 44, 74, -20, 0, 0], [0.07, -86, 9, 30, -52, 2, 16], [0.13, -55, 5.2, 31, -46, 2.6, 16], [0.19, -44, 10, 34, -38, 2, 8],
      [0.25, -31, 9.2, 19, -38, 0.5, -3], [0.32, -20, 9.2, 19, -29, 0.5, -3], [0.39, -6, 8.6, 9, -19, 2.6, -5], [0.46, 4, 5.2, -2, -2, 2.8, ZL],
      [0.53, 11, 4.4, -2.5, 7, 2.4, ZL], [0.6, 15, 8.2, -1, 17, 4.6, ZL], [0.67, PBX + 1, 4.6, -1.5, PBX + 5, 1.2, -11], [0.75, 14, 4.2, 13, 14, 1.6, ZG],
      [0.8, 16, 4.0, 12, 15, 1.6, ZG], [0.9, 14, 4.2, 13, 14, 1.6, 3]];
    const CHIPS = ['Llegada', 'Báscula y LER', 'Descarga', 'Pulpo y trómel', 'Imán y NIR', 'Triaje', 'Balas', 'Granza', 'Planta RCD', 'Hormigón', 'Palas', 'Hub integral'];
    const tramo = (u) => u < 0.1 ? 0 : u < 0.2 ? 1 : u < 0.36 ? 2 : u < 0.5 ? 3 : u < 0.57 ? 4 : u < 0.63 ? 5 : u < 0.71 ? 6 : 7;
    const TX = [
      ['Todo llega en bruto', 'Contenedores de obra, recogida de envases, film agrícola y redes: lotes heterogéneos con su documento de identificación. El centro de gestión es la mina de la casa.', 'hip'],
      ['Báscula, arco RFID y código LER', 'Cada camión se pesa a la entrada y a la salida; el arco lee el contenedor y el lote, y el código LER fija qué se acepta y a qué operación va (R12, R13, R3, R5).', 'doc'],
      ['Playa de descarga', 'Dos vuelcos a la vez, por física de sólidos rígidos: RCD mixto en su bahía y plástico mixto en la suya. Nada se mezcla entre bahías de bloques de hormigón.', 'hip'],
      ['Pulpo, alimentador y trómel', 'El manipulador abre bolsas y dosifica la tolva. El trómel separa por tamaño: los finos caen por sus perforaciones antes de cualquier triaje.', 'hip'],
      ['Imán y separador óptico', 'El overband levanta los férricos. El NIR reconoce cada polímero por su firma infrarroja y un soplo de aire lo desvía a su línea.', 'hip'],
      ['Cabina de triaje', 'Personas en cabina retiran lo que la máquina no ve: impropios, madera, film enredado. Cada fracción cae a su búnker.', 'hip'],
      ['Balas por polímero', 'La prensa embaladora compacta cada fracción en balas flejadas con su pasaporte de lote: PE, PP, PET y mezcla.', 'hip'],
      ['Granza', 'Triturado, lavado, extrusión con filtro de malla y corte en cabeza: la bala sale como granza homogénea en big-bag, lista para fábrica.', 'hip'],
      ['Planta de RCD en dos etapas', 'Alimentador con precribador, machacadora de mandíbulas, overband para la ferralla y triaje manual de madera, plástico y yeso; después molino de impactos y criba de tres pisos en circuito cerrado: el rechazo grueso vuelve al molino. Cintas radiales a 0/6, 6/12 y 12/20.', 'hip'],
      ['Planta de hormigón, al lado', 'Las tolvas de árido reciclado alimentan la cinta de pesaje; cemento de dos silos por sinfín, agua, aditivo y fibra de acero de neumático reciclado entran en la amasadora de doble eje. La cuba cruza el vial hasta i-Slab · iPath. Proporción de árido RCD ◇.', 'hip'],
      ['Palas de aerogenerador', 'Llegan en tramos desde el parque eólico y se gestionan aquí, como todo. Corte en húmedo con hilo diamantado (sin polvo de vidrio), insertos metálicos de la raíz al imán, tramos sanos como perfil hueco tras ensayo de lote ◇ y el resto a trituradora de dos ejes, molino y ciclón: fibra de vidrio para bloque y hormigón, finos de resina aparte.', 'hip'],
      ['Hub integral', 'Las fábricas, pegadas al gestor y servidas por vehículos, sin cintas entre naves: un camión lleva granza y escama a PLASTICPeople y vuelve cargado de tablero para i-Slab · iPath (base y molde perdido); una plataforma autónoma saca los fardos de mixto por el portón trasero hacia PLAEX; un volquete lleva el árido RCD 0/6 y la hormigonera, el hormigón con árido reciclado a i-Slab · iPath. Cada vehículo tiene su carril ◇.', 'hip']];

    let ultimoBas = '';
    const DUR = 62; // CC 4.0 · 32 s de recepción y líneas · 10 s de planta RCD y hormigón · 10,4 s de palas · 9,6 s de hub integral
    function actualizar(uC, t, noche) {
      g.visible = true; const TC = uC * DUR, enRCD = TC >= 32 && TC < 42, enPalas = TC >= 42 && TC < 52.4, enHub = TC >= 52.4, tpal = cl(TC - 42, 0, 10.4);
      const u = TC < 32 ? TC / 40 : TC < 42 ? 0.8 + (TC - 32) / 10 * 0.09 : TC < 52.4 ? 0.89 : 0.89 + (TC - 52.4) / 9.6 * 0.11, tc = u * 40; // u: reloj de las líneas (más lento en RCD; quieto con las palas)
      PAL.pintar(tpal, t);
      nave.lamps.forEach(l => l.visible = true);
      // camión 1: llega, se pesa, entra marcha atrás, vuelca y se va
      const posC = (R, sB, ua, ub, uc, ud, obj) => { // ua→ub hasta báscula, ub→uc parado, uc→ud a bahía
        const s = u < ua ? -30 : u < ub ? lerp(-30 + 0, sB, sm(rango(u, ua, ub))) : u < uc ? sB : lerp(sB, R.total, sm(rango(u, uc, ud))); R.en(Math.max(0, s), obj); if (s < 0) obj.position.x += s; return s; };
      const vuelco = (C, R, S, sB, ua, ub, uc, ud, uv, us) => { // uv: empieza el vuelco · us: sale
        if (u < us) { C.cam.visible = true; const s = posC(R, sB, ua, ub, uc, ud, C.cam); C.cam.rodar(s); } else { const s2 = (u - us) * 40 * 12; S.en(s2, C.cam); C.cam.rodar(s2); C.cam.visible = s2 < S.total - 1; }
        const sim = u < uv ? C.SIM0 : Math.min(11.9, C.SIM0 + (u - uv) * 40); const a = u < uv ? 0 : C.angB(sim) * (1 - sm(rango(u, us - 0.05, us)));
        if (u < uv) { C.cargaG.position.copy(C.cam.position); C.cargaG.rotation.copy(C.cam.rotation); } else { R.en(R.total, C.cargaG); }
        C.pintar(sim, a); return sim; };
      const sim1 = vuelco(C1, R1, S1, sBas1, 0.02, 0.1, 0.16, 0.24, 0.24, 0.37), sim2 = vuelco(C2, R2, S2, sBas2, 0.1, 0.21, 0.235, 0.3, 0.3, 0.44);
      // báscula: panel, leds y barrera
      const enBas = u > 0.1 && u < 0.165 ? 1 : u > 0.21 && u < 0.24 ? 2 : 0, kg = KP(u);
      const txt = enBas === 1 ? ['ENTRADA · 1/2', `${Math.round(lerp(0, masa1 + 14300, sm(rango(u, 0.1, 0.13)))).toLocaleString('es-ES')} kg bruto`, 'LER 17 09 04', 'DI-0412 · RFID ok'] : enBas === 2 ? ['ENTRADA · 2/2', `${(masa2 + 15100).toLocaleString('es-ES')} kg bruto`, 'LER 17 02 03', 'DI-2291 · RFID ok'] : ['BÁSCULA', 'Esperando vehículo', 'Gestor autorizado', 'Pesaje doble'];
      if (txt.join() !== ultimoBas) { panelB.escribir(txt, enBas ? '#c6f432' : '#56DCE6'); ultimoBas = txt.join(); }
      leds.forEach((l, i) => { l.material = enBas && Math.floor(t * 6 + i) % 2 ? Mt.verdeLed : Mt.led; });
      brazoB.rotation.x = ((u > 0.155 && u < 0.19) || (u > 0.232 && u < 0.26) ? 1.45 : 0);
      opBas.pose(enBas ? 'senalar' : 'pie'); opBas.rotation.y = 0.6;
      // pulpo: ciclos coger → girar → soltar sobre la tolva (desde u 0.36); cinemática de dos segmentos
      const pileW = C2.centroLocal.clone(); R2.en(R2.total, marcoO); marcoO.updateMatrix(); pileW.applyMatrix4(marcoO.matrix); pileW.y = 0.9;
      const tp = Math.max(0, tc - 0.36 * 40), ciclo = 6.0, fc = (tp % ciclo) / ciclo, nCic = Math.floor(tp / ciclo);
      const sobreT = new T.Vector3(HOP.x, 6.6, ZL), arriba = (p) => p.clone().setY(7.5);
      let obj, cerrada; if (u < 0.36) { obj = arriba(pileW); cerrada = 0; }
      else if (fc < 0.18) { obj = arriba(pileW).lerp(pileW, sm(fc / 0.18)); cerrada = 0; } else if (fc < 0.28) { obj = pileW.clone(); cerrada = sm((fc - 0.18) / 0.1); }
      else if (fc < 0.42) { obj = pileW.clone().lerp(arriba(pileW), sm((fc - 0.28) / 0.14)); cerrada = 1; } else if (fc < 0.7) { const k = sm((fc - 0.42) / 0.28); obj = arriba(pileW).lerp(sobreT, k); obj.y = 7.5 + Math.sin(k * Math.PI) * 0.8; cerrada = 1; }
      else if (fc < 0.82) { obj = sobreT.clone(); cerrada = 1 - sm((fc - 0.7) / 0.12); } else { obj = sobreT.clone().lerp(arriba(pileW), sm((fc - 0.82) / 0.18)); cerrada = 0; }
      const base = new T.Vector3(PX, 0, PZ), yaw = Math.atan2(-(obj.z - PZ), obj.x - PX); sup.rotation.y = yaw; sup.updateMatrixWorld(true);
      const hW = new T.Vector3(); hombro.getWorldPosition(hW); const dh = Math.hypot(obj.x - hW.x, obj.z - hW.z) - 0.0, dv = obj.y + 1.0 - hW.y, [q1, q2] = K.ik2(L1, L2, dh, dv);
      hombro.rotation.z = q1; codo.rotation.z = q2; pinza.rotation.z = -(q1 + q2); garras.forEach(b => b.rotation.z = lerp(0.55, -0.05, cerrada));
      pulpo.updateMatrixWorld(true); const pc = new T.Vector3(); pinza.getWorldPosition(pc); cargaPulpo.visible = cerrada > 0.6 && fc > 0.24 && fc < 0.78 && u > 0.36; cargaPulpo.position.copy(pc).add(new T.Vector3(0, -1.3, 0));
      { const a = new T.Vector3(1.2, 0.8, -0.6).applyMatrix4(sup.matrixWorld), b = new T.Vector3(2.8, -0.3, 0).applyMatrix4(hombro.matrixWorld); K.entre(cil1, a, b); }
      // línea: alimentación, trómel, imán, NIR, triaje, prensa
      const tL = Math.max(0, tc - 0.38 * 40); const on = u > 0.37;
      cAli.mover(t, 0.9); cT.mover(t, 1.5); cE.mover(t, 1.2); cTr.mover(t, 1.0); cP.mover(t, 1.0); cLav.mover(t, 0.8);
      fAli.pintar(tL, { t0: 0.5 }); tambor.rotation.x = t * 1.6; /* gira sobre su propio eje */ enTrom.pintar(tL, { origen: [TRX, 3.0, ZL], caja: [5.5, 0.6, 1.2], vel: [0.6, 1.2, 0], disp: [0.5, 0.8, 0.6], g: -9.81, vidaA: 0.5, vidaB: 0.8, t0: 1.5, tope: 2.0, yMin: 1.9, escala: 0.13, giro: 6 });
      finosC.pintar(tL, { origen: [TRX, 1.7, ZL], caja: [5, 0.1, 2.2], vel: [0, -1, 0.6], disp: [0.3, 0.3, 0.6], g: -9.81, vidaA: 0.45, vidaB: 0.6, t0: 2.0, tope: 0, escala: 0.06, giro: 4 }); { const k = sm(rango(tc, 18, 40)); finosM.scale.set(0.3 + k * 1.3, 0.2 + k * 0.9, 0.3 + k * 1.3); finosM.position.y = finosM.scale.y / 2; }
      fT.pintar(tL, { t0: 2.6 }); metales.pintar(tL, { origen: [OVX, 2.55, ZL], caja: [0.8, 0.05, 0.6], vel: [0, 2.6, 1.2], disp: [0.2, 0.3, 0.3], g: -2.4, vidaA: 1.4, vidaB: 1.7, t0: 3.5, escala: 0.12, giro: 3, densidad: 0.6 });
      lineaNIR.position.z = Math.sin(t * 9) * 0.55; haz.position.z = lineaNIR.position.z;
      soplo.pintar(tL, { origen: [NX + 1.6, 2.5, ZL], caja: [0.1, 0.05, 1.0], vel: [1.6, 2.6, 0], disp: [0.6, 0.6, 0.3], g: -9.81, vidaA: 0.55, vidaB: 0.7, t0: 4.5, yMin: 2.1, escala: 0.13, giro: 9 });
      resto.pintar(tL, { origen: [NX + 1.5, 2.4, ZL], caja: [0.1, 0.05, 1.0], vel: [0.6, -0.5, 0], disp: [0.2, 0.2, 0.3], g: -9.81, vidaA: 0.3, vidaB: 0.4, t0: 4.5, tope: 2.2, escala: 0.13, giro: 6 });
      fE.pintar(tL, { t0: 5 }); opsT.forEach((o, i) => o.pose('triar', t * 0.9 + i * 0.37));
      caidaB.pintar(tL, { origen: [CBX, 3.4, ZL - 0.2], caja: [8, 0.1, 0.4], vel: [0, -1.2, 0], disp: [0.2, 0.3, 0.2], g: -9.81, vidaA: 0.5, vidaB: 0.6, t0: 6, tope: 0.4, escala: 0.12, giro: 5, densidad: 0.8 });
      bunk.forEach((b, i) => { const k = sm(rango(tc, 22 + i * 0.3, 40)) * (0.35 + b.p * 2.2); b.rel.scale.y = Math.max(0.02, k); b.rel.position.y = b.rel.scale.y / 2; });
      // prensa: ciclo de 3 s; balas que salen y se apilan por fracción
      const cB = 3, tb = Math.max(0, tc - 24), nB = Math.floor(tb / cB), fb = (tb % cB) / cB, emb = fb < 0.5 ? sm(fb / 0.5) : 1 - sm((fb - 0.5) / 0.5);
      emp.position.x = -2.8 + emb * 3.4; vastP.scale.y = 1 + emb * 3.4; vastP.position.x = -3.4 + emb * 1.7;
      balaSale.visible = tc > 24; balaSale.material = balasCol[nB % 4]; balaSale.position.set(PBX + 3.9 + fb * 1.4, 0, ZL); balaSale.rotation.set(0, Math.PI / 2, 0);
      ACOP.forEach((im, k) => { for (let i = 0; i < 12; i++) { const nk = Math.floor((nB - k + 3) / 4) + 3; dummy.position.set(35 + k * 3.0 + (i % 2) * 1.15 - 0.55, Math.floor(i / 4) * 0.78, -12.6 + Math.floor((i % 4) / 2) * 0.82); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(i < nk ? 1 : 0.0001); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); } im.instanceMatrix.needsUpdate = true; });
      // granza
      const tg = Math.max(0, tc - 27); balaIn.visible = true; balaIn.position.set(GX0 - 2.6 + Math.min(1, tg / 2) * 2.6, Math.min(1, tg / 2) > 0.95 ? 2.4 - Math.min(1, (tg - 2) / 0.6) * 1.4 : 0, ZG); balaIn.visible = tg < 2.8;
      bandas.forEach((b, i) => { b.material = Mt.calor; b.scale.y = 1; }); cuch.rotation.x = t * 30; vaporG.pintar(tc, { origen: [GX0 + 6, 2.4, ZG], caja: [1.6, 0.1, 1], vel: [0, 0.6, 0], disp: [0.2, 0.2, 0.2], g: 0.1, vidaA: 2.5, vidaB: 3.5, t0: 26, escala: 0.6, crece: 0.8, giro: 0.3 });
      const cic = Math.max(0, tc - 28), fr = (cic % 5) / 5, nLl = Math.min(6, Math.floor(cic / 5) + 2); sacoG.scale.set(1, 0.15 + 0.85 * sm(Math.min(1, fr * 1.2)), 1);
      granzaCae.pintar(tc, { origen: [GX0 + 19, 2.9, ZG], caja: [0.1, 0.05, 0.1], vel: [0, -1.4, 0], disp: [0.25, 0.2, 0.25], g: -9.81, vidaA: 0.3, vidaB: 0.4, t0: 28, tope: 0.12 + 1.1 * sacoG.scale.y * 0.95, escala: 0.012, giro: 8, densidad: fr < 0.85 ? 1 : 0 });
      for (let i = 0; i < 6; i++) { dummy.position.set(GX0 + 21 + (i % 3) * 1.05, 0, ZG - 0.5 + Math.floor(i / 3) * 1.05); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(i < nLl ? 1 : 0.0001); dummy.updateMatrix(); sacosG.setMatrixAt(i, dummy.matrix); } sacosG.instanceMatrix.needsUpdate = true;
      // planta RCD y de hormigón (continuas)
      RCD.pintar(TC, t);
      // hub: vehículos entre naves
      HUB.pintar(TC, t);
      // patio
      opsP.forEach((o, i) => { const fase = t * 0.35 + i * 2.1, r = 3.2; if (i === 0) { o.position.set(-33 + Math.cos(fase) * 0.6, 0, 6); o.rotation.y = -Math.PI / 2; o.pose(u > 0.24 && u < 0.36 ? 'senalar' : 'pie'); } else { const s2 = (t * 1.35 + i * 23) % 76, ida = s2 < 38, x = ida ? -8 + s2 : 30 - (s2 - 38); o.position.set(x, 0, -3.8 + i * 7.5); o.rotation.y = ida ? 0 : Math.PI; o.pose('andar', (t * 1.35 + i * 23) / 1.5); } /* CC 4.4: 1,35 m/s con zancada de 1,5 m (el pie no patina); va y vuelve en vez de saltar al origen */ });
      polvo.pintar(t, { origen: [0, 5, -4], caja: [80, 8, 24], vel: [0.05, 0.02, 0], disp: [0.05, 0.05, 0.05], g: 0, vidaA: 9, vidaB: 14, escala: 0.04, giro: 0.2 });
      // HUD
      const i = enRCD ? (TC < 37.5 ? 8 : 9) : enPalas ? 10 : enHub ? 11 : tramo(u); const kgT = kg; const fr7 = FRAC;
      const kpis = [{ l: 'Entrada pesada', v: (kgT / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' t', c: '2 camiones · doble pesada', col: 'blanco' },
        enPalas ? { l: 'Pala · tramos', v: String(Math.min(6, 1 + Math.floor(cl(tpal / 3.6) * 5))), c: 'corte en húmedo · fibra a fábrica ◇', col: 'cian' } : { l: 'Códigos LER', v: '17 09 04', c: '17 02 03 · 15 01 02 · 19 12 04', col: 'cian' },
        { l: 'A material', v: u > 0.5 ? '79 %' : '—', c: 'triaje ◇ · rechazo 12 %', col: 'lima' },
        { l: 'Balas · big-bags', v: String(Math.max(0, Math.floor(Math.max(0, tc - 24) / 3)) + Math.max(0, Math.floor(Math.max(0, tc - 28) / 5))), c: 'con pasaporte de lote', col: 'ambar' }];
      const pts = [];
      if (i === 1) pts.push({ p: P(BX, 6.5, BZ), t: 'Arco RFID', d: 'Lee contenedor y lote; el lote cambia, el contenedor persiste' }, { p: P(BX + 3, 4.4, BZ + 2.6), t: 'Panel de báscula', d: 'Peso bruto, LER y documento de identificación' });
      if (i === 2) pts.push({ p: P(-40, 3.2, -3), t: 'Bahía RCD', d: 'Hormigón, cerámica, madera e impropios' }, { p: P(-26, 3.2, -3), t: 'Bahía plástico', d: 'Sillas, cajas, bolsas, botellas y film' });
      if (i === 3) pts.push({ p: P(PX, 6.6, PZ), t: 'Pulpo', d: 'Cinemática de dos segmentos · ciclo 6 s ◇' }, { p: P(TRX, 4.6, ZL), t: 'Trómel', d: 'Separación por tamaño, finos al cono' });
      if (i === 4) pts.push({ p: P(OVX, 4.4, ZL), t: 'Overband', d: 'Férricos al contenedor' }, { p: P(NX, 4.4, ZL), t: 'NIR', d: 'Firma infrarroja por polímero, soplado' });
      if (i === 5) pts.push({ p: P(CBX, 7.2, ZL), t: 'Cabina de triaje', d: '4 personas · retirada manual' });
      if (i === 6) pts.push({ p: P(PBX, 3.2, ZL), t: 'Prensa embaladora', d: 'Balas de ≈ 1,1 × 0,75 × 0,95 m ◇' });
      if (i === 7) pts.push({ p: P(GX0 + 11, 2.6, ZG), t: 'Extrusora', d: 'Fusión, filtro de malla, desgasificado ◇' }, { p: P(GX0 + 14.4, 2.4, ZG), t: 'Corte en cabeza', d: 'Granza de 3–5 mm ◇' });
      if (i === 10) pts.push({ p: P(PAL.BLX, 5.2, PAL.BLZ), t: 'Hilo diamantado', d: 'Corte en húmedo, sin polvo de vidrio' }, { p: P(PAL.BLX + 24, 5.6, PAL.BLZ), t: 'Trituradora de dos ejes', d: 'Fibra GFRP · finos de resina' }, { p: P(PAL.BLX - 24, 4.4, PAL.BLZ + 1), t: 'Perfiles de pala', d: 'Tramos sanos · ensayo de lote ◇' });
      if (i === 8 || i === 9) RCD.pts(i).forEach(q => pts.push(q)); if (i === 11) HUB.pts().forEach(q => pts.push(q));
      const amb = !enHub ? ['dia', 'dia', 0] : ['dia', 'oro', sm(rango(TC, 54, 62)) * 0.6];
      const shR = TC < 35.5 ? 0 : TC < 38.5 ? 1 : 2, aR = [32, 35.5, 38.5][shR], bR = [35.5, 38.5, 42][shR], cortes = [32, 35.5, 38.5, 42, 52.4], fund = 0.9 * Math.max(0, 1 - Math.min(...cortes.map(c => Math.abs(TC - c))) / 0.28);
      return { seg: enRCD ? 'r' + shR : enPalas ? 'p' : enHub ? 'h' : 'l', fund, K: enPalas ? PAL.KP : enRCD ? RCD.SH[shR] : enHub ? HUB.KH : K0, uK: enPalas ? tpal / 10.4 : enRCD ? (TC - aR) / (bR - aR) : enHub ? (TC - 52.4) / 9.6 : u, amb, rs: enPalas ? 34 : enHub ? 150 : u < 0.06 ? 70 : enRCD ? 34 : 30, hub: HUB.SITIO, h: { ceja: 'Centro de gestión de residuos', titulo: 'Todo llega en bruto.', chips: CHIPS, chip: i, sub: TX[i][0], texto: TX[i][1], ev: TX[i][2], kpis, puntos: pts,
        barras: i >= 5 && i <= 7 ? fr7.map(([n, c, p]) => ({ n, c, p })) : null } };
    }
    return { g, actualizar, hub: HUB.SITIO };
  };
})(window);
