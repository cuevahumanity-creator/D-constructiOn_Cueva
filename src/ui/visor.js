/* Visor 3D (three.js r170 local, script clásico). Construye la vivienda con InstancedMesh ordenados por tiempo
   para el 4D, corte, despiece, rayos X, selección por pieza y robots con cinemática inversa. */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const T = root.THREE;
  const M = CC.mat;
  const V = CC.visor = {};

  /* ---------- Texturas procedurales ---------- */
  const texCache = {};
  V.texTrama = function () { // placa J: trama de 750 mm (repetición por metro de 0,75)
    if (texCache.trama) return texCache.trama;
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#b4b8bd'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${90 + Math.random() * 60},${90 + Math.random() * 60},${95 + Math.random() * 60},${Math.random() * 0.25})`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
    g.strokeStyle = 'rgba(40,48,56,.55)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 253, 253);
    g.strokeStyle = 'rgba(40,48,56,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return (texCache.trama = t);
  };
  // madera de abeto: veta en anillos, nudos y variación de tono por lamas (procedural, repetible)
  V.texMadera = function (tono = '#d4b07a', lamas = false) {
    const k = 'mad:' + tono + lamas; if (texCacheMad[k]) return texCacheMad[k];
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
    g.fillStyle = tono; g.fillRect(0, 0, 512, 512);
    let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const nL = lamas ? 5 : 1;
    for (let l = 0; l < nL; l++) { const y0 = l * 512 / nL, h = 512 / nL; g.fillStyle = `rgba(${120 + rnd() * 40},${80 + rnd() * 30},${40 + rnd() * 20},${0.08 + rnd() * 0.12})`; g.fillRect(0, y0, 512, h);
      for (let i = 0; i < 46; i++) { const y = y0 + rnd() * h, a = 0.05 + rnd() * 0.12; g.strokeStyle = `rgba(110,72,35,${a})`; g.lineWidth = 0.6 + rnd() * 1.8; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + Math.sin(x / (40 + rnd() * 50) + i) * (2 + rnd() * 4)); g.stroke(); }
      for (let n = 0; n < 2; n++) { const x = rnd() * 512, y = y0 + rnd() * h, r = 4 + rnd() * 7; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(70,40,15,.75)'); gr.addColorStop(1, 'rgba(70,40,15,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * 1.6, r, 0, 0, Math.PI * 2); g.fill(); }
      if (lamas && l) { g.fillStyle = 'rgba(60,35,12,.45)'; g.fillRect(0, y0 - 1, 512, 2); } }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    return (texCacheMad[k] = t);
  };
  const texCacheMad = {};
  // veta longitudinal fina (lamas de perfil reciclado con acabado madera): rayas a lo largo de la pieza, sin anillos
  V.texVeta = function (tono = '#a87e55') {
    const k = 'veta:' + tono; if (texCacheMad[k]) return texCacheMad[k];
    const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d'); g.fillStyle = tono; g.fillRect(0, 0, 64, 512);
    let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 60; i++) { const x = rnd() * 64, a = 0.05 + rnd() * 0.12; g.strokeStyle = rnd() < 0.5 ? `rgba(90,58,30,${a})` : `rgba(230,200,160,${a * 0.7})`; g.lineWidth = 0.5 + rnd() * 1.6; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 512; y += 32) g.lineTo(x + Math.sin(y / 70 + i) * 1.5, y); g.stroke(); }
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(60,35,15,${0.04 + rnd() * 0.06})`; g.fillRect(rnd() * 64, rnd() * 512, 1, 2 + rnd() * 6); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(1, 3); return (texCacheMad[k] = t);
  };
  // laminado de pala de aerogenerador (GFRP): gelcoat claro con fibras longitudinales y capas a la vista en el canto
  V.texPala = function () {
    if (V._texPala) return V._texPala;
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#e7e4dc'; g.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 900; k++) { const y = Math.random() * 256, a = 0.04 + Math.random() * 0.08; g.strokeStyle = `rgba(${150 + Math.random() * 40},${160 + Math.random() * 40},${170 + Math.random() * 30},${a})`; g.lineWidth = 0.6 + Math.random(); g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + (Math.random() - 0.5) * 6); g.stroke(); }
    for (let k = 0; k < 6; k++) { const y = 20 + k * 42 + Math.random() * 8; g.fillStyle = 'rgba(120,140,160,0.10)'; g.fillRect(0, y, 256, 3); }
    for (let k = 0; k < 140; k++) { g.fillStyle = `rgba(90,110,130,${0.05 + Math.random() * 0.08})`; g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 1); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; V._texPala = t; return t;
  };
  V.texReciclado = function (base = '#E8894A') { // tablero de plástico reciclado: moteado multicolor
    const k = 'rec' + base; if (texCache[k]) return texCache[k];
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    const pal = ['#ffffff', '#1d2a33', '#f2c14e', '#3aa6a0', '#c84b31', '#6b8f71', '#f4f1de'];
    for (let i = 0; i < 1400; i++) { g.fillStyle = pal[i % pal.length]; g.globalAlpha = 0.12 + Math.random() * 0.3; const s = 1 + Math.random() * 3.5; g.beginPath(); g.ellipse(Math.random() * 256, Math.random() * 256, s, s * (0.4 + Math.random()), Math.random() * 3, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.repeat.set(1, 2);
    return (texCache[k] = t);
  };

  // Textura procedural de un tablero PLASTICPeople a partir de su aspecto y de sus tonos dominantes (sin usar fotos del fabricante)
  V.texPP = function (id, escala = 1) {
    const k = 'pp:' + id; if (texCache[k]) return texCache[k];
    const t = CC.pp && CC.pp.tablero(id); if (!t) return V.texReciclado();
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    const rnd = CC.mat.rng(id.split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) >>> 0), tonos = t.tonos, pick = () => tonos[Math.floor(rnd() * tonos.length)];
    g.fillStyle = t.hex; g.fillRect(0, 0, 512, 512);
    const manchas = (n, rmin, rmax, alfa, poligono) => { for (let i = 0; i < n; i++) { g.fillStyle = pick(); g.globalAlpha = alfa * (0.5 + rnd() * 0.5); const x = rnd() * 512, y = rnd() * 512, r = rmin + rnd() * (rmax - rmin); g.beginPath(); if (poligono) { const lados = 4 + Math.floor(rnd() * 4); for (let q = 0; q < lados; q++) { const a = q / lados * Math.PI * 2 + rnd() * 0.6, rr = r * (0.5 + rnd() * 0.7); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } } else g.ellipse(x, y, r, r * (0.4 + rnd() * 0.6), rnd() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; };
    if (t.aspecto === 'mono') { manchas(4000, 0.6, 1.8, 0.25, false); }
    else if (t.aspecto === 'moteado') { manchas(260, 8, 28, 0.55, true); manchas(1800, 1, 3, 0.35, false); }
    else if (t.aspecto === 'terrazo') { manchas(900, 2, 9, 0.9, true); manchas(2500, 0.5, 1.6, 0.4, false); }
    else if (t.aspecto === 'piedra') { manchas(5000, 0.7, 2.4, 0.6, false); manchas(300, 3, 6, 0.5, true); }
    else if (t.aspecto === 'marmolado' || t.aspecto === 'vitreo') {
      for (let v = 0; v < 26; v++) { g.strokeStyle = pick(); g.globalAlpha = 0.25 + rnd() * 0.45; g.lineWidth = 3 + rnd() * (t.aspecto === 'vitreo' ? 40 : 22); g.beginPath(); let x = rnd() * 512, y = -20, a = rnd() * 6; g.moveTo(x, y); for (let q = 0; q < 40; q++) { a += (rnd() - 0.5) * 0.9; x += Math.sin(a) * 18; y += 15; g.lineTo(x, y); } g.stroke(); }
      g.globalAlpha = 1; manchas(600, 1, 3, 0.3, false);
    }
    const tx = new T.CanvasTexture(c); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; tx.repeat.set(escala, escala * 2);
    return (texCache[k] = tx);
  };
  const miniCache = {};
  V.texURL = (id) => { // miniatura JPEG de 128 px, cacheada: ligera para muestrarios y fichas
    if (miniCache[id]) return miniCache[id];
    const t = V.texPP(id); if (!t.image || !t.image.getContext) return '';
    const c = document.createElement('canvas'); c.width = c.height = 128; c.getContext('2d').drawImage(t.image, 0, 0, 128, 128);
    return (miniCache[id] = c.toDataURL('image/jpeg', 0.82));
  };
  const matCache = {};
  V.matPP = function (id) {
    if (matCache[id]) return matCache[id];
    const t = CC.pp && CC.pp.tablero(id), vit = t && t.aspecto === 'vitreo';
    const m = new T.MeshStandardMaterial({ color: 0xffffff, map: V.texPP(id), roughness: vit ? 0.18 : t && t.aspecto === 'mono' ? 0.5 : 0.62, metalness: 0.0, transparent: !!(t && t.translucido), opacity: t && t.translucido ? 0.9 : 1 });
    return (matCache[id] = m);
  };

  /* ---------- Geometrías ---------- */
  const geoCache = {};
  const IN = 0.0254;
  // Bloque PLAEX con el contorno de la plataforma PLAEX (geo3d.js, planos A1 de plaex.ca):
  // orejetas macho de cola de milano en las dos caras largas (una por celda), macho en un testero y hembra en el otro,
  // núcleos Ø3,5" cada 8", rebaje inferior Ø4,5" × 1" y collarín superior Ø4,5"/Ø3,5" × 1" que encaja en el rebaje del bloque de arriba.
  // Así los bloques apilados no se interpenetran. Origen: centro del cuerpo; L a lo largo (x), H alto (y), W espesor (z).
  const RR = 1.45, RT = 2.075, LUG = 1.02;
  function contornoPLAEX(n, conNucleos, rNucleo) {
    const L = n * 8, s = new T.Shape();
    s.moveTo(0, 0);
    for (let i = 0; i < n; i++) { const c = 4 + 8 * i; s.lineTo(c - RR, 0); s.lineTo(c - RT, -LUG); s.lineTo(c + RT, -LUG); s.lineTo(c + RR, 0); }
    s.lineTo(L, 0); s.lineTo(L, 4 - RR); s.lineTo(L + LUG, 4 - RT); s.lineTo(L + LUG, 4 + RT); s.lineTo(L, 4 + RR); s.lineTo(L, 8);
    for (let i = n - 1; i >= 0; i--) { const c = 4 + 8 * i; s.lineTo(c + RR, 8); s.lineTo(c + RT, 8 + LUG); s.lineTo(c - RT, 8 + LUG); s.lineTo(c - RR, 8); }
    s.lineTo(0, 8); s.lineTo(0, 4 + RR); s.lineTo(LUG, 4 + RT); s.lineTo(LUG, 4 - RT); s.lineTo(0, 4 - RR); s.lineTo(0, 0);
    if (conNucleos) for (let i = 0; i < n; i++) { const h = new T.Path(); h.absarc(4 + 8 * i, 4, rNucleo, 0, Math.PI * 2, true); s.holes.push(h); }
    return s;
  }
  function fusionar(geos) { // une geometrías no indexadas (posición + normal)
    const gs = geos.map(g => g.index ? g.toNonIndexed() : g);
    const n = gs.reduce((a, g) => a + g.attributes.position.count, 0);
    const conUV = gs.every(g => g.attributes.uv);
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = conUV ? new Float32Array(n * 2) : null; let o = 0;
    gs.forEach(g => { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (uv) uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; });
    const r = new T.BufferGeometry(); r.setAttribute('position', new T.BufferAttribute(pos, 3)); r.setAttribute('normal', new T.BufferAttribute(nor, 3)); if (uv) r.setAttribute('uv', new T.BufferAttribute(uv, 2)); return r;
  }
  V.geoBloque = function (L, H, W, nucleos) {
    const n = nucleos || Math.max(1, Math.round(L / 0.2032));
    const hIn = H / IN, k = ['blq', n, hIn.toFixed(2)].join(':'); if (geoCache[k]) return geoCache[k];
    const ext = (shape, d) => new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 16 });
    const base = ext(contornoPLAEX(n, true, 2.3), 1);                       // franja inferior con rebaje Ø4,6"
    const cuerpo = ext(contornoPLAEX(n, true, 1.75), Math.max(0.2, hIn - 1)); cuerpo.translate(0, 0, 1);
    const collares = [];
    for (let i = 0; i < n; i++) { const c = new T.Shape(); c.absarc(4 + 8 * i, 4, 2.25, 0, Math.PI * 2, false); const h = new T.Path(); h.absarc(4 + 8 * i, 4, 1.75, 0, Math.PI * 2, true); c.holes.push(h); const g = ext(c, 0.98); g.translate(0, 0, hIn); collares.push(g); }
    const g = fusionar([base, cuerpo, ...collares]);
    g.rotateX(-Math.PI / 2); g.translate(-n * 4, -hIn / 2, 4); g.scale(IN, IN, IN);
    g.computeBoundingSphere(); g.userData = { L: n * 8 * IN, H, W: 8 * IN };
    return (geoCache[k] = g);
  };
  // Placa i-Slab: maciza (M) o retícula de nervios de 200 mm a cada lado de los ejes de módulo de 1500 con casetones de 1100
  // abiertos por abajo bajo una losa superior t (A) o sin ella (N). Origen en el centro; L en x, W en z, h en y (metros).
  V.fusionar = fusionar;
  V.geoPlaca = function (L, W, tip, h) {
    const k = ['placa', L.toFixed(3), W.toFixed(3), tip, h.toFixed(3)].join(':'); if (geoCache[k]) return geoCache[k];
    if (tip === 'M' || !CC.islab) { const g = new T.BoxGeometry(L - 0.004, h, W - 0.004); return (geoCache[k] = g); }
    const t = tip === 'A' ? CC.islab.losaAligerada(h * 1000) / 1000 : 0, hr = h - t, B = 0.2, cajas = [];
    const caja = (x0, x1, y0, y1, z0, z1) => { const g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2 - L / 2, (y0 + y1) / 2 - h / 2, (z0 + z1) / 2 - W / 2); cajas.push(g); };
    const ejes = (D) => { const e = [0]; for (let v = 1.5; v < D - 1e-6; v += 1.5) e.push(v); e.push(D); return e; };
    ejes(W).forEach(z => caja(0.002, L - 0.002, 0, hr, Math.max(0.002, z - B), Math.min(W - 0.002, z + B)));
    ejes(L).forEach(x => caja(Math.max(0.002, x - B), Math.min(L - 0.002, x + B), 0, hr, 0.002, W - 0.002));
    if (t > 0) caja(0.002, L - 0.002, hr, h, 0.002, W - 0.002);
    const g = fusionar(cajas); g.computeBoundingSphere();
    return (geoCache[k] = g);
  };
  V.geoCaja = () => geoCache.caja || (geoCache.caja = new T.BoxGeometry(1, 1, 1));
  // prisma triangular unitario (piñón): base en y = −0,5 de x = −0,5 a 0,5, vértice en (ax, 0,5); grueso en z
  V.geoTri = function (ax = 0) {
    const k = 'tri:' + ax; if (geoCache[k]) return geoCache[k];
    const s = new T.Shape(); s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.lineTo(ax, 0.5); s.lineTo(-0.5, -0.5);
    const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); g.computeVertexNormals();
    const uv = g.attributes.uv, pos = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) + 0.5, pos.getY(i) + 0.5);
    return (geoCache[k] = g);
  };
  // chapa grecada de tablero CPA (faldón): nervios a lo largo de la pendiente
  V.texGrecada = function (base = '#4f544d') {
    const k = 'grec' + base; if (texCache[k]) return texCache[k];
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, 256, 64);
    for (let r = 0; r < 5; r++) { const x = r * 51.2; const gr = g.createLinearGradient(x, 0, x + 51.2, 0); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(0.12, 'rgba(255,255,255,.22)'); gr.addColorStop(0.2, 'rgba(0,0,0,.25)'); gr.addColorStop(0.28, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.04)'); g.fillStyle = gr; g.fillRect(x, 0, 51.2, 64); }
    for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + Math.random() * 0.05})`; g.fillRect(Math.random() * 256, Math.random() * 64, 1.5, 1.5); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return (texCache[k] = t);
  };
  V.geoCasete = function () { // casete de cubierta: bandeja nervada (escala unitaria)
    if (geoCache.casete) return geoCache.casete;
    const s = new T.Shape(); s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.lineTo(0.5, 0.5); s.lineTo(0.47, 0.5); s.lineTo(0.47, -0.3); s.lineTo(-0.47, -0.3); s.lineTo(-0.47, 0.5); s.lineTo(-0.5, 0.5); s.lineTo(-0.5, -0.5);
    const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2); g.rotateZ(Math.PI); g.computeVertexNormals();
    return (geoCache.casete = g);
  };

  /* ---------- Materiales ---------- */
  V.materiales = function () {
    const m = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.75, metalness: 0.0 }, o));
    const trama = V.texTrama();
    return {
      islab: m({ color: 0xc9ccd0, map: trama, roughness: 0.92 }),
      resto: m({ color: 0xd86a5a, roughness: 0.9 }),
      plaex: m({ color: 0xa7acb5, roughness: 0.88 }),
      plaexC: m({ color: 0x9aa0a9, roughness: 0.88 }),
      din: m({ color: 0x3b4250, roughness: 0.7 }),
      junta: m({ color: 0x2a3a3c, roughness: 0.5 }),
      carril: m({ color: 0xd65b2b, roughness: 0.5 }),
      tapa: m({ color: 0xb85a35, roughness: 0.5 }),
      var: m({ color: 0x8a96a3, metalness: 0.7, roughness: 0.35 }),
      ais: m({ color: 0xf2e6a8, roughness: 1, transparent: true, opacity: 0.9 }),
      ras: m({ color: 0x46545c, roughness: 0.6 }),
      piel: m({ color: 0xffffff, map: V.texReciclado('#E8894A'), roughness: 0.55 }),
      cub: m({ color: 0xe9e2cc, roughness: 0.8 }),
      forj: m({ color: 0xd8cfb4, roughness: 0.8 }),
      tab: m({ color: 0xf1efe8, roughness: 0.8, map: V.texReciclado('#eae6dc') }),
      marco: m({ color: 0xf3f5f7, roughness: 0.4 }),
      madera: m({ color: 0xffffff, roughness: 0.62, map: V.texMadera('#d4b07a') }),
      pala: new T.MeshPhysicalMaterial({ color: 0xffffff, map: V.texPala(), roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.3 }),
      tarima: m({ color: 0xffffff, roughness: 0.7, map: V.texReciclado('#8c8277') }),
      lama: m({ color: 0xffffff, roughness: 0.6, map: V.texReciclado('#b49a78') }),
      lamaMadera: m({ color: 0xffffff, roughness: 0.58, map: V.texVeta('#a87e55') }),
      lamaGrafito: m({ color: 0x3f4244, roughness: 0.45, metalness: 0.05 }),
      lamaPiedra: m({ color: 0x9a968e, roughness: 0.9, map: V.texReciclado('#9a968e') }),
      chapa: m({ color: 0xffffff, roughness: 0.42, metalness: 0.12, map: V.texGrecada('#4a4f4b') }),
      peldano: m({ color: 0xffffff, roughness: 0.55, map: V.texReciclado('#cfc8bb') }),
      barandilla: new T.MeshPhysicalMaterial({ color: 0xdfe6ea, roughness: 0.12, transmission: 0.55, transparent: true, opacity: 0.55, thickness: 0.02 }),
      plot: m({ color: 0x2f3438, roughness: 0.7 }),
      agua: new T.MeshPhysicalMaterial({ color: 0x5fb6cf, roughness: 0.04, metalness: 0, transmission: 0.35, transparent: true, opacity: 0.72, clearcoat: 1 }),
      clt: m({ color: 0xffffff, roughness: 0.66, map: V.texMadera('#d9b884', true) }),
      bioPUR: new T.MeshPhysicalMaterial({ color: 0xeee8dc, roughness: 0.35, clearcoat: 0.4, clearcoatRoughness: 0.4 }),
      vidrio: new T.MeshPhysicalMaterial({ color: 0x9fd3e6, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.32, depthWrite: false }),
      cim: m({ color: 0x8c8a84, roughness: 0.95 }),
      acero: m({ color: 0x8a96a3, metalness: 0.75, roughness: 0.35 }),
      galv: m({ color: 0xb7c0c8, metalness: 0.6, roughness: 0.45 }),
      tuerca: m({ color: 0x3d444c, metalness: 0.7, roughness: 0.4 }),
      suelo: m({ color: 0xd9d6cf, roughness: 0.7, map: V.texReciclado('#a8a29a') }),
      rejilla: m({ color: 0x23282e, roughness: 0.6 }),
      taladro: new T.MeshBasicMaterial({ color: 0x1b1f2a }),
      sel: new T.MeshBasicMaterial({ color: 0x56dce6, wireframe: false, transparent: true, opacity: 0.55, depthTest: false })
    };
  };
  /* perfiles de acero (secciones reales, extrusión unitaria a lo largo del eje que se escala) */
  const extr = (shape) => new T.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false, curveSegments: 4 });
  const seccionI = (h, b, tw, tf) => { const s = new T.Shape(); s.moveTo(-b / 2, -h / 2); s.lineTo(b / 2, -h / 2); s.lineTo(b / 2, -h / 2 + tf); s.lineTo(tw / 2, -h / 2 + tf); s.lineTo(tw / 2, h / 2 - tf); s.lineTo(b / 2, h / 2 - tf); s.lineTo(b / 2, h / 2); s.lineTo(-b / 2, h / 2); s.lineTo(-b / 2, h / 2 - tf); s.lineTo(-tw / 2, h / 2 - tf); s.lineTo(-tw / 2, -h / 2 + tf); s.lineTo(-b / 2, -h / 2 + tf); s.lineTo(-b / 2, -h / 2); return s; };
  V.geoPerfil = function (tipo, p) {
    const AC = CC.acero, k = ['perfil', tipo, p.perfil || '', (p.sz || 0).toFixed(3), (p.sy || 0).toFixed(3)].join(':'); if (geoCache[k]) return geoCache[k];
    let g;
    if (tipo === 'HEB' || tipo === 'VIG') {
      const q = AC.HEB[p.perfil] || AC.HEB.HEB140, h = q.h / 1000, b = q.b / 1000, tw = Math.max(0.004, q.tw / 1000), tf = q.tf / 1000;
      g = extr(seccionI(h, b, tw, tf));
      if (tipo === 'HEB') { g.rotateX(-Math.PI / 2); g.translate(0, -0.5, 0); } // eje y; alas paralelas a x
      else { g.rotateY(Math.PI / 2); g.translate(-0.5, 0, 0); }                 // eje x; alas horizontales
    } else if (tipo === 'STU') { // C: alma en el canto (z), alas de 45 mm en x, labios
      const d = p.sz, f = 0.045, t = 0.0025, l = 0.012, s = new T.Shape();
      s.moveTo(-f / 2, -d / 2); s.lineTo(f / 2, -d / 2); s.lineTo(f / 2, -d / 2 + l); s.lineTo(f / 2 - t, -d / 2 + l); s.lineTo(f / 2 - t, -d / 2 + t); s.lineTo(-f / 2 + t, -d / 2 + t);
      s.lineTo(-f / 2 + t, d / 2 - t); s.lineTo(f / 2 - t, d / 2 - t); s.lineTo(f / 2 - t, d / 2 - l); s.lineTo(f / 2, d / 2 - l); s.lineTo(f / 2, d / 2); s.lineTo(-f / 2, d / 2); s.lineTo(-f / 2, -d / 2);
      g = extr(s); g.rotateX(-Math.PI / 2); g.translate(0, -0.5, 0); g.rotateY(0);
      // el contorno está en (x, z) tras el giro: x = ala, z = canto
    } else if (tipo === 'TRK') { // U: alma horizontal en el canto, alas verticales
      const d = p.sz, hh = p.sy, t = 0.0025, s = new T.Shape();
      s.moveTo(-d / 2, -hh / 2); s.lineTo(d / 2, -hh / 2); s.lineTo(d / 2, hh / 2); s.lineTo(d / 2 - t, hh / 2); s.lineTo(d / 2 - t, -hh / 2 + t); s.lineTo(-d / 2 + t, -hh / 2 + t); s.lineTo(-d / 2 + t, hh / 2); s.lineTo(-d / 2, hh / 2); s.lineTo(-d / 2, -hh / 2);
      g = extr(s); g.rotateY(Math.PI / 2); g.translate(-0.5, 0, 0);
    }
    g.computeBoundingSphere(); return (geoCache[k] = g);
  };
  V.PERFILES = { HEB: 'y', VIG: 'x', STU: 'y', TRK: 'x' };
  // placa i-Slab de entramado metálico: tablero superior e inferior y marco perimetral C visto en el canto
  V.geoPlacaMetalica = function (L, W, h) {
    const k = ['jm', L.toFixed(3), W.toFixed(3), h.toFixed(3)].join(':'); if (geoCache[k]) return geoCache[k];
    const tS = 0.02, tI = 0.012, c = 0.05, marco = [], tab = [];
    const caja = (arr, x0, x1, y0, y1, z0, z1) => { const g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); arr.push(g); };
    const hx = L / 2 - 0.002, hz = W / 2 - 0.002, hy = h / 2;
    caja(tab, -hx, hx, hy - tS, hy, -hz, hz); caja(tab, -hx, hx, -hy, -hy + tI, -hz, hz);
    [[-hz, -hz + c], [hz - c, hz]].forEach(([z0, z1]) => caja(marco, -hx, hx, -hy + tI, hy - tS, z0, z1));
    [[-hx, -hx + c], [hx - c, hx]].forEach(([x0, x1]) => caja(marco, x0, x1, -hy + tI, hy - tS, -hz + c, hz - c));
    for (let x = -hx + 0.6; x < hx - 0.1; x += 0.6) caja(marco, x - 0.025, x + 0.025, -hy + tI, hy - tS, -hz + c, hz - c);
    const r = { marco: fusionar(marco), tablero: fusionar(tab) }; return (geoCache[k] = r);
  };
  V.MAT_POR_TIPO = (t) => ({ AIC: 'ais', ARR: 'galv', HEB: 'acero', VIG: 'acero', PLB: 'acero', STU: 'galv', TRK: 'galv', CAB: 'galv', A1: 'plaex', A2: 'plaex', A2D: 'plaex', C1: 'plaexC', C2: 'plaexC', RC1: 'plaexC', DIN: 'din', 'J-01': 'junta', 'R-01': 'carril', 'S-01': 'tapa', VAR: 'var', AIS: 'ais', RAS: 'ras', PB6: 'piel', PB12: 'piel', PB20: 'piel', PB3x1: 'piel', 'B-01': 'cub', 'F-01': 'forj', TAB: 'tab', RESTO: 'resto', 'J-cub': 'islab', RC2: 'plaexC', ZAP: 'cim', NIV: 'cim', CM: 'cim', ENA: 'acero', UH: 'galv', PERNO: 'tuerca', SUE: 'suelo', REJ: 'rejilla', PUI: 'tab', ESP: 'peldano', ESZ: 'acero', ESC: 'acero', BAR: 'barandilla', TAR: 'tarima', RAT: 'ras', PLT: 'plot', LAM: 'lama', CUB: 'cub', DAP: 'cim', PIS: 'agua', POS: 'madera', VPO: 'madera', VPR: 'madera', LMV: 'lamaMadera', RIE: 'lamaMadera', FAL: 'chapa', PIN: 'piel', PAR: 'madera', CMB: 'madera', DUR: 'madera' }[t] || (/^J/.test(t) ? 'islab' : 'cub'));

  /* ---------- Visor ---------- */
  V.Visor = class {
    constructor(cont, opc = {}) {
      this.cont = cont; this.opc = opc;
      const r = this.renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opc.captura });
      r.setPixelRatio(Math.min(2, root.devicePixelRatio || 1)); r.outputColorSpace = T.SRGBColorSpace;
      r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
      r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.localClippingEnabled = true;
      cont.appendChild(r.domElement);
      const s = this.scene = new T.Scene();
      const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.55;
      this.camera = new T.PerspectiveCamera(opc.fov || 32, 1, 0.05, 400);
      this.camera.position.set(14, 11, 16);
      this.controls = new T.OrbitControls(this.camera, r.domElement);
      this.controls.enableDamping = true; this.controls.dampingFactor = 0.08; this.controls.maxPolarAngle = Math.PI * 0.495; this.controls.target.set(0, 1.2, 0);
      const hemi = new T.HemisphereLight(0xdfefff, 0x2a2f2a, 0.55); s.add(hemi);
      const sol = this.sol = new T.DirectionalLight(0xfff4e6, 2.1); sol.position.set(9, 16, 7); sol.castShadow = true;
      sol.shadow.mapSize.set(2048, 2048); sol.shadow.camera.left = -14; sol.shadow.camera.right = 14; sol.shadow.camera.top = 14; sol.shadow.camera.bottom = -14; sol.shadow.camera.far = 60; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02;
      s.add(sol);
      const suelo = new T.Mesh(new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ opacity: 0.28 })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -0.181; suelo.receiveShadow = true; s.add(suelo);
      const rej = this.rejilla = new T.GridHelper(60, 80, 0x2f7f8c, 0x163640); rej.position.y = -0.18; rej.material.transparent = true; rej.material.opacity = 0.35; s.add(rej);
      this.grupo = new T.Group(); s.add(this.grupo);
      this.extra = new T.Group(); s.add(this.extra);
      this.mats = V.materiales();
      this.etiquetas = []; this.animar = null; this.visible = true; this.necesita = true;
      this.ray = new T.Raycaster();
      this.ro = new ResizeObserver(() => this.redimensionar()); this.ro.observe(cont); this.redimensionar();
      r.domElement.addEventListener('pointerdown', (e) => { this._pd = [e.clientX, e.clientY]; });
      r.domElement.addEventListener('pointerup', (e) => { if (this._pd && Math.hypot(e.clientX - this._pd[0], e.clientY - this._pd[1]) < 4 && this.onPick) this.onPick(this.pick(e), e); });
      r.domElement.addEventListener('pointermove', (e) => { if (this.onHover) this.onHover(e); });
      this.controls.addEventListener('change', () => this.necesita = true);
      const loop = (t) => { requestAnimationFrame(loop); if (this._fin || !this.visible || !this.cont.isConnected || !this.cont.offsetParent) return; this.controls.update(); if (this.animar) { this.animar(t); this.necesita = true; } if (this.preFrame) this.preFrame(t); if (this.necesita) { if (this.renderFn) this.renderFn(t); else r.render(s, this.camera); this.posEtiquetas(); this.necesita = false; } else if (this.idleFn) this.idleFn(t); };
      requestAnimationFrame(loop);
    }
    redimensionar() { const w = this.cont.clientWidth || 600, h = this.cont.clientHeight || 400; this.renderer.setSize(w, h, false); this.renderer.domElement.style.width = '100%'; this.renderer.domElement.style.height = '100%'; this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.necesita = true; }
    mover(nuevo) { if (this.cont === nuevo) return; nuevo.appendChild(this.renderer.domElement); this.etiquetas.forEach(e => nuevo.appendChild(e.el)); this.ro.unobserve(this.cont); this.cont = nuevo; this.ro.observe(nuevo); this.redimensionar(); }
    limpiar() { [this.grupo, this.extra].forEach(g => { while (g.children.length) { const o = g.children.pop(); o.traverse && o.traverse(x => { if (x.isInstancedMesh) x.dispose(); }); } }); this.etiquetas.forEach(e => e.el.remove()); this.etiquetas = []; this.necesita = true; }
    encuadrar(box, dir = [1.1, 0.8, 1.25], k = 1.15) {
      const c = box.getCenter(new T.Vector3()), sz = box.getSize(new T.Vector3()), R = sz.length() / 2 * k;
      const d = R / Math.sin(this.camera.fov * Math.PI / 360);
      const v = new T.Vector3(...dir).normalize();
      this.camera.position.copy(c).addScaledVector(v, d); this.controls.target.copy(c); this.controls.update(); this.necesita = true;
      const S = Math.max(sz.x, sz.z) * 0.75 + 4; Object.assign(this.sol.shadow.camera, { left: -S, right: S, top: S, bottom: -S }); this.sol.shadow.camera.updateProjectionMatrix();
      this.sol.position.set(c.x + 9, 16, c.z + 7); this.sol.target.position.copy(c); this.sol.target.updateMatrixWorld();
    }
    etiqueta(texto, pos, clase = '') { const el = document.createElement('div'); el.className = 'etiq3d ' + clase; el.textContent = texto; this.cont.appendChild(el); const e = { el, pos: new T.Vector3(...pos) }; this.etiquetas.push(e); this.necesita = true; return e; }
    posEtiquetas() { const w = this.cont.clientWidth, h = this.cont.clientHeight; this.etiquetas.forEach(e => { const p = e.pos.clone().project(this.camera); const vis = p.z < 1 && p.z > -1 && !e.oculta; e.el.style.display = vis ? '' : 'none'; e.el.style.left = ((p.x + 1) / 2 * w) + 'px'; e.el.style.top = ((1 - p.y) / 2 * h) + 'px'; }); }
    pick(ev) {
      const rc = this.renderer.domElement.getBoundingClientRect();
      const p = new T.Vector2(((ev.clientX - rc.left) / rc.width) * 2 - 1, -((ev.clientY - rc.top) / rc.height) * 2 + 1);
      this.ray.setFromCamera(p, this.camera);
      const objs = []; this.grupo.traverse(o => { if (o.isMesh && o.visible && o.userData.ns) objs.push(o); });
      const planos = this.renderer.clippingPlanes || [];
      const hits = this.ray.intersectObjects(objs, false).filter(h => planos.every(pl => pl.distanceToPoint(h.point) >= -1e-4));
      for (const h of hits) { const ns = h.object.userData.ns; const id = h.instanceId != null ? h.instanceId : 0; if (h.object.isInstancedMesh && id >= h.object.count) continue; return { n: ns[id], punto: h.point, objeto: h.object }; }
      return null;
    }
    setCorte(tipo, valor) {
      if (!tipo) this.renderer.clippingPlanes = [];
      else if (tipo === 'y') this.renderer.clippingPlanes = [new T.Plane(new T.Vector3(0, -1, 0), valor)];
      else if (tipo === 'x') this.renderer.clippingPlanes = [new T.Plane(new T.Vector3(-1, 0, 0), valor)];
      else if (tipo === 'z') this.renderer.clippingPlanes = [new T.Plane(new T.Vector3(0, 0, -1), valor)];
      this.necesita = true;
    }
    captura() { this.renderer.render(this.scene, this.camera); return this.renderer.domElement.toDataURL('image/png'); }

    /* --- Construcción de la casa --- */
    construirCasa(casa, opc = {}) {
      this.limpiar(); this.casa = casa; this.calendario = opc.calendario || null;
      const grupos = new Map(), sueltas = [];
      casa.piezas.forEach(p => {
        if (p.oculto) return;
        if (p.fam === 'islab' && p.placa || p.tipo === 'RESTO' || p.tipo === 'VEN' || p.tipo === 'PUE') { sueltas.push(p); return; }
        if (p.tipo === 'MUE') { sueltas.push(p); return; }
        const fija = ['A1', 'A2', 'C1', 'C2', 'A2D'].includes(p.tipo);
        const mad = p.madera || p.clt;
        const key = fija ? p.tipo : 'u:' + p.tipo + (['POS', 'VPO', 'VPR', 'PAR', 'CMB', 'DUR'].includes(p.tipo) ? '|' + p.fam : '') + (['LMV', 'RIE', 'LAM'].includes(p.tipo) && p.acabado ? '|' + p.acabado : '') + (p.fam === 'pboard' ? '|' + (p.zona || 'fachada') : '') + (V.PERFILES[p.tipo] && !mad ? '#' + (p.perfil || '') + ':' + (p.tipo === 'STU' || p.tipo === 'TRK' ? p.sz.toFixed(3) + ':' + p.sy.toFixed(3) : '') : '') + (p.tipo === 'PIN' && p.tri != null ? '#t' + p.tri : '') + (mad ? '~m' : '');
        (grupos.get(key) || grupos.set(key, []).get(key)).push(p);
      });
      const tiempo = (p) => this.calendario ? (this.calendario[p.n] ?? 0) : 0;
      this.mallas = [];
      const tmp = new T.Object3D();
      grupos.forEach((ps, key) => {
        ps.sort((a, b) => tiempo(a) - tiempo(b));
        const fija = !key.startsWith('u:'), mad = key.endsWith('~m'), [tipo, zona] = (fija ? key : key.slice(2)).replace('~m', '').split('#')[0].split('|');
        let geo;
        if (mad) geo = V.geoCaja();
        else if (V.PERFILES[tipo]) geo = V.geoPerfil(tipo, ps[0]);
        else if (fija) { const c = CC.datos.comp(tipo); geo = V.geoBloque(c.dims[0] / 1000, c.dims[2] / 1000, c.dims[1] / 1000, c.nucleos); }
        else if (tipo === 'B-01' || tipo === 'F-01') geo = V.geoCasete();
        else if (tipo === 'VAR') geo = geoCache.cil || (geoCache.cil = new T.CylinderGeometry(0.5, 0.5, 1, 8));
        else if (tipo === 'PIN' && ps[0].tri != null) geo = V.geoTri(ps[0].tri ? 0.5 * Math.sign(ps[0].tri) : 0);
        else geo = V.geoCaja();
        const asp = opc.aspecto || {};
        const famEst = ['POS', 'VPO', 'VPR', 'PAR', 'CMB', 'DUR'].includes(tipo) ? ps[0].fam : null, acab = ['LMV', 'RIE', 'LAM'].includes(tipo) ? ps[0].acabado : null;
        const mat = acab === 'madera' ? this.mats.lamaMadera : acab === 'grafito' ? this.mats.lamaGrafito : acab === 'piedra' ? this.mats.lamaPiedra : famEst === 'pala' ? this.mats.pala : famEst === 'acero' ? this.mats.acero : famEst === 'exterior' ? this.mats.lama : mad ? (tipo === 'J-cub' ? this.mats.clt : this.mats.madera) : zona && asp[zona] ? V.matPP(asp[zona]) : tipo === 'TAB' && asp.tabiques ? V.matPP(asp.tabiques) : tipo === 'SUE' && asp.suelo ? V.matPP(asp.suelo) : tipo === 'PUI' && asp.mobiliario ? V.matPP(asp.mobiliario) : this.mats[V.MAT_POR_TIPO(tipo)];
        const im = new T.InstancedMesh(geo, mat, ps.length);
        im.castShadow = tipo !== 'AIS'; im.receiveShadow = true;
        im.userData = { tipo, ns: ps.map(p => p.n), ts: ps.map(tiempo), piezas: ps, fija, fam: ps[0].fam, perfil: mad ? undefined : V.PERFILES[tipo] };
        ps.forEach((p, i) => { this._matriz(tmp, p, fija, 0, im.userData.perfil); im.setMatrixAt(i, tmp.matrix); });
        if ((/^PB/.test(tipo) || tipo === 'TAB') && !zona && !asp.tabiques) { const c = new T.Color(); ps.forEach((p, i) => { const h = Math.sin(p.n * 12.9898) * 0.5 + 0.5; c.setHSL(0, 0, 0.86 + h * 0.14); im.setColorAt(i, c); }); }
        if (tipo === 'A1' || tipo === 'C1') { const c = new T.Color(); ps.forEach((p, i) => { const lote = Math.floor(i / 72); c.setHSL(0, 0, 0.9 + ((lote * 37) % 10) / 100); im.setColorAt(i, c); }); }
        im.instanceMatrix.needsUpdate = true; this.grupo.add(im); this.mallas.push(im);
      });
      // placas J (malla individual con textura de trama a escala)
      sueltas.forEach(p => {
        if (p.tipo === 'VEN' || p.tipo === 'PUE') { this.grupo.add(this._carpinteria(p, tiempo(p))); return; }
        if (p.tipo === 'MUE') { this.grupo.add(this._mueble(p, tiempo(p), (opc.aspecto || {}).mobiliario)); return; }
        if (p.clt && p.placa) { const m = new T.Mesh(new T.BoxGeometry(p.sx - 0.004, p.sy, p.sz - 0.004), this.mats.clt); m.position.set(p.x, p.y, p.z); m.castShadow = m.receiveShadow = true;
          m.userData = { ns: [p.n], ts: [tiempo(p)], piezas: [p], tipo: p.tipo, fam: p.fam, base: m.position.clone() }; m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({ color: 0x7a5530, transparent: true, opacity: 0.5 }))); this.grupo.add(m); return; }
        if (p.metalica && p.placa) { const geo = V.geoPlacaMetalica(p.sx, p.sz, p.sy), g = new T.Group(), ud = { ns: [p.n], ts: [tiempo(p)], piezas: [p], tipo: p.tipo, fam: p.fam };
          const tabMat = (opc.aspecto || {}).suelo ? V.matPP(opc.aspecto.suelo) : this.mats.suelo;
          [new T.Mesh(geo.marco, this.mats.galv), new T.Mesh(geo.tablero, tabMat)].forEach(m => { m.castShadow = m.receiveShadow = true; m.userData = ud; g.add(m); });
          g.position.set(p.x, p.y, p.z); g.userData = { ...ud, base: g.position.clone() }; this.grupo.add(g); return; }
        const mat = p.tipo === 'RESTO' ? this.mats.resto : this.mats.islab.clone();
        if (mat.map) { mat.map = mat.map.clone(); mat.map.needsUpdate = true; mat.map.repeat.set(p.sx / 0.75, p.sz / 0.75); }
        const tip = p.tip || 'M';
        const m = p.tipo === 'RESTO' ? new T.Mesh(V.geoCaja(), mat) : new T.Mesh(V.geoPlaca(p.sx, p.sz, tip, p.sy), mat);
        if (p.tipo === 'RESTO') m.scale.set(p.sx - 0.004, p.sy, p.sz - 0.004);
        m.position.set(p.x, p.y, p.z);
        m.castShadow = m.receiveShadow = true; m.userData = { ns: [p.n], ts: [tiempo(p)], piezas: [p], tipo: p.tipo, fam: p.fam, base: m.position.clone() };
        const ed = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(p.sx - 0.004, p.sy, p.sz - 0.004)), new T.LineBasicMaterial({ color: 0x3a4650, transparent: true, opacity: 0.6 })); m.add(ed);
        // taladros Ø32 de la trama de enlace (cada 750 sobre los ejes de módulo, a ±100 del punto)
        if (CC.islab && p.placa) {
          const tr = CC.islab.trama(Math.round(p.sx * 1000), Math.round(p.sz * 1000)).flatMap(q => q.taladros);
          const ti = new T.InstancedMesh(geoCache.tal || (geoCache.tal = new T.CylinderGeometry(0.016, 0.016, 0.003, 12)), this.mats.taladro, tr.length), o = new T.Object3D();
          tr.forEach(([a, b], i) => { o.position.set(a / 1000 - p.sx / 2, p.sy / 2 + 0.0012, b / 1000 - p.sz / 2); o.updateMatrix(); ti.setMatrixAt(i, o.matrix); });
          m.add(ti);
        }
        this.grupo.add(m);
      });
      this.explode = 0; this.tAct = Infinity;
      const yT = casa.yTerreno != null ? casa.yTerreno : -0.18;
      this.scene.children.forEach(c => { if (c.material && c.material.isShadowMaterial) c.position.y = yT - 0.001; }); this.rejilla.position.y = yT;
      const box = new T.Box3().setFromObject(this.grupo);
      this.caja = box; return box;
    }
    _matriz(tmp, p, fija, ex, perfil) {
      const dy = ex ? (p.fase || 0) * ex * 0.55 : 0;
      let dx = 0, dz = 0;
      if (ex && (p.fam === 'envolvente' || p.fam === 'pboard') && p.muro) { const c = Math.hypot(p.x, p.z) || 1; dx = p.x / c * ex * (p.fam === 'pboard' ? 1.6 : 0.9); dz = p.z / c * ex * (p.fam === 'pboard' ? 1.6 : 0.9); }
      tmp.position.set(p.x + dx, p.y + dy, p.z + dz); tmp.rotation.set(p.incl || 0, -(p.rot || 0), 0, 'YXZ');
      if (perfil) tmp.scale.set(perfil === 'x' ? Math.max(0.001, p.sx) : 1, perfil === 'y' ? Math.max(0.001, p.sy) : 1, 1);
      else if (fija) tmp.scale.set(1, 1, 1);
      else if (p.tipo === 'VAR') tmp.scale.set(p.sx, p.sy, p.sz);
      else tmp.scale.set(Math.max(0.001, p.sx), Math.max(0.001, p.sy), Math.max(0.001, p.sz));
      tmp.updateMatrix();
    }
    _mueble(p, t, prod) {
      const m = CC.pp.mueble(p.mueble), g = new T.Group(); if (!m) return g;
      const W = m.dims[0] / 1000, D = m.dims[2] / 1000;
      const mats = { cuerpo: prod ? V.matPP(prod) : this.mats.tab, sobre: prod ? V.matPP(prod) : this.mats.tab, poste: V.matPP('SPA-BK'), tierra: this.mats.tierra || (this.mats.tierra = new T.MeshStandardMaterial({ color: 0x5b4632, roughness: 1 })),
        cojin: this.mats.cojin || (this.mats.cojin = new T.MeshStandardMaterial({ color: 0x6f7f8c, roughness: 0.95 })), madera: this.mats.madera || (this.mats.madera = new T.MeshStandardMaterial({ color: 0xa57a4e, roughness: 0.7 })) };
      m.piezas().forEach(([x0, y0, z0, x1, y1, z1, s]) => { const b = new T.Mesh(V.geoCaja(), mats[s] || mats.cuerpo); b.scale.set((x1 - x0) / 1000, (y1 - y0) / 1000, (z1 - z0) / 1000); b.position.set((x0 + x1) / 2000 - W / 2, (y0 + y1) / 2000 - p.sy / 2, (z0 + z1) / 2000 - D / 2); b.castShadow = b.receiveShadow = true; g.add(b); });
      if (p.choca) { const roja = this.mats.choque || (this.mats.choque = new T.MeshStandardMaterial({ color: 0xff5a4f, emissive: 0x5a0d08, roughness: 0.6 })); g.children.forEach(c => c.material = roja); }
      g.position.set(p.x, p.y, p.z); g.rotation.y = -(p.rot || 0);
      g.userData = { ns: [p.n], ts: [t], piezas: [p], tipo: 'MUE', fam: 'mobiliario', base: g.position.clone() }; g.children.forEach(c => c.userData = g.userData);
      return g;
    }
    _carpinteria(p, t) {
      const kl = p.modelo === 'KLIMA', g = new T.Group(), w = p.sx, h = p.sy, d = kl ? 0.069 : 0.07, f = kl ? 0.075 : 0.06;
      const barra = (sx, sy, x, y) => { const m = new T.Mesh(V.geoCaja(), kl ? this.mats.bioPUR : this.mats.marco); m.scale.set(sx, sy, d); m.position.set(x, y, 0); m.castShadow = true; g.add(m); };
      barra(w, f, 0, h / 2 - f / 2); barra(w, f, 0, -h / 2 + f / 2); barra(f, h, -w / 2 + f / 2, 0); barra(f, h, w / 2 - f / 2, 0);
      if (p.tipo === 'VEN' && w > 0.9) barra(f * 0.8, h, 0, 0);
      if (kl && p.tipo === 'VEN') [-0.016, 0, 0.016].forEach(zz => { const v = new T.Mesh(V.geoCaja(), this.mats.vidrio); v.scale.set(w - 2 * f, h - 2 * f, 0.004); v.position.z = zz; g.add(v); }); // triple vidrio 4/14/4/14/4
      else { const v = new T.Mesh(V.geoCaja(), p.tipo === 'PUE' ? this.mats.tab : this.mats.vidrio); v.scale.set(w - 2 * f, h - 2 * f, 0.02); g.add(v); }
      g.position.set(p.x, p.y, p.z); g.rotation.y = -(p.rot || 0);
      g.userData = { ns: [p.n], ts: [t], piezas: [p], tipo: p.tipo, fam: 'carpinteria', base: g.position.clone() };
      g.children.forEach(c => c.userData = g.userData);
      return g;
    }
    setDespiece(ex) {
      this.explode = ex; const tmp = new T.Object3D();
      this.mallas.forEach(im => { im.userData.piezas.forEach((p, i) => { this._matriz(tmp, p, im.userData.fija, ex, im.userData.perfil); im.setMatrixAt(i, tmp.matrix); }); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); });
      this.grupo.children.forEach(o => { if (!o.isInstancedMesh && o.userData.base) { const p = o.userData.piezas[0]; o.position.copy(o.userData.base); o.position.y += (p.fase || 0) * ex * 0.55; } });
      this.necesita = true;
    }
    setTiempo(t) { // 4D: muestra lo colocado hasta t (segundos)
      this.tAct = t;
      this.mallas.forEach(im => { const ts = im.userData.ts; let lo = 0, hi = ts.length; while (lo < hi) { const m = (lo + hi) >> 1; if (ts[m] <= t) lo = m + 1; else hi = m; } im.count = lo; });
      this.grupo.children.forEach(o => { if (!o.isInstancedMesh && o.userData.ts) o.visible = o.userData.ts[0] <= t && this._famVisible(o.userData.fam); });
      this.necesita = true;
    }
    setCapas(vis) { this.capasVis = vis; this.mallas.forEach(im => im.visible = this._famVisible(im.userData.fam, im.userData.tipo)); this.grupo.children.forEach(o => { if (!o.isInstancedMesh && o.userData.fam) o.visible = this._famVisible(o.userData.fam) && (o.userData.ts ? o.userData.ts[0] <= this.tAct : true); }); this.necesita = true; }
    _famVisible(fam, tipo) { const v = this.capasVis; if (!v) return true; if (fam === 'exterior' || fam === 'pala') return v.exterior !== false; if (fam === 'escalera') return v.interior !== false; if (fam === 'acero' || fam === 'madera') return v.acero !== false; if (tipo === 'AIC') return v.envolvente !== false; if (tipo === 'VAR') return !!v.varillas; if (tipo === 'B-01' || tipo === 'J-cub') return v.cubierta !== false; if (tipo === 'TAB' || tipo === 'F-01') return v.interior !== false; return v[fam] !== false; }
    setRayosX(on) {
      ['piel', 'ais', 'cub', 'plaex', 'plaexC', 'din', 'tab', 'islab'].forEach(k => { const m = this.mats[k]; m.transparent = on || k === 'ais'; m.opacity = on ? (k === 'plaex' || k === 'plaexC' || k === 'din' ? 0.55 : 0.12) : (k === 'ais' ? 0.9 : 1); m.depthWrite = !on; m.needsUpdate = true; });
      this.grupo.children.forEach(o => { if (o.material && o.material.map && o.userData.fam === 'islab') { o.material.transparent = on; o.material.opacity = on ? 0.35 : 1; o.material.needsUpdate = true; } });
      this.necesita = true;
    }
    resaltar(n) {
      if (this._sel) { this.extra.remove(this._sel); this._sel = null; }
      if (n == null || !this.casa) { this.necesita = true; return null; }
      const p = this.casa.piezas.find(x => x.n === n); if (!p) return null;
      const m = new T.Mesh(V.geoCaja(), this.mats.sel); m.scale.set(p.sx + 0.03, p.sy + 0.03, p.sz + 0.03); m.position.set(p.x, p.y + (p.fase || 0) * this.explode * 0.55, p.z); m.rotation.y = -(p.rot || 0); m.renderOrder = 10;
      this.extra.add(m); this._sel = m; this.necesita = true; return p;
    }
  };

  /* ---------- Robots ---------- */
  const mStd = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45, metalness: 0.15 }, o));
  V.pinza = function () {
    const g = new T.Group(), alu = mStd(0xb9c2cc, { metalness: 0.75, roughness: 0.3 });
    const plato = new T.Mesh(new T.BoxGeometry(0.48, 0.022, 0.18), alu); g.add(plato);
    const brida = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.03, 24), alu); brida.position.y = 0.026; g.add(brida);
    [-0.1016, 0.1016].forEach(x => {
      const tubo = new T.Mesh(new T.CylinderGeometry(0.038, 0.038, 0.32, 20), alu); tubo.position.set(x, -0.171, 0); g.add(tubo);
      const punta = new T.Mesh(new T.CylinderGeometry(0.038, 0.012, 0.055, 20), mStd(0xF59E0B, { emissive: 0x3a2200 })); punta.position.set(x, -0.3585, 0); g.add(punta);
      const alm = new T.Mesh(new T.CylinderGeometry(0.058, 0.058, 0.012, 24), mStd(0x223038)); alm.position.set(x, -0.02, 0); g.add(alm);
    });
    const ref = new T.Mesh(new T.BoxGeometry(0.055, 0.12, 0.2), mStd(0x1F3A6B)); ref.position.set(0.33, -0.07, 0); g.add(ref);
    const led = new T.Mesh(new T.BoxGeometry(0.04, 0.012, 0.04), new T.MeshBasicMaterial({ color: 0x56dce6 })); led.position.set(-0.2, 0.016, 0.06); g.add(led);
    return g;
  };
  V.robotRCOL = function (color = 0x1f3a6b) {
    const R = new T.Group(); R.userData.tipo = 'R-COL';
    const chasis = new T.Mesh(new T.RoundedBoxGeometry(1.0, 0.3, 0.7, 3, 0.05), mStd(color, { roughness: 0.35 })); chasis.position.y = 0.26; chasis.castShadow = true; R.add(chasis);
    const tapa = new T.Mesh(new T.BoxGeometry(0.9, 0.02, 0.6), mStd(0xf1f4f6)); tapa.position.y = 0.42; R.add(tapa);
    const franja = new T.Mesh(new T.BoxGeometry(1.01, 0.04, 0.71), mStd(0xF59E0B, { emissive: 0x6a3d00 })); franja.position.y = 0.2; R.add(franja);
    [[-0.36, 0.3], [0.36, 0.3], [-0.36, -0.3], [0.36, -0.3]].forEach(([x, z]) => { const w = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.08, 18), mStd(0x111417)); w.rotation.x = Math.PI / 2; w.position.set(x, 0.11, z); R.add(w); });
    const lidar = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.06, 16), mStd(0x0b0f12)); lidar.position.set(0.44, 0.47, 0); R.add(lidar);
    const seta = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.03, 12), mStd(0xff3b30)); seta.position.set(-0.4, 0.45, 0.25); R.add(seta);
    // columna telescópica en x = 0,3
    const col = new T.Group(); col.position.set(0.3, 0.43, 0); R.add(col);
    const t1 = new T.Mesh(new T.BoxGeometry(0.22, 1, 0.22), mStd(0xdfe5ea)); col.add(t1);
    const t2 = new T.Mesh(new T.BoxGeometry(0.18, 1, 0.18), mStd(0xc8d0d6)); col.add(t2);
    const t3 = new T.Mesh(new T.BoxGeometry(0.145, 1, 0.145), mStd(0xb2bcc4)); col.add(t3);
    const hombro = new T.Group(); col.add(hombro);
    const torreta = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.12, 20), mStd(0x2a3340)); hombro.add(torreta);
    const yawG = new T.Group(); hombro.add(yawG);
    const l1 = new T.Group(); l1.position.y = 0.18; yawG.add(l1);
    const b1 = new T.Mesh(new T.BoxGeometry(0.75, 0.09, 0.09), mStd(0xf2f4f6)); b1.position.x = 0.375; b1.castShadow = true; l1.add(b1);
    const j2 = new T.Mesh(new T.SphereGeometry(0.065, 16, 12), mStd(0x56dce6, { emissive: 0x0b3a40 })); l1.add(j2);
    const l2 = new T.Group(); l2.position.x = 0.75; l1.add(l2);
    const j3 = new T.Mesh(new T.SphereGeometry(0.055, 16, 12), mStd(0x56dce6, { emissive: 0x0b3a40 })); l2.add(j3);
    const b2 = new T.Mesh(new T.BoxGeometry(0.70, 0.075, 0.075), mStd(0xf2f4f6)); b2.position.x = 0.35; b2.castShadow = true; l2.add(b2);
    const mun = new T.Group(); mun.position.x = 0.70; l2.add(mun);
    const bm = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.26, 14), mStd(0x2a3340)); bm.position.y = -0.13; mun.add(bm);
    const pz = V.pinza(); pz.position.y = -0.27; mun.add(pz);
    const carga = new T.Mesh(V.geoBloque(0.4064, 0.1016, 0.2032, 2), mStd(0xa7acb5, { roughness: 0.88 })); carga.position.y = -0.332; carga.visible = false; mun.add(carga);
    R.userData.partes = { col, t1, t2, t3, hombro, yawG, l1, l2, mun, pz, carga };
    return R;
  };
  // Pose de R-COL hacia un punto objetivo en coordenadas del mundo (pinza vertical). Devuelve alcanzable.
  V.poseRCOL = function (R, objetivoMundo, abrir = false) {
    const P = R.userData.partes, loc = R.worldToLocal(objetivoMundo.clone());
    const tx = loc.x - 0.3, tz = loc.z; // relativo a la columna
    const yaw = Math.atan2(-tz, tx), r = Math.hypot(tx, tz);
    const yP = loc.y + 0.332; // muñeca por encima del centro de la pieza (plato + medio bloque)
    const H = M.clamp(yP - 0.2, 0.55, 2.9); // altura de hombro: la columna lleva el hombro cerca de la muñeca
    const L = H - 0.43; const a1 = Math.min(L, 0.95), a2 = M.clamp(L - 0.85, 0.03, 0.95), a3 = Math.max(0.03, L - 0.85 - a2 + 0.1);
    P.t1.scale.y = a1; P.t1.position.y = a1 / 2; P.t2.scale.y = a2 + 0.1; P.t2.position.y = a1 + a2 / 2 - 0.05; P.t3.scale.y = a3; P.t3.position.y = Math.min(L, a1 + a2) + a3 / 2 - 0.1;
    P.hombro.position.y = L; P.yawG.rotation.y = yaw;
    const ik = M.ik2(0.75, 0.70, Math.max(0.05, r), yP - (H + 0.18 - 0.43 + 0.43) + 0, true);
    P.l1.rotation.z = ik.q1; P.l2.rotation.z = ik.q2; P.mun.rotation.z = -(ik.q1 + ik.q2);
    P.carga.visible = !!abrir; return ik.alcanzable;
  };
  V.robotRGRU = function () {
    const R = new T.Group(); R.userData.tipo = 'R-GRU';
    const amar = mStd(0xf5c400), gris = mStd(0x2a3340);
    [-0.46, 0.46].forEach(z => { const o = new T.Mesh(new T.BoxGeometry(2.3, 0.3, 0.34), mStd(0x15191c)); o.position.set(0, 0.15, z); o.castShadow = true; R.add(o); });
    const ch = new T.Mesh(new T.BoxGeometry(1.9, 0.3, 0.72), mStd(0x1f3a6b)); ch.position.y = 0.42; ch.castShadow = true; R.add(ch);
    [[0.85, 0.7], [0.85, -0.7], [-0.85, 0.7], [-0.85, -0.7]].forEach(([x, z]) => { const e = new T.Mesh(new T.BoxGeometry(0.08, 0.4, 0.5), amar); e.position.set(x, 0.3, z); e.rotation.x = Math.sign(z) * 0.6; R.add(e); });
    const torre = new T.Group(); torre.position.y = 0.65; R.add(torre);
    const cab = new T.Mesh(new T.BoxGeometry(0.7, 0.55, 0.6), amar); cab.position.set(-0.2, 0.28, 0); cab.castShadow = true; torre.add(cab);
    const cp = new T.Mesh(new T.BoxGeometry(0.4, 0.4, 0.6), gris); cp.position.set(-0.7, 0.2, 0); torre.add(cp);
    const b1 = new T.Group(); b1.position.set(0.05, 0.5, 0); torre.add(b1);
    const m1 = new T.Mesh(new T.BoxGeometry(2.4, 0.16, 0.16), amar); m1.position.x = 1.2; m1.castShadow = true; b1.add(m1);
    const b2 = new T.Group(); b2.position.x = 2.4; b1.add(b2);
    const m2 = new T.Mesh(new T.BoxGeometry(2.1, 0.12, 0.12), amar); m2.position.x = 1.05; m2.castShadow = true; b2.add(m2);
    const mun = new T.Group(); mun.position.x = 2.1; b2.add(mun);
    const hilo = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 0.4, 6), gris); hilo.position.y = -0.2; mun.add(hilo);
    const pz = V.pinza(); pz.position.y = -0.42; mun.add(pz);
    const carga = new T.Mesh(V.geoBloque(0.4064, 0.1016, 0.2032, 2), mStd(0xa7acb5, { roughness: 0.88 })); carga.position.y = -0.42 - 0.27; carga.visible = false; mun.add(carga);
    R.userData.partes = { torre, b1, b2, mun, carga, m2 };
    return R;
  };
  V.poseRGRU = function (R, objetivoMundo, abrir = false) {
    const P = R.userData.partes, loc = R.worldToLocal(objetivoMundo.clone());
    const yaw = Math.atan2(-loc.z, loc.x), r = Math.hypot(loc.x, loc.z) - 0.05, y = loc.y + 0.75 - 1.15;
    P.torre.rotation.y = yaw;
    const d = Math.hypot(r, y), ext = Math.max(0, d - 4.45);
    P.b2.scale.x = 1; P.m2.scale.x = (2.1 + ext) / 2.1; P.m2.position.x = (2.1 + ext) / 2; P.mun.position.x = 2.1 + ext;
    const ik = M.ik2(2.4, 2.1 + ext, r, y, true);
    P.b1.rotation.z = ik.q1; P.b2.rotation.z = ik.q2; P.mun.rotation.z = -(ik.q1 + ik.q2);
    P.carga.visible = !!abrir; return ik.alcanzable;
  };
  // Grúa autopropulsada: chasis de camión, torreta giratoria, pluma telescópica, cable y gancho con cruz de izado
  V.gruaAuto = function () {
    const G = new T.Group(), amar = mStd(0xf5c400), gris = mStd(0x2a3340), blanco = mStd(0xe8ecef);
    const chasis = new T.Mesh(new T.BoxGeometry(8.5, 0.9, 2.5), gris); chasis.position.y = 0.95; chasis.castShadow = true; G.add(chasis);
    const cab = new T.Mesh(new T.BoxGeometry(1.6, 1.4, 2.5), blanco); cab.position.set(3.6, 2.1, 0); cab.castShadow = true; G.add(cab);
    for (let i = 0; i < 4; i++) [-1.3, 1.3].forEach(z => { const w = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.45, 18), mStd(0x111417)); w.rotation.x = Math.PI / 2; w.position.set(-3 + i * 1.9, 0.55, z); G.add(w); });
    [[-3.2, 1], [-3.2, -1], [2.6, 1], [2.6, -1]].forEach(([x, s2]) => { const e = new T.Mesh(new T.BoxGeometry(0.25, 0.2, 2.2), amar); e.position.set(x, 0.5, s2 * 2.2); G.add(e); const pie = new T.Mesh(new T.BoxGeometry(0.5, 0.9, 0.5), gris); pie.position.set(x, 0.25, s2 * 3.2); G.add(pie); });
    const torre = new T.Group(); torre.position.set(-1.5, 1.4, 0); G.add(torre);
    const base = new T.Mesh(new T.BoxGeometry(2.6, 0.9, 2.2), amar); base.position.y = 0.45; base.castShadow = true; torre.add(base);
    const pluma = new T.Group(); pluma.position.set(0, 1.1, 0); torre.add(pluma);
    const p1 = new T.Mesh(new T.BoxGeometry(1, 0.55, 0.55), amar); p1.castShadow = true; pluma.add(p1);
    const cable = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1, 6), mStd(0x111417)); G.add(cable);
    const esl = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(24), 3)), new T.LineBasicMaterial({ color: 0xF59E0B })); esl.frustumCulled = false; G.add(esl);
    const gancho = new T.Group(); G.add(gancho);
    const cruz1 = new T.Mesh(new T.BoxGeometry(2.4, 0.08, 0.12), amar), cruz2 = cruz1.clone(); cruz2.rotation.y = Math.PI / 2; gancho.add(cruz1, cruz2);
    const carga = new T.Mesh(V.geoCaja(), mStd(0xc9ccd0, { roughness: 0.9 })); carga.visible = false; G.add(carga);
    G.userData.partes = { torre, pluma, p1, cable, gancho, carga, esl };
    return G;
  };
  V.poseGrua = function (G, hook, pieza) { // hook en coordenadas de mundo; pieza = pieza colgada (o null)
    const P = G.userData.partes; G.updateMatrixWorld(true);
    const piv = new T.Vector3(); P.pluma.getWorldPosition(piv);
    const tip = hook.clone(); tip.y = Math.max(hook.y + 2.2, piv.y + 1.5);
    const loc = G.worldToLocal(tip.clone()), locP = G.worldToLocal(piv.clone());
    P.torre.rotation.y = Math.atan2(-(loc.z - locP.z), loc.x - locP.x);
    const dh = Math.hypot(loc.x - locP.x, loc.z - locP.z), dv = loc.y - locP.y, L = Math.hypot(dh, dv);
    P.pluma.rotation.z = Math.atan2(dv, dh); P.p1.scale.x = L; P.p1.position.x = L / 2;
    const gl = G.worldToLocal(hook.clone()), tl = loc;
    P.cable.position.set((gl.x + tl.x) / 2, (gl.y + tl.y) / 2, (gl.z + tl.z) / 2); P.cable.scale.y = Math.max(0.01, tl.y - gl.y);
    P.gancho.position.copy(gl);
    if (pieza) {
      P.carga.visible = true; P.carga.scale.set(pieza.sx, pieza.sy, pieza.sz); P.carga.position.set(gl.x, gl.y - 0.9 - pieza.sy / 2, gl.z); P.carga.rotation.y = -(pieza.rot || 0) - G.rotation.y;
      // cuatro eslingas del gancho a los puntos de izado (a un cuarto de cada lado)
      const a = P.esl.geometry.attributes.position, c = Math.cos(P.carga.rotation.y), s2 = Math.sin(P.carga.rotation.y), yT = gl.y - 0.9;
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([u, w], i) => { const lx = u * pieza.sx / 4, lz = w * pieza.sz / 4; a.setXYZ(2 * i, gl.x, gl.y, gl.z); a.setXYZ(2 * i + 1, gl.x + lx * c + lz * s2, yT, gl.z - lx * s2 + lz * c); });
      a.needsUpdate = true; P.esl.visible = true;
    } else { P.carga.visible = false; P.esl.visible = false; }
  };
  V.operario = function (color = 0x56dce6) {
    const g = new T.Group(), ropa = mStd(color, { roughness: 0.8 }), piel = mStd(0xc8a27a);
    const cuerpo = new T.Mesh(new T.CylinderGeometry(0.17, 0.15, 0.85, 12), ropa); cuerpo.position.y = 1.05; g.add(cuerpo);
    [-0.09, 0.09].forEach(z => { const pierna = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.62, 8), mStd(0x1f2a36)); pierna.position.set(0, 0.31, z); g.add(pierna); });
    const cabeza = new T.Mesh(new T.SphereGeometry(0.11, 14, 10), piel); cabeza.position.y = 1.6; g.add(cabeza);
    const casco = new T.Mesh(new T.SphereGeometry(0.13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mStd(0xffffff)); casco.position.y = 1.64; g.add(casco);
    g.traverse(x => { if (x.isMesh) x.castShadow = true; });
    return g;
  };
  V.agv = function () {
    const g = new T.Group();
    const cuerpo = new T.Mesh(new T.BoxGeometry(0.55, 0.82, 0.5), mStd(0x1f3a6b)); cuerpo.position.set(-0.62, 0.41, 0); cuerpo.castShadow = true; g.add(cuerpo);
    [-0.17, 0.17].forEach(z => { const h = new T.Mesh(new T.BoxGeometry(1.15, 0.06, 0.16), mStd(0x2a3340)); h.position.set(0.0, 0.08, z); g.add(h); });
    const baliza = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.08, 12), new T.MeshBasicMaterial({ color: 0xF59E0B })); baliza.position.set(-0.62, 0.87, 0); g.add(baliza);
    return g;
  };
  V.pale = function (n = 36) {
    const g = new T.Group();
    const base = new T.Mesh(new T.BoxGeometry(1.2, 0.14, 1.0), mStd(0xa57a4e, { roughness: 0.9 })); base.position.y = 0.07; base.castShadow = true; g.add(base);
    const blq = new T.InstancedMesh(V.geoBloque(0.4064, 0.1016, 0.2032, 2), mStd(0xa7acb5, { roughness: 0.88 }), 72);
    const o = new T.Object3D(); let k = 0;
    for (let c = 0; c < 9 && k < 72; c++) for (let i = 0; i < 2 && k < 72; i++) for (let j = 0; j < 4 && k < 72; j++) { o.position.set(-0.3 + i * 0.6 - 0.0 , 0.14 + 0.0508 + c * 0.1016, -0.375 + j * 0.25); o.rotation.y = Math.PI / 2 * 0; o.updateMatrix(); blq.setMatrixAt(k++, o.matrix); }
    blq.count = n; blq.castShadow = true; g.add(blq); g.userData.blq = blq;
    return g;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
