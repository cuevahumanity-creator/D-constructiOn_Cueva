/* D-constructiOn · tráiler · apertura «Hiperconsumo» (CC 3.7).
   De dónde sale el residuo: una ciudad de noche, en anillo, con ocho puntos de generación de nuestro sistema de usar y tirar
   (supermercado, reparto a domicilio, comida para llevar, moda rápida, hogar, agricultura bajo plástico, obra y derribo,
   parque eólico que repotencia). Cada punto escupe su corriente, que viaja en un flujo luminoso hasta el centro, donde el
   montón crece por lluvia de objetos. Escena ilustrativa: rótulos genéricos, sin marcas; sin cifras inventadas. */
(function (root) {
  'use strict';
  const T = root.THREE, TR = root.TRAILER, FX = TR.fx, OB = TR.obj, K = TR.kit;
  const { cl, sm, lerp, rango, caja, cil } = K;

  // rótulo de neón: texto con halo sobre fondo transparente (aditivo, sin tono)
  function neon(txt, col, w, h, px = 1024) {
    const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const x = c.getContext('2d');
    x.clearRect(0, 0, c.width, c.height); x.font = `800 ${Math.round(c.height * 0.62)}px Archivo, Inter, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const [b, a] of [[40, 0.55], [18, 0.8], [4, 1]]) { x.shadowColor = col; x.shadowBlur = b; x.fillStyle = a === 1 ? '#ffffff' : col; x.globalAlpha = a; x.fillText(txt, c.width / 2, c.height / 2); }
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, color: new T.Color(1.6, 1.6, 1.6) })); m.renderOrder = 5; return m;
  }

  TR.consumo = function (ctx) {
    const Mt = K.mats(), Dm = K.matsD(), OM = OB.materiales(), g = new T.Group(); g.visible = false; ctx.escena.add(g); const dummy = new T.Object3D(), R = FX.rng(777);
    const RAD = 30, N = 8;
    // suelo de plaza oscura con anillos de luz y pistas radiales
    const plaza = new T.Mesh(new T.CircleGeometry(60, 96), K.mS(0xffffff, { roughness: 0.42, metalness: 0.35, map: OB.tex.asfalto(40) })); // asfalto mojado: refleja el neón plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.01; plaza.receiveShadow = true; g.add(plaza);
    [9, 18.5, 44].forEach((r, i) => { const a = new T.Mesh(new T.TorusGeometry(r, 0.06, 6, 160), K.brillo(i === 1 ? 0xc6f432 : 0x56dce6, 2.2)); a.rotation.x = Math.PI / 2; a.position.y = 0.04; g.add(a); });
    const COL = ['#56DCE6', '#ff4fa3', '#ffb020', '#b79cf2', '#7dff8a', '#4fa3ff', '#E8894A', '#e9eef2'];
    const st = []; // estaciones
    const base = (k) => { const a = k / N * Math.PI * 2 + 0.2, G = new T.Group(); G.position.set(Math.cos(a) * RAD, 0, Math.sin(a) * RAD); G.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); g.add(G); return { a, G }; };
    const cartel = (G, txt, col, y = 7.2, w = 9) => { const n = neon(txt, col, w, w * 0.18); n.position.set(0, y, 3.2); G.add(n); return n; };
    // interior de escaparate: lineales con producto de colores bajo luz cálida (textura, no un panel plano)
    const interior = (sem) => FX.canvas('interior' + sem, 256, (x, n) => { const R2 = FX.rng(sem % 997 + 3), gr = x.createLinearGradient(0, 0, 0, n); gr.addColorStop(0, '#fff4dc'); gr.addColorStop(1, '#b89a72'); x.fillStyle = gr; x.fillRect(0, 0, n, n);
      for (let f = 0; f < 4; f++) { const y = n * (0.18 + f * 0.2); x.fillStyle = '#5a4a3a'; x.fillRect(0, y + 22, n, 4); for (let i = 0; i < 40; i++) { x.fillStyle = `hsl(${Math.floor(R2() * 360)},70%,${45 + R2() * 20}%)`; x.fillRect(i * n / 40 + 1, y + 22 - 8 - R2() * 12, n / 40 - 2, 22); } }
      x.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 3; i++) { const px = R2() * n; x.beginPath(); x.ellipse(px, n * 0.9, 9, 26, 0, 0, 7); x.fill(); } }, 1);
    const edificio = (G, w, h, d, color, vidrio = true) => { caja(w, h, d, K.mS(color, { roughness: 0.7 }), 0, h / 2, -d / 2, G); if (vidrio) { const luz = new T.Mesh(new T.PlaneGeometry(w - 0.8, h * 0.5), new T.MeshBasicMaterial({ map: interior(color), toneMapped: false, color: new T.Color(0.95, 0.95, 0.95) })); luz.position.set(0, h * 0.35, 0.01); G.add(luz); const vi = caja(w - 0.6, h * 0.55, 0.06, Mt.vidrio, 0, h * 0.35, 0.05, G); vi.castShadow = false; } caja(w + 0.4, 0.3, 0.8, Mt.oscuro, 0, h * 0.72, 0.3, G); };
    // 1 · supermercado: lineales de producto, caja con cinta, bolsas que salen
    { const { a, G } = base(0); edificio(G, 12, 6.2, 8, 0x2a2f38); cartel(G, 'OFERTA 3×2', COL[0]);
      const prod = new T.InstancedMesh(new T.BoxGeometry(0.22, 0.3, 0.16), K.mS(0xffffff, { roughness: 0.35 }), 480); const c = new T.Color(); let n = 0;
      for (let f = 0; f < 4; f++) for (let y = 0; y < 4; y++) for (let x = 0; x < 30; x++) { dummy.position.set(-4.6 + x * 0.32, 0.5 + y * 0.45, -2 - f * 1.6); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); prod.setMatrixAt(n, dummy.matrix); prod.setColorAt(n++, c.setHSL(R(), 0.75, 0.55)); }
      G.add(prod); const cinta = K.cinta([-2.6, 0.9, 1.4], [2.6, 0.9, 1.4], 0.5, G);
      const bolsas = FX.emisor({ n: 220, geo: OB.bolsa(), colores: ['#f2f2f2', '#e9eef2', '#d9e2ea', '#ffd5e5'], semilla: 31 }); g.add(bolsas);
      st.push({ a, G, nombre: 'Supermercado', sub: 'envases de un solo uso, bolsas, film', pintar(t, on) { cinta.mover(t, 1.2); bolsas.pintar(t, { origen: G.localToWorld(new T.Vector3(0, 1.4, 2.8)).toArray(), caja: [2, 0.4, 0.6], vel: [Math.cos(a) * -3, 3.5, Math.sin(a) * -3], disp: [1.4, 1, 1.4], g: -6, vidaA: 1.2, vidaB: 1.6, densidad: on, tope: 0.1, escala: 1, giro: 4 }); } }); }
    // 2 · reparto a domicilio: torre de cajas que crece, furgoneta que va y viene
    { const { a, G } = base(1); edificio(G, 10, 7, 7, 0x3a3328); cartel(G, 'ENTREGA EN 24 H', COL[1]);
      const cajas = new T.InstancedMesh(new T.BoxGeometry(0.6, 0.42, 0.45), K.mS(0xb98a55, { roughness: 0.85, map: OB.tex.bala() }), 300); G.add(cajas);
      for (let i = 0; i < 300; i++) { dummy.position.set(-3.6 + (i % 12) * 0.62, 0.21 + Math.floor(i / 36) * 0.43, 1.2 + Math.floor((i % 36) / 12) * 0.5); dummy.rotation.set(0, (R() - 0.5) * 0.2, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); cajas.setMatrixAt(i, dummy.matrix); }
      const fur = K.camion({ color: 0xe8ecef, largo: 5.4, ejes: [-1.6, 1.4] }); fur.scale.setScalar(0.8); G.add(fur);
      st.push({ a, G, nombre: 'Reparto a domicilio', sub: 'cartón, film, relleno, palés', pintar(t, on, k) { cajas.count = Math.round(lerp(60, 300, k)); const x = Math.sin(t * 0.8) * 5; fur.position.set(x, 0, 5.2); fur.rotation.y = Math.cos(t * 0.8) > 0 ? 0 : Math.PI; fur.rodar(x); } }); }
    // 3 · comida para llevar: quiosco, vasos y pajitas en chorro, papelera desbordada
    { const { a, G } = base(2); edificio(G, 7, 4.2, 5, 0x332a30); cartel(G, 'PARA LLEVAR', COL[2], 5.6, 7);
      const vasos = FX.emisor({ n: 360, geo: new T.CylinderGeometry(0.06, 0.045, 0.14, 10), colores: ['#ffffff', '#f2c14e', '#e84a5f', '#7a4a2a'], semilla: 33 }); g.add(vasos);
      const pajas = FX.emisor({ n: 380, geo: OB.pajita(), colores: ['#ffffff', '#ff8a8a', '#8ad08a', '#8ab4ff'], semilla: 34 }); g.add(pajas);
      const pap = cil(0.5, 0.45, 1.0, Mt.gris, 2.6, 0.5, 2.2, G, 14); const desb = new T.Mesh(new T.SphereGeometry(0.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), K.mS(0xe9e6dc, { roughness: 0.9, map: OB.tex.bala() })); desb.position.set(2.6, 1.0, 2.2); G.add(desb);
      st.push({ a, G, nombre: 'Comida para llevar', sub: 'vasos, tapas, pajitas, bandejas', pintar(t, on) { const o = G.localToWorld(new T.Vector3(0, 1.6, 1.6)).toArray(); vasos.pintar(t, { origen: o, caja: [1.2, 0.2, 0.4], vel: [Math.cos(a) * -2.5, 4, Math.sin(a) * -2.5], disp: [1.2, 1.2, 1.2], g: -9.81, vidaA: 1.0, vidaB: 1.3, densidad: on, tope: 0.05, escala: 1, giro: 8 }); pajas.pintar(t + 0.3, { origen: o, caja: [1.2, 0.2, 0.4], vel: [Math.cos(a) * -2.5, 4.5, Math.sin(a) * -2.5], disp: [1.4, 1.4, 1.4], g: -9.81, vidaA: 1.0, vidaB: 1.3, densidad: on, tope: 0.05, escala: 1, giro: 10 }); } }); }
    // 4 · moda rápida: percheros que giran, prendas en vuelo
    { const { a, G } = base(3); edificio(G, 10, 6.4, 7, 0x2b2533); cartel(G, 'NUEVA COLECCIÓN', COL[3]);
      const perch = [-2.6, 0, 2.6].map(x => { const p = new T.Group(); p.position.set(x, 0, 1.6); G.add(p); cil(0.03, 0.03, 1.8, Mt.inox, 0, 0.9, 0, p, 6); const pr = new T.InstancedMesh(new T.PlaneGeometry(0.5, 0.75), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.9 }), 16); const c = new T.Color();
        for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2; dummy.position.set(Math.cos(an) * 0.6, 1.25, Math.sin(an) * 0.6); dummy.rotation.set(0, -an, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); pr.setMatrixAt(i, dummy.matrix); pr.setColorAt(i, c.setHSL(R(), 0.6, 0.5)); } p.add(pr); return p; });
      const ropa = FX.emisor({ n: 160, geo: new T.PlaneGeometry(0.5, 0.7), colores: ['#e84a5f', '#2f5f9e', '#f2c14e', '#2e6b4a', '#b79cf2', '#ffffff', '#222222'], semilla: 35 }); g.add(ropa);
      st.push({ a, G, nombre: 'Moda rápida', sub: 'fibras sintéticas, perchas, embalaje', pintar(t, on) { perch.forEach((p, i) => p.rotation.y = t * (0.8 + i * 0.3)); ropa.pintar(t, { origen: G.localToWorld(new T.Vector3(0, 2.2, 2.2)).toArray(), caja: [2.5, 0.4, 0.5], vel: [Math.cos(a) * -2, 2.5, Math.sin(a) * -2], disp: [1, 1, 1], g: -3, vidaA: 1.6, vidaB: 2.2, densidad: on, tope: 0.05, escala: 1, giro: 3 }); } }); }
    // 5 · hogar: bloque con ventanas encendidas, contenedores desbordados, bolsas que caen de los balcones
    { const { a, G } = base(4); const vent = FX.canvas('ventanasC', 128, (x, n) => { x.fillStyle = '#20252c'; x.fillRect(0, 0, n, n); const R2 = FX.rng(12); for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { x.fillStyle = R2() < 0.6 ? '#ffd9a0' : '#0d1116'; x.fillRect(i * 21 + 4, j * 16 + 4, 12, 9); } }, 1);
      caja(9, 14, 7, new T.MeshStandardMaterial({ color: 0xbdb6aa, roughness: 0.8, emissive: 0xffffff, emissiveMap: vent, emissiveIntensity: 1.1 }), 0, 7, -3.5, G); cartel(G, 'USAR Y TIRAR', COL[4], 15.2, 8);
      [[-2.4, 0xf2c14e], [-0.8, 0x2f6f9e], [0.8, 0x2e6b4a], [2.4, 0x6b7178]].forEach(([x, c]) => { caja(1.4, 1.3, 1.1, K.mS(c, { roughness: 0.6 }), x, 0.65, 2.0, G); const m = new T.Mesh(new T.SphereGeometry(0.75, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), K.mS(0xd9e2ea, { roughness: 0.9, map: OB.tex.bala() })); m.scale.set(1, 0.7, 0.8); m.position.set(x, 1.3, 2.0); G.add(m); });
      const bolsasH = FX.emisor({ n: 140, geo: OB.bolsa(), colores: ['#2a2f35', '#3a3f45', '#d9e2ea', '#f2c14e'], semilla: 36 }); g.add(bolsasH);
      st.push({ a, G, nombre: 'Hogar', sub: 'envases, bolsas, voluminosos', pintar(t, on) { bolsasH.pintar(t, { origen: G.localToWorld(new T.Vector3(0, 10, 0.6)).toArray(), caja: [7, 5, 0.3], vel: [Math.cos(a) * -0.6, 0, Math.sin(a) * -0.6], disp: [0.3, 0.2, 0.3], g: -9.81, vidaA: 1.3, vidaB: 1.6, densidad: on * 0.6, tope: 0.2, escala: 1.2, giro: 3 }); } }); }
    // 6 · agricultura bajo plástico: túneles de invernadero con film que ondea
    { const { a, G } = base(5); cartel(G, 'COSECHA TODO EL AÑO', COL[5], 6.4, 10);
      const film = new T.MeshPhysicalMaterial({ color: 0xe8f4f8, roughness: 0.25, transmission: 0.3, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false });
      const tuneles = [-3.4, 0, 3.4].map(x => { const geo = new T.CylinderGeometry(1.6, 1.6, 9, 24, 8, true, 0, Math.PI); geo.rotateZ(Math.PI / 2); geo.rotateY(Math.PI / 2); const m = new T.Mesh(geo, film); m.position.set(x, 0, -1); G.add(m); for (let z = -5; z <= 3; z += 2) { const ar = new T.Mesh(new T.TorusGeometry(1.6, 0.03, 4, 18, Math.PI), Mt.inox); ar.position.set(x, 0, z); G.add(ar); } return m; });
      const rollos = FX.emisor({ n: 100, geo: new T.PlaneGeometry(1.2, 0.8, 3, 2), colores: ['#e8f4f8', '#cfe3ea', '#f2f6f8'], semilla: 37 }); g.add(rollos);
      st.push({ a, G, nombre: 'Agricultura bajo plástico', sub: 'film de invernadero, mallas, riego', pintar(t, on) { tuneles.forEach((m, i) => m.scale.y = 1 + Math.sin(t * 3 + i) * 0.03); rollos.pintar(t, { origen: G.localToWorld(new T.Vector3(0, 2.5, 3)).toArray(), caja: [8, 0.5, 1], vel: [Math.cos(a) * -2.5, 2, Math.sin(a) * -2.5], disp: [1, 1, 1], g: -2, vidaA: 2, vidaB: 2.6, densidad: on * 0.5, tope: 0.05, escala: 0.45, giro: 2 }); } }); }
    // 7 · obra y derribo: edificio que se deshace por plantas, cascotes y polvo, excavadora
    { const { a, G } = base(6); cartel(G, 'DERRIBO Y OBRA NUEVA', COL[6], 12.5, 11);
      const plantas = [...Array(5)].map((_, i) => caja(8, 2.6, 6, K.mS(0xc9c2b6, { roughness: 0.9, map: OB.tex.hormigon(2) }), 0, 1.3 + i * 2.7, -3, G));
      const exc = new T.Group(); exc.position.set(3.2, 0, 2.4); G.add(exc); caja(2.4, 0.9, 1.6, Mt.goma, 0, 0.45, 0, exc); const sup = new T.Group(); sup.position.y = 0.9; exc.add(sup); caja(2.2, 1.0, 1.6, Mt.amarillo, -0.3, 0.5, 0, sup); caja(0.9, 1.0, 0.9, Mt.cabina, 0.4, 1.4, 0.3, sup);
      const b1 = new T.Group(); b1.position.set(0.6, 1.0, -0.3); sup.add(b1); caja(4.2, 0.4, 0.35, Mt.amarillo, 2.1, 0, 0, b1); const b2 = new T.Group(); b2.position.x = 4.2; b1.add(b2); caja(3.0, 0.3, 0.3, Mt.amarillo, 1.5, 0, 0, b2); caja(0.6, 0.7, 0.8, Mt.oscuro, 3.0, -0.3, 0, b2);
      const casc = FX.emisor({ n: 300, geo: OB.cascote(1), colores: OB.PALETA.rcd, semilla: 38 }); g.add(casc); const polvo = K.nube(90, 0xd8d0c2, 0.1, 39); g.add(polvo);
      st.push({ a, G, nombre: 'Obra y derribo', sub: 'hormigón, cerámica, madera, plástico', pintar(t, on, k) { plantas.forEach((p, i) => p.visible = i < 5 - Math.floor(k * 3)); sup.rotation.y = -0.9 + Math.sin(t * 0.9) * 0.3; b1.rotation.z = 0.9 + Math.sin(t * 1.3) * 0.15; b2.rotation.z = -1.4 + Math.sin(t * 1.3 + 1) * 0.3;
        const o = G.localToWorld(new T.Vector3(0, 9 - k * 6, -0.2)).toArray(); casc.pintar(t, { origen: o, caja: [6, 1, 1], vel: [0, 0.5, 0], disp: [1, 0.5, 1.4], g: -9.81, vidaA: 1.1, vidaB: 1.4, densidad: on, tope: 0.1, escala: 1.4, giro: 4 }); polvo.pintar(t, { origen: o, caja: [6, 2, 2], vel: [0, 0.8, 0.4], disp: [0.6, 0.4, 0.6], g: 0.05, vidaA: 2.5, vidaB: 3.5, escala: 1.3, crece: 0.8, giro: 0.4, densidad: on * 0.6 }); } }); }
    // 8 · parque eólico que repotencia: aerogenerador sin una pala y la pala en el suelo
    { const { a, G } = base(7); cartel(G, 'REPOTENCIACIÓN', COL[7], 8, 9);
      const ae = new T.Group(); ae.position.set(0, 0, -6); G.add(ae); cil(0.7, 1.2, 36, K.mS(0xe9ecef, { roughness: 0.5 }), 0, 18, 0, ae, 18); caja(4, 2.2, 2.2, K.mS(0xe9ecef), 0, 36, 0.8, ae); const rot = new T.Group(); rot.position.set(0, 36, 2.1); ae.add(rot);
      for (let k = 0; k < 2; k++) { const p = caja(1.3, 20, 0.3, K.mS(0xf2f4f6, { roughness: 0.4 }), 0, 10, 0, null); const h = new T.Group(); h.rotation.z = k * 2.094; h.add(p); rot.add(h); }
      const luz = cil(0.3, 0.3, 0.3, K.brillo(0xff3b30, 4), 0, 37.3, 0.8, ae, 8);
      const pala = caja(20, 0.9, 1.6, K.mS(0xf2f4f6, { roughness: 0.4 }), 0, 0.6, 2.6, G); pala.rotation.y = 0.15; [-6, 0, 6].forEach(x => caja(0.4, 0.6, 2, Mt.oscuro, x, 0.3, 2.6, G));
      st.push({ a, G, nombre: 'Parque eólico', sub: 'palas de fibra de vidrio al final de su vida', pintar(t, on) { rot.rotation.z = t * 0.25; luz.visible = Math.floor(t * 1.2) % 2 === 0; } }); }
    // flujos de cada estación al centro (residuo que viaja) y montón central por lluvia
    const flujos = st.map((S, k) => { const a = S.a, p0 = [Math.cos(a) * (RAD - 4), 1.2, Math.sin(a) * (RAD - 4)], pts = []; for (let i = 0; i < 8; i++) { const s = i / 7, rr = lerp(RAD - 3, 5, s), aa = a - Math.sin(s * Math.PI) * 0.1; pts.push([Math.cos(aa) * rr, 0.5 + Math.sin(s * Math.PI) * 2.6 + s * 3.5, Math.sin(aa) * rr]); }
      const fl = FX.flujo({ n: 260, puntos: pts, vel: 9, ancho: 0.7, alto: 0.3, escala: 0.17, geo: new T.IcosahedronGeometry(0.5, 0), colores: [COL[k], '#ffffff'] }); const ob = fl.material.onBeforeCompile; fl.material.onBeforeCompile = (sh) => { ob(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vCol * 2.2;'); }; g.add(fl);
      const tubo = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 48, 0.06, 5), new T.MeshBasicMaterial({ color: new T.Color(COL[k]).multiplyScalar(1.6), transparent: true, opacity: 0.35, toneMapped: false, depthWrite: false })); g.add(tubo); return fl; });
    const M = K.montonLluvia({ r: 7.5, h: 4.6, nucleo: 0x6f6a66, semilla: 21, altura: 18, deriva: 5, capas: [{ geo: OB.botella(), mat: OM.pet, pal: OB.PALETA.botella, n: 2600 }, { geo: OB.bolsa(), mat: OM.bolsa, pal: OB.PALETA.bolsa, n: 1600 }, { geo: OB.caja(), mat: OM.pp, pal: OB.PALETA.caja, n: 900 }, { geo: OB.brik(), mat: OM.brik, pal: OB.PALETA.brik || OB.PALETA.caja, n: 1200 }, { geo: OB.cascote(2), mat: OM.hormigon, pal: OB.PALETA.rcd, n: 900 }] });
    g.add(M);
    const holo = neon('TODO VA A ALGÚN SITIO', '#c6f432', 16, 1.6); holo.position.set(0, 11, 0); g.add(holo);
    const faros = st.map((S, k) => { const l = new T.PointLight(new T.Color(COL[k]), 0, 38, 1.6); l.position.copy(S.G.position).multiplyScalar(0.86).setY(6); g.add(l); return l; });
    // cámara: recorrido por las estaciones a golpe de látigo y subida final sobre el anillo
    const KC = []; st.forEach((S, k) => { const a = S.a, u0 = 0.03 + k * 0.083, ta = a + 0.3, tb = a + 0.16;
      KC.push([u0, Math.cos(ta) * (RAD - 19), 4.4 + (k % 2) * 1.6, Math.sin(ta) * (RAD - 19), Math.cos(a) * (RAD - 1), 4.6, Math.sin(a) * (RAD - 1)]);
      KC.push([u0 + 0.06, Math.cos(tb) * (RAD - 15), 5.4, Math.sin(tb) * (RAD - 15), Math.cos(a) * (RAD - 1), 4.4, Math.sin(a) * (RAD - 1)]); });
    KC.unshift([0, 0, 60, 70, 0, 0, 0]); KC.push([0.74, 18, 30, 42, 0, 3, 0], [0.86, 0, 46, 28, 0, 2, 0], [1, 0, 30, 18, 0, 3, 0]);
    const CHIPS = st.map(S => S.nombre);
    function actualizar(u, t, noche) {
      g.visible = true; const ks = Math.min(N - 1, Math.max(0, Math.floor((u - 0.03) / 0.083))), kG = sm(rango(u, 0.0, 0.82));
      st.forEach((S, k) => S.pintar(t, 1, kG)); flujos.forEach((fl, k) => fl.pintar(t, {}));
      M.pintar(sm(rango(u, 0.12, 0.85)), t); holo.visible = u > 0.72; holo.material.opacity = sm(rango(u, 0.72, 0.8)); holo.lookAt(holo.position.clone().add(new T.Vector3(0, 0, 1)));
      faros.forEach((l, k) => l.intensity = 70 * noche);
      const S = st[ks];
      return { K: KC, amb: ['noche', 'noche', 0], rs: 40, ks, h: { ceja: 'El origen del residuo', titulo: 'Usar y tirar.', chips: CHIPS, chip: ks, sub: S.nombre, texto: `${S.sub}. Cada punto del sistema de consumo genera su corriente; todas acaban en el mismo sitio si nadie las gestiona.`, ev: 'hip',
        kpis: [{ l: 'Puntos de generación', v: String(N), c: 'en una sola ciudad', col: 'blanco' }, { l: 'Corrientes', v: '3', c: 'plástico · RCD · palas', col: 'cian' }, { l: 'Destino sin gestión', v: 'vertedero', c: 'o incineración ◇', col: 'ambar' }, { l: 'Lo que cabe hacer', v: 'casas', c: 'D-constructiOn', col: 'lima' }],
        puntos: [{ p: S.G.position.clone().setY(9.5), t: S.nombre, d: S.sub }] } };
    }
    return { g, actualizar };
  };
})(window);
