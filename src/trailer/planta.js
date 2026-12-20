/* D-constructiOn · tráiler · puerto, planta de reciclaje y RCD (CC 3.5).
   Puerto: muelle, mar, buque con balas en bodega, grúa portuaria (cinemática inversa: giro, ángulo y largo de pluma) con
   carga en péndulo amortiguado forzado por la aceleración de la punta, y un volquete que bascula su caja: la carga suelta
   cae por física (sólidos rígidos horneados al cargar). Planta: alimentación por cinta a la tolva, trituradora de dos ejes
   con discos de tres garras contrarrotantes (la física decide cuándo entra cada pieza), cinta de escamas, balsa de
   flotación con tambores de paletas y fracción pesada que se hunde, tornillo escurridor, secadora centrífuga, transporte
   neumático, silo con nivel, big-bag, extrusión y moldeo de bloque PLAEX y prensa de platos calientes para tablero.
   RCD: volquete de cascotes, machacadora de mandíbulas, criba vibrante, acopio de árido y placa i-Slab hormigonada.
   Balance de masas por etapa coherente (entrada = salida + pérdidas declaradas ◇). Máquinas y tiempos ilustrativos ◇. */
(function (root) {
  'use strict';
  const T = root.THREE, TR = root.TRAILER, FX = TR.fx, OB = TR.obj, FIS = TR.fisica;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t, rango = (u, a, b) => cl((u - a) / (b - a));
  const mS = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.1 }, o));
  const brillo = (c, i = 3) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), toneMapped: false });
  const MAT = {};
  function mats() {
    if (MAT.ok) return MAT;
    Object.assign(MAT, { ok: true, azul: mS(0x1f3a6b, { roughness: 0.4, metalness: 0.3 }), amarillo: mS(0xf2b705, { roughness: 0.45, metalness: 0.2 }), gris: mS(0x5d6670, { roughness: 0.5, metalness: 0.5 }), oscuro: mS(0x22272d, { roughness: 0.6, metalness: 0.3 }),
      inox: mS(0xc9d0d6, { roughness: 0.28, metalness: 0.9 }), acero: mS(0x8a96a3, { roughness: 0.35, metalness: 0.8 }), cuchilla: mS(0x9aa4ad, { roughness: 0.25, metalness: 0.95 }), goma: mS(0x15181b, { roughness: 0.85 }),
      blanco: mS(0xe8ecef, { roughness: 0.5 }), rojo: mS(0xb8322a, { roughness: 0.5 }), verde: mS(0x2e6b4a, { roughness: 0.5 }), naranja: mS(0xe8894a, { roughness: 0.5 }),
      hormigon: mS(0xffffff, { roughness: 0.95, metalness: 0, map: OB.tex.hormigon(1) }), muelle: mS(0xffffff, { roughness: 0.92, metalness: 0, map: OB.tex.muelle(10) }),
      chapa: mS(0xffffff, { roughness: 0.55, metalness: 0.5, map: OB.tex.chapa(1), side: T.DoubleSide }), vidrio: new T.MeshPhysicalMaterial({ color: 0xbfe3ee, roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide }),
      aguaT: new T.MeshPhysicalMaterial({ color: 0x3f7f8c, roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false }), calor: brillo(0xff6a1a, 4), led: brillo(0x56dce6, 3), lampara: brillo(0xfff0d0, 9), casco: mS(0x2f3740, { roughness: 0.6, metalness: 0.2 }),
      cinta: mS(0x16191c, { roughness: 0.85 }), banda: mS(0x2a2f35, { roughness: 0.8 }) });
    return MAT;
  }
  const caja = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
  const cil = (r1, r2, h, m, x = 0, y = 0, z = 0, p, seg = 20, abierto = false) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg, 1, abierto), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
  const entre = (o, a, b) => { const d = new T.Vector3().subVectors(b, a), L = d.length(); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); o.scale.set(1, L, 1); return o; };
  // tolva troncopiramidal abierta (4 chapas)
  function tolva(b0, b1, h, m) { const g = new T.Group(); const P = (x, y, z) => new T.Vector3(x, y, z); const pts = [[-b0[0], -b0[1]], [b0[0], -b0[1]], [b0[0], b0[1]], [-b0[0], b0[1]]], sup = [[-b1[0], -b1[1]], [b1[0], -b1[1]], [b1[0], b1[1]], [-b1[0], b1[1]]];
    for (let k = 0; k < 4; k++) { const a = pts[k], c = pts[(k + 1) % 4], A = sup[k], C = sup[(k + 1) % 4]; const geo = new T.BufferGeometry().setFromPoints([P(a[0], 0, a[1]), P(c[0], 0, c[1]), P(C[0], h, C[1]), P(a[0], 0, a[1]), P(C[0], h, C[1]), P(A[0], h, A[1])]); geo.computeVertexNormals(); const me = new T.Mesh(geo, m); me.castShadow = me.receiveShadow = true; g.add(me); }
    return g; }
  // cinta transportadora entre dos puntos: bastidor, rodillos, patas y banda con galones que corren
  function cinta(a, b, ancho, p) {
    const M = mats(), g = new T.Group(); p.add(g); const A = new T.Vector3(...a), B = new T.Vector3(...b), d = new T.Vector3().subVectors(B, A), L = d.length(), ang = Math.atan2(d.y, Math.hypot(d.x, d.z)), yaw = Math.atan2(-d.z, d.x);
    const piv = new T.Group(); piv.position.copy(A); piv.rotation.set(0, yaw, ang, 'YZX'); g.add(piv);
    const tex = FX.canvas('galon', 128, (x, n) => { x.fillStyle = '#16191c'; x.fillRect(0, 0, n, n); x.strokeStyle = '#2b3036'; x.lineWidth = 10; for (let k = -1; k < 3; k++) { x.beginPath(); x.moveTo(k * n / 2, 0); x.lineTo(k * n / 2 + n / 4, n / 2); x.lineTo(k * n / 2, n); x.stroke(); } }, 1).clone(); tex.needsUpdate = true; tex.repeat.set(L / 0.5, 1);
    const banda = caja(L, 0.04, ancho, new T.MeshStandardMaterial({ map: tex, roughness: 0.85 }), L / 2, 0, 0, piv);
    [-1, 1].forEach(s => caja(L + 0.1, 0.16, 0.05, M.gris, L / 2, -0.02, s * (ancho / 2 + 0.03), piv));
    for (let x = 0.3; x < L; x += 1.4) { const pata = new T.Vector3(x * Math.cos(ang), x * Math.sin(ang), 0); const h = A.y + pata.y; if (h > 0.25) [-1, 1].forEach(s => { const o = caja(0.06, h, 0.06, M.gris, 0, 0, 0, g); const w = new T.Vector3(x, 0, s * ancho / 2).applyEuler(piv.rotation).add(A); o.position.set(w.x, h / 2 - 0.02, w.z); }); }
    g.userData = { tex, L, A, B }; g.mover = (t, v) => { tex.offset.x = -t * v / 0.5; }; return g;
  }
  function etiquetaSprite(txt, col = '#56DCE6') { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.fillStyle = 'rgba(4,8,14,.72)'; x.fillRect(0, 0, 512, 96); x.fillStyle = col; x.fillRect(0, 0, 6, 96); x.fillStyle = '#eef6f8'; x.font = '600 34px Inter, sans-serif'; x.fillText(txt, 22, 60);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, sizeAttenuation: false })); s.scale.set(0.2, 0.0375, 1); s.renderOrder = 20; return s; }

  // ===================================================================== PUERTO
  const puf = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const suave = (em, color, op) => { const m = em.material; m.map = puf; m.toneMapped = true; m.blending = T.NormalBlending; m.transparent = true; m.depthWrite = false; m.color.set(color); m.opacity = op; m.needsUpdate = true; return em; };
  TR.puerto = function (ctx) {
    const M = mats(), OM = OB.materiales(), g = new T.Group(); g.visible = false; ctx.escena.add(g); const dummy = new T.Object3D();
    const agua = new T.Mesh(new T.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), FX.agua(0x163f4c, 60)); agua.position.y = -1.6; agua.receiveShadow = true; g.add(agua);
    const muelle = caja(160, 4, 70, M.muelle, 0, -2, -35, g); muelle.material = M.muelle; const borde = caja(160, 0.3, 0.6, M.hormigon, 0, 0.15, -0.3, g); const raya = caja(160, 0.02, 0.18, mS(0xf2c400), 0, 0.31, -0.3, g);
    for (let x = -76; x <= 76; x += 8) { cil(0.16, 0.2, 0.5, M.oscuro, x, 0.25, -1.1, g, 14); caja(0.5, 1.2, 0.35, M.goma, x + 4, -0.9, 0.18, g); }
    // contenedores apilados (contexto)
    const contC = [0x1f6fb3, 0xb8322a, 0x2e6b4a, 0xe0a12b, 0x8a96a3, 0x6a4a8a], cont = new T.InstancedMesh(new T.BoxGeometry(12.2, 2.6, 2.44), mS(0xffffff, { roughness: 0.55, metalness: 0.4, map: OB.tex.chapa(1) }), 36); cont.castShadow = cont.receiveShadow = true; g.add(cont);
    { const R = FX.rng(5), c = new T.Color(); let k = 0; for (let fx = 0; fx < 3; fx++) for (let fz = 0; fz < 4; fz++) for (let h = 0; h < 3; h++) { if (R() < 0.15 && h) continue; dummy.position.set(-64 + fx * 12.6, 1.3 + h * 2.6, -31 - fz * 2.6); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); cont.setMatrixAt(k, dummy.matrix); c.set(contC[Math.floor(R() * contC.length)]); cont.setColorAt(k, c); k++; } cont.count = k; }
    // nave del puerto al fondo
    const nave = new T.Group(); nave.position.set(-10, 0, -52); g.add(nave); caja(64, 9, 0.2, M.chapa, 0, 4.5, -14, nave); caja(64, 9, 0.2, M.chapa, 0, 4.5, 14, nave); caja(0.2, 9, 28, M.chapa, -32, 4.5, 0, nave); caja(0.2, 9, 28, M.chapa, 32, 4.5, 0, nave);
    [-1, 1].forEach(s => { const te = caja(65, 0.15, 15.2, M.chapa, 0, 10.25, s * 7.2, nave); te.rotation.x = -s * 0.33; });
    const puerta = caja(7, 6.4, 0.1, mS(0x0a0c0f), 0, 3.2, 14.06, nave);
    // farolas con cabeza HDR (florecen de noche)
    const farolas = []; for (let x = -60; x <= 60; x += 20) { const f = new T.Group(); f.position.set(x, 0, -4); cil(0.08, 0.12, 9, M.gris, 0, 4.5, 0, f, 10); caja(1.4, 0.12, 0.3, M.gris, 0.6, 9, 0, f); const cab = caja(0.6, 0.08, 0.3, M.lampara, 1.1, 8.92, 0, f); cab.castShadow = false; g.add(f); farolas.push(cab); }
    // buque de carga con bodega abierta y balas
    const buque = new T.Group(); buque.position.set(-6, 0, 9.5); g.add(buque);
    const forma = new T.Shape(); forma.moveTo(-24, -5); forma.lineTo(14, -5); forma.quadraticCurveTo(22, -4.6, 26, 0); forma.quadraticCurveTo(22, 4.6, 14, 5); forma.lineTo(-24, 5); forma.lineTo(-24, -5);
    const casco = new T.Mesh(new T.ExtrudeGeometry(forma, { depth: 5.2, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 2, curveSegments: 16 }), mS(0x26384a, { roughness: 0.5, metalness: 0.3 })); casco.rotation.x = -Math.PI / 2; casco.position.y = -3.6; casco.castShadow = casco.receiveShadow = true; buque.add(casco);
    const linea = new T.Mesh(new T.ExtrudeGeometry(forma, { depth: 0.6, bevelEnabled: false, curveSegments: 16 }), mS(0x8b2a24)); linea.rotation.x = -Math.PI / 2; linea.position.y = -3.0; linea.scale.set(1.006, 1.006, 1); buque.add(linea);
    caja(36, 0.3, 9.6, mS(0x4a5560), -5, 1.6, 0, buque); // cubierta
    caja(28, 1.4, 0.3, mS(0x1f3a6b), -4, 2.4, 4.4, buque); caja(28, 1.4, 0.3, mS(0x1f3a6b), -4, 2.4, -4.4, buque);
    const puente = new T.Group(); puente.position.set(-19.5, 1.75, 0); buque.add(puente); caja(6, 5, 8, M.blanco, 0, 2.5, 0, puente); caja(5.2, 2.2, 8.4, M.blanco, 0.2, 6.1, 0, puente); caja(5.25, 0.8, 8.45, mS(0x0c1a24, { roughness: 0.1, metalness: 0.6 }), 0.2, 6.3, 0, puente); cil(0.5, 0.6, 3, M.rojo, -1.5, 8.6, 0, puente, 14);
    // balas en bodega (las que levanta la grúa)
    const NBL = 8, bodega = []; for (let i = 0; i < 24; i++) { const c = i % 6, f = Math.floor(i / 6) % 2, cp = Math.floor(i / 12); bodega.push(new T.Vector3(-14 + c * 3.0, 1.75 + cp * 0.78, -1.8 + f * 3.4)); }
    const balasB = OB.instancias(OB.bala(), OM.bala, 24, OB.PALETA.bala, 61); buque.add(balasB);
    // acopio en el muelle
    const acopio = []; for (let i = 0; i < NBL; i++) acopio.push(new T.Vector3(8 + (i % 4) * 1.2, (Math.floor(i / 4)) * 0.78, -9.5));
    // grúa portuaria móvil: pórtico, torre giratoria, pluma con ángulo y largo variables, cable y gancho con péndulo
    const SG = 1.7, grua = new T.Group(); grua.position.set(-4, 0, -6); grua.scale.setScalar(SG); g.add(grua);
    [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]].forEach(([x, z]) => { caja(0.5, 3, 0.5, M.amarillo, x, 1.5, z, grua); caja(1.4, 0.5, 1.4, M.oscuro, x, 0.25, z, grua); });
    caja(6, 0.8, 6, M.amarillo, 0, 3.3, 0, grua);
    const torre = new T.Group(); torre.position.y = 3.7; grua.add(torre); caja(3.4, 3.2, 3.4, M.amarillo, -0.6, 1.6, 0, torre); caja(2.2, 2, 2.6, M.blanco, -1.4, 3.6, 1.0, torre);
    const cabV = caja(1.9, 1.0, 0.05, mS(0x0c1a24, { roughness: 0.1, metalness: 0.7 }), -1.4, 3.9, 2.32, torre); caja(3.0, 2.2, 2.8, M.oscuro, -2.6, 2.4, 0, torre);
    const pluma = new T.Group(); pluma.position.set(0, 3.0, 0); torre.add(pluma); const tramo1 = caja(1, 0.9, 0.9, M.amarillo, 0, 0, 0, pluma), tramo2 = caja(1, 0.62, 0.62, M.amarillo, 0, 0, 0, pluma);
    const cilH = cil(0.16, 0.16, 1, M.acero, 0, 0, 0, g, 12);
    const cable = cil(0.025, 0.025, 1, M.oscuro, 0, 0, 0, g, 6); const gancho = new T.Group(); g.add(gancho); caja(0.5, 0.6, 0.35, M.amarillo, 0, 0.3, 0, gancho); caja(2.6, 0.12, 0.16, M.oscuro, 0, -0.05, 0, gancho);
    const esl = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(24), 3)), new T.LineBasicMaterial({ color: 0x222222 })); esl.frustumCulled = false; g.add(esl);
    const cargaG = new T.Mesh(OB.bala(), OM.bala); cargaG.castShadow = true; g.add(cargaG);
    // guion de izadas (pura función de t): coger en bodega → subir → girar → bajar al acopio; el péndulo se hornea
    const PIV = new T.Vector3(-4, (3.7 + 3.0) * SG, -6), IZ = [], tI0 = 0.18, dI = 0.085; // fracciones de capítulo
    for (let k = 0; k < NBL; k++) IZ.push({ a: tI0 + k * dI, b: tI0 + (k + 1) * dI, de: bodega[23 - k], a2: acopio[k] });
    const ganchoEn = (u, out) => { const k = Math.floor((u - tI0) / dI); if (k < 0) { out.copy(buque.position).add(bodega[23]).add(new T.Vector3(0, 6, 0)); return -1; } if (k >= NBL) { out.copy(acopio[NBL - 1]).add(new T.Vector3(0, 7, 0)); return -1; }
      const L = IZ[k], w = (u - L.a) / dI, de = new T.Vector3().copy(L.de).add(buque.position).add(new T.Vector3(0, 0.75 + 1.1, 0)), a2 = L.a2.clone().add(new T.Vector3(0, 0.75 + 1.1, 0)), alto = 9;
      if (w < 0.12) { out.copy(de).y += lerp(alto - de.y, 0, sm(w / 0.12)); return -1; } // baja vacío
      if (w < 0.25) { out.copy(de); return k; } // engancha
      if (w < 0.4) { out.copy(de); out.y = lerp(de.y, alto, sm((w - 0.25) / 0.15)); return k; }
      if (w < 0.7) { const s = sm((w - 0.4) / 0.3); out.set(lerp(de.x, a2.x, s), alto, lerp(de.z, a2.z, s)); return k; }
      if (w < 0.85) { out.copy(a2); out.y = lerp(alto, a2.y, sm((w - 0.7) / 0.15)); return k; }
      out.copy(a2); out.y = lerp(a2.y, alto, sm((w - 0.85) / 0.15)); return w < 0.88 ? k : -2 - k; };
    const DUR = 30, HZP = 30, NP = DUR * HZP + 1, pend = new Float32Array(NP * 2); { let ux = 0, uz = 0, vx = 0, vz = 0; const w = Math.sqrt(9.81 / 4.0), z = 0.12, p0 = new T.Vector3(), p1 = new T.Vector3(), p2 = new T.Vector3(), h = 1 / HZP;
      for (let i = 0; i < NP; i++) { const u = i / (NP - 1); ganchoEn(u - 2 / (NP - 1), p0); ganchoEn(u - 1 / (NP - 1), p1); ganchoEn(u, p2); const ax = (p2.x - 2 * p1.x + p0.x) / (h * h), az = (p2.z - 2 * p1.z + p0.z) / (h * h);
        for (let s = 0; s < 4; s++) { vx += h / 4 * (-w * w * ux - 2 * z * w * vx - ax / 9.81 * 4 * w * w * 0.25); ux += h / 4 * vx; vz += h / 4 * (-w * w * uz - 2 * z * w * vz - az / 9.81 * 4 * w * w * 0.25); uz += h / 4 * vz; }
        pend[i * 2] = cl(ux, -1.5, 1.5); pend[i * 2 + 1] = cl(uz, -1.5, 1.5); } }
    // volquete: cabina, chasis y caja basculante (la caja es un colisionador cinemático en la física)
    const camion = new T.Group(); g.add(camion); const chasis = caja(8.4, 0.6, 2.3, M.oscuro, 0, 1.0, 0, camion); const cabina = caja(2.0, 2.4, 2.4, mS(0xd6dde3, { roughness: 0.35, metalness: 0.4 }), 3.4, 2.3, 0, camion);
    caja(0.05, 0.9, 2.0, mS(0x0c1a24, { roughness: 0.1, metalness: 0.6 }), 4.42, 2.9, 0, camion);
    const ruedas = []; [-2.6, -1.4, 3.2].forEach(x => [-1.05, 1.05].forEach(zz => { const r = cil(0.52, 0.52, 0.42, M.goma, x, 0.52, zz, camion, 18); r.rotation.x = Math.PI / 2; ruedas.push(r); }));
    const volq = new T.Group(); volq.position.set(-3.9, 1.3, 0); camion.add(volq); // bisagra trasera
    const VL = 6.0, VW = 2.4, VH = 1.3; caja(VL, 0.12, VW, M.azul, VL / 2, 0.06, 0, volq); [-1, 1].forEach(s => caja(VL, VH, 0.1, M.azul, VL / 2, VH / 2, s * (VW / 2 + 0.05), volq)); caja(0.12, VH + 0.3, VW + 0.2, M.azul, VL - 0.06, (VH + 0.3) / 2, 0, volq);
    const piston = cil(0.09, 0.09, 1, M.inox, 0, 0, 0, camion, 10);
    const PARADA = new T.Vector3(20, 0, -24), tLlega = 0.06, tPara = 0.22, tSale = 0.8, SIM0 = 2.2;
    const angB = (s) => sm(rango(s, SIM0 + 0.8, SIM0 + 3.8)) * 0.9; // s = segundos de simulación (la carga se asienta los primeros SIM0)
    const posCamion = (u) => u < tPara ? lerp(-60, PARADA.x, sm(rango(u, tLlega, tPara))) : u < tSale ? PARADA.x : PARADA.x + 80 * rango(u, tSale, 1.0) ** 2;
    // física: carga suelta que cae a la playa de recepción
    const W = FIS.mundo({ dt: 1 / 60, iter: 3, friccion: 0.7 }); W.suelo(0);
    const hb = [PARADA.x, 1.3, PARADA.z]; const poseCaja = (lx, ly, lz) => (s) => { const a = angB(s), q = [0, 0, Math.sin(a / 2), Math.cos(a / 2)], o = FIS.qrot(q, [lx, ly, lz]); return { c: [hb[0] + o[0], hb[1] + o[1], hb[2] + o[2]], q }; };
    // la caja mira hacia −x desde la bisagra: su fondo va de x = bisagra a bisagra + L; al bascular gira alrededor de z (sube el frente)
    W.caja({ h: [VL / 2, 0.08, VW / 2], pose: poseCaja(VL / 2, -0.02, 0) }); W.caja({ h: [VL / 2, VH / 2, 0.1], pose: poseCaja(VL / 2, VH / 2, VW / 2 + 0.1) }); W.caja({ h: [VL / 2, VH / 2, 0.1], pose: poseCaja(VL / 2, VH / 2, -VW / 2 - 0.1) }); W.caja({ h: [0.12, VH, VW / 2 + 0.1], pose: poseCaja(VL, VH / 2, 0) });
    W.reposo = (s) => s > 6; const RF = FX.rng(77), TIP = ['bala', 'silla', 'caja', 'bolsa', 'silla', 'caja', 'bolsa', 'bala'];
    for (let i = 0; i < 96; i++) { const tipo = TIP[i % TIP.length]; W.cuerpo({ tipo, esferas: FIS.FORMAS[tipo], pos: [hb[0] + 0.7 + RF() * 4.6, hb[1] + 0.4 + Math.floor(i / 16) * 0.42 + RF() * 0.2, hb[2] - 0.8 + RF() * 1.6], quat: [0, Math.sin(RF() * 3), 0, Math.cos(RF() * 3)], t0: 0 }); }
    const H = FIS.hornear(W, 12, 15);
    const sueltos = {}; ['bala', 'silla', 'caja', 'bolsa'].forEach(k => { const idx = H.cuerpos.map((c, i) => c.tipo === k ? i : -1).filter(i => i >= 0); const geo = k === 'bala' ? OB.bala() : k === 'silla' ? OB.silla(true) : k === 'caja' ? OB.caja() : OB.bolsa();
      const im = OB.instancias(geo, k === 'bala' ? OM.bala : k === 'bolsa' ? OM.bolsa : OM.pp, idx.length, OB.PALETA[k], 70 + idx.length); g.add(im); sueltos[k] = { im, idx }; });
    const lbl = { grua: etiquetaSprite('Grúa · balas de la bodega'), volq: etiquetaSprite('Volquete · residuo mixto suelto', '#F59E0B') }; lbl.grua.position.set(-4, 22, -6); lbl.volq.position.set(PARADA.x - 4, 6, PARADA.z); g.add(lbl.grua, lbl.volq);
    const tmpV = new T.Vector3(), tmpV2 = new T.Vector3(), tipV = new T.Vector3();

    function actualizar(u, t, noche) {
      g.visible = true; agua.material.mover(t); farolas.forEach(f => f.visible = noche > 0.15);
      buque.position.y = Math.sin(t * 0.6) * 0.08; buque.rotation.z = Math.sin(t * 0.45) * 0.006; buque.rotation.x = Math.sin(t * 0.37) * 0.004;
      // grúa
      const k = ganchoEn(u, tmpV), iP = Math.min(NP - 1, Math.max(0, Math.round(u * (NP - 1)))), pend2 = k >= 0 ? 1 : 0.4;
      const hook = tmpV.clone(); hook.x += pend[iP * 2] * pend2; hook.z += pend[iP * 2 + 1] * pend2;
      tipV.copy(tmpV); tipV.y = Math.max(tmpV.y + 4.2, 14); const dx = tipV.x - PIV.x, dz = tipV.z - PIV.z, dh = Math.hypot(dx, dz), dv = tipV.y - PIV.y, L = Math.hypot(dh, dv);
      torre.rotation.y = Math.atan2(-dz, dx); pluma.rotation.z = Math.atan2(dv, dh); const Ll = L / SG, L1 = Math.min(Ll, 9); tramo1.scale.x = L1; tramo1.position.x = L1 / 2; tramo2.scale.x = Math.max(0.5, Ll - L1 + 1); tramo2.position.x = L1 - 0.5 + tramo2.scale.x / 2;
      grua.updateMatrixWorld(true); const pA = new T.Vector3(0.9, 1.2, 0).applyMatrix4(torre.matrixWorld), pB = new T.Vector3(4.5, -0.4, 0).applyMatrix4(pluma.matrixWorld); entre(cilH, pA, pB);
      const tipW = new T.Vector3(Ll, -0.3, 0).applyMatrix4(pluma.matrixWorld); entre(cable, hook.clone().add(new T.Vector3(0, 0.6, 0)), tipW); gancho.position.copy(hook); gancho.rotation.set(pend[iP * 2 + 1] * 0.1, 0, -pend[iP * 2] * 0.1);
      // balas: en bodega las que aún no se han levantado; colgando la actual; en acopio las depositadas
      const izadas = Math.max(0, Math.min(NBL, Math.floor((u - tI0) / dI + 0.88))), colgando = k >= 0;
      for (let i = 0; i < 24; i++) { const ki = 23 - i, levantada = ki < NBL && (ki < izadas - (colgando && ki === k ? 0 : 0) || (colgando && ki === k)); dummy.position.copy(bodega[i]); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(levantada ? 0.0001 : 1); dummy.updateMatrix(); balasB.setMatrixAt(i, dummy.matrix); } balasB.instanceMatrix.needsUpdate = true;
      cargaG.visible = colgando; if (colgando) { cargaG.position.set(hook.x, hook.y - 1.1 - 0.75, hook.z); cargaG.rotation.set(gancho.rotation.x, 0, gancho.rotation.z); const a = esl.geometry.attributes.position; [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz], j) => { a.setXYZ(j * 2, hook.x, hook.y - 0.05, hook.z); a.setXYZ(j * 2 + 1, hook.x + sx * 0.4, hook.y - 1.1, hook.z + sz * 0.35); }); a.needsUpdate = true; } esl.visible = colgando;
      // acopio (instancias reutilizan las de bodega: mismas balas, ahora en el muelle)
      if (!g.userData.acop) { g.userData.acop = OB.instancias(OB.bala(), OM.bala, NBL, OB.PALETA.bala, 62); g.add(g.userData.acop); }
      const AC = g.userData.acop; for (let i = 0; i < NBL; i++) { dummy.position.copy(acopio[i]); dummy.rotation.set(0, (i % 3 - 1) * 0.03, 0); dummy.scale.setScalar(i < izadas - (colgando ? 1 : 0) || (!colgando && i < izadas) ? 1 : 0.0001); dummy.updateMatrix(); AC.setMatrixAt(i, dummy.matrix); } AC.instanceMatrix.needsUpdate = true;
      // volquete y física
      const xC = posCamion(u), sim = u < tPara ? SIM0 : Math.min(11.9, SIM0 + (u - tPara) * 30);
      camion.position.set(xC + 3.9, 0, PARADA.z); camion.rotation.y = 0; ruedas.forEach(r => r.rotation.y = -(xC) * 1.9);
      const a = angB(sim) * (1 - sm(rango(u, 0.62, 0.76))); volq.rotation.z = u < tPara ? 0 : a; volq.updateMatrixWorld(true);
      const pa = new T.Vector3(-1.2, 1.05, 0).add(camion.position), pb = new T.Vector3(2.2, 0.2, 0).applyMatrix4(volq.matrixWorld); entre(piston, pa, pb); piston.scale.set(1, pa.distanceTo(pb), 1);
      const off = u < tPara ? xC - PARADA.x : 0;
      Object.values(sueltos).forEach(S => { for (let j = 0; j < S.idx.length; j++) { const i = S.idx[j], vis = FIS.pose(H, i, sim, dummy); dummy.position.x += off; dummy.scale.setScalar(vis ? 1 : 0.0001); dummy.updateMatrix(); S.im.setMatrixAt(j, dummy.matrix); } S.im.instanceMatrix.needsUpdate = true; });
      lbl.grua.visible = u > 0.16 && u < 0.6; lbl.volq.visible = u > 0.22 && u < 0.7;
      return { gancho: hook, camion: camion.position, montonX: PARADA.x - 6, zMonton: PARADA.z };
    }
    return { g, actualizar, PARADA, grua: grua.position, buque: buque.position };
  };

  // ===================================================================== PLANTA
  TR.planta = function (ctx) {
    const M = mats(), OM = OB.materiales(), g = new T.Group(); g.visible = false; ctx.escena.add(g); const dummy = new T.Object3D();
    const suelo = caja(84, 0.2, 34, M.hormigon, 0, -0.1, -2, g); suelo.material = mS(0xffffff, { roughness: 0.6, metalness: 0.05, map: OB.tex.hormigon(6) });
    // nave: pared de fondo, pilares, cerchas, lucernarios; la fachada delantera está cortada para ver dentro
    caja(84, 10, 0.25, M.chapa, 0, 5, -15, g); for (let x = -40; x <= 40; x += 8) caja(0.4, 9, 0.4, M.gris, x, 4.5, -14.6, g);
    const cer = new T.InstancedMesh(new T.BoxGeometry(0.2, 0.5, 13), M.gris, 11); for (let i = 0; i < 11; i++) { dummy.position.set(-40 + i * 8, 9.2, -8.5); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); cer.setMatrixAt(i, dummy.matrix); } cer.castShadow = true; g.add(cer);
    const lamps = []; for (let x = -36; x <= 36; x += 12) for (const z of [-9, 3]) { const l = caja(2.4, 0.08, 0.4, M.lampara, x, 8.6, z, g); l.castShadow = false; lamps.push(l); }
    // 1 · alimentación: cinta inclinada a la tolva
    const TX = -22; // trituradora
    const cIn = cinta([-34, 0.7, 0], [TX - 1.6, 4.1, 0], 1.0, g);
    // 2 · trituradora de dos ejes
    const tri = new T.Group(); tri.position.set(TX, 0, 0); g.add(tri);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.22, 1.86, 0.22, M.azul, a * 0.9, 0.93, b * 0.8, tri));
    const cam = new T.Group(); cam.position.y = 2.16; tri.add(cam); caja(1.9, 0.12, 1.7, M.azul, 0, -0.34, 0, cam); caja(0.12, 0.7, 1.7, M.azul, -0.95, 0, 0, cam); caja(0.12, 0.7, 1.7, M.azul, 0.95, 0, 0, cam); caja(1.9, 0.7, 0.1, M.azul, 0, 0, -0.85, cam);
    caja(1.9, 0.7, 0.04, M.vidrio, 0, 0, 0.85, cam);
    const tlv = tolva([0.95, 0.85], [1.45, 1.28], 1.1, mS(0xf2b705, { side: T.DoubleSide, roughness: 0.5, metalness: 0.2 })); tlv.position.y = 2.52; tri.add(tlv);
    caja(0.6, 0.5, 0.5, M.oscuro, 1.3, 2.16, 0.6, tri); cil(0.18, 0.18, 0.5, M.gris, 1.3, 2.16, 0.1, tri, 16).rotation.x = Math.PI / 2;
    const disco = (() => { const s = new T.Shape(); for (let k = 0; k <= 60; k++) { const a = k / 60 * Math.PI * 2, sec = (a % (Math.PI * 2 / 3)) / (Math.PI * 2 / 3), r = 0.2 + 0.08 * Math.pow(sec, 1.6) * (sec < 0.92 ? 1 : (1 - sec) / 0.08); k ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      const h = new T.Path(); h.absarc(0, 0, 0.06, 0, Math.PI * 2, true); s.holes.push(h); const geo = new T.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false }); geo.translate(0, 0, -0.035); return geo; })();
    const rotores = [-1, 1].map((sg) => { const r = new T.Group(); r.position.set(sg * 0.17, 0, 0); cam.add(r); cil(0.06, 0.06, 1.66, M.acero, 0, 0, 0, r, 12).rotation.x = Math.PI / 2;
      for (let k = 0; k < 9; k++) { const d = new T.Mesh(disco, M.cuchilla); d.position.z = -0.72 + k * 0.18 + (sg > 0 ? 0.09 : 0); d.rotation.z = k * 0.7; d.castShadow = true; r.add(d); } return r; });
    // 3 · cinta de escamas a la balsa
    const TQ0 = -14.5, TQ1 = -5.5, YW = 1.95;
    const c1 = cinta([TX + 0.2, 0.55, 0], [TQ0 + 0.2, 2.45, 0], 0.8, g);
    // 4 · balsa de flotación (corte frontal de vidrio), tambores de paletas, fracción pesada, sedimento
    const balsa = new T.Group(); g.add(balsa); const BW = 3, BH = 2.3; caja(TQ1 - TQ0, 0.12, BW, M.inox, (TQ0 + TQ1) / 2, 0.95, 0, balsa); caja(0.1, BH, BW, M.inox, TQ0, 0.9 + BH / 2, 0, balsa); caja(0.1, BH, BW, M.inox, TQ1, 0.9 + BH / 2, 0, balsa); caja(TQ1 - TQ0, BH, 0.08, M.inox, (TQ0 + TQ1) / 2, 0.9 + BH / 2, -BW / 2, balsa);
    caja(TQ1 - TQ0, BH, 0.03, M.vidrio, (TQ0 + TQ1) / 2, 0.9 + BH / 2, BW / 2, balsa);
    const vol = caja(TQ1 - TQ0 - 0.12, YW - 1.0, BW - 0.12, M.aguaT, (TQ0 + TQ1) / 2, 1.0 + (YW - 1.0) / 2, 0, balsa); vol.castShadow = false;
    const sup = new T.Mesh(new T.PlaneGeometry(TQ1 - TQ0 - 0.12, BW - 0.12).rotateX(-Math.PI / 2), FX.agua(0x3a7a86, 3)); sup.position.set((TQ0 + TQ1) / 2, YW, 0); balsa.add(sup);
    for (let k = 0; k < 3; k++) { const x0 = TQ0 + 0.5 + k * (TQ1 - TQ0 - 1) / 3; const f = tolva([0.15, 0.15], [1.2, 1.3], 0.6, M.inox); f.rotation.x = Math.PI; f.position.set(x0 + 1.25, 0.95, 0); balsa.add(f); }
    const tambores = [TQ0 + 2.6, TQ0 + 6.2].map(x => { const tb = new T.Group(); tb.position.set(x, YW + 0.05, 0); balsa.add(tb); cil(0.18, 0.18, BW - 0.3, M.inox, 0, 0, 0, tb, 14).rotation.x = Math.PI / 2; for (let k = 0; k < 6; k++) { const p = caja(0.38, 0.05, BW - 0.4, M.azul, 0, 0, 0, tb); const a = k / 6 * Math.PI * 2; p.position.set(Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0); p.rotation.z = a; } return tb; });
    const pasarela = caja(TQ1 - TQ0, 0.06, 0.8, M.gris, (TQ0 + TQ1) / 2, 2.5, -BW / 2 - 0.5, balsa); caja(TQ1 - TQ0, 0.04, 0.04, M.amarillo, (TQ0 + TQ1) / 2, 3.5, -BW / 2 - 0.85, balsa);
    const sedimento = caja(TQ1 - TQ0 - 0.3, 0.02, BW - 0.3, mS(0x6c6257, { roughness: 0.95 }), (TQ0 + TQ1) / 2, 1.02, 0, balsa);
    // 5 · tornillo escurridor
    const esA = new T.Vector3(TQ1 - 0.1, 1.7, 0), esB = new T.Vector3(TQ1 + 2.8, 3.3, 0); const tubo = entre(cil(0.2, 0.2, 1, M.inox, 0, 0, 0, g, 16), esA, esB);
    const helGeo = (() => { const pts = []; for (let k = 0; k <= 120; k++) { const a = k / 120 * Math.PI * 2 * 14; pts.push(new T.Vector3(Math.cos(a) * 0.17, k / 120, Math.sin(a) * 0.17)); } return new T.TubeGeometry(new T.CatmullRomCurve3(pts), 240, 0.015, 4); })();
    const helice = new T.Mesh(helGeo, M.acero); g.add(helice); helice.position.copy(esA); { const d = new T.Vector3().subVectors(esB, esA); helice.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); helice.scale.set(1, d.length(), 1); }
    // 6 · secadora centrífuga abierta en corte, con rotor de palas helicoidales
    const SX = -1.5; const sec = new T.Group(); sec.position.set(SX, 0, 0); g.add(sec); const carc = cil(0.78, 0.78, 3.3, M.inox, 0, 2.0, 0, sec, 32, true); carc.geometry = new T.CylinderGeometry(0.78, 0.78, 3.3, 32, 1, true, Math.PI * 0.15, Math.PI * 1.55); carc.material = mS(0xc9d0d6, { roughness: 0.3, metalness: 0.9, side: T.DoubleSide });
    cil(0.78, 0.3, 0.6, M.inox, 0, 0.05 + 0.3, 0, sec, 24); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.1, 0.5, 0.1, M.gris, a * 0.5, 0.25, b * 0.5, sec));
    const rotS = new T.Group(); rotS.position.y = 2.0; sec.add(rotS); cil(0.08, 0.08, 3.2, M.acero, 0, 0, 0, rotS, 10); for (let k = 0; k < 8; k++) { const p = caja(0.5, 0.04, 0.14, M.acero, 0, -1.4 + k * 0.4, 0, rotS); p.rotation.y = k * 0.9; p.position.x = 0; p.geometry = new T.BoxGeometry(1.2, 0.04, 0.14); }
    // 7 · transporte neumático y silo
    const SIX = 4.2; const tuboN = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(SX, 3.7, 0), new T.Vector3(SX, 7.2, 0), new T.Vector3(SX + 0.6, 7.6, 0), new T.Vector3(SIX - 0.8, 7.6, 0), new T.Vector3(SIX, 7.2, 0)]), 40, 0.12, 10), M.inox); tuboN.castShadow = true; g.add(tuboN);
    const silo = new T.Group(); silo.position.set(SIX, 0, 0); g.add(silo); const cuerpoS = cil(1.15, 1.15, 3.4, M.inox, 0, 3.3, 0, silo, 32, true); cuerpoS.geometry = new T.CylinderGeometry(1.15, 1.15, 3.4, 32, 1, true, Math.PI * 0.1, Math.PI * 1.5); cuerpoS.material = carc.material;
    cil(1.15, 0.2, 1.4, carc.material, 0, 0.9, 0, silo, 32, true); cil(0.5, 0.25, 0.9, M.inox, 0, 6.6, 0, silo, 18); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.14, 5, 0.14, M.gris, a * 0.85, 2.5, b * 0.85, silo));
    const nivel = cil(1.1, 1.1, 1, mS(0xd8d2c4, { roughness: 0.8, map: OB.tex.bala() }), 0, 1.6, 0, silo, 32); nivel.material.map = nivel.material.map.clone(); nivel.material.map.repeat.set(4, 1); nivel.material.map.needsUpdate = true;
    // 8 · big-bag
    const BBX = 7.6; const bb = new T.Group(); bb.position.set(BBX, 0, 0); g.add(bb); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.1, 3.1, 0.1, M.amarillo, a * 0.7, 1.55, b * 0.7, bb)); caja(1.5, 0.1, 1.5, M.amarillo, 0, 2.1, 0, bb); caja(1.3, 0.12, 1.3, M.gris, 0, 0.06, 0, bb);
    const manga = cil(0.12, 0.2, 0.6, M.blanco, 0, 2.4, 0, bb, 12); const saco = new T.Mesh(OB.bigbag(), OM.bigbag); saco.position.y = 0.12; saco.castShadow = true; bb.add(saco);
    const tuboBB = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(SIX, 0.2, 0), new T.Vector3(SIX + 1.2, 0.3, 0.9), new T.Vector3(BBX - 0.4, 2.9, 0.6), new T.Vector3(BBX, 2.75, 0)]), 30, 0.07, 8), M.inox); g.add(tuboBB);
    const sacosLlenos = OB.instancias(OB.bigbag(), OM.bigbag, 6, ['#ffffff'], 3); g.add(sacosLlenos);
    // 9 · extrusión y moldeo de bloque PLAEX
    const EX = 13; const ext = new T.Group(); ext.position.set(EX, 0, 0); g.add(ext); caja(4.2, 0.9, 1.1, M.verde, 0, 0.45, 0, ext); const barril = cil(0.25, 0.25, 3.4, M.inox, -0.2, 1.35, 0, ext, 18); barril.rotation.z = Math.PI / 2;
    const resist = []; for (let k = 0; k < 5; k++) { const r = cil(0.3, 0.3, 0.22, M.calor, -1.5 + k * 0.62, 1.35, 0, ext, 18); r.rotation.z = Math.PI / 2; r.castShadow = false; resist.push(r); }
    const tolvaE = tolva([0.18, 0.18], [0.5, 0.5], 0.7, mS(0x2e6b4a, { side: T.DoubleSide })); tolvaE.position.set(-1.6, 1.6, 0); ext.add(tolvaE); caja(0.7, 1.6, 0.9, M.oscuro, -2.4, 0.8, 0, ext);
    const prensaB = new T.Group(); prensaB.position.set(2.4, 0, 0); ext.add(prensaB); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cil(0.06, 0.06, 2.6, M.inox, a * 0.45, 1.3, b * 0.45, prensaB, 10)); caja(1.2, 0.3, 1.2, M.verde, 0, 2.6, 0, prensaB); caja(1.1, 0.4, 1.1, M.oscuro, 0, 0.9, 0, prensaB);
    const punzon = caja(0.85, 0.25, 0.85, M.inox, 0, 2.0, 0, prensaB); const vastago = cil(0.08, 0.08, 1, M.inox, 0, 2.4, 0, prensaB, 10);
    const bloqueN = new T.Mesh(TR.ctx.V.geoBloque(0.4064, 0.1016, 0.2032, 2), TR.ctx.MATS.plaex); bloqueN.castShadow = true; g.add(bloqueN);
    const NBQ = 72, palet = new T.Group(); palet.position.set(EX + 5.4, 0, 0.2); g.add(palet); caja(1.2, 0.14, 1.0, mS(0xa57a4e, { roughness: 0.9 }), 0, 0.07, 0, palet);
    const bloques = new T.InstancedMesh(TR.ctx.V.geoBloque(0.4064, 0.1016, 0.2032, 2), TR.ctx.MATS.plaex, NBQ); bloques.castShadow = true; palet.add(bloques);
    const rodillos = new T.InstancedMesh(new T.CylinderGeometry(0.04, 0.04, 0.8, 8), M.inox, 16); for (let k = 0; k < 16; k++) { dummy.position.set(EX + 2.9 + k * 0.15, 0.95, 0); dummy.rotation.set(Math.PI / 2, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); rodillos.setMatrixAt(k, dummy.matrix); } g.add(rodillos); caja(2.5, 0.05, 0.9, M.gris, EX + 4.0, 0.9, 0, g); caja(2.5, 0.88, 0.06, M.gris, EX + 4.0, 0.44, 0.42, g);
    // 10 · prensa de platos calientes (5 aberturas) para tablero PLASTICPeople
    const PX = 25; const pr = new T.Group(); pr.position.set(PX, 0, 0); g.add(pr); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.3, 3.6, 0.3, M.azul, a * 1.9, 1.8, b * 1.05, pr)); caja(4.2, 0.5, 2.4, M.azul, 0, 3.55, 0, pr); caja(4.2, 0.4, 2.4, M.azul, 0, 0.2, 0, pr);
    const platos = []; for (let k = 0; k < 6; k++) { const p = caja(3.4, 0.08, 1.8, M.acero, 0, 0, 0, pr); platos.push(p); const borde = caja(3.3, 0.02, 0.02, M.calor, 0, 0, 0.905, p); borde.castShadow = false; }
    const hojas = []; for (let k = 0; k < 5; k++) { const h = caja(3.0, 0.03, 1.5, TR.ctx.V.matPP(['SPA-BL', 'SPA-RD', 'STN-ON', 'SPA-GY', 'SPA-BL'][k] || 'SPA-BL'), 0, 0, 0, pr); hojas.push(h); }
    const pilaT = new T.InstancedMesh(new T.BoxGeometry(3.0, 0.03, 1.5), TR.ctx.V.matPP('SPA-BL'), 24); pilaT.castShadow = true; pilaT.position.set(PX + 4.6, 0, 0); g.add(pilaT); caja(3.2, 0.14, 1.6, mS(0xa57a4e, { roughness: 0.9 }), PX + 4.6, 0.07, 0, g);
    const yPlato = (k, c) => 0.45 + k * lerp(0.55, 0.4, c); // c = 0 abierta, 1 cerrada
    // etiquetas de etapa
    const ETQ = [['Trituradora de dos ejes', TX, 4.4], ['Balsa de flotación', (TQ0 + TQ1) / 2, 4.0], ['Secadora centrífuga', SX, 4.4], ['Silo de escama limpia', SIX, 7.9], ['Big-bag', BBX, 3.6], ['Extrusión + molde PLAEX', EX + 1.5, 3.4], ['Prensa de platos calientes', PX, 4.4]].map(([tx, x, y]) => { const s = etiquetaSprite(tx); s.position.set(x, y, 1.6); g.add(s); return s; });
    // partículas y flujos (función pura de t; ventanas de entrada en tiempo de planta tp)
    const esc = FX.geoEscama(), pal = OB.PALETA.escama;
    const chorroTri = FX.emisor({ n: 900, geo: esc, colores: pal, semilla: 11 }); g.add(chorroTri);
    const flujo1 = FX.flujo({ n: 1400, puntos: [[TX + 0.2, 0.62, 0], [TQ0 + 0.2, 2.52, 0]], vel: 1.3, ancho: 0.55, alto: 0.03, escala: 0.045, colores: pal }); g.add(flujo1);
    const caidaBalsa = FX.emisor({ n: 500, geo: esc, colores: pal, semilla: 12 }); g.add(caidaBalsa);
    const flotan = FX.flujo({ n: 1800, puntos: [[TQ0 + 0.3, YW + 0.02, 0], [TQ1 - 0.3, YW + 0.02, 0]], vel: 0.55, ancho: 2.4, alto: 0.0, ola: 0.012, escala: 0.05, colores: pal }); g.add(flotan);
    const hunden = FX.emisor({ n: 600, geo: new T.IcosahedronGeometry(0.5, 0), colores: ['#6b5f52', '#7c7468', '#a79f92', '#4d5a66'], semilla: 13 }); g.add(hunden);
    // nubes suaves (vapor, polvo, finos): disco con borde difuminado, mezcla normal y con tono (sin quemar con el bloom)
    const vapor = suave(FX.emisor({ n: 220, geo: new T.PlaneGeometry(1, 1), colores: ['#ffffff'], basico: true, aditivo: true, semilla: 14 }), 0xdfe6ea, 0.07); g.add(vapor);
    const aBB = FX.emisor({ n: 600, geo: esc, colores: pal, semilla: 15 }); g.add(aBB);
    const polvo = suave(FX.emisor({ n: 400, geo: new T.PlaneGeometry(1, 1), colores: ['#fff6e0'], basico: true, aditivo: true, semilla: 16 }), 0xfff1d6, 0.22); g.add(polvo);
    // física: piezas que llegan por la cinta y caen a la tolva; la trituradora «come» lo que baja entre los rotores
    const W = FIS.mundo({ dt: 1 / 60, iter: 3, friccion: 0.55 }); W.suelo(0);
    const tY = 2.52, b0 = [0.95, 0.85], b1 = [1.45, 1.28], th = 1.1; // tolva en coordenadas de tri
    const plano = (cx, cy, cz, nx, nz, ang) => { const q = new T.Quaternion().setFromEuler(new T.Euler(nz ? ang * Math.sign(nz) : 0, 0, nx ? -ang * Math.sign(nx) : 0)); return { c: [TX + cx, cy, cz], q: [q.x, q.y, q.z, q.w] }; };
    const angT = Math.atan2(b1[0] - b0[0], th), angT2 = Math.atan2(b1[1] - b0[1], th), mid = tY + th / 2;
    [[(b0[0] + b1[0]) / 2 + 0.06, 1, 0, angT, [0.06, th / 2 / Math.cos(angT) + 0.1, b1[1]]], [-(b0[0] + b1[0]) / 2 - 0.06, -1, 0, angT, [0.06, th / 2 / Math.cos(angT) + 0.1, b1[1]]]].forEach(([x, nx, nz, a, h]) => { const p = plano(x, mid, 0, nx, 0, a); W.caja({ h, c: p.c, q: p.q }); });
    [[(b0[1] + b1[1]) / 2 + 0.06, 1], [-(b0[1] + b1[1]) / 2 - 0.06, -1]].forEach(([z, nz]) => { const p = plano(0, mid, z, 0, nz, angT2); W.caja({ h: [b1[0], th / 2 / Math.cos(angT2) + 0.1, 0.06], c: p.c, q: p.q }); });
    [[-0.95, 0], [0.95, 0]].forEach(([x]) => W.caja({ h: [0.06, 0.4, 0.85], c: [TX + x, 2.16, 0] })); W.caja({ h: [0.95, 0.4, 0.06], c: [TX, 2.16, -0.85] }); W.caja({ h: [0.95, 0.4, 0.06], c: [TX, 2.16, 0.85] });
    const NPZ = 44, TPZ = ['silla', 'botella', 'caja', 'bolsa', 'botella', 'bolsa'], RF = FX.rng(19), sp = [];
    for (let i = 0; i < NPZ; i++) { const tipo = TPZ[i % TPZ.length], t0 = 0.4 + i * 0.45; W.cuerpo({ tipo, esferas: FIS.FORMAS[tipo], pos: [TX - 1.5, 4.25, (RF() - 0.5) * 0.4], quat: [0, Math.sin(RF() * 3), 0, Math.cos(RF() * 3)], vel: [1.3, 0.4, 0], giro: [(RF() - 0.5) * 3, (RF() - 0.5) * 3, (RF() - 0.5) * 3], t0 }); sp.push(t0); }
    W.consumo = (c) => c[1] < 2.3 && Math.abs(c[0] - TX) < 0.9; W.reposo = () => false;
    const DURF = 20, HF = FIS.hornear(W, DURF, 15);
    const piezasF = {}; ['silla', 'botella', 'caja', 'bolsa'].forEach(k => { const idx = HF.cuerpos.map((c, i) => c.tipo === k ? i : -1).filter(i => i >= 0); const geo = k === 'silla' ? OB.silla(true) : k === 'botella' ? OB.botella() : k === 'caja' ? OB.caja() : OB.bolsa();
      const im = OB.instancias(geo, k === 'botella' ? OM.pet : k === 'bolsa' ? OM.bolsa : OM.pp, idx.length, OB.PALETA[k], 90 + idx.length); g.add(im); piezasF[k] = { im, idx }; });
    const vIn = 1.3, LIn = cIn.userData.L, dirIn = new T.Vector3().subVectors(cIn.userData.B, cIn.userData.A).normalize();
    // balance de masas de la línea ◇ (kg/h)
    const BAL = (() => { const e = 1000, polvo = e * 0.005, tr = e - polvo, pesada = tr * 0.12, suciedad = tr * 0.03, flot = tr - pesada - suciedad, agua = flot * 0.015, limpia = flot - agua;
      return { entrada: e, polvo, triturado: tr, pesada, suciedad, flotante: flot, humedad: agua, limpia, bloque: limpia * 0.6, tablero: limpia * 0.4 }; })();

    function actualizar(u, t) {
      g.visible = true; const tp = u * 36; // segundos de planta (capítulo de 36 s)
      cIn.mover(t, vIn); c1.mover(t, 1.3);
      const giro = Math.max(0, tp - 0.5) * 5; rotores[0].rotation.z = -giro; rotores[1].rotation.z = giro;
      // piezas: sobre la cinta antes de su t0 (avanzan con la banda), luego física
      const sim = Math.min(DURF - 0.01, tp);
      Object.values(piezasF).forEach(S => { for (let j = 0; j < S.idx.length; j++) { const i = S.idx[j], t0 = sp[i]; let vis;
        if (sim < t0) { const s = LIn - (t0 - sim) * vIn; vis = s > 0.3; dummy.position.copy(cIn.userData.A).addScaledVector(dirIn, Math.max(0, s)); dummy.position.y += 0.08; dummy.quaternion.setFromEuler(new T.Euler(0, i * 1.7, 0)); }
        else vis = FIS.pose(HF, i, sim, dummy);
        dummy.scale.setScalar(vis ? 1 : 0.0001); dummy.updateMatrix(); S.im.setMatrixAt(j, dummy.matrix); } S.im.instanceMatrix.needsUpdate = true; });
      const tri0 = 1.2; // empieza a salir escama
      chorroTri.pintar(tp, { origen: [TX, 1.6, 0], caja: [1.1, 0.1, 1.2], vel: [0.15, -1.6, 0], disp: [0.6, 0.4, 0.6], g: -9.81, vidaA: 0.25, vidaB: 0.45, t0: tri0, t1: 1e9, tope: 0.62, escala: 0.05, giro: 6 });
      flujo1.pintar(tp, { t0: tri0 + 0.2 }); caidaBalsa.pintar(tp, { origen: [TQ0 + 0.35, 2.5, 0], caja: [0.2, 0.05, 0.6], vel: [0.6, -0.5, 0], disp: [0.4, 0.3, 0.5], g: -9.81, vidaA: 0.35, vidaB: 0.5, t0: tri0 + 6.5, tope: YW, escala: 0.045, giro: 5 });
      flotan.pintar(tp, { t0: tri0 + 7.2 }); hunden.pintar(tp, { origen: [(TQ0 + TQ1) / 2 - 1, YW - 0.1, 0], caja: [5, 0.1, 2.4], vel: [0, -0.28, 0], disp: [0.05, 0.08, 0.05], g: 0, vidaA: 3.2, vidaB: 4.2, t0: tri0 + 7.5, yMin: 1.0, tope: 1.02, escala: 0.03, densidad: 0.55, vaiven: 0.03 });
      tambores.forEach(tb => tb.rotation.z = -Math.max(0, tp - 8) * 1.4);
      { const d = new T.Vector3().subVectors(esB, esA).normalize(), qb = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d), qs = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.max(0, tp - 9.5) * 6); helice.quaternion.copy(qb).multiply(qs); }
      rotS.rotation.y = Math.max(0, tp - 10) * 9; vapor.pintar(tp, { origen: [SX, 3.8, 0], caja: [0.6, 0.1, 0.6], vel: [0.1, 0.5, 0], disp: [0.3, 0.2, 0.3], g: 0.1, vidaA: 2.5, vidaB: 3.5, t0: 10, escala: 0.6, crece: 0.8, giro: 0.3 });
      sedimento.scale.y = 1 + Math.max(0, tp - 9) * 2.2; sedimento.position.y = 1.02 + 0.01 * sedimento.scale.y;
      const lleno = cl((tp - 11) / 30); nivel.scale.y = 0.05 + lleno * 3.2; nivel.position.y = 1.6 + nivel.scale.y / 2;
      // big-bag: se llena, se retira y aparece otro (ciclo de 8 s); los llenos se acumulan a un lado
      const cic = Math.max(0, tp - 13), nLl = Math.min(6, Math.floor(cic / 8)), fr = (cic % 8) / 8;
      saco.scale.set(1, 0.15 + 0.85 * sm(Math.min(1, fr * 1.25)), 1); saco.position.x = fr > 0.85 ? (fr - 0.85) / 0.15 * 1.6 : 0;
      aBB.pintar(tp, { origen: [BBX, 2.2, 0], caja: [0.1, 0.05, 0.1], vel: [0, -1.2, 0], disp: [0.2, 0.2, 0.2], g: -9.81, vidaA: 0.3, vidaB: 0.4, t0: 13, tope: 0.12 + 1.1 * saco.scale.y * 0.95, escala: 0.04, densidad: fr < 0.8 ? 1 : 0, giro: 6 });
      for (let i = 0; i < 6; i++) { dummy.position.set(BBX + 1.6 + (i % 3) * 1.05, 0, -1.6 + Math.floor(i / 3) * 1.05); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(i < nLl ? 1 : 0.0001); dummy.updateMatrix(); sacosLlenos.setMatrixAt(i, dummy.matrix); } sacosLlenos.instanceMatrix.needsUpdate = true;
      // extrusión y moldeo: ciclo de 2,2 s por bloque (ilustrativo ◇)
      const cB = 2.2, tb = Math.max(0, tp - 14), nB = Math.min(NBQ, Math.floor(tb / cB)), fb = (tb % cB) / cB;
      const baja = fb < 0.35 ? sm(fb / 0.35) : fb < 0.5 ? 1 : 1 - sm((fb - 0.5) / 0.2); punzon.position.y = 2.0 - baja * 0.9; vastago.position.y = 2.4 - baja * 0.45; vastago.scale.y = 1 + baja * 0.9;
      bloqueN.visible = tp > 14 && fb > 0.55; bloqueN.position.set(EX + 2.4 + (fb - 0.55) / 0.45 * 2.9, 1.04, 0); bloqueN.rotation.set(0, 0, 0);
      for (let i = 0; i < NBQ; i++) { const c = Math.floor(i / 8), col = i % 8; dummy.position.set(-0.3 + (col % 2) * 0.6 - 0.1, 0.14 + 0.0508 + c * 0.1016, -0.375 + Math.floor(col / 2) * 0.25); dummy.rotation.set(0, c % 2 ? 0 : 0, 0); dummy.scale.setScalar(i < nB ? 1 : 0.0001); dummy.updateMatrix(); bloques.setMatrixAt(i, dummy.matrix); } bloques.instanceMatrix.needsUpdate = true;
      // prensa: carga → cierre (calor) → apertura → descarga; ciclo de 9 s
      const cP = 9, tq = Math.max(0, tp - 15), nT = Math.min(24, Math.floor(tq / cP) * 5), fq = (tq % cP) / cP, cierre = fq < 0.2 ? 0 : fq < 0.35 ? sm((fq - 0.2) / 0.15) : fq < 0.7 ? 1 : fq < 0.85 ? 1 - sm((fq - 0.7) / 0.15) : 0;
      platos.forEach((p, k) => { p.position.y = yPlato(k, cierre); }); hojas.forEach((h, k) => { h.position.set(fq > 0.85 ? (fq - 0.85) / 0.15 * 4 : 0, yPlato(k, cierre) + 0.055, 0); h.visible = tp > 15; });
      for (let i = 0; i < 24; i++) { dummy.position.set(0, 0.155 + i * 0.031, 0); dummy.rotation.set(0, (i % 2) * 0.02, 0); dummy.scale.setScalar(i < nT ? 1 : 0.0001); dummy.updateMatrix(); pilaT.setMatrixAt(i, dummy.matrix); } pilaT.instanceMatrix.needsUpdate = true;
      polvo.pintar(t, { origen: [0, 6, 0], caja: [60, 6, 20], vel: [0.05, 0.02, 0], disp: [0.05, 0.05, 0.05], g: 0, vidaA: 9, vidaB: 14, escala: 0.03, giro: 0.2 });
      ETQ.forEach((s, k) => s.visible = u > [0.02, 0.22, 0.3, 0.36, 0.42, 0.5, 0.56][k]);
      return { tp, BAL, etapa: tp < 6 ? 0 : tp < 11 ? 1 : tp < 14 ? 2 : tp < 20 ? 3 : 4 };
    }
    return { g, actualizar, BAL, X: { TX, TQ0, TQ1, SX, SIX, BBX, EX, PX } };
  };

  // ===================================================================== RCD
  TR.rcd = function (ctx) {
    const M = mats(), OM = OB.materiales(), g = new T.Group(); g.visible = false; ctx.escena.add(g); const dummy = new T.Object3D();
    // machacadora de mandíbulas: bastidor, mandíbula fija y móvil (excéntrica), volantes, tolva; cinta a criba y acopio
    const JX = 0, jaw = new T.Group(); jaw.position.set(JX, 0, 0); g.add(jaw);
    caja(2.6, 1.6, 2.4, M.amarillo, 0, 0.8, 0, jaw); caja(0.3, 2.2, 2.0, M.oscuro, 0.85, 2.3, 0, jaw); [-1, 1].forEach(s => caja(1.9, 2.2, 0.2, M.amarillo, 0, 2.3, s * 1.1, jaw));
    const movil = new T.Group(); movil.position.set(-0.5, 3.3, 0); jaw.add(movil); const mm = caja(0.32, 2.2, 1.9, M.acero, 0, -1.0, 0, movil); mm.rotation.z = -0.2;
    const volantes = [-1, 1].map(s => { const v = cil(0.75, 0.75, 0.18, M.oscuro, -0.5, 3.3, s * 1.35, jaw, 28); v.rotation.x = Math.PI / 2; caja(0.12, 1.3, 0.04, M.amarillo, 0, 0, 0.1 * s, v).rotation.x = Math.PI / 2; return v; });
    const tlv = tolva([1.0, 1.0], [2.2, 1.9], 1.4, mS(0xf2b705, { side: T.DoubleSide })); tlv.position.set(0.1, 3.4, 0); jaw.add(tlv);
    const cS = cinta([0.2, 0.5, 1.6], [6.5, 3.0, 3.6], 0.9, g);
    const criba = new T.Group(); criba.position.set(7.6, 2.4, 4.0); g.add(criba); const deck = caja(3, 0.12, 1.6, mS(0x3a3f45, { roughness: 0.6, metalness: 0.5 }), 0, 0, 0, criba); deck.rotation.z = -0.2; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.15, 2.4, 0.15, M.amarillo, a * 1.3, -1.2, b * 0.75, g).position.add(criba.position).sub(new T.Vector3(0, 0, 0)));
    // acopio de árido (cono que crece) y amasadora → placa i-Slab
    const acopio = new T.Mesh(new T.ConeGeometry(1, 1, 40, 4), mS(0xbcb4a6, { roughness: 1, map: OB.tex.tierra(4) })); acopio.position.set(11, 0, 4.2); acopio.castShadow = acopio.receiveShadow = true; g.add(acopio);
    const flAr = FX.flujo({ n: 900, puntos: [[0.2, 0.6, 1.6], [6.5, 3.1, 3.6]], vel: 1.6, ancho: 0.4, alto: 0.04, escala: 0.06, geo: new T.IcosahedronGeometry(0.5, 0), colores: OB.PALETA.rcd }); g.add(flAr);
    const caidaAr = FX.emisor({ n: 700, geo: new T.IcosahedronGeometry(0.5, 0), colores: OB.PALETA.rcd, semilla: 31 }); g.add(caidaAr);
    const finos = suave(FX.emisor({ n: 300, geo: new T.PlaneGeometry(1, 1), colores: ['#d9d2c4'], basico: true, aditivo: true, semilla: 32 }), 0xcfc7b8, 0.1); g.add(finos);
    const amas = new T.Group(); amas.position.set(6, 0, -5); g.add(amas); const tambor = new T.Group(); tambor.position.set(0, 2.2, 0); tambor.rotation.z = 0.35; amas.add(tambor); const tb = cil(1.0, 0.6, 3.2, mS(0xe8ecef, { roughness: 0.4, metalness: 0.4 }), 0, 0, 0, tambor, 24); tb.rotation.z = Math.PI / 2;
    for (let k = 0; k < 6; k++) { const r = new T.Mesh(new T.TorusGeometry(0.85, 0.04, 6, 30, Math.PI * 1.2), M.rojo); r.rotation.set(0, Math.PI / 2, k); r.position.x = -1.2 + k * 0.45; tambor.add(r); }
    caja(6.5, 0.9, 2.3, M.oscuro, 1.2, 0.9, 0, amas); caja(1.6, 2, 2.3, M.blanco, 3.9, 1.7, 0, amas); const canal = caja(1.6, 0.08, 0.4, M.inox, -2.3, 1.4, 0, amas); canal.rotation.z = 0.5;
    const molde = new T.Group(); molde.position.set(1.0, 0, -9.0); g.add(molde); [-1, 1].forEach(s => { caja(4.6, 0.3, 0.1, M.acero, 0, 0.15, s * 1.55, molde); caja(0.1, 0.3, 3.2, M.acero, s * 2.3, 0.15, 0, molde); }); caja(4.8, 0.05, 3.3, M.oscuro, 0, 0.0, 0, molde);
    const hormigon = caja(4.5, 1, 3.0, mS(0x9c978e, { roughness: 0.75, map: OB.tex.hormigon(2) }), 0, 0.03, 0, molde);
    const chorro = FX.emisor({ n: 400, geo: new T.IcosahedronGeometry(0.5, 0), colores: ['#8f8a82', '#7b766f'], semilla: 33 }); g.add(chorro);
    // física: volquete de cascotes a la tolva; los que bajan entre las mandíbulas se trituran
    const W = FIS.mundo({ dt: 1 / 60, iter: 3, friccion: 0.8 }); W.suelo(0);
    const hb = [-2.6, 4.9, 0], ang = (s) => sm(rango(s, 0.4, 2.6)) * 0.95, pose = (lx, ly, lz) => (s) => { const a = ang(s), q = [0, 0, -Math.sin(a / 2), Math.cos(a / 2)], o = FIS.qrot(q, [lx, ly, lz]); return { c: [hb[0] + o[0], hb[1] + o[1], hb[2] + o[2]], q }; };
    const DL = 3.2, DW = 2.0; W.caja({ h: [DL / 2, 0.08, DW / 2], pose: pose(-DL / 2, 0, 0) }); W.caja({ h: [DL / 2, 0.6, 0.08], pose: pose(-DL / 2, 0.6, DW / 2 + 0.08) }); W.caja({ h: [DL / 2, 0.6, 0.08], pose: pose(-DL / 2, 0.6, -DW / 2 - 0.08) }); W.caja({ h: [0.08, 0.7, DW / 2 + 0.1], pose: pose(-DL, 0.6, 0) });
    const aT = Math.atan2(1.2, 1.4); [[1, 0], [-1, 0]].forEach(([s]) => { const q = new T.Quaternion().setFromEuler(new T.Euler(0, 0, -s * aT)); W.caja({ h: [0.06, 0.95, 1.9], c: [0.1 + s * 1.65, 4.1, 0], q: [q.x, q.y, q.z, q.w] }); });
    [[1], [-1]].forEach(([s]) => { const q = new T.Quaternion().setFromEuler(new T.Euler(s * Math.atan2(0.9, 1.4), 0, 0)); W.caja({ h: [2.2, 0.95, 0.06], c: [0.1, 4.1, s * 1.5], q: [q.x, q.y, q.z, q.w] }); });
    W.caja({ h: [1.3, 0.8, 1.2], c: [0, 0.8, 0] });
    const RF = FX.rng(23); for (let i = 0; i < 46; i++) W.cuerpo({ tipo: 'c' + (i % 4), esferas: FIS.FORMAS.cascote, pos: [hb[0] - 0.4 - RF() * 2.4, hb[1] + 0.3 + Math.floor(i / 12) * 0.35, (RF() - 0.5) * 1.4], quat: [RF() - 0.5, RF() - 0.5, RF() - 0.5, 1], t0: 0 });
    W.consumo = (c) => c[1] < 3.0 && Math.abs(c[0]) < 1.0 && Math.abs(c[2]) < 1.0; W.reposo = (s) => s > 9;
    const HC = FIS.hornear(W, 10, 15);
    const monton = new T.Mesh(new T.ConeGeometry(4.5, 2.6, 36, 4), mS(0x8f8a82, { roughness: 1, map: OB.tex.hormigon(3) })); monton.position.set(-10, 1.3, 5); monton.castShadow = monton.receiveShadow = true; g.add(monton);
    const sobre = OB.instancias(OB.cascote(1), OM.hormigon, 260, OB.PALETA.rcd, 51); { const RR = FX.rng(9); for (let i = 0; i < 260; i++) { const a = RR() * 6.283, r = Math.sqrt(RR()) * 4.4, y = 2.6 * (1 - r / 4.5); dummy.position.set(-10 + Math.cos(a) * r, y + 0.05, 5 + Math.sin(a) * r); dummy.rotation.set(RR() * 6, RR() * 6, RR() * 6); dummy.scale.setScalar(0.8 + RR() * 0.8); dummy.updateMatrix(); sobre.setMatrixAt(i, dummy.matrix); } } g.add(sobre);
    const volq = new T.Group(); volq.position.set(...hb); g.add(volq); caja(DL, 0.16, DW, M.amarillo, -DL / 2, -0.08, 0, volq); [-1, 1].forEach(s => caja(DL, 1.2, 0.12, M.amarillo, -DL / 2, 0.6, s * (DW / 2 + 0.06), volq)); caja(0.12, 1.4, DW + 0.2, M.amarillo, -DL, 0.6, 0, volq);
    const dumper = new T.Group(); dumper.position.set(-4.4, 0, 0); g.add(dumper); caja(4.0, 1.0, 2.2, M.oscuro, 0, 1.0, 0, dumper); [-1.2, 1.2].forEach(x => [-1.1, 1.1].forEach(z => { const r = cil(0.7, 0.7, 0.5, M.goma, x, 0.7, z, dumper, 18); r.rotation.x = Math.PI / 2; }));
    caja(1.0, 3.4, 0.3, M.amarillo, 0.8, 2.6, 1.0, dumper); caja(1.0, 3.4, 0.3, M.amarillo, 0.8, 2.6, -1.0, dumper);
    const cas = [0, 1, 2, 3].map(v => { const idx = HC.cuerpos.map((c, i) => c.tipo === 'c' + v ? i : -1).filter(i => i >= 0); const im = OB.instancias(OB.cascote(v), OM.hormigon, idx.length, OB.PALETA.rcd, 40 + v); g.add(im); return { im, idx }; });
    function actualizar(u, t) {
      g.visible = true; const tr = u * 16; // segundos de capítulo
      const sim = Math.min(9.9, tr); volq.rotation.z = -ang(sim); cS.mover(t, 1.6);
      cas.forEach(S => { for (let j = 0; j < S.idx.length; j++) { const vis = FIS.pose(HC, S.idx[j], sim, dummy); dummy.scale.setScalar(vis ? 1 : 0.0001); dummy.updateMatrix(); S.im.setMatrixAt(j, dummy.matrix); } S.im.instanceMatrix.needsUpdate = true; });
      const exc = Math.sin(t * 2 * Math.PI * 4.5); movil.rotation.z = exc * 0.035; movil.position.y = 3.3 + exc * 0.02; volantes.forEach(v => v.rotation.y = t * 28);
      flAr.pintar(tr, { t0: 2.2 }); caidaAr.pintar(tr, { origen: [6.6, 3.0, 3.7], caja: [0.4, 0.1, 0.4], vel: [0.4, -0.3, 0], disp: [0.4, 0.2, 0.4], g: -9.81, vidaA: 0.5, vidaB: 0.8, t0: 4.6, tope: 0, escala: 0.06, giro: 4 });
      deck.position.y = Math.sin(t * 2 * Math.PI * 16) * 0.012; const ka = sm(rango(tr, 5, 15)); acopio.scale.set(0.3 + ka * 2.2, 0.15 + ka * 1.3, 0.3 + ka * 2.2); acopio.position.y = acopio.scale.y / 2;
      finos.pintar(tr, { origen: [0, 1.0, 0.5], caja: [1.5, 0.4, 1.5], vel: [0.2, 0.6, 0.1], disp: [0.5, 0.3, 0.5], g: 0.05, vidaA: 2.5, vidaB: 3.5, t0: 2.0, escala: 0.7, crece: 0.9, giro: 0.4 });
      tambor.rotation.x = t * 2.2; const kh = sm(rango(tr, 9.5, 15.5)); hormigon.scale.y = Math.max(0.001, kh * 0.18); hormigon.position.y = 0.03 + hormigon.scale.y / 2;
      chorro.pintar(tr, { origen: [3.0, 1.0, -7.4], caja: [0.2, 0.1, 0.2], vel: [-0.6, -0.4, -0.9], disp: [0.2, 0.2, 0.2], g: -9.81, vidaA: 0.5, vidaB: 0.6, t0: 9.5, t1: 15.4, tope: 0.05 + hormigon.scale.y, escala: 0.06, giro: 3 });
      return { tr };
    }
    return { g, actualizar };
  };
})(window);
