/* Visor «Pro» de modelos (CC 3.5): la casa traducida con piezas reales de la plataforma, vista como en el visor del
   generador Nanca. Cielo físico (THREE.Sky) y luz de entorno sacada de ese cielo, sol real por mes y hora en la latitud
   del proyecto, sombras suaves, oclusión ambiental (GTAO) y antialias SMAA al quedarse quieta la cámara, acabado
   sobrio (contraste, viñeta y tramado), parcela con césped, camino de grava, seto, árboles y matas de baja poligonación,
   piscinas hundidas con agua animada y lastre de grava en las cubiertas planas.
   Vistas: aérea, acceso, jardín, cenital, planta (casa de muñecas con corte a 1,60 m) e interior de cada estancia a la
   altura de los ojos. Mundos: paisaje, estudio y maqueta (cartón blanco). Todo procedural y local (sin imágenes ni red). */
(function (root) {
  'use strict';
  const CC = root.CC, T = root.THREE, V = CC.visor;
  const rad = (d) => d * Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const suave = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const azar = (sem) => { let s = sem >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  /* ---------- sol (posición aparente, aproximación de Cooper + ecuación del tiempo despreciada ◇) ---------- */
  V.sol = function (lat, mes, hora) {
    const n = [21, 52, 80, 111, 141, 172, 202, 233, 264, 294, 325, 355][mes] || 172;
    const dec = rad(23.44) * Math.sin(rad(360 / 365 * (284 + n))), H = rad(15 * (hora - 12)), f = rad(lat);
    const el = Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(H));
    const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(f) - Math.tan(dec) * Math.cos(f)) + Math.PI; // desde el norte, horario
    return { azimut: az * 180 / Math.PI, elevacion: el * 180 / Math.PI };
  };

  /* ---------- texturas del sitio (canvas, repetibles) ---------- */
  const TX = {};
  function lienzo(k, n, pintar, rep = 1) {
    if (TX[k]) return TX[k];
    const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); const R = azar(n * 7 + k.length * 131);
    pintar(g, n, R);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(rep, rep);
    return (TX[k] = t);
  }
  const manchas = (g, n, R, num, cols, r0, r1, a0, a1) => { for (let i = 0; i < num; i++) { g.fillStyle = cols[(R() * cols.length) | 0]; g.globalAlpha = a0 + R() * (a1 - a0); const x = R() * n, y = R() * n, r = r0 + R() * (r1 - r0); g.beginPath(); g.ellipse(x, y, r, r * (0.5 + R() * 0.5), R() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; };
  V.texCesped = () => lienzo('cesped', 512, (g, n, R) => {
    g.fillStyle = '#6f8d45'; g.fillRect(0, 0, n, n);
    manchas(g, n, R, 260, ['#7d9a4f', '#5f7d3b', '#86a35a', '#6a8442'], 18, 60, 0.15, 0.35);
    for (let i = 0; i < 9000; i++) { const x = R() * n, y = R() * n, l = 3 + R() * 7; g.strokeStyle = R() < 0.5 ? 'rgba(160,190,100,.35)' : 'rgba(55,80,35,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 3, y - l); g.stroke(); }
  });
  V.texCampo = () => lienzo('campo', 512, (g, n, R) => {
    g.fillStyle = '#8a9a5a'; g.fillRect(0, 0, n, n);
    manchas(g, n, R, 380, ['#97a564', '#7c8c4c', '#a5aa6c', '#8f9a58', '#a49a62'], 20, 90, 0.18, 0.4);
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '70,85,40' : '170,170,110'},${0.15 + R() * 0.2})`; g.fillRect(R() * n, R() * n, 1.5, 1.5); }
  });
  V.texGrava = () => lienzo('grava', 512, (g, n, R) => {
    g.fillStyle = '#b9b1a3'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 16000; i++) { const x = R() * n, y = R() * n, r = 1 + R() * 3.2, l = 120 + R() * 110; g.fillStyle = `rgb(${l | 0},${(l * 0.96) | 0},${(l * 0.9) | 0})`; g.beginPath(); g.ellipse(x, y, r, r * (0.6 + R() * 0.4), R() * 3, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + r * 0.4, y + r * 0.5, r * 0.8, 1); }
  });
  V.texGravaCub = () => lienzo('gravaCub', 256, (g, n, R) => {
    g.fillStyle = '#9b958b'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 9000; i++) { const x = R() * n, y = R() * n, r = 0.7 + R() * 1.8, l = 100 + R() * 90; g.fillStyle = `rgb(${l | 0},${(l * 0.97) | 0},${(l * 0.93) | 0})`; g.beginPath(); g.ellipse(x, y, r, r * 0.8, R() * 3, 0, 7); g.fill(); }
  });
  V.texPiedraBorde = () => lienzo('piedraBorde', 256, (g, n, R) => { g.fillStyle = '#d9d3c6'; g.fillRect(0, 0, n, n); manchas(g, n, R, 900, ['#e6e1d6', '#cfc8b9', '#bfb8a8'], 1, 4, 0.3, 0.7); g.strokeStyle = 'rgba(80,70,60,.25)'; for (let x = 0; x <= n; x += n / 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, n); g.stroke(); } });
  V.texGresite = () => lienzo('gresite', 256, (g, n, R) => { const s = n / 16; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const l = 52 + R() * 14; g.fillStyle = `hsl(${192 + R() * 10},${55 + R() * 15}%,${l}%)`; g.fillRect(i * s + 1, j * s + 1, s - 2, s - 2); } });
  V.texAguaN = () => { // mapa de normales de oleaje suave (ruido de valor)
    if (TX.aguaN) return TX.aguaN; const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), R = azar(99);
    const G = 32, rnd = []; for (let i = 0; i < G * G; i++) rnd.push(R());
    const v = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, s = (a) => a * a * (3 - 2 * a), q = (a, b) => rnd[((a % G + G) % G) + ((b % G + G) % G) * G]; return (q(i, j) * (1 - s(fx)) + q(i + 1, j) * s(fx)) * (1 - s(fy)) + (q(i, j + 1) * (1 - s(fx)) + q(i + 1, j + 1) * s(fx)) * s(fy); };
    const h = (x, y) => v(x * G / n, y * G / n) * 0.6 + v(x * 2 * G / n, y * 2 * G / n) * 0.3 + v(x * 4 * G / n, y * 4 * G / n) * 0.1;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1), k = (y * n + x) * 4; im.data[k] = 128 + dx * 600; im.data[k + 1] = 128 + dy * 600; im.data[k + 2] = 255; im.data[k + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return (TX.aguaN = t);
  };

  /* ---------- vegetación de baja poligonación (geometrías compartidas) ---------- */
  let VEG = null;
  function vegetacion() {
    if (VEG) return VEG;
    const bulto = (det, sx, sy, sz, amp, s) => { const g = new T.IcosahedronGeometry(1, det), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + amp * Math.sin(x * 3.1 + s) * Math.cos(y * 2.7 + s * 0.7) * Math.sin(z * 3.3 + s * 1.3); p.setXYZ(i, x * f * sx, y * f * sy, z * f * sz); } g.computeVertexNormals(); return g; };
    const cip = bulto(2, 0.36, 1, 0.36, 0.12, 6), p = cip.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = 1 - 0.55 * suave(-0.6, 1, y); p.setX(i, p.getX(i) * t); p.setZ(i, p.getZ(i) * t); } cip.computeVertexNormals();
    const hojas = []; for (let i = 0; i < 9; i++) { const c = new T.ConeGeometry(0.035, 1, 3, 1, true); c.translate(0, 0.5, 0); c.rotateZ(0.25 + (i % 3) * 0.12); c.rotateY(i / 9 * Math.PI * 2); c.scale(1, 0.75 + (i % 4) * 0.08, 1); hojas.push(c.toNonIndexed()); }
    const gram = T.mergeGeometries(hojas); gram.computeVertexNormals();
    VEG = { copa: [bulto(1, 1, 0.78, 1, 0.16, 1), bulto(1, 1, 0.7, 0.92, 0.2, 4), bulto(1, 0.9, 0.85, 1, 0.14, 9)], cipres: cip, mata: bulto(1, 1, 0.7, 1, 0.22, 3), roca: bulto(1, 1, 0.55, 0.85, 0.2, 11), gram, tronco: new T.CylinderGeometry(0.09, 0.14, 1, 7) };
    return VEG;
  }

  V.VisorPro = class extends V.Visor {
    constructor(cont, opc = {}) {
      super(cont, Object.assign({ captura: true, fov: 42 }, opc));
      const r = this.renderer, s = this.scene;
      // render por software (SwiftShader, llvmpipe…): modo ligero sin posproceso y con sombra pequeña
      try { const gl = r.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info'), nom = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : ''; this.ligero = /swiftshader|llvmpipe|software|basic render/i.test(nom || ''); } catch (e) { this.ligero = false; }
      V.renderLigero = this.ligero;
      r.toneMapping = T.AgXToneMapping; r.toneMappingExposure = 1.0;
      const sm = this.ligero ? 1024 : r.capabilities.maxTextureSize >= 8192 ? 4096 : 2048; this.sol.shadow.mapSize.set(sm, sm); this.sol.shadow.bias = -0.00025; this.sol.shadow.normalBias = 0.03;
      this.sol.shadow.map && this.sol.shadow.map.dispose(); this.sol.shadow.map = null;
      this.camera.far = 3000; this.camera.near = 0.08; this.camera.updateProjectionMatrix();
      this.controls.maxPolarAngle = Math.PI / 2 - 0.03; this.controls.maxDistance = 400;
      this.rejilla.visible = false; s.children.forEach(c => { if (c.material && c.material.isShadowMaterial) { c.visible = false; this._sombraPlano = c; } if (c.isHemisphereLight) this.hemi = c; });
      // cielo físico y su copia sin disco para el entorno
      const cielo = (disco) => { const k = new T.Sky(), m = k.material; m.uniforms.brillo = { value: 1 }; let f = 'uniform float brillo;\n' + m.fragmentShader.replace('gl_FragColor = vec4( retColor, 1.0 );', 'gl_FragColor = vec4( retColor * brillo, 1.0 );'); if (!disco) f = f.replace('L0 += ( vSunE * 19000.0 * Fex ) * sundisk;', ''); m.fragmentShader = f; return k; };
      this.sky = cielo(true); this.sky.scale.setScalar(2400); s.add(this.sky);
      this.envScene = new T.Scene(); this.envSky = cielo(false); this.envSky.scale.setScalar(800); this.envScene.add(this.envSky);
      this.envSuelo = new T.Mesh(new T.CircleGeometry(600, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x000000 })); this.envSuelo.position.y = -2; this.envScene.add(this.envSuelo);
      this.pmremPro = new T.PMREMGenerator(r); this._envSucio = true;
      s.fog = new T.Fog(0xdfe7ea, 160, 1100);
      this.lucesInt = []; for (let i = 0; i < 4; i++) { const l = new T.PointLight(0xffffff, 0, 7, 1.6); s.add(l); this.lucesInt.push(l); }
      this.sitio = new T.Group(); s.add(this.sitio);
      this.mes = 5; this.hora = 11; this.lat = 40.4; this.mundoModo = 'paisaje'; this.estado = { modo: 'exterior', nivel: 0 };
      if (!this.ligero) this._initPost();
      this.renderFn = () => this._pintar(false);
      this.idleFn = (t) => { if (this._tq && t > this._tq) { this._tq = 0; this._pintar(true); this.posEtiquetas(); } };
      this.controls.addEventListener('change', () => { this._tq = performance.now() + 240; });
      this.controls.addEventListener('start', () => { this._anim = (this._anim || 0) + 1; });
      this.preFrame = (t) => { if (this._hayAgua && this.M_agua) { const k = t / 1000; this.M_agua.normalMap.offset.set(k * 0.012, k * 0.008); if (!this._tq) this._tq = t + 900; } };
      this.setSol(this.mes, this.hora);
    }
    /* ---------- posproceso: GTAO + SMAA + salida con tono + acabado (como el visor Nanca) ---------- */
    _initPost() {
      try {
        const w = this.cont.clientWidth || 800, h = this.cont.clientHeight || 500, pr = this.renderer.getPixelRatio();
        const comp = new T.EffectComposer(this.renderer); comp.setPixelRatio(pr); comp.setSize(w, h);
        comp.addPass(new T.RenderPass(this.scene, this.camera));
        const ao = new T.GTAOPass(this.scene, this.camera, w * pr, h * pr); ao.output = T.GTAOPass.OUTPUT.Default; ao.blendIntensity = 1;
        ao.updateGtaoMaterial({ radius: 1.0, distanceExponent: 2, thickness: 2.2, scale: 1.7, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
        ao.updatePdMaterial && ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
        comp.addPass(ao); const smaa = new T.SMAAPass(w * pr, h * pr); comp.addPass(smaa); comp.addPass(new T.OutputPass());
        const acabado = new T.ShaderPass({
          uniforms: { tDiffuse: { value: null }, uVin: { value: 0.16 }, uAsp: { value: w / h } },
          vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
          fragmentShader: `uniform sampler2D tDiffuse; uniform float uVin; uniform float uAsp; varying vec2 vUv;
            void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 k = clamp(c.rgb, 0.0, 1.0);
              k = mix(k, k * k * (3.0 - 2.0 * k), 0.14); float l = dot(k, vec3(0.2126, 0.7152, 0.0722)); k = clamp(mix(vec3(l), k, 1.06), 0.0, 1.0);
              vec2 d = (vUv - 0.5) * vec2(uAsp, 1.0) / max(uAsp, 1.0); k *= 1.0 - uVin * smoothstep(0.32, 0.92, length(d) * 1.35);
              k += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
              gl_FragColor = vec4(k, c.a); }`
        });
        comp.addPass(acabado);
        this.post = { comp, ao, smaa, acabado };
      } catch (e) { console.warn('VisorPro: sin posproceso', e); this.post = null; }
    }
    redimensionar() {
      super.redimensionar();
      if (this.post) { const w = this.cont.clientWidth || 600, h = this.cont.clientHeight || 400; this.post.comp.setPixelRatio(this.renderer.getPixelRatio()); this.post.comp.setSize(w, h); this.post.acabado.uniforms.uAsp.value = w / h; this._tq = performance.now() + 200; }
    }
    _pintar(calidad) {
      if (this._envSucio) this._actualizarEnv();
      const p = this.post;
      if (p && !this.sinPost) {
        p.ao.enabled = !!calidad && !this.animar && this.mundoModo !== 'maqueta-rapida';
        p.acabado.enabled = this.sky.visible;
        try { p.comp.render(); return; } catch (e) { console.warn('VisorPro: posproceso desactivado', e); this.post = null; }
      }
      this.renderer.render(this.scene, this.camera);
    }
    captura(tipo = 'image/jpeg', q = 0.88, calidad = true) { this._pintar(calidad); return this.renderer.domElement.toDataURL(tipo, q); }
    _actualizarEnv() {
      this._envSucio = false;
      try { const rt = this.pmremPro.fromScene(this.envScene, 0, 1, 2000); if (this._envRT) this._envRT.dispose(); this._envRT = rt; this.scene.environment = rt.texture; } catch (e) { /* entorno anterior */ }
    }

    /* ---------- sol, cielo y luces ---------- */
    setSol(mes, hora) {
      this.mes = mes; this.hora = hora; const s = V.sol(this.lat, mes, hora), az = rad(s.azimut), el = s.elevacion;
      const v = (e) => new T.Vector3(Math.sin(az) * Math.cos(rad(e)), Math.sin(rad(e)), -Math.cos(az) * Math.cos(rad(e)));
      this._solDir = v(Math.max(el, 2)).normalize(); this._elev = el;
      const vs = v(Math.max(el, -4.5)), bajo = 1 - suave(2, 35, el);
      [this.sky, this.envSky].forEach(k => { const u = k.material.uniforms; u.sunPosition.value.copy(vs); u.turbidity.value = 2.2 + 5 * bajo; u.rayleigh.value = 1.0 + 1.8 * bajo; u.mieCoefficient.value = 0.004; u.mieDirectionalG.value = 0.8; u.brillo.value = 0.55; });
      const dia = suave(-4, 10, el), alto = suave(3, 35, el); this._dia = dia; this.noche = 1 - suave(-3, 6, el);
      this.sol.intensity = el > 0 ? 0.5 + 3.0 * Math.pow(suave(0, 40, el), 0.7) : 0;
      this.sol.color.set('#ffae6e').lerp(new T.Color('#fff6ea'), alto);
      if (this.hemi) { this.hemi.color.set('#f3f0ea'); this.hemi.groundColor.set('#b9ad95'); }
      this._amb = { hemi: 0.08 + 0.55 * dia, env: 0.12 + 0.45 * dia };
      this.envSuelo.material.color.setRGB(0.2, 0.18, 0.14, T.LinearSRGBColorSpace).multiplyScalar(0.03 + 0.97 * dia * (0.35 + 0.65 * alto));
      const fc = new T.Color('#dfe7ea').lerp(new T.Color('#f2c9a0'), bajo * 0.5 * dia).multiplyScalar(0.12 + 0.88 * dia); this.scene.fog.color.copy(fc);
      this._encuadreSombra(); this._ajusteLuces(); this._envSucio = true; this.necesita = true; this._tq = performance.now() + 120;
      return s;
    }
    _centro() { return this.caja ? this.caja.getCenter(new T.Vector3()) : new T.Vector3(); }
    _encuadreSombra() {
      const c = this._centro(), sz = this.caja ? this.caja.getSize(new T.Vector3()) : new T.Vector3(12, 6, 12);
      let r = Math.max(sz.x, sz.z) / 2 + 9 + sz.y * 0.6, cc = c.clone();
      if (this._int) { cc = this._int.c.clone(); r = this._int.r + 7; }
      this.sol.position.copy(cc).addScaledVector(this._solDir || new T.Vector3(0, 1, 0), 90); this.sol.target.position.copy(cc); this.sol.target.updateMatrixWorld();
      const sc = this.sol.shadow.camera; sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.near = 1; sc.far = 220; sc.updateProjectionMatrix();
    }
    _ajusteLuces() {
      const amb = this._amb || { hemi: 0.5, env: 0.5 }, dia = this._dia == null ? 1 : this._dia, fi = this._int ? 1 : 0;
      this.lucesInt.forEach(l => { l.intensity = 0; });
      if (this._int) {
        const I = this._int; let k = 0;
        I.ventanas.slice(0, 2).forEach(w => { const l = this.lucesInt[k++]; l.position.copy(w.dentro); l.color.set('#e6edf7'); l.distance = 6 + w.area; l.decay = 1.5; l.intensity = dia * (0.6 + w.area * 0.55) + this.noche * 0.0; });
        const l = this.lucesInt[k++]; l.position.copy(I.c).setY(I.y0 + 0.5); l.color.set('#fff0dd'); l.distance = I.r * 1.4 + 2.5; l.decay = 1.2; l.intensity = dia * (0.55 + Math.min(I.area, 40) * 0.04);
        const lam = this.lucesInt[k++]; lam.position.copy(I.c).setY(I.y0 + 2.2); lam.color.set('#ffc98a'); lam.distance = I.r * 1.5 + 2; lam.decay = 1.6; lam.intensity = 0.25 + 3.0 * this.noche;
      }
      if (this.hemi) this.hemi.intensity = amb.hemi * (1 - 0.55 * fi);
      this.scene.environmentIntensity = amb.env * (1 - 0.4 * fi) + 0.05 * fi;
      this.renderer.toneMappingExposure = 1.0 + 0.6 * (this.noche || 0) + 0.32 * fi * dia;
      if (this.mats && this.mats.vidrio) { const v = this.mats.vidrio; v.emissive = v.emissive || new T.Color(); v.emissive.set('#ffbf73'); v.emissiveIntensity = 0.9 * (this.noche || 0); }
      this.necesita = true;
    }

    /* ---------- mundo ---------- */
    setMundo(n) {
      this.mundoModo = n; const mq = n === 'maqueta', est = n === 'estudio';
      this.sky.visible = !mq && !est;
      this.scene.background = mq ? new T.Color('#e9e8e3') : est ? new T.Color('#e6e4de') : null;
      if (this.scene.background) this.scene.fog.color.copy(this.scene.background);
      this.sitio.visible = !est;
      if (!this._estudio) { this._estudio = new T.Mesh(new T.CircleGeometry(400, 48).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xe2e0d9, roughness: 0.96 })); this._estudio.receiveShadow = true; this.scene.add(this._estudio); }
      this._estudio.visible = est; this._estudio.position.y = (this.casa && this.casa.yTerreno != null ? this.casa.yTerreno : -0.18) - 0.005;
      if (!this._clay) this._clay = new T.MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.92 });
      this.scene.overrideMaterial = mq ? this._clay : null;
      this._envSucio = true; this.necesita = true; this._tq = performance.now() + 100;
    }

    /* ---------- casa + sitio ---------- */
    mostrar(casa, opc = {}) {
      this.opcPro = opc; this.acceso = opc.acceso || 'N'; this._tFin = null;
      const box = this.construirCasa(casa, opc);
      this._sitio(casa, box);
      this.setMundo(this.mundoModo);
      this._int = null; this.estado = { modo: 'exterior', nivel: 0 }; this._cortar(null);
      this.setSol(this.mes, this.hora);
      return box;
    }
    _sitio(casa, box) {
      // vaciar el sitio anterior
      while (this.sitio.children.length) { const o = this.sitio.children.pop(); o.traverse(x => { if (x.geometry && !x.geometry.userData.compartida) x.geometry.dispose(); }); }
      const yT = casa.yTerreno != null ? casa.yTerreno : -0.18, c = box.getCenter(new T.Vector3()), sz = box.getSize(new T.Vector3());
      const R = azar(Math.round(sz.x * 100 + sz.z * 7));
      // parcela: rectángulo con margen; terreno exterior con hueco de la parcela
      const mg = 8 + Math.max(sz.x, sz.z) * 0.4; this._mg = mg; const px0 = box.min.x - mg, px1 = box.max.x + mg, pz0 = box.min.z - mg, pz1 = box.max.z + mg;
      const piscinas = casa.piezas.filter(p => p.tipo === 'PIS');
      const rect = (x0, z0, x1, z1) => { const s = new T.Path(); s.moveTo(x0, -z0); s.lineTo(x1, -z0); s.lineTo(x1, -z1); s.lineTo(x0, -z1); s.lineTo(x0, -z0); return s; };
      const fuera = new T.Shape(); fuera.moveTo(-600, 600); fuera.lineTo(600, 600); fuera.lineTo(600, -600); fuera.lineTo(-600, -600); fuera.lineTo(-600, 600); fuera.holes.push(rect(px0, pz0, px1, pz1));
      const mCampo = new T.MeshStandardMaterial({ color: 0xffffff, map: V.texCampo(), roughness: 1 }); mCampo.map.repeat.set(1 / 9, 1 / 9);
      const gT = new T.ShapeGeometry(fuera); gT.rotateX(-Math.PI / 2); const uvT = gT.attributes.uv, pT = gT.attributes.position; for (let i = 0; i < uvT.count; i++) uvT.setXY(i, pT.getX(i), pT.getZ(i));
      const terreno = new T.Mesh(gT, mCampo); terreno.position.y = yT - 0.02; terreno.receiveShadow = true; this.sitio.add(terreno);
      const par = new T.Shape(); par.moveTo(px0, -pz0); par.lineTo(px1, -pz0); par.lineTo(px1, -pz1); par.lineTo(px0, -pz1); par.lineTo(px0, -pz0);
      piscinas.forEach(p => par.holes.push(rect(p.x - p.sx / 2 - 0.3, p.z - p.sz / 2 - 0.3, p.x + p.sx / 2 + 0.3, p.z + p.sz / 2 + 0.3)));
      const gP = new T.ShapeGeometry(par); gP.rotateX(-Math.PI / 2); const uvP = gP.attributes.uv, pP = gP.attributes.position; for (let i = 0; i < uvP.count; i++) uvP.setXY(i, pP.getX(i) / 3, pP.getZ(i) / 3);
      const cesped = new T.Mesh(gP, new T.MeshStandardMaterial({ color: 0xffffff, map: V.texCesped(), roughness: 0.95 })); cesped.position.y = yT; cesped.receiveShadow = true; this.sitio.add(cesped);
      // camino de grava desde la puerta de entrada hasta el límite de la parcela, en el lado del acceso
      const ent = casa.piezas.filter(p => p.tipo === 'PUE' && (p.nivel || 0) === 0).sort((a, b) => this._distLado(a, box) - this._distLado(b, box))[0];
      const mGrava = new T.MeshStandardMaterial({ color: 0xffffff, map: V.texGrava(), roughness: 1 });
      if (ent) { const L = this.acceso, ax = L === 'E' ? px1 : L === 'O' ? px0 : ent.x, az = L === 'S' ? pz1 : L === 'N' ? pz0 : ent.z;
        const x0 = Math.min(ent.x, ax) - (L === 'N' || L === 'S' ? 0.65 : 0), x1 = Math.max(ent.x, ax) + (L === 'N' || L === 'S' ? 0.65 : 0), z0 = Math.min(ent.z, az) - (L === 'E' || L === 'O' ? 0.65 : 0), z1 = Math.max(ent.z, az) + (L === 'E' || L === 'O' ? 0.65 : 0);
        const g = new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 1.5, uv.getY(i) * (z1 - z0) / 1.5);
        const cam = new T.Mesh(g, mGrava); cam.position.set((x0 + x1) / 2, yT + 0.006, (z0 + z1) / 2); cam.receiveShadow = true; this.sitio.add(cam); this._camino = { x0, x1, z0, z1 }; } else this._camino = null;
      // franja de grava perimetral (acera de 0,5 m alrededor de la casa)
      // seto perimetral con hueco en el camino
      const veg = vegetacion(), mSeto = new T.MeshStandardMaterial({ color: 0x4f6b34, roughness: 0.95, flatShading: true });
      const setos = []; const segS = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 0.9)); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; if (this._camino && x > this._camino.x0 - 0.8 && x < this._camino.x1 + 0.8 && z > this._camino.z0 - 0.8 && z < this._camino.z1 + 0.8) continue; setos.push([x, z, 0.42 + R() * 0.12]); } };
      segS(px0, pz0, px1, pz0); segS(px1, pz0, px1, pz1); segS(px1, pz1, px0, pz1); segS(px0, pz1, px0, pz0);
      const ims = new T.InstancedMesh(veg.mata, mSeto, setos.length), o = new T.Object3D();
      setos.forEach(([x, z, h], i) => { o.position.set(x, yT + h * 0.45, z); o.scale.set(0.5, h, 0.5); o.rotation.y = R() * 6; o.updateMatrix(); ims.setMatrixAt(i, o.matrix); }); ims.castShadow = ims.receiveShadow = true; this.sitio.add(ims);
      // árboles: dentro de la parcela lejos de la casa y en el campo
      const ocupado = (x, z, m) => x > box.min.x - m && x < box.max.x + m && z > box.min.z - m && z < box.max.z + m || (this._camino && x > this._camino.x0 - 1.5 && x < this._camino.x1 + 1.5 && z > this._camino.z0 - 1.5 && z < this._camino.z1 + 1.5) || piscinas.some(p => Math.abs(x - p.x) < p.sx / 2 + 2 && Math.abs(z - p.z) < p.sz / 2 + 2);
      // cuña de las vistas principales (aérea y jardín): sin árboles entre la cámara y la casa
      const opL = { N: 'S', S: 'N', E: 'O', O: 'E' }[this.acceso], vOp = this.dirLado(opL), vLat = this.dirLado(this.acceso === 'N' || this.acceso === 'S' ? 'E' : 'S');
      const dirs = [vOp.clone().multiplyScalar(1.35).add(vLat.clone().multiplyScalar(0.95)).normalize(), vOp.clone().add(vLat.clone().multiplyScalar(0.3)).normalize(), this.dirLado(this.acceso).add(vLat.clone().multiplyScalar(-0.3)).normalize()];
      const enVista = (x, z) => { const v = new T.Vector3(x - c.x, 0, z - c.z), d = v.length(); if (d < 1e-6 || d > 140) return false; v.divideScalar(d); return dirs.some(u => v.dot(u) > Math.cos(rad(38))); };
      const arb = [];
      for (let k = 0; k < 220 && arb.length < 16; k++) { const x = px0 + 1.2 + R() * (px1 - px0 - 2.4), z = pz0 + 1.2 + R() * (pz1 - pz0 - 2.4); if (ocupado(x, z, 3.2) || enVista(x, z)) continue; if (arb.some(a => Math.hypot(a[0] - x, a[1] - z) < 4.2)) continue; arb.push([x, z, 0]); }
      for (let k = 0; k < 900 && arb.length < 90; k++) { const a = R() * Math.PI * 2, d = Math.max(px1 - px0, pz1 - pz0) * 0.55 + 4 + R() * 90; const x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d; if (x > px0 - 2 && x < px1 + 2 && z > pz0 - 2 && z < pz1 + 2) continue; if (d < 70 && enVista(x, z)) continue; if (arb.some(q => Math.hypot(q[0] - x, q[1] - z) < 5)) continue; arb.push([x, z, 1]); }
      const mTr = new T.MeshStandardMaterial({ color: 0x5b4a3a, roughness: 1 }), mCopa = [new T.MeshStandardMaterial({ color: 0x95ab83, roughness: 0.92, flatShading: true }), new T.MeshStandardMaterial({ color: 0x7f9a6e, roughness: 0.92, flatShading: true }), new T.MeshStandardMaterial({ color: 0x6d8a5d, roughness: 0.92, flatShading: true })];
      const tr = new T.InstancedMesh(veg.tronco, mTr, arb.length), porTipo = [[], [], []], cipres = [];
      arb.forEach(([x, z], i) => { const h = 2.2 + R() * 2.4, tipo = (R() * 4) | 0; o.position.set(x, yT + h / 2, z); o.scale.set(1, h, 1); o.rotation.set(0, 0, 0); o.updateMatrix(); tr.setMatrixAt(i, o.matrix);
        if (tipo === 3) cipres.push([x, z, h]); else porTipo[tipo].push([x, z, h, 1.6 + R() * 1.6]); });
      tr.castShadow = true; this.sitio.add(tr);
      porTipo.forEach((L, k) => { if (!L.length) return; const im = new T.InstancedMesh(veg.copa[k], mCopa[k], L.length); L.forEach(([x, z, h, rr], i) => { o.position.set(x, yT + h + rr * 0.55, z); o.scale.set(rr, rr, rr); o.rotation.set(0, R() * 6, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = im.receiveShadow = true; this.sitio.add(im); });
      if (cipres.length) { const im = new T.InstancedMesh(veg.cipres, mCopa[2], cipres.length); cipres.forEach(([x, z, h], i) => { o.position.set(x, yT + h * 0.55 + 2.2, z); o.scale.set(1.6, 2.6 + h * 0.4, 1.6); o.rotation.set(0, R() * 6, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = true; this.sitio.add(im); }
      // matas y gramíneas junto a la casa y en el jardín
      const matas = [], gram = [];
      for (let k = 0; k < 1600 && (matas.length < 70 || gram.length < 240); k++) { const x = px0 + 0.6 + R() * (px1 - px0 - 1.2), z = pz0 + 0.6 + R() * (pz1 - pz0 - 1.2); if (ocupado(x, z, 0.7)) continue; const cerca = !ocupado(x, z, 2.6); if (R() < 0.3 && matas.length < 70 && cerca) matas.push([x, z, 0.3 + R() * 0.45]); else if (gram.length < 240) gram.push([x, z, 0.35 + R() * 0.4]); }
      const mm = new T.InstancedMesh(veg.mata, mCopa[1], matas.length); matas.forEach(([x, z, rr], i) => { o.position.set(x, yT + rr * 0.5, z); o.scale.set(rr, rr * 0.8, rr); o.rotation.set(0, R() * 6, 0); o.updateMatrix(); mm.setMatrixAt(i, o.matrix); }); mm.castShadow = true; this.sitio.add(mm);
      const mG = new T.MeshStandardMaterial({ color: 0x9aa86b, roughness: 0.9, side: T.DoubleSide }), gg = new T.InstancedMesh(veg.gram, mG, gram.length); gram.forEach(([x, z, h], i) => { o.position.set(x, yT, z); o.scale.set(h, h, h); o.rotation.set(0, R() * 6, 0); o.updateMatrix(); gg.setMatrixAt(i, o.matrix); }); this.sitio.add(gg);
      // lomas lejanas en la niebla
      const mL = new T.MeshStandardMaterial({ color: 0x8c9a74, roughness: 1, flatShading: true });
      for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + R(), d = 380 + R() * 260, m = new T.Mesh(veg.roca, mL); m.position.set(c.x + Math.cos(a) * d, yT - 12, c.z + Math.sin(a) * d); m.scale.set(90 + R() * 120, 30 + R() * 45, 70 + R() * 90); this.sitio.add(m); }
      // piscinas: vaso de gresite, albardilla de piedra y lámina de agua animada
      this._hayAgua = piscinas.length > 0;
      if (!this.M_agua) { const n = V.texAguaN(); n.repeat.set(0.6, 0.6); this.M_agua = new T.MeshPhysicalMaterial({ color: 0x3f9fb8, roughness: 0.04, metalness: 0, normalMap: n, normalScale: new T.Vector2(0.35, 0.35), transparent: true, opacity: 0.82, clearcoat: 1, clearcoatRoughness: 0.05 }); }
      piscinas.forEach(p => {
        const w = p.sx, d = p.sz, top = yT, fondo = yT - 1.45, mVaso = new T.MeshStandardMaterial({ color: 0xffffff, map: V.texGresite(), roughness: 0.4, side: T.BackSide });
        const vaso = new T.Mesh(new T.BoxGeometry(w, top - fondo, d), mVaso); vaso.position.set(p.x, (top + fondo) / 2 - 0.001, p.z); vaso.receiveShadow = true; this.sitio.add(vaso);
        const mB = new T.MeshStandardMaterial({ color: 0xffffff, map: V.texPiedraBorde(), roughness: 0.85 }), b = 0.3;
        [[p.x, p.z - d / 2 - b / 2, w + 2 * b, b], [p.x, p.z + d / 2 + b / 2, w + 2 * b, b], [p.x - w / 2 - b / 2, p.z, b, d], [p.x + w / 2 + b / 2, p.z, b, d]].forEach(([x, z, sx, sz2]) => { const m = new T.Mesh(new T.BoxGeometry(sx, 0.05, sz2), mB); m.position.set(x, top + 0.02, z); m.receiveShadow = m.castShadow = true; this.sitio.add(m); });
        const ag = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), this.M_agua); ag.position.set(p.x, top - 0.12, p.z); this.sitio.add(ag);
      });
      // la pieza PIS (representación) no se dibuja en este visor: la sustituye el vaso
      this.mallas.forEach(im => { if (im.userData.tipo === 'PIS') im.visible = false; });
      // lastre de grava en cubiertas planas y terrazas no pisables (celdas de placa sin nada encima)
      const mGc = new T.MeshStandardMaterial({ color: 0xffffff, map: V.texGravaCub(), roughness: 1 }); mGc.map.repeat.set(0.5, 0.5);
      const placas = casa.piezas.filter(p => !p.oculto && ((p.fam === 'islab' && (p.placa || p.tipo === 'J-cub' || p.tipo === 'RESTO')) || p.tipo === 'B-01'));
      const encima = casa.piezas.filter(p => !p.oculto && p.sx > 0 && !['MEM', 'VAR', 'UH', 'PERNO'].includes(p.tipo) && p.fam !== 'islab' && p.tipo !== 'B-01');
      const H = new Map(), cel = 1.5; encima.forEach(p => { const b = CC.casa.caja(p); for (let i = Math.floor(b[0] / cel); i <= Math.floor(b[3] / cel); i++) for (let j = Math.floor(b[2] / cel); j <= Math.floor(b[5] / cel); j++) { const k = i + ',' + j; (H.get(k) || H.set(k, []).get(k)).push(b); } });
      const celdasG = [];
      placas.forEach(p => { const top = p.y + p.sy / 2, b = CC.casa.caja(p); const nx = Math.max(1, Math.round((b[3] - b[0]) / 0.75)), nz = Math.max(1, Math.round((b[5] - b[2]) / 0.75)), dx = (b[3] - b[0]) / nx, dz = (b[5] - b[2]) / nz;
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x0 = b[0] + i * dx, z0 = b[2] + j * dz, x1 = x0 + dx, z1 = z0 + dz, k = Math.floor((x0 + x1) / 2 / cel) + ',' + Math.floor((z0 + z1) / 2 / cel);
          const tapado = (H.get(k) || []).some(q => q[1] < top + 0.6 && q[4] > top - 0.02 && Math.min(q[3], x1) - Math.max(q[0], x0) > 0.05 && Math.min(q[5], z1) - Math.max(q[2], z0) > 0.05 && !(q[4] - q[1] > 0.5 && (Math.min(q[3], x1) - Math.max(q[0], x0)) * (Math.min(q[5], z1) - Math.max(q[2], z0)) < dx * dz * 0.25));
          if (!tapado) celdasG.push([x0, z0, x1, z1, top]); } });
      if (celdasG.length) { const im = new T.InstancedMesh(V.geoCaja(), mGc, celdasG.length); celdasG.forEach(([x0, z0, x1, z1, top], i) => { o.position.set((x0 + x1) / 2, top + 0.012, (z0 + z1) / 2); o.scale.set(x1 - x0 - 0.002, 0.024, z1 - z0 - 0.002); o.rotation.set(0, 0, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.receiveShadow = true; im.userData.grava = true; this.grupo.add(im); }
      this._tq = performance.now() + 150;
    }
    setTiempo(t) { super.setTiempo(t); const tf = this._tFin == null ? (this._tFin = Math.max(0, ...this.mallas.map(im => im.userData.ts.length ? im.userData.ts[im.userData.ts.length - 1] : 0))) : this._tFin; this.grupo.children.forEach(o => { if (o.userData.grava) o.visible = t >= tf; }); }
    _distLado(p, box) { const L = this.acceso; return L === 'N' ? p.z - box.min.z : L === 'S' ? box.max.z - p.z : L === 'E' ? box.max.x - p.x : p.x - box.min.x; }

    /* ---------- vistas ---------- */
    dirLado(L) { return { N: new T.Vector3(0, 0, -1), S: new T.Vector3(0, 0, 1), E: new T.Vector3(1, 0, 0), O: new T.Vector3(-1, 0, 0) }[L] || new T.Vector3(0, 0, -1); }
    vista(n, o = {}) {
      if (!this.caja) return; this._vista = n;
      const c = this._centro(), sz = this.caja.getSize(new T.Vector3()), tam = Math.max(sz.x, sz.z, 4), alto = sz.y, op = { N: 'S', S: 'N', E: 'O', O: 'E' }[this.acceso], acc = this.acceso;
      const lat = this.dirLado(acc === 'N' || acc === 'S' ? 'E' : 'S'), k = Math.max(1, 1.35 / Math.max(0.3, this.camera.aspect));
      let pos, obj = c.clone().setY(this.caja.min.y + alto * 0.42), fov = 42, interior = false, corte = null;
      this._int = null;
      if (n === 'aerea') { const tA = Math.max(tam, alto * 1.05) + 1; pos = c.clone().add(this.dirLado(op).multiplyScalar(tA * 1.3 * k)).add(lat.clone().multiplyScalar(tA * 0.85 * k)).setY((tA * 1.0 + alto) * k); }
      else if (n === 'acceso' || n === 'jardin') { const d = Math.min(Math.max(tam * 0.9 + 9, alto * 1.7 + 6), tam / 2 + (this._mg || 9) - 1.3); pos = c.clone().add(this.dirLado(n === 'acceso' ? acc : op).multiplyScalar(d * k)).add(lat.clone().multiplyScalar((n === 'acceso' ? -0.5 : 0.45) * tam * k)); pos.y = (this.casa.yTerreno || 0) + 1.7; obj.y = this.caja.min.y + alto * 0.38; }
      else if (n === 'cenital') { obj = c.clone().setY(this.caja.min.y + alto * 0.3); pos = c.clone().add(this.dirLado(op).multiplyScalar(0.02 * tam)).setY(this.caja.max.y + tam * 2.0 * k); fov = 36; }
      else if (n === 'planta') {
        const nv = clamp(o.nivel || 0, 0, (this.casa.niveles || [0]).length - 1), y0 = nv * this.casa.pitchNivel; corte = y0 + 1.6;
        obj = c.clone().setY(y0 + 0.6); const h = this.dirLado(op).multiplyScalar(0.8).add(lat.clone().multiplyScalar(0.5)).normalize(), dist = (tam * 0.52 / Math.tan(rad(18))) * k, el = rad(58);
        pos = obj.clone().addScaledVector(h, dist * Math.cos(el)).add(new T.Vector3(0, dist * Math.sin(el), 0)); fov = 36; this.estado = { modo: 'planta', nivel: nv };
      } else if (n === 'estancia') { const r = this._camInterior(o.id, o.nivel); if (!r) return this.vista('aerea'); ({ pos, obj } = r); fov = 64; interior = true; }
      if (n !== 'planta') this.estado = { modo: interior ? 'interior' : 'exterior', nivel: o.nivel || 0 };
      this._cortar(corte); this._encuadreSombra(); this._ajusteLuces();
      if (this.post) this.post.ao.updateGtaoMaterial(interior ? { radius: 0.5, scale: 1.5, thickness: 1.2, distanceExponent: 1.6 } : { radius: 1.0, scale: 1.7, thickness: 2.2, distanceExponent: 2 });
      this.camera.fov = fov; this.camera.near = interior ? 0.04 : 0.08; this.camera.updateProjectionMatrix();
      this.controls.minDistance = interior ? 0.05 : 2; this.controls.maxDistance = interior ? 8 : 400; this.controls.maxPolarAngle = interior ? Math.PI * 0.9 : Math.PI / 2 - 0.03;
      if (interior) obj = pos.clone().add(obj.clone().sub(pos).normalize().multiplyScalar(0.8));
      if (o.animar === false) { this.camera.position.copy(pos); this.controls.target.copy(obj); this.controls.update(); this.necesita = true; this._tq = performance.now() + 120; return; }
      const p0 = this.camera.position.clone(), o0 = this.controls.target.clone(), t0 = performance.now(), id = (this._anim = (this._anim || 0) + 1);
      const paso = (t) => { if (id !== this._anim || this._fin) return; const kk = Math.min(1, (t - t0) / 900), q = kk < 0.5 ? 4 * kk * kk * kk : 1 - Math.pow(-2 * kk + 2, 3) / 2; this.camera.position.lerpVectors(p0, pos, q); this.controls.target.lerpVectors(o0, obj, q); this.necesita = true; this._tq = t + 240; if (kk < 1) requestAnimationFrame(paso); };
      requestAnimationFrame(paso);
    }
    _cortar(y) {
      this._corte = y; const pl = y == null ? [] : [new T.Plane(new T.Vector3(0, -1, 0), y)];
      this.grupo.traverse(m => { if (!m.material) return; (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => { if (mt.clippingPlanes !== pl) { mt.clippingPlanes = pl.length ? pl : null; mt.needsUpdate = true; } }); });
      this.renderer.localClippingEnabled = true; this.necesita = true;
    }
    // estancias interiores del modelo (para el menú de vistas)
    estancias() {
      const c = this.casa, out = []; if (!c || !c.ders) return out; const ox = c.dims.ox, oz = c.dims.oz;
      c.ders.forEach((der, nv) => der && der.est.forEach(e => { if (e.auto || ['vacio', 'escalera', 'paso'].includes(e.tipo)) return; out.push({ id: e.id, nivel: nv, nombre: e.nombre, tipo: e.tipo, area: e.area, rects: e.rects.map(r => [ox + r[0], oz + r[1], ox + r[2], oz + r[3]]) }); }));
      return out;
    }
    _camInterior(id, nivel) {
      const L = this.estancias(), e = L.find(q => q.id === id && (nivel == null || q.nivel === nivel)) || L.find(q => q.id === id); if (!e) return null;
      const c = this.casa, r = e.rects.slice().sort((a, b) => (b[2] - b[0]) * (b[3] - b[1]) - (a[2] - a[0]) * (a[3] - a[1]))[0], y0 = e.nivel * c.pitchNivel + (c.sueloT ? CC.casa.SUELO : 0);
      const dentro = (p, m = 0) => p.x > r[0] - m && p.x < r[2] + m && p.z > r[1] - m && p.z < r[3] + m;
      const vent = c.piezas.filter(p => (p.tipo === 'VEN' || p.tipo === 'PUE') && (p.nivel || 0) === e.nivel && dentro(p, 0.75)).map(p => {
        const enX = Math.abs(Math.sin(p.rot || 0)) < 0.5, cx = (r[0] + r[2]) / 2, cz = (r[1] + r[3]) / 2, n = enX ? new T.Vector3(0, 0, Math.sign(cz - p.z) || 1) : new T.Vector3(Math.sign(cx - p.x) || 1, 0, 0);
        return { p, area: p.sx * p.sy, foco: new T.Vector3(p.x, p.y, p.z), dentro: new T.Vector3(p.x, p.y + 0.2, p.z).addScaledVector(n, 0.9) }; }).sort((a, b) => b.area - a.area);
      const muebles = c.piezas.filter(p => p.tipo === 'MUE' && (p.nivel || 0) === e.nivel && dentro(p)).map(p => CC.casa.caja(p));
      // cámara: rejilla dentro de la estancia con holgura de 0,35 m a muros, tabiques y muebles altos, y vista libre a la ventana
      const yO = y0 + 1.5, cx = (r[0] + r[2]) / 2, cz = (r[1] + r[3]) / 2;
      const obst = c.piezas.filter(p => !p.oculto && p.sx > 0 && (p.nivel || 0) === e.nivel && !['VEN', 'PUE', 'SUE', 'MEM', 'VAR'].includes(p.tipo) && !(p.fam === 'islab') && p.x > r[0] - 1.5 && p.x < r[2] + 1.5 && p.z > r[1] - 1.5 && p.z < r[3] + 1.5).map(p => CC.casa.caja(p)).filter(b => b[1] < yO + 0.3 && b[4] > yO - 0.5);
      const libre = (x, z, m) => !obst.some(b => x > b[0] - m && x < b[3] + m && z > b[2] - m && z < b[5] + m);
      const visible = (x, z, f) => { const d = Math.hypot(f.x - x, f.z - z), n = Math.ceil(d / 0.2); for (let q = 1; q < n - 2; q++) { const t = q / n; if (!libre(x + (f.x - x) * t, z + (f.z - z) * t, 0.02)) return false; } return true; };
      const focos = vent.length ? vent.map(w => w.foco) : [new T.Vector3(cx, y0 + 1.2, cz)];
      let best = null;
      for (let a = 0; a <= 7; a++) for (let b = 0; b <= 7; b++) { const px = r[0] + 0.4 + (r[2] - r[0] - 0.8) * a / 7, pz = r[1] + 0.4 + (r[3] - r[1] - 0.8) * b / 7; if (!libre(px, pz, 0.35)) continue;
        focos.forEach((f, k) => { const d = Math.hypot(f.x - px, f.z - pz), sc = d * (k === 0 ? 1.15 : 1) + (visible(px, pz, f) ? 6 : 0); if (!best || sc > best.sc) best = { sc, px, pz, f }; }); }
      if (!best) best = { px: cx, pz: cz, f: focos[0] };
      const foco = best.f.clone();
      const pos = new T.Vector3(best.px, y0 + 1.5, best.pz); foco.y = Math.max(y0 + 1.0, Math.min(foco.y, y0 + 1.6));
      this._int = { c: new T.Vector3((r[0] + r[2]) / 2, y0 + 1.2, (r[1] + r[3]) / 2), r: Math.hypot(r[2] - r[0], r[3] - r[1]) / 2, y0, area: e.area || (r[2] - r[0]) * (r[3] - r[1]), ventanas: vent };
      return { pos, obj: foco };
    }
    dispose() { this._fin = true; try { this.post && this.post.comp.dispose(); } catch (e) { /* nada */ } this.renderer.dispose(); this.renderer.domElement.remove(); }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
