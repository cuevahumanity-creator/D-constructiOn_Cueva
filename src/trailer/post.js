/* Postproceso del tráiler (sin dependencias): escena en HDR con MSAA → bloom por cadena de mips (umbral suave,
   desenfoque gaussiano separable) → composición con tono ACES, gradación, viñeta, aberración cromática y grano.
   Cielo procedural con sol y bruma. Todo en WebGL2 con three.js r169 empaquetado en local. */
(function (root) {
  'use strict';
  const T = root.THREE, TR = root.TRAILER = root.TRAILER || {};
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

  TR.Post = class {
    constructor(renderer) {
      this.r = renderer; this.niveles = 5;
      const op = { type: T.HalfFloatType, depthBuffer: false };
      this.rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 });
      this.a = []; this.b = []; for (let i = 0; i < this.niveles; i++) { this.a.push(new T.WebGLRenderTarget(4, 4, op)); this.b.push(new T.WebGLRenderTarget(4, 4, op)); }
      this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.escena = new T.Scene();
      this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.escena.add(this.quad);
      this.mBrillo = new T.ShaderMaterial({ uniforms: { t: { value: null }, umbral: { value: 1.0 }, rodilla: { value: 0.6 } }, vertexShader: VS, depthTest: false, depthWrite: false,
        fragmentShader: 'uniform sampler2D t; uniform float umbral, rodilla; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b)); float s = clamp(l - umbral + rodilla, 0.0, 2.0*rodilla); s = s*s/(4.0*rodilla+1e-4); float w = max(s, l - umbral)/max(l, 1e-4); gl_FragColor = vec4(c*w, 1.0); }' });
      this.mBlur = new T.ShaderMaterial({ uniforms: { t: { value: null }, dir: { value: new T.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false,
        fragmentShader: 'uniform sampler2D t; uniform vec2 dir; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb*0.227027; c += texture2D(t, vUv+dir*1.3846153).rgb*0.3162162; c += texture2D(t, vUv-dir*1.3846153).rgb*0.3162162; c += texture2D(t, vUv+dir*3.2307692).rgb*0.0702703; c += texture2D(t, vUv-dir*3.2307692).rgb*0.0702703; gl_FragColor = vec4(c, 1.0); }' });
      this.mComp = new T.ShaderMaterial({ uniforms: { t: { value: null }, b0: { value: null }, b1: { value: null }, b2: { value: null }, b3: { value: null }, b4: { value: null }, bloom: { value: 0.55 }, exposicion: { value: 1.0 }, tiempo: { value: 0 }, vineta: { value: 0.32 }, grano: { value: 0.01 }, ca: { value: 0.0004 }, px: { value: new T.Vector2(1 / 1920, 1 / 1080) }, tinte: { value: new T.Vector3(1, 1, 1) }, sat: { value: 1.05 }, fundido: { value: 0 } },
        vertexShader: VS, depthTest: false, depthWrite: false,
        fragmentShader: `uniform sampler2D t, b0, b1, b2, b3, b4; uniform float bloom, exposicion, tiempo, vineta, grano, ca, sat, fundido; uniform vec3 tinte; uniform vec2 px; varying vec2 vUv;
          vec3 aces(vec3 x){ const float a=2.51, b=0.03, c=2.43, d=0.59, e=0.14; return clamp((x*(a*x+b))/(x*(c*x+d)+e), 0.0, 1.0); }
          vec3 srgb(vec3 c){ return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4))-0.055, step(0.0031308, c)); }
          float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
          void main(){ vec2 d = vUv-0.5; float r2 = dot(d, d);
            vec3 c; c.r = texture2D(t, vUv + d*ca*r2*8.0).r; c.g = texture2D(t, vUv).g; c.b = texture2D(t, vUv - d*ca*r2*8.0).b;
            vec3 vec4n = (texture2D(t, vUv + vec2(px.x, 0.0)).rgb + texture2D(t, vUv - vec2(px.x, 0.0)).rgb + texture2D(t, vUv + vec2(0.0, px.y)).rgb + texture2D(t, vUv - vec2(0.0, px.y)).rgb) * 0.25;
            c = max(c + (c - vec4n) * 0.45, vec3(0.0)); // enfoque suave: más definición sin halos
            vec3 bl = texture2D(b0, vUv).rgb*0.32 + texture2D(b1, vUv).rgb*0.26 + texture2D(b2, vUv).rgb*0.2 + texture2D(b3, vUv).rgb*0.14 + texture2D(b4, vUv).rgb*0.08;
            c = (c + bl*bloom)*exposicion*tinte;
            c = aces(c); float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, sat);
            c *= 1.0 - vineta*smoothstep(0.08, 0.62, r2*1.6);
            c = srgb(c); c += (h(vUv*vec2(1931.0, 1173.0)+tiempo)-0.5)*grano; c *= 1.0 - fundido;
            gl_FragColor = vec4(c, 1.0); }` });
    }
    tam(w, h, pr) {
      const W = Math.round(w * pr), H = Math.round(h * pr); this.rt.setSize(W, H); this.mComp.uniforms.px.value.set(1 / W, 1 / H);
      for (let i = 0; i < this.niveles; i++) { const s = 2 ** (i + 1); this.a[i].setSize(Math.max(1, W / s | 0), Math.max(1, H / s | 0)); this.b[i].setSize(Math.max(1, W / s | 0), Math.max(1, H / s | 0)); }
    }
    pasada(mat, destino) { this.quad.material = mat; this.r.setRenderTarget(destino); this.r.render(this.escena, this.cam); }
    render(escena, camara, p) {
      const r = this.r; r.setRenderTarget(this.rt); r.render(escena, camara);
      this.mBrillo.uniforms.t.value = this.rt.texture; this.mBrillo.uniforms.umbral.value = p.umbral ?? 1.0; this.pasada(this.mBrillo, this.a[0]);
      for (let i = 0; i < this.niveles; i++) {
        if (i > 0) { this.mBlur.uniforms.t.value = this.a[i - 1].texture; this.mBlur.uniforms.dir.value.set(0, 0); this.pasada(this.mBlur, this.a[i]); }
        const w = this.a[i].width, h = this.a[i].height;
        this.mBlur.uniforms.t.value = this.a[i].texture; this.mBlur.uniforms.dir.value.set(1 / w, 0); this.pasada(this.mBlur, this.b[i]);
        this.mBlur.uniforms.t.value = this.b[i].texture; this.mBlur.uniforms.dir.value.set(0, 1 / h); this.pasada(this.mBlur, this.a[i]);
      }
      const u = this.mComp.uniforms; u.t.value = this.rt.texture; ['b0', 'b1', 'b2', 'b3', 'b4'].forEach((k, i) => u[k].value = this.a[i].texture);
      u.bloom.value = p.bloom ?? 0.55; u.exposicion.value = p.exposicion ?? 1; u.tiempo.value = (p.tiempo || 0) % 100; u.vineta.value = p.vineta ?? 0.32; u.fundido.value = p.fundido || 0; u.sat.value = p.sat ?? 1.05;
      if (p.tinte) u.tinte.value.copy(p.tinte);
      this.pasada(this.mComp, null);
    }
  };

  // cielo procedural: gradiente cenit–horizonte, halo y disco solar, estrellas de noche
  TR.cielo = function () {
    const mat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { cenit: { value: new T.Color(0x0b2340) }, horizonte: { value: new T.Color(0x8fb7c9) }, suelo: { value: new T.Color(0x07090c) }, sol: { value: new T.Vector3(0.3, 0.6, 0.2) }, colSol: { value: new T.Color(1.0, 0.85, 0.6) }, noche: { value: 0 }, niebla: { value: new T.Color(0x0a1622) } },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize((modelMatrix*vec4(position,1.0)).xyz - cameraPosition); vec4 p = projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0); gl_Position = p.xyww; }',
      fragmentShader: `uniform vec3 cenit, horizonte, suelo, sol, colSol, niebla; uniform float noche; varying vec3 vDir;
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164)))*43758.5453); }
        void main(){ vec3 d = normalize(vDir); float y = d.y;
          vec3 c = mix(horizonte, cenit, pow(clamp(y, 0.0, 1.0), 0.55)); c = mix(c, suelo, smoothstep(0.0, -0.2, y));
          float s = max(dot(d, normalize(sol)), 0.0); c += colSol*(pow(s, 900.0)*28.0 + pow(s, 12.0)*0.35 + pow(s, 3.0)*0.08)*(1.0-noche);
          c = mix(c, niebla, exp(-max(y, 0.0)*9.0)*0.9);
          vec3 q = floor(d*420.0); float st = step(0.9975, h(q))*smoothstep(0.05, 0.4, y)*noche; c += vec3(st)*1.6;
          gl_FragColor = vec4(c, 1.0); }` });
    const m = new T.Mesh(new T.SphereGeometry(900, 48, 24), mat); m.frustumCulled = false; m.renderOrder = -10; return m;
  };
})(window);
