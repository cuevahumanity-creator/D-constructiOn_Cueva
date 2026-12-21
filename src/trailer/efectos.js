/* D-constructiOn · tráiler · efectos (CC 3.5).
   Cielo físico (THREE.Sky, dispersión de Rayleigh y Mie) con estrellas de noche y bruma en el horizonte; mapas de entorno
   PMREM horneados por ambiente; agua con normales animadas; emisor de partículas balístico sin estado en GPU (escamas,
   gotas, polvo, chispas) y flujo de escamas sobre una polilínea con ventana de entrada (cintas, agua). Todo es función
   pura del tiempo: se puede saltar y rebobinar. Técnicas adaptadas de la animación del Puerto (CUEVA), código propio. */
(function (root) {
  'use strict';
  const T = root.THREE, TR = root.TRAILER = root.TRAILER || {};
  const FX = TR.fx = {};

  // ---------- cielo físico ----------
  FX.cielo = function (conDisco = true) {
    const s = new T.Sky(); s.scale.setScalar(1800); s.frustumCulled = false; s.renderOrder = -10;
    const m = s.material; m.depthWrite = false;
    Object.assign(m.uniforms, { brillo: { value: 1 }, noche: { value: 0 }, niebla: { value: new T.Color(0x8fb0c0) }, bruma: { value: 0.6 }, suelo: { value: new T.Color(0x0b0d10) } });
    let f = m.fragmentShader.replace('void main() {', 'uniform float brillo, noche, bruma; uniform vec3 niebla, suelo;\n float hs(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164)))*43758.5453); }\n void main() {');
    if (!conDisco) f = f.replace('L0 += ( vSunE * 19000.0 * Fex ) * sundisk;', '');
    f = f.replace('gl_FragColor = vec4( retColor, 1.0 );', `vec3 cc = retColor * brillo;
      float yy = direction.y;
      vec3 q = floor(direction * 520.0); float st = step(0.9978, hs(q)) * smoothstep(0.04, 0.35, yy) * noche;
      cc += vec3(0.85, 0.9, 1.0) * st * (0.6 + 1.4 * hs(q + 3.1));
      cc += vec3(0.02, 0.035, 0.06) * noche * (1.0 - yy);
      cc = mix(cc, niebla, exp(-max(yy, 0.0) * 14.0) * bruma);
      cc = mix(cc, suelo, smoothstep(0.0, -0.08, yy));
      gl_FragColor = vec4(cc, 1.0);`);
    m.fragmentShader = f;
    const U = m.uniforms; U.turbidity.value = 4; U.rayleigh.value = 1.6; U.mieCoefficient.value = 0.005; U.mieDirectionalG.value = 0.82;
    s.ajustar = (sd, p) => { U.sunPosition.value.copy(sd); U.brillo.value = p.brillo; U.noche.value = p.noche; U.turbidity.value = p.turb; U.rayleigh.value = p.ray; U.niebla.value.copy(p.fog); U.bruma.value = p.bruma; };
    return s;
  };

  // PMREM por ambiente: cielo sin disco + suelo cálido (la luz rebotada del terreno compensa el azul en sombra)
  FX.entorno = function (R, sd, p) {
    const sc = new T.Scene(), s = FX.cielo(false); s.scale.setScalar(500); s.ajustar(sd, p); sc.add(s);
    const sueloE = new T.Mesh(new T.CircleGeometry(400, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: new T.Color(p.rebote).multiplyScalar(p.brillo * 0.35) })); sueloE.position.y = -3; sc.add(sueloE);
    if (p.lamparas) { [[-40, 20, -30], [35, 14, 25], [0, 25, 60]].forEach(([x, y, z]) => { const l = new T.Mesh(new T.SphereGeometry(6, 8, 6), new T.MeshBasicMaterial({ color: new T.Color(4, 3, 1.8) })); l.position.set(x, y, z); sc.add(l); }); }
    const pm = new T.PMREMGenerator(R); const rt = pm.fromScene(sc, 0, 0.5, 1000); pm.dispose();
    sc.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    return rt.texture;
  };

  // ---------- texturas de canvas ----------
  const cache = {};
  FX.canvas = function (k, n, pintar, rep = 1, color = true) {
    if (cache[k]) return cache[k];
    const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); pintar(g, n);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; if (color) t.colorSpace = T.SRGBColorSpace;
    return (cache[k] = t);
  };
  FX.rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  // ruido de valor tileable (para mapas de normales y de rugosidad)
  FX.ruido = function (n, celdas, oct, semilla) {
    const R = FX.rng(semilla || 7), out = new Float32Array(n * n);
    for (let o = 0; o < oct; o++) { const c = celdas << o, v = new Float32Array(c * c); for (let i = 0; i < v.length; i++) v[i] = R(); const a = 1 / (1 << o);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fx = x / n * c, fy = y / n * c, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
        const g = (i, j) => v[((j % c + c) % c) * c + ((i % c + c) % c)]; out[y * n + x] += a * ((g(x0, y0) * (1 - sx) + g(x0 + 1, y0) * sx) * (1 - sy) + (g(x0, y0 + 1) * (1 - sx) + g(x0 + 1, y0 + 1) * sx) * sy); } }
    let mn = Infinity, mx = -Infinity; out.forEach(v => { mn = Math.min(mn, v); mx = Math.max(mx, v); }); for (let i = 0; i < out.length; i++) out[i] = (out[i] - mn) / (mx - mn || 1);
    return out;
  };
  FX.normales = function (k, n, celdas, oct, fuerza, rep) {
    if (cache[k]) return cache[k];
    const h = FX.ruido(n, celdas, oct, 11), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const H = (i, j) => h[((j + n) % n) * n + ((i + n) % n)]; const dx = (H(x + 1, y) - H(x - 1, y)) * fuerza, dy = (H(x, y + 1) - H(x, y - 1)) * fuerza; const l = Math.hypot(dx, dy, 1);
      const o = (y * n + x) * 4; im.data[o] = (-dx / l * 0.5 + 0.5) * 255; im.data[o + 1] = (-dy / l * 0.5 + 0.5) * 255; im.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[o + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); return (cache[k] = t);
  };
  // sombra de contacto: disco radial suave para asentar máquinas y casas en el suelo (oclusión barata)
  FX.contacto = function (w, d, opacidad = 0.55) {
    const t = FX.canvas('contacto', 128, (g, n) => { const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, n, n); }, 1, false);
    const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x000000, alphaMap: t, transparent: true, opacity: opacidad, depthWrite: false }));
    m.renderOrder = 1; return m;
  };

  // variación de gran escala sobre una textura repetida (rompe el mosaico): multiplica por un ruido de baja frecuencia
  FX.macro = function (mat, escala = 0.01) {
    const n = 256, h = FX.ruido(n, 4, 4, 17), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n);
    for (let i = 0; i < h.length; i++) { const v = Math.round(h[i] * 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping;
    mat.onBeforeCompile = (sh) => { sh.uniforms.macroMap = { value: t }; sh.uniforms.macroK = { value: escala / Math.max(1e-6, (mat.map ? mat.map.repeat.x : 1) / 840) };
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D macroMap; uniform float macroK;')
        .replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef USE_MAP\n float mk = texture2D(macroMap, vMapUv * macroK).r * 0.6 + texture2D(macroMap, vMapUv * macroK * 3.7).r * 0.4; diffuseColor.rgb *= mix(0.72, 1.18, mk);\n#endif'); };
    return mat;
  };

  // ---------- agua ----------
  FX.agua = function (color = 0x1c4a5a, rep = 40) {
    const nm = FX.normales('olas', 256, 8, 4, 2.2, rep), nm2 = nm.clone(); nm2.repeat.set(rep * 0.37, rep * 0.37); nm2.needsUpdate = true;
    const m = new T.MeshPhysicalMaterial({ color, roughness: 0.07, metalness: 0.0, normalMap: nm, normalScale: new T.Vector2(0.35, 0.35), clearcoat: 1, clearcoatRoughness: 0.05, clearcoatNormalMap: nm2, clearcoatNormalScale: new T.Vector2(0.25, 0.25), envMapIntensity: 1.1 });
    m.mover = (t) => { nm.offset.set(t * 0.011, t * 0.007); nm2.offset.set(-t * 0.006, t * 0.009); };
    return m;
  };

  // ---------- partículas balísticas sin estado (GPU) ----------
  // p(t) = origen + caja·a + v·edad + ½g·edad²; nace cada «vida» s dentro de la ventana [t0, t1]; se posa en «tope»; se oculta bajo yMin.
  FX.emisor = function (o) {
    const n = o.n || 600, base = o.geo || new T.PlaneGeometry(1, 1), geo = new T.InstancedBufferGeometry();
    geo.index = base.index; geo.attributes.position = base.attributes.position; geo.attributes.normal = base.attributes.normal; if (base.attributes.uv) geo.attributes.uv = base.attributes.uv;
    const R = FX.rng(o.semilla || 99), A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Float32Array(n * 3), col = new Float32Array(n * 3), cs = (o.colores || ['#ffffff']).map(c => new T.Color(c));
    for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) { A[i * 4 + k] = R(); B[i * 4 + k] = R(); } for (let k = 0; k < 3; k++) C[i * 3 + k] = R(); const c = cs[Math.floor(R() * cs.length)]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    geo.setAttribute('aA', new T.InstancedBufferAttribute(A, 4)); geo.setAttribute('aB', new T.InstancedBufferAttribute(B, 4)); geo.setAttribute('aC', new T.InstancedBufferAttribute(C, 3)); geo.setAttribute('aCol', new T.InstancedBufferAttribute(col, 3));
    geo.instanceCount = n;
    const U = { uT: { value: 0 }, origen: { value: new T.Vector3() }, caja: { value: new T.Vector3(0.3, 0.1, 0.3) }, vel: { value: new T.Vector3(0, -1, 0) }, disp: { value: new T.Vector3(0.3, 0.3, 0.3) }, g: { value: -9.81 },
      vidaA: { value: 1 }, vidaB: { value: 1.5 }, t0: { value: -1e9 }, t1: { value: 1e9 }, densidad: { value: 1 }, tope: { value: -1e9 }, yMin: { value: -1e9 }, giro: { value: 4 }, escala: { value: 0.03 }, vaiven: { value: 0 }, crece: { value: 0 }, fin: { value: 0 } };
    const mat = o.basico ? new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, side: T.DoubleSide, transparent: !!o.aditivo, blending: o.aditivo ? T.AdditiveBlending : T.NormalBlending, depthWrite: !o.aditivo })
      : new T.MeshStandardMaterial({ color: 0xffffff, roughness: o.rugosidad ?? 0.5, metalness: 0, side: T.DoubleSide, emissive: o.emisivo ? new T.Color(o.emisivo) : new T.Color(0) });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec4 aA, aB; attribute vec3 aC, aCol; varying vec3 vCol;
        uniform float uT, g, vidaA, vidaB, t0, t1, densidad, tope, yMin, giro, escala, vaiven, crece, fin; uniform vec3 origen, caja, vel, disp;
        mat3 rotEje(vec3 a, float t){ a = normalize(a); float c = cos(t), s = sin(t), k = 1.0 - c; return mat3(c + a.x*a.x*k, a.y*a.x*k + a.z*s, a.z*a.x*k - a.y*s, a.x*a.y*k - a.z*s, c + a.y*a.y*k, a.z*a.y*k + a.x*s, a.x*a.z*k + a.y*s, a.y*a.z*k - a.x*s, c + a.z*a.z*k); }
        void emisor(out vec3 pp, out mat3 rr, out float sc){ float L = mix(vidaA, vidaB, aA.y); float edad = mod(uT + aA.x * L, L); float tb = uT - edad;
          float on = step(t0, tb) * step(tb, t1) * step(aA.w, densidad);
          pp = origen + (aB.xyz - 0.5) * caja; vec3 vv = vel + (aC - 0.5) * disp;
          float qa = 0.5 * g, qd = vv.y * vv.y - 4.0 * qa * (pp.y - tope), tl = edad; if (qa < 0.0 && qd >= 0.0) tl = max(0.0, (-vv.y - sqrt(qd)) / (2.0 * qa));
          float te = min(edad, tl); /* CC 4.4: al tocar el suelo (tope) se queda quieto: ni resbala ni sigue girando */
          pp += vv * te + vec3(0.0, 0.5 * g, 0.0) * te * te; pp.x += sin(uT * 2.1 + aA.z * 6.283) * vaiven;
          pp.y = max(pp.y, tope); on *= step(yMin, pp.y);
          rr = rotEje(aC - 0.5 + vec3(0.001), (tb + te) * giro * (0.5 + aB.w) + aA.z * 6.0);
          sc = escala * on * (0.6 + 0.8 * aB.w) * (1.0 + crece * edad) * (fin > 0.0 ? smoothstep(L, L - fin, edad) : 1.0); }`)
        .replace('#include <beginnormal_vertex>', `vec3 ppN; mat3 rrN; float scN; emisor(ppN, rrN, scN);
          vec3 objectNormal = rrN * vec3(normal); vCol = aCol;
          #ifdef USE_TANGENT
          vec3 objectTangent = vec3(tangent.xyz);
          #endif`)
        .replace('#include <begin_vertex>', 'vec3 pp; mat3 rr; float sc; emisor(pp, rr, sc); vCol = aCol; vec3 transformed = pp + rr * (position * sc);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCol;').replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse * vCol, opacity );');
    };
    const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = !o.basico;
    mesh.pintar = (t, p) => { U.uT.value = t; if (p) for (const k in p) { const v = p[k]; if (U[k].value && U[k].value.isVector3) Array.isArray(v) ? U[k].value.set(v[0], v[1], v[2]) : U[k].value.copy(v); else U[k].value = v; } };
    mesh.U = U; return mesh;
  };

  // ---------- flujo de escamas sobre una polilínea (cintas, agua) con ventana de entrada ----------
  // s = (s0 + v·t) mod L ; te = t − s/v es cuándo entró: el material empieza a correr en t0 y deja de entrar en t1.
  FX.flujo = function (o) {
    const n = o.n || 800, pts = o.puntos.map(p => new T.Vector3(...p)), NP = 10, cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    while (pts.length < NP) { pts.push(pts[pts.length - 1].clone()); cum.push(cum[cum.length - 1]); }
    const L = cum[cum.length - 1], base = o.geo || new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), geo = new T.InstancedBufferGeometry();
    geo.index = base.index; geo.attributes.position = base.attributes.position; geo.attributes.normal = base.attributes.normal;
    const R = FX.rng(o.semilla || 5), S = new Float32Array(n * 4), col = new Float32Array(n * 3), cs = (o.colores || ['#fff']).map(c => new T.Color(c));
    for (let i = 0; i < n; i++) { S[i * 4] = R() * L; S[i * 4 + 1] = R() - 0.5; S[i * 4 + 2] = R(); S[i * 4 + 3] = R(); const c = cs[Math.floor(R() * cs.length)]; col.set([c.r, c.g, c.b], i * 3); }
    geo.setAttribute('aS', new T.InstancedBufferAttribute(S, 4)); geo.setAttribute('aCol', new T.InstancedBufferAttribute(col, 3)); geo.instanceCount = n;
    const U = { uT: { value: 0 }, pts: { value: pts }, cum: { value: cum }, L: { value: L }, vel: { value: o.vel || 1 }, t0: { value: -1e9 }, t1: { value: 1e9 }, ancho: { value: o.ancho || 0.6 }, alto: { value: o.alto || 0.02 }, ola: { value: o.ola || 0 }, escala: { value: o.escala || 0.03 } };
    const mat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, side: T.DoubleSide });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec4 aS; attribute vec3 aCol; varying vec3 vCol; uniform float uT, L, vel, t0, t1, ancho, alto, ola, escala; uniform vec3 pts[${NP}]; uniform float cum[${NP}];
        vec3 enRuta(float s, out vec3 d){ vec3 p = pts[0]; d = vec3(1.0, 0.0, 0.0); for (int i = 1; i < ${NP}; i++){ if (s <= cum[i] && cum[i] > cum[i-1]) { float k = (s - cum[i-1]) / (cum[i] - cum[i-1]); d = normalize(pts[i] - pts[i-1]); return mix(pts[i-1], pts[i], k); } } return pts[${NP - 1}]; }`)
        .replace('#include <beginnormal_vertex>', `float s = mod(aS.x + vel * uT, L); float te = uT - s / vel; float on = step(t0, te) * step(te, t1);
          vec3 dd; vec3 c = enRuta(s, dd); vec3 lat = normalize(cross(dd, vec3(0.0, 1.0, 0.0)) + vec3(1e-4));
          vec3 pp = c + lat * aS.y * ancho + vec3(0.0, alto * aS.z + ola * sin(uT * 2.3 + aS.w * 12.0), 0.0);
          float a = aS.w * 6.283 + uT * ola * 3.0; mat3 rr = mat3(cos(a), 0.0, -sin(a), 0.0, 1.0, 0.0, sin(a), 0.0, cos(a)) * mat3(1.0, 0.0, 0.0, 0.0, cos(aS.z*2.0), sin(aS.z*2.0), 0.0, -sin(aS.z*2.0), cos(aS.z*2.0));
          vec3 objectNormal = rr * vec3(normal); vCol = aCol;`)
        .replace('#include <begin_vertex>', 'vec3 transformed = pp + rr * (position * escala * on * (0.6 + 0.8 * aS.z));');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCol;').replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse * vCol, opacity );');
    };
    const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; mesh.receiveShadow = true;
    mesh.pintar = (t, p) => { U.uT.value = t; if (p) for (const k in p) U[k].value = p[k]; };
    mesh.U = U; mesh.largo = L; return mesh;
  };

  // escama irregular (polígono de 6 lados ligeramente alabeado), base de todos los emisores de plástico
  FX.geoEscama = function () {
    if (cache.escama) return cache.escama;
    const s = new T.Shape(), R = FX.rng(3); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, r = 0.38 + R() * 0.22; k ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const g = new T.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return (cache.escama = g);
  };
})(window);
