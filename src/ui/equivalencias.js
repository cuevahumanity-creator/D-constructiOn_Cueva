/* Comparador «esta casa es igual a…» (CC 3.3). Masas unitarias de referencia (◇ orden de magnitud, varían por fabricante).
   Equivalencia en masa: «tantas unidades si todo el polímero reciclado de la casa viniera solo de ese objeto».
   Escena: materiales físicos (PET translúcido con transmisión e índice 1,57, etiquetas y briks impresos en textura),
   entorno de reflexión, sombras y caída con gravedad que se apila en un campo de alturas dentro de la silueta de la casa.
   Cada objeto visible representa muchas unidades (se indica cuántas). */
(function () {
  'use strict';
  const CC = window.CC, T = window.THREE;
  const EQ = CC.equiv = {};
  EQ.OBJETOS = [
    { id: 'botella', nombre: 'botellas de PET de 1,5 L', g: 25, cat: 'envases' },
    { id: 'botella05', nombre: 'botellas de agua de 0,5 L', g: 12, cat: 'envases' },
    { id: 'garrafa', nombre: 'garrafas de 5 L', g: 90, cat: 'envases' },
    { id: 'brik', nombre: 'briks de 1 L', g: 28, cat: 'envases' },
    { id: 'yogur', nombre: 'envases de yogur', g: 4.5, cat: 'envases' },
    { id: 'vaso', nombre: 'vasos de plástico', g: 3.5, cat: 'un solo uso' },
    { id: 'pajita', nombre: 'pajitas', g: 0.5, cat: 'un solo uso' },
    { id: 'tapon', nombre: 'tapones', g: 2, cat: 'un solo uso' },
    { id: 'bolsa', nombre: 'bolsas de plástico', g: 6, cat: 'un solo uso' },
    { id: 'capsula', nombre: 'cápsulas de café', g: 3, cat: 'un solo uso' },
    { id: 'cepillo', nombre: 'cepillos de dientes', g: 20, cat: 'objetos' },
    { id: 'lego', nombre: 'piezas de construcción 2×4', g: 2.3, cat: 'objetos' },
    { id: 'cubo', nombre: 'cubos de 10 L', g: 300, cat: 'objetos' },
    { id: 'silla', nombre: 'sillas monobloque', g: 2500, cat: 'objetos' }
  ];
  EQ.calcular = function (an) {
    const porMat = an.masas.porMat, D = CC.datos;
    const kg = an.masas.plastico.reduce((a, k) => a + (porMat[k] || 0) * ((D.MAT[k] || {}).rec || 0), 0), pxc = (porMat.PXC || 0) * D.MAT.PXC.rec;
    const tabM2 = an.masas.lineas.filter(l => /^(PB|TRA|PBE|PBI|SUE|REC|VIE|REM|ALB)/.test(l.id) || l.id === an.casa.d.piel).reduce((a, l) => a + (l.mezcla ? l.masa * (l.mezcla.PB || 0) : l.masa), 0) / 11.4;
    return { kg, pxc, unidades: EQ.OBJETOS.map(o => ({ ...o, n: kg * 1000 / o.g })), pet: (porMat.PET || 0), tabM2, briksDecl: tabM2 * 1200, envasesSPA: tabM2 * 4000 };
  };

  // ---------- texturas impresas (canvas) ----------
  const tex = {};
  function canvasTex(k, w, h, pintar) { if (tex[k]) return tex[k]; const c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return (tex[k] = t); }
  const etiqueta = (col, txt) => canvasTex('et' + col + txt, 256, 64, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText(txt, w / 2, 42); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 6, w, 3); g.fillRect(0, h - 9, w, 3); });
  const brikTex = (col) => canvasTex('brik' + col, 256, 256, (g, w, h) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, h * 0.35, w, h * 0.5); g.fillStyle = '#fff'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.fillText('LECHE', w / 2, h * 0.62); g.font = '20px sans-serif'; g.fillText('1 L · brik', w / 2, h * 0.75); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 4; i++) g.fillRect(i * w / 4, 0, 2, h); });

  // ---------- geometrías ----------
  const lathe = (pts, seg = 20) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg);
  function modelo(id) {
    const g = new T.Group(), M = materiales();
    const add = (geo, mat, y = 0, rx = 0) => { const m = new T.Mesh(geo, mat); m.position.y = y; m.rotation.x = rx; m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    if (id === 'botella' || id === 'botella05' || id === 'garrafa') {
      const s = id === 'botella' ? 1 : id === 'botella05' ? 0.72 : 1.7;
      const cuerpo = lathe([[0, 0], [0.034, 0.002], [0.037, 0.02], [0.037, 0.2], [0.031, 0.235], [0.017, 0.27], [0.0145, 0.3], [0, 0.3]]); cuerpo.scale(s, s, s); add(cuerpo, id === 'garrafa' ? M.hdpeT : M.pet);
      const tap = new T.CylinderGeometry(0.0155 * s, 0.0155 * s, 0.018 * s, 16); add(tap, id === 'garrafa' ? M.tapRojo : M.tapAzul, 0.309 * s);
      if (id !== 'garrafa') { const et = new T.CylinderGeometry(0.0375 * s, 0.0375 * s, 0.07 * s, 24, 1, true); add(et, new T.MeshStandardMaterial({ map: etiqueta(id === 'botella' ? '#1f6fb3' : '#2a9d8f', id === 'botella' ? 'AGUA 1,5 L' : 'AGUA 0,5 L'), roughness: 0.5, side: T.DoubleSide }), 0.12 * s); }
      else { const asa = new T.TorusGeometry(0.03, 0.008, 8, 16, Math.PI); add(asa, M.hdpeT, 0.42).rotation.z = Math.PI / 2; }
      g.userData.alto = 0.31 * s;
    } else if (id === 'brik') { const b = new T.BoxGeometry(0.07, 0.19, 0.07); add(b, new T.MeshStandardMaterial({ map: brikTex(['#1d70b8', '#e76f51', '#2a9d8f', '#f2a541'][Math.floor(Math.random() * 4)]), roughness: 0.55 }), 0.095); const tapa = new T.CylinderGeometry(0.012, 0.012, 0.012, 12); add(tapa, M.tapAzul, 0.196); g.userData.alto = 0.2; }
    else if (id === 'yogur') { add(lathe([[0, 0], [0.026, 0], [0.032, 0.07], [0.033, 0.072], [0, 0.072]]), M.ppBlanco); const t = new T.CylinderGeometry(0.034, 0.034, 0.002, 20); add(t, M.aluminio, 0.073); g.userData.alto = 0.075; }
    else if (id === 'vaso') { add(new T.CylinderGeometry(0.04, 0.028, 0.1, 22, 1, true), M.ppTrans, 0.05); g.userData.alto = 0.1; }
    else if (id === 'pajita') { const p = new T.CylinderGeometry(0.003, 0.003, 0.21, 8); const m = add(p, M.rayas, 0.0, 0); m.rotation.z = Math.PI / 2; g.userData.alto = 0.008; }
    else if (id === 'tapon') { add(new T.CylinderGeometry(0.016, 0.016, 0.012, 18), M.tapones[Math.floor(Math.random() * M.tapones.length)], 0.006); g.userData.alto = 0.012; }
    else if (id === 'bolsa') { const s2 = new T.Shape(); s2.moveTo(-0.12, 0); s2.lineTo(0.12, 0); s2.lineTo(0.1, 0.26); s2.lineTo(0.05, 0.26); s2.lineTo(0.05, 0.32); s2.lineTo(-0.05, 0.32); s2.lineTo(-0.05, 0.26); s2.lineTo(-0.1, 0.26); s2.closePath(); const geo = new T.ShapeGeometry(s2); geo.rotateX(-Math.PI / 2); add(geo, M.bolsa, 0.002); g.userData.alto = 0.01; }
    else if (id === 'capsula') { add(lathe([[0, 0], [0.014, 0], [0.018, 0.026], [0.019, 0.028], [0, 0.028]]), M.capsulas[Math.floor(Math.random() * M.capsulas.length)]); g.userData.alto = 0.028; }
    else if (id === 'cepillo') { const m = add(new T.BoxGeometry(0.19, 0.012, 0.014), M.tapones[Math.floor(Math.random() * 5)], 0.006); const c = add(new T.BoxGeometry(0.025, 0.012, 0.012), M.ppBlanco, 0.018); c.position.x = 0.08; g.userData.alto = 0.024; }
    else if (id === 'lego') { const col = M.tapones[Math.floor(Math.random() * M.tapones.length)]; add(new T.BoxGeometry(0.032, 0.0192, 0.016), col, 0.0096); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const st = add(new T.CylinderGeometry(0.0024, 0.0024, 0.0017, 10), col, 0.02); st.position.x = -0.012 + i * 0.008; st.position.z = -0.004 + j * 0.008; } g.userData.alto = 0.021; }
    else if (id === 'cubo') { add(new T.CylinderGeometry(0.15, 0.12, 0.26, 24, 1, true), M.tapones[Math.floor(Math.random() * 5)], 0.13); add(new T.CircleGeometry(0.12, 24), M.ppBlanco, 0.001, -Math.PI / 2); const asa = add(new T.TorusGeometry(0.15, 0.004, 6, 24, Math.PI), M.aluminio, 0.26); g.userData.alto = 0.27; }
    else if (id === 'silla') { const col = M.sillas[Math.floor(Math.random() * M.sillas.length)]; add(new T.BoxGeometry(0.44, 0.03, 0.42), col, 0.44); add(new T.BoxGeometry(0.44, 0.42, 0.03), col, 0.66).position.z = -0.2; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const p = add(new T.CylinderGeometry(0.018, 0.024, 0.44, 8), col, 0.22); p.position.x = a * 0.19; p.position.z = b * 0.18; }); g.userData.alto = 0.86; }
    return g;
  }
  let MATS = null;
  function materiales() {
    if (MATS) return MATS;
    const P = (o) => new T.MeshPhysicalMaterial(o);
    MATS = {
      pet: P({ color: 0xbfe6ff, roughness: 0.04, transmission: 0.92, thickness: 0.004, ior: 1.57, transparent: true, opacity: 0.95, clearcoat: 1 }),
      ppTrans: P({ color: 0xf2f6f8, roughness: 0.18, transmission: 0.75, thickness: 0.002, ior: 1.49, transparent: true, opacity: 0.9, side: T.DoubleSide }),
      hdpeT: P({ color: 0xeef3f4, roughness: 0.35, transmission: 0.45, thickness: 0.003, transparent: true, opacity: 0.92 }),
      ppBlanco: new T.MeshStandardMaterial({ color: 0xf4f4f1, roughness: 0.45 }),
      aluminio: new T.MeshStandardMaterial({ color: 0xd6dbe0, roughness: 0.25, metalness: 0.9 }),
      tapAzul: new T.MeshStandardMaterial({ color: 0x1f6fb3, roughness: 0.4 }), tapRojo: new T.MeshStandardMaterial({ color: 0xd64541, roughness: 0.4 }),
      bolsa: P({ color: 0xe8e4f4, roughness: 0.55, transmission: 0.5, thickness: 0.0005, transparent: true, opacity: 0.85, side: T.DoubleSide }),
      rayas: new T.MeshStandardMaterial({ map: canvasTex('rayas', 64, 256, (g, w, h) => { for (let y = 0; y < h; y += 32) { g.fillStyle = '#ffffff'; g.fillRect(0, y, w, 16); g.fillStyle = '#e63946'; g.fillRect(0, y + 16, w, 16); } }), roughness: 0.4 }),
      tapones: [0x66bb6a, 0x42a5f5, 0xef5350, 0xffee58, 0xffffff, 0xab47bc, 0xff7043].map(c => new T.MeshStandardMaterial({ color: c, roughness: 0.42 })),
      capsulas: [0x8d6e63, 0xc62828, 0x1565c0, 0x6a1b9a, 0x2e7d32, 0xf9a825].map(c => P({ color: c, roughness: 0.2, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.1 })),
      sillas: [0xf4f4f1, 0x2e7d32, 0x37474f, 0xc62828].map(c => new T.MeshStandardMaterial({ color: c, roughness: 0.38 }))
    };
    return MATS;
  }

  // ---------- escena ----------
  EQ.visor = null;
  const N = 360, CASA = { w: 2.4, d: 1.8, h: 1.4 }, CEL = 0.3;
  EQ.montar = function (cont, datos, sel) {
    if (!T) return;
    let V = EQ.visor;
    if (!V) {
      const r = new T.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.outputColorSpace = T.SRGBColorSpace;
      r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
      const s = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 0.05, 100); cam.position.set(0, 2.4, 6.0); cam.lookAt(0, 0.75, 0);
      const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.85;
      s.add(new T.HemisphereLight(0xe6f4ff, 0x1d2830, 0.5)); const sol = new T.DirectionalLight(0xfff4e6, 2.2); sol.position.set(2.5, 6, 3.5); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, far: 15 }); sol.shadow.bias = -0.0004; s.add(sol);
      const suelo = new T.Mesh(new T.CircleGeometry(4, 48), new T.ShadowMaterial({ opacity: 0.35 })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; s.add(suelo);
      const casa = new T.Group(), lin = new T.LineBasicMaterial({ color: 0x56dce6, transparent: true, opacity: 0.95 });
      const cuerpo = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(CASA.w, CASA.h, CASA.d)), lin); cuerpo.position.y = CASA.h / 2; casa.add(cuerpo);
      const tej = new T.BufferGeometry().setFromPoints([[-1.3, 1.4, 0.95], [0, 2.15, 0.95], [1.3, 1.4, 0.95], [-1.3, 1.4, -0.95], [0, 2.15, -0.95], [1.3, 1.4, -0.95]].map(p => new T.Vector3(...p)));
      tej.setIndex([0, 1, 1, 2, 3, 4, 4, 5, 1, 4]); casa.add(new T.LineSegments(tej, lin));
      const vidrio = new T.Mesh(new T.BoxGeometry(CASA.w, CASA.h, CASA.d), new T.MeshPhysicalMaterial({ color: 0x56dce6, transparent: true, opacity: 0.06, roughness: 0.1, depthWrite: false })); vidrio.position.y = CASA.h / 2; casa.add(vidrio);
      s.add(casa);
      V = EQ.visor = { r, s, cam, casa, mallas: {}, sel: null, t0: performance.now() };
      V.ro = new ResizeObserver(() => { const w = V.cont.clientWidth || 600, h = V.cont.clientHeight || 360; r.setSize(w, h, false); r.domElement.style.width = '100%'; r.domElement.style.height = '100%'; cam.aspect = w / h; cam.updateProjectionMatrix(); });
      const loop = (t) => { requestAnimationFrame(loop); if (!V.cont || !V.cont.isConnected || !V.cont.offsetParent) return; EQ.paso(t); r.render(s, cam); };
      requestAnimationFrame(loop);
    }
    if (V.cont !== cont) { cont.appendChild(V.r.domElement); if (V.cont) V.ro.unobserve(V.cont); V.cont = cont; V.ro.observe(cont); }
    V.datos = datos; EQ.elegir(sel || V.sel || 'botella');
  };
  // reparto de las N piezas en un campo de alturas dentro de la casa (se apilan al caer)
  const NPOR = (id) => ['silla', 'cubo', 'garrafa'].includes(id) ? 70 : ['botella', 'botella05', 'brik', 'bolsa', 'cepillo'].includes(id) ? 240 : N;
  function plan(id) {
    const nx = Math.floor(CASA.w / CEL), nz = Math.floor(CASA.d / CEL), alt = new Float32Array(nx * nz), out = [], rnd = (a, b) => a + Math.random() * (b - a);
    const proto = modelo(id), h0 = Math.max(0.012, proto.userData.alto || 0.1), tumba = !['silla', 'cubo', 'vaso', 'yogur'].includes(id);
    const ocupa = tumba ? Math.min(h0, 0.09) : h0, escala = ['silla', 'cubo', 'garrafa'].includes(id) ? 0.55 : ['pajita', 'tapon', 'lego', 'capsula'].includes(id) ? 2.6 : 1.5;
    const n = NPOR(id);
    for (let i = 0; i < n; i++) {
      let c = 0, best = Infinity; for (let k = 0; k < 6; k++) { const q = Math.floor(Math.random() * nx * nz); if (alt[q] < best) { best = alt[q]; c = q; } }
      const cx = -CASA.w / 2 + (c % nx + 0.5) * CEL, cz = -CASA.d / 2 + (Math.floor(c / nx) + 0.5) * CEL, y = alt[c];
      alt[c] = Math.min(CASA.h * 1.02, alt[c] + ocupa * escala * 0.8);
      out.push({ x0: rnd(-2.8, 2.8), y0: rnd(2.6, 4.2), z0: rnd(-1.5, 1.5), x: cx + rnd(-0.05, 0.05), y, z: cz + rnd(-0.05, 0.05), ry: rnd(0, 6.3), rx0: rnd(0, 6), rz0: rnd(0, 6), acostado: tumba, t: i / n, esc: escala });
    }
    return out;
  }
  EQ.elegir = function (id) {
    const V = EQ.visor; if (!V) return; V.sel = id; V.t0 = performance.now();
    Object.values(V.mallas).forEach(m => m.visible = false);
    if (!V.mallas[id]) { // 6 variantes de modelo (colores, briks) repartidas entre las N piezas
      const grupo = new T.Group(), pl = plan(id), protos = [0, 1, 2, 3, 4, 5].map(() => modelo(id));
      grupo.userData.items = pl.map((p, i) => { const o = protos[i % protos.length].clone(); o.scale.setScalar(p.esc); grupo.add(o); return { o, p }; });
      V.s.add(grupo); V.mallas[id] = grupo;
    }
    V.mallas[id].visible = true;
  };
  EQ.paso = function (t) {
    const V = EQ.visor, gr = V.mallas[V.sel]; if (!gr) return;
    const el = (t - V.t0) / 1000, dur = 9, prog = Math.min(1, el / dur);
    V.casa.rotation.y = Math.sin(t / 6000) * 0.25; gr.rotation.y = V.casa.rotation.y;
    let caidos = 0;
    gr.userData.items.forEach(({ o, p }) => {
      const tl = el - p.t * dur * 0.85; // instante propio de caída
      if (tl < 0) { o.visible = false; return; } o.visible = true;
      const tc = Math.sqrt(2 * (p.y0 - p.y) / 9.81) * 0.9, k = Math.min(1, tl / tc);
      if (k < 1) { o.position.set(p.x0 + (p.x - p.x0) * k, p.y0 - (p.y0 - p.y) * k * k, p.z0 + (p.z - p.z0) * k); o.rotation.set(p.rx0 + tl * 3, p.ry + tl * 2, p.rz0 + tl * 2.5); }
      else { const tb = tl - tc, rebote = Math.abs(Math.sin(tb * 9)) * Math.exp(-tb * 5) * 0.05; o.position.set(p.x, p.y + rebote, p.z); const s2 = Math.min(1, tb * 4); o.rotation.set(p.acostado ? Math.PI / 2 * s2 + (1 - s2) * p.rx0 : (1 - s2) * p.rx0, p.ry, (1 - s2) * p.rz0); caidos++; }
    });
    if (V.contador) { const u = V.datos.unidades.find(q => q.id === V.sel), n = u.n * Math.min(1, caidos / gr.userData.items.length); V.contador.textContent = Math.round(n).toLocaleString('es-ES'); }
    if (V.unidad) { const u = V.datos.unidades.find(q => q.id === V.sel); V.unidad.textContent = `cada objeto visible ≈ ${Math.max(1, Math.round(u.n / gr.userData.items.length)).toLocaleString('es-ES')} unidades`; }
  };
})();
