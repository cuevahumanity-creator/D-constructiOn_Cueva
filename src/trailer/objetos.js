/* D-constructiOn · tráiler · objetos y materiales procedurales (CC 3.5).
   Objetos de residuo reconocibles a escala real (silla monobloque, botella de PET de 1,5 L, pajita, brik, bolsa, caja de
   fruta, bala prensada, big-bag, cascote de RCD) como geometrías fundidas con color por vértice, listas para InstancedMesh
   (decenas de miles de unidades en una llamada de dibujo). Texturas de canvas: hormigón, césped, tierra, asfalto, muelle,
   chapa grecada, bala de plástico y escamas. Masas unitarias: las del comparador de la plataforma (◇ orden de magnitud). */
(function (root) {
  'use strict';
  const T = root.THREE, TR = root.TRAILER, FX = TR.fx;
  const OB = TR.obj = {};
  const cache = {};

  // masas unitarias (g) y densidades aparentes (kg/m³) ◇ · las masas son las del comparador de la plataforma (equivalencias.js)
  OB.UNIDAD = {
    silla: { n: 'sillas monobloque', g: 2500, ev: 'PP, 2,3–2,7 kg ◇' },
    botella: { n: 'botellas de PET de 1,5 L', g: 25, ev: 'PET, 25–35 g ◇' },
    pajita: { n: 'pajitas', g: 0.5, ev: 'PP, 0,4–0,5 g ◇' },
    vaso: { n: 'vasos desechables de 400 ml', g: 9, ev: 'PP/PS, 7–12 g ◇' },
    brik: { n: 'briks de 1 L', g: 28, ev: 'cartón-PE-aluminio, 28 g ◇' },
    bolsa: { n: 'bolsas de plástico', g: 6, ev: 'PE, 5–8 g ◇' },
    caja: { n: 'cajas de fruta', g: 1500, ev: 'PP/HDPE, 1,5 kg ◇' }
  };
  OB.DENSIDAD = { botella: 28, pajita: 60, vaso: 22, bala: 400, silla: 42, escama: 330 }; // aparente: botellas sueltas, pajitas sueltas, vasos sueltos (en parte encajados), bala prensada, sillas apiladas, escama ◇

  // ---------- fusión con color por vértice ----------
  function pieza(geo, color, m) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m); if (!g.attributes.uv) g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const c = new T.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); return g; }
  const mx = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
  function fundir(partes) { const g = T.mergeGeometries(partes.map(p => { ['uv1', 'uv2'].forEach(k => p.deleteAttribute && p.attributes[k] && p.deleteAttribute(k)); return p; })); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
  OB.fundir = fundir; OB.pieza = pieza; OB.mx = mx;

  // silla monobloque (0,54 × 0,80 × 0,55 m): asiento, respaldo inclinado, brazos y patas abiertas
  OB.silla = function (alta = true) {
    const k = 'silla' + alta; if (cache[k]) return cache[k];
    const s = alta ? 6 : 4, B = (w, h, d) => new T.BoxGeometry(w, h, d), P = [];
    P.push(pieza(B(0.46, 0.035, 0.44), '#fff', mx(0, 0.44, 0.01)));
    P.push(pieza(B(0.44, 0.36, 0.03), '#fff', mx(0, 0.66, -0.215, -0.16)));
    if (alta) P.push(pieza(B(0.46, 0.05, 0.03), '#fff', mx(0, 0.85, -0.245, -0.16)));
    [-1, 1].forEach(sg => { P.push(pieza(B(0.045, 0.03, 0.4), '#fff', mx(sg * 0.24, 0.63, 0.0)));
      P.push(pieza(new T.CylinderGeometry(0.02, 0.027, 0.64, s, 1, true), '#fff', mx(sg * 0.23, 0.31, 0.2, 0.06, 0, sg * -0.06)));
      P.push(pieza(new T.CylinderGeometry(0.02, 0.027, 0.66, s, 1, true), '#fff', mx(sg * 0.23, 0.32, -0.23, -0.12, 0, sg * -0.06))); });
    return (cache[k] = fundir(P));
  };
  // botella de PET de 1,5 L (Ø 0,09 × 0,33 m): cuerpo con hombro, cuello, tapón y etiqueta
  OB.botella = function () {
    if (cache.botella) return cache.botella;
    const perfil = [[0, 0], [0.036, 0.002], [0.045, 0.014], [0.046, 0.2], [0.041, 0.235], [0.02, 0.285], [0.015, 0.3], [0.015, 0.31], [0, 0.31]].map(([x, y]) => new T.Vector2(x, y));
    const P = [pieza(new T.LatheGeometry(perfil, 7), '#ffffff'), pieza(new T.CylinderGeometry(0.0468, 0.0468, 0.075, 7, 1, true), '#2b6fb2', mx(0, 0.12, 0)), pieza(new T.CylinderGeometry(0.016, 0.016, 0.02, 6), '#1d5fa8', mx(0, 0.32, 0))];
    return (cache.botella = fundir(P));
  };
  OB.pajita = function () { if (cache.pajita) return cache.pajita; const g = pieza(new T.CylinderGeometry(0.003, 0.003, 0.21, 6, 1, true), '#fff', mx(0, 0.003, 0, 0, 0, Math.PI / 2)); return (cache.pajita = fundir([g])); };
  // vaso desechable de 400 ml (Ø 90/60 × 110 mm): pared fina con borde enrollado, fondo y cara interior (sin doble cara)
  OB.vaso = function () {
    if (cache.vaso) return cache.vaso;
    const perfil = [[0, 0], [0.03, 0], [0.032, 0.002], [0.045, 0.106], [0.0475, 0.109], [0.0462, 0.1115], [0.0438, 0.1085], [0.0425, 0.106], [0.0298, 0.0065], [0, 0.0065]].map(([x, y]) => new T.Vector2(x, y));
    return (cache.vaso = fundir([pieza(new T.LatheGeometry(perfil, 9), '#ffffff')]));
  };
  OB.brik = function () {
    if (cache.brik) return cache.brik;
    const cuerpo = pieza(new T.BoxGeometry(0.07, 0.19, 0.07), '#fff', mx(0, 0.095, 0)), sh = new T.Shape(); sh.moveTo(-0.035, 0); sh.lineTo(0.035, 0); sh.lineTo(0, 0.025); sh.closePath();
    const tejado = pieza(new T.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false }), '#e8e4da', mx(0, 0.19, -0.035)), tapa = pieza(new T.CylinderGeometry(0.012, 0.012, 0.012, 8), '#1f6fb3', mx(0.018, 0.2, 0.0, 0, 0, -0.62));
    return (cache.brik = fundir([cuerpo, tejado, tapa]));
  };
  OB.bolsa = function () {
    if (cache.bolsa) return cache.bolsa;
    const g = new T.IcosahedronGeometry(0.16, 1), p = g.attributes.position, R = FX.rng(21);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 0.75 + 0.5 * R(); p.setXYZ(i, x * f * 1.1, y * 0.25 * f + 0.04, z * f); }
    g.computeVertexNormals(); return (cache.bolsa = fundir([pieza(g, '#fff')]));
  };
  OB.caja = function () { // caja de fruta 0,60 × 0,30 × 0,40 con lamas
    if (cache.caja) return cache.caja; const P = [];
    for (let i = 0; i < 5; i++) P.push(pieza(new T.BoxGeometry(0.6, 0.012, 0.06), '#fff', mx(0, 0.006, -0.17 + i * 0.085)));
    [-1, 1].forEach(sg => { for (let j = 0; j < 3; j++) { P.push(pieza(new T.BoxGeometry(0.6, 0.06, 0.012), '#fff', mx(0, 0.04 + j * 0.1, sg * 0.194))); P.push(pieza(new T.BoxGeometry(0.012, 0.06, 0.4), '#fff', mx(sg * 0.294, 0.04 + j * 0.1, 0))); }
      [-1, 1].forEach(s2 => P.push(pieza(new T.BoxGeometry(0.03, 0.3, 0.03), '#ddd', mx(sg * 0.285, 0.15, s2 * 0.185)))); });
    return (cache.caja = fundir(P));
  };
  OB.bala = function () { // bala prensada 1,10 × 0,75 × 0,95 m con cuatro flejes
    if (cache.bala) return cache.bala; const P = [pieza(new T.BoxGeometry(1.1, 0.75, 0.95, 4, 3, 4), '#fff', mx(0, 0.375, 0))];
    const p = P[0].attributes.position, R = FX.rng(8); for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.05 && y < 0.7) { p.setX(i, p.getX(i) * (1 + (R() - 0.5) * 0.05)); p.setZ(i, p.getZ(i) * (1 + (R() - 0.5) * 0.05)); } } P[0].computeVertexNormals();
    [-0.32, 0.32].forEach(x => P.push(pieza(new T.BoxGeometry(0.03, 0.765, 0.965), '#3b3f46', mx(x, 0.375, 0))));
    [-0.25, 0.25].forEach(z => P.push(pieza(new T.BoxGeometry(1.115, 0.765, 0.03), '#3b3f46', mx(0, 0.375, z))));
    return (cache.bala = fundir(P));
  };
  OB.bigbag = function () {
    if (cache.bigbag) return cache.bigbag; const P = [pieza(new T.RoundedBoxGeometry(0.95, 1.1, 0.95, 2, 0.08), '#f1efe8', mx(0, 0.55, 0))];
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => P.push(pieza(new T.TorusGeometry(0.08, 0.012, 4, 10, Math.PI), '#2f6db3', mx(a * 0.4, 1.1, b * 0.4, 0, Math.PI / 4 * a * b))));
    return (cache.bigbag = fundir(P));
  };
  OB.cascote = function (v = 0) { // cascote de demolición: poliedro irregular con armadura asomando
    const k = 'cas' + v; if (cache[k]) return cache[k]; const R = FX.rng(31 + v * 7), g = new T.IcosahedronGeometry(0.22, 0), p = g.attributes.position;
    const sx = 0.8 + R() * 0.8, sy = 0.5 + R() * 0.5, sz = 0.7 + R() * 0.7; for (let i = 0; i < p.count; i++) { const f = 0.75 + R() * 0.5; p.setXYZ(i, p.getX(i) * sx * f, p.getY(i) * sy * f, p.getZ(i) * sz * f); }
    g.computeVertexNormals(); const P = [pieza(g, '#fff')]; if (v % 2 === 0) P.push(pieza(new T.CylinderGeometry(0.006, 0.006, 0.42, 4), '#6b4a36', mx(0.05, 0.05, 0, 0.3, 0, 1.2)));
    return (cache[k] = fundir(P));
  };
  // bloque PLAEX simplificado para miles de unidades (las cercanas usan V.geoBloque con orejetas y núcleos)
  OB.bloque = function () { if (cache.bloque) return cache.bloque; return (cache.bloque = new T.BoxGeometry(0.4064, 0.1016, 0.2032)); };

  // ---------- texturas ----------
  const R0 = FX.rng(77);
  OB.tex = {
    bala: () => FX.canvas('tbala', 512, (g, n) => { g.fillStyle = '#7d8a8f'; g.fillRect(0, 0, n, n); const pal = ['#e8e4da', '#2b6fb2', '#d64541', '#f2c14e', '#3aa6a0', '#f4f4f1', '#1d2a33', '#7fb069', '#e76f51', '#bfe6ff'];
      for (let i = 0; i < 2600; i++) { g.fillStyle = pal[Math.floor(R0() * pal.length)]; g.globalAlpha = 0.55 + R0() * 0.45; const x = R0() * n, y = R0() * n, w = 6 + R0() * 34, h = 3 + R0() * 10; g.save(); g.translate(x, y); g.rotate((R0() - 0.5) * 0.7); g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2, -h / 2 + (R0() - 0.5) * 6); g.lineTo(w / 2 - 3, h / 2); g.lineTo(-w / 2 + 2, h / 2 + (R0() - 0.5) * 5); g.closePath(); g.fill(); g.restore(); }
      g.globalAlpha = 0.25; g.fillStyle = '#000'; for (let y = 0; y < n; y += 9) g.fillRect(0, y, n, 1); g.globalAlpha = 1; }),
    hormigon: (rep = 1) => FX.canvas('thorm' + rep, 512, (g, n) => { g.fillStyle = '#a19c94'; g.fillRect(0, 0, n, n); const h = FX.ruido(128, 6, 4, 3); const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), im = x.createImageData(128, 128);
      for (let i = 0; i < h.length; i++) { const v = 140 + h[i] * 50; im.data[i * 4] = v; im.data[i * 4 + 1] = v - 3; im.data[i * 4 + 2] = v - 8; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); g.drawImage(c, 0, 0, n, n);
      for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${R0() < 0.5 ? '40,40,40' : '230,230,225'},${0.1 + R0() * 0.25})`; const r = 0.5 + R0() * 1.8; g.beginPath(); g.arc(R0() * n, R0() * n, r, 0, 7); g.fill(); } }, rep),
    cesped: (rep = 60) => FX.canvas('tcesp' + rep, 512, (g, n) => { g.fillStyle = '#65704c'; g.fillRect(0, 0, n, n); const h = FX.ruido(64, 4, 3, 9);
      for (let i = 0; i < 64 * 64; i++) { const x = (i % 64) * 8, y = Math.floor(i / 64) * 8; g.fillStyle = `rgba(${92 + h[i] * 40},${104 + h[i] * 40},${62 + h[i] * 22},0.6)`; g.fillRect(x, y, 8, 8); }
      for (let i = 0; i < 22000; i++) { const v = R0(); g.strokeStyle = `rgba(${84 + v * 70},${98 + v * 62},${58 + v * 34},${0.35 + R0() * 0.4})`; g.lineWidth = 1; const x = R0() * n, y = R0() * n; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R0() - 0.5) * 3, y - 2 - R0() * 5); g.stroke(); } }, rep),
    tierra: (rep = 50) => FX.canvas('ttier' + rep, 512, (g, n) => { g.fillStyle = '#6a5845'; g.fillRect(0, 0, n, n); for (let i = 0; i < 14000; i++) { const v = 60 + R0() * 70; g.fillStyle = `rgba(${v + 25},${v + 12},${v - 5},${0.3 + R0() * 0.5})`; const s = 0.6 + R0() * 2.6; g.fillRect(R0() * n, R0() * n, s, s); } }, rep),
    asfalto: (rep = 30) => FX.canvas('tasf' + rep, 512, (g, n) => { g.fillStyle = '#2c2f33'; g.fillRect(0, 0, n, n); for (let i = 0; i < 20000; i++) { const v = 30 + R0() * 60; g.fillStyle = `rgba(${v},${v},${v + 3},${0.5})`; g.fillRect(R0() * n, R0() * n, 1.5, 1.5); } }, rep),
    muelle: (rep = 8) => FX.canvas('tmuel' + rep, 512, (g, n) => { g.fillStyle = '#9b968d'; g.fillRect(0, 0, n, n); for (let i = 0; i < 9000; i++) { const v = 120 + R0() * 70; g.fillStyle = `rgba(${v},${v - 3},${v - 9},${0.35})`; const s = 0.7 + R0() * 2; g.fillRect(R0() * n, R0() * n, s, s); }
      g.strokeStyle = 'rgba(40,40,40,.55)'; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * n / 4, 0); g.lineTo(k * n / 4, n); g.stroke(); g.beginPath(); g.moveTo(0, k * n / 4); g.lineTo(n, k * n / 4); g.stroke(); }
      g.fillStyle = 'rgba(30,30,30,.07)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(R0() * n, R0() * n, 10 + R0() * 40, 6 + R0() * 20, R0() * 3, 0, 7); g.fill(); } }, rep),
    chapa: (rep = 1) => FX.canvas('tchapa' + rep, 256, (g, n) => { for (let x = 0; x < n; x++) { const v = 150 + Math.sin(x / n * Math.PI * 2 * 16) * 45; g.fillStyle = `rgb(${v * 0.78},${v * 0.86},${v * 0.9})`; g.fillRect(x, 0, 1, n); } for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(90,70,50,${R0() * 0.08})`; g.fillRect(R0() * n, R0() * n, 2 + R0() * 20, 1 + R0() * 4); } }, rep),
    rayas: () => FX.canvas('trayas', 64, (g, n) => { for (let y = 0; y < n; y += 16) { g.fillStyle = '#ffffff'; g.fillRect(0, y, n, 8); g.fillStyle = '#c9c9c9'; g.fillRect(0, y + 8, n, 8); } }, 1),
    brik: () => FX.canvas('tbrik', 256, (g, n) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, n, n); g.fillStyle = '#9a9a9a'; g.fillRect(0, n * 0.35, n, n * 0.45); g.fillStyle = '#fff'; g.font = 'bold 38px sans-serif'; g.textAlign = 'center'; for (let k = 0; k < 4; k++) g.fillText('1 L', (k + 0.5) * n / 4, n * 0.62); }, 1)
  };

  // materiales compartidos (vertexColors para piezas fundidas; el color de instancia tiñe)
  OB.mat = {};
  OB.materiales = function () {
    if (OB.mat.listo) return OB.mat;
    const S = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.5, metalness: 0, vertexColors: true }, o)), P = (o) => new T.MeshPhysicalMaterial(Object.assign({ roughness: 0.2, metalness: 0, vertexColors: true }, o));
    Object.assign(OB.mat, {
      listo: true,
      pp: S({ roughness: 0.42 }),
      pet: P({ roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.78, envMapIntensity: 1.6, depthWrite: true }),
      pajita: S({ roughness: 0.35, map: OB.tex.rayas() }),
      vaso: P({ roughness: 0.32, clearcoat: 0.4, clearcoatRoughness: 0.3 }),
      brik: S({ roughness: 0.55, map: OB.tex.brik() }),
      bolsa: P({ roughness: 0.55, sheen: 0.6, side: T.DoubleSide, transparent: true, opacity: 0.88 }),
      bala: S({ roughness: 0.75, map: OB.tex.bala() }),
      bigbag: S({ roughness: 0.85 }),
      hormigon: S({ roughness: 0.92, map: OB.tex.hormigon(1), vertexColors: true }),
      escama: S({ roughness: 0.45, side: T.DoubleSide, vertexColors: false })
    });
    return OB.mat;
  };
  OB.PALETA = { silla: ['#f4f4f1', '#f4f4f1', '#2e7d32', '#37474f', '#c62828', '#e9e2cc'], botella: ['#e3f3ff', '#d2f0e0', '#cfe2ff', '#e9f6ff'], pajita: ['#ffffff', '#ffd2d2', '#d8f0d8', '#d2e4ff', '#fff2b8'], vaso: ['#f6f6f2', '#ffffff', '#f4f4f1', '#d64541', '#2f6db3', '#f2c14e', '#e9e2cc', '#3aa6a0', '#ffffff'],
    brik: ['#1d70b8', '#e76f51', '#2a9d8f', '#f2a541', '#7b2d8e'], bolsa: ['#f2f0ff', '#e8e4f4', '#d7ecd9', '#f7e1e1', '#e1e9f7'], caja: ['#2a6f4a', '#c0392b', '#2f5f9e', '#e0a12b', '#4a4f55'],
    bala: ['#ffffff', '#e8ecf0', '#f2e9df', '#dfe8f2'], escama: ['#56DCE6', '#E8894A', '#f4f4f1', '#2e7d32', '#1d70b8', '#d64541', '#f2c14e', '#3aa6a0', '#e9e2cc'],
    rcd: ['#a39d94', '#bdb5a8', '#8f8a82', '#c8bfb1', '#9a6a52', '#b1aca2'] };
  OB.instancias = function (geo, mat, n, paleta, semilla = 1) {
    const im = new T.InstancedMesh(geo, mat, n), R = FX.rng(semilla), c = new T.Color(); for (let i = 0; i < n; i++) { c.set(paleta[Math.floor(R() * paleta.length)]); im.setColorAt(i, c); }
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im;
  };
})(window);
