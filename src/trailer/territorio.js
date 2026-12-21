/* D-constructiOn · tráiler · entorno del territorio circular (CC 3.7).
   · Maquetas horneadas: cada instalación (centro de gestión y fábricas) se funde, una vez, en una malla por material con su
     transformación ya aplicada (de miles de llamadas de dibujo a unas decenas); las instancias pequeñas se expanden.
   · Entorno: relieve que rodea la llanura (colinas por ruido, valle del río), río con puentes, carreteras entre los nodos
     con camiones que circulan por flujo de material, farolas que se encienden al anochecer, suelo iPath del barrio
     (módulos de 1,5 m con junta y canto de plancha reciclada) y bandadas de aves. Todo función pura del tiempo. */
(function (root) {
  'use strict';
  const T = root.THREE, TR = root.TRAILER, FX = TR.fx, OB = TR.obj, K = TR.kit;
  const { cl, sm, lerp } = K;

  // ---------- horneado de maqueta ----------
  TR.hornearMaqueta = function (Mo, op = {}) {
    const raiz = Mo.g, fuentes = []; raiz.updateMatrixWorld(true); const inv = new T.Matrix4().copy(raiz.matrixWorld).invert(), grupos = new Map(), out = new T.Group(), m4 = new T.Matrix4(), tmp = new T.Matrix4();
    const add = (geo, mat, mw) => { if (!mat || Array.isArray(mat) || mat.onBeforeCompile !== T.Material.prototype.onBeforeCompile) return; /* solo materiales sin sombreador propio */ let g2 = geo.index ? geo.toNonIndexed() : geo.clone();
      const keep = { position: g2.attributes.position, normal: g2.attributes.normal, uv: g2.attributes.uv }; const n = keep.position.count; const ng = new T.BufferGeometry(); ng.setAttribute('position', keep.position.clone());
      if (keep.normal) ng.setAttribute('normal', keep.normal.clone()); else { ng.computeVertexNormals(); }
      ng.setAttribute('uv', keep.uv ? keep.uv.clone() : new T.BufferAttribute(new Float32Array(n * 2), 2)); ng.applyMatrix4(mw);
      const k = mat.uuid; if (!grupos.has(k)) grupos.set(k, { mat, geos: [], n: 0 }); const G = grupos.get(k); G.geos.push(ng); G.n += n; };
    raiz.traverse(o => { if (!o.visible) return; let p = o; while (p && p !== raiz) { if (!p.visible) return; p = p.parent; }
      if (o.isLineSegments || o.isSprite || o.isPoints || o.frustumCulled === false) return;
      if (o.isInstancedMesh) { if (op.sinInstancias) return; const pc = o.geometry.attributes.position.count; if (pc * o.count > 60000) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, tmp); const e = tmp.elements; if (Math.abs(e[0]) + Math.abs(e[5]) + Math.abs(e[10]) < 0.01) continue; m4.multiplyMatrices(inv, o.matrixWorld).multiply(tmp); add(o.geometry, o.material, m4); } return; }
      if (o.isMesh && o.geometry && o.geometry.attributes.position) { m4.multiplyMatrices(inv, o.matrixWorld); add(o.geometry, o.material, m4); fuentes.push(o); } });
    grupos.forEach(G => { if (!G.geos.length) return; const geo = T.mergeGeometries(G.geos, false); if (!geo) return; geo.computeBoundingSphere(); const me = new T.Mesh(geo, G.mat); me.castShadow = false; me.receiveShadow = true; out.add(me); });
    out.userData.llamadas = out.children.length; out.userData.fuentes = fuentes; return out;
  };

  // ---------- entorno ----------
  TR.territorio = function (ctx) {
    const g = new T.Group(); g.visible = false; ctx.escena.add(g); const Mt = K.mats(), dummy = new T.Object3D(), N = ctx.NODOS;
    const rioX = (z) => 52 + Math.sin(z / 70) * 16 + Math.sin(z / 23) * 4;
    // relieve: colinas que rodean la llanura, valle del río
    const ruido = (x, z) => Math.sin(x * 0.011) * Math.cos(z * 0.013) * 0.5 + Math.sin(x * 0.027 + 1.3) * Math.sin(z * 0.021 + 0.4) * 0.3 + Math.sin(x * 0.061 + z * 0.047) * 0.15 + 0.35;
    const altura = (x, z) => { const r = Math.hypot(x, z - 20), dr = Math.abs(x - rioX(z)); let h = sm((r - 165) / 170) * (ruido(x, z) * 55 + 8) * sm((dr - 12) / 40); return Math.max(h, 0) - (dr < 9 ? (1 - dr / 9) * 2.2 : 0); };
    { const S = 1100, seg = 150, geo = new T.PlaneGeometry(S, S, seg, seg); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new T.Color();
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); const h = altura(x, z); P.setY(i, h - 0.06);
        const k = cl(h / 50); c.setRGB(...(h < 0 ? [0.32, 0.3, 0.26] : [lerp(0.33, 0.52, k), lerp(0.42, 0.47, k), lerp(0.24, 0.36, k)])); col.set([c.r, c.g, c.b], i * 3); }
      geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.98, map: OB.tex.cesped ? OB.tex.cesped(220) : null })); m.receiveShadow = true; g.add(m); }
    // río
    { const pts = []; for (let z = -560; z <= 560; z += 20) pts.push(new T.Vector3(rioX(z), 0.05, z)); const cur = new T.CatmullRomCurve3(pts), n = 220, pos = [], idx = [];
      for (let i = 0; i <= n; i++) { const p = cur.getPointAt(i / n), tg = cur.getTangentAt(i / n), nx = -tg.z, nz = tg.x; pos.push(p.x + nx * 8, 0.05, p.z + nz * 8, p.x - nx * 8, 0.05, p.z - nz * 8); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const agua = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0x23495a, roughness: 0.06, metalness: 0.45 })); agua.receiveShadow = true; g.add(agua); }
    // carreteras (cinta de asfalto con eje) y camiones por flujo
    const H = N.cgm, RUTAS = [[[-104, 128], [-135, 98], [H.x + 15, H.z + 18], [H.x + 10, H.z + 8]], [N.eolico, [-60, -50], [N.plaex.x + 32, N.plaex.z - 6]], [[N.islab.x + 25, N.islab.z + 13], [-66, 46], [-60, 22]], [[N.plaex.x + 32, N.plaex.z - 6], [-64, -12], [-59, -10]], [[2, 52], [0, 90], [-8, 122]], [[N.tablero.x + 19, N.tablero.z + 7], [-130, -30], [-60, -80], N.eolico]] /* CC 4.3: de borde a borde de parcela; ninguna entra en una nave ni cruza las casas del barrio */.map(r => r.map(p => p.isVector3 ? new T.Vector3(p.x, 0.07, p.z) : new T.Vector3(p[0], 0.07, p[1])));
    const asf = K.mS(0xffffff, { roughness: 0.92, map: OB.tex.asfalto(60) }), raya = K.brillo(0xf2f2f2, 0.9);
    const curvas = RUTAS.map(pts => { const cur = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.2), L = cur.getLength(), n = Math.max(8, Math.round(L / 4)), pos = [], idx = [], ry = [];
      for (let i = 0; i <= n; i++) { const p = cur.getPointAt(i / n), tg = cur.getTangentAt(i / n), nx = -tg.z, nz = tg.x; pos.push(p.x + nx * 3.4, 0.07, p.z + nz * 3.4, p.x - nx * 3.4, 0.07, p.z - nz * 3.4); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); { const nr = geo.attributes.normal; for (let i = 0; i < nr.count; i++) nr.setXYZ(i, 0, 1, 0); } const me = new T.Mesh(geo, asf); me.material.side = T.DoubleSide; /* normales hacia arriba en cualquier sentido de trazado */ me.receiveShadow = true; g.add(me);
      cur.L = L; return cur; });
    // puentes donde una carretera cruza el río
    curvas.forEach(cur => { for (let i = 0; i < 200; i++) { const p = cur.getPointAt(i / 200), q = cur.getPointAt((i + 1) / 200); if ((p.x - rioX(p.z)) * (q.x - rioX(q.z)) < 0) { const tg = cur.getTangentAt(i / 200), a = Math.atan2(-tg.z, tg.x), b = new T.Group(); b.position.set(p.x, 0, p.z); b.rotation.y = a; g.add(b);
      K.caja(24, 0.5, 8, Mt.hormigon, 0, 0.3, 0, b); [-1, 1].forEach(s => { K.caja(24, 0.9, 0.25, Mt.hormigon, 0, 0.95, s * 3.9, b); }); [-7, 7].forEach(x => K.caja(1.2, 2, 6, Mt.hormigon, x, -0.8, 0, b)); break; } } });
    const NC = 22, camC = new T.InstancedMesh(new T.BoxGeometry(2.2, 2.6, 2.4), K.mS(0xffffff, { roughness: 0.4, metalness: 0.3 }), NC), camB = new T.InstancedMesh(new T.BoxGeometry(7, 2.8, 2.5), K.mS(0xffffff, { roughness: 0.6 }), NC), camR = new T.InstancedMesh(new T.BoxGeometry(9.2, 0.9, 2.3), Mt.oscuro, NC);
    camC.castShadow = camB.castShadow = true; [camC, camB, camR].forEach(m => { m.frustumCulled = false; g.add(m); });
    const FLU = ['#56DCE6', '#E8894A', '#B79CF2', '#c6f432'], R = FX.rng(55), CAMS = []; { const c = new T.Color(); for (let i = 0; i < NC; i++) { const r = i % curvas.length; CAMS.push({ r, off: 0, v: 11, dir: Math.floor(i / curvas.length) % 2 ? 1 : -1 }); camB.setColorAt(i, c.set(FLU[(r + i) % FLU.length]).lerp(new T.Color(0xffffff), 0.35)); camC.setColorAt(i, c.set(0xe8ecef)); } }
    { const grupos = {}; CAMS.forEach(c => { const k = c.r + ':' + c.dir; (grupos[k] = grupos[k] || []).push(c); }); Object.values(grupos).forEach(G => G.forEach((c, j) => { c.off = j / G.length + 0.07 * (c.dir > 0 ? 1 : 0.5); })); } // mismo carril: misma velocidad y separación fija
    const fP = new T.Vector3(), fT = new T.Vector3();
    // farolas a lo largo de las carreteras
    const fa = []; curvas.forEach(cur => { const n = Math.floor(cur.L / 26); for (let i = 0; i <= n; i++) { const p = cur.getPointAt(i / Math.max(1, n)), tg = cur.getTangentAt(i / Math.max(1, n)); fa.push([p.x - tg.z * 4.6, p.z + tg.x * 4.6]); } });
    const postes = new T.InstancedMesh(new T.CylinderGeometry(0.08, 0.12, 7, 6), Mt.gris, fa.length), focos = new T.InstancedMesh(new T.SphereGeometry(0.35, 8, 6), new T.MeshBasicMaterial({ color: new T.Color(1, 0.85, 0.6), toneMapped: false }), fa.length);
    fa.forEach(([x, z], i) => { dummy.position.set(x, 3.5, z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); postes.setMatrixAt(i, dummy.matrix); dummy.position.y = 7.1; dummy.updateMatrix(); focos.setMatrixAt(i, dummy.matrix); }); g.add(postes, focos);
    // suelo iPath del barrio: módulos de 1,5 m con junta y canto de plancha
    { const tx = K.texIPath().clone(); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(126 / 3, 96 / 1.5); tx.needsUpdate = true;
      const s = new T.Mesh(new T.PlaneGeometry(126, 96), K.mS(0xffffff, { map: tx, roughness: 0.85 })); s.rotation.x = -Math.PI / 2; s.position.set(2, 0.12, 0); s.receiveShadow = true; g.add(s);
      const borde = new T.Mesh(new T.RingGeometry(0, 1, 4), K.brillo(0xc6f432, 1.2)); borde.visible = false; g.add(borde); }
    // ---------- paisaje continuo: campos en mosaico, bosques en las colinas, aldeas, más aerogeneradores ----------
    const R3 = FX.rng(808), cerca = [];
    curvas.forEach(cur => { for (let i = 0; i <= 60; i++) cerca.push(cur.getPointAt(i / 60)); });
    const libre = (x, z, m) => { if (Math.abs(x - 2) < 70 + m && Math.abs(z) < 54 + m) return false; if (x > -110 - m && x < 110 + m && z > 125 - m && z < 220 + m) return false; if (Math.abs(x - rioX(z)) < 14 + m) return false;
      for (const k of ['cgm', 'tablero', 'plaex', 'islab']) { const p = N[k], rr = k === 'cgm' ? 75 : 50; if (Math.hypot(x - p.x, z - p.z) < rr + m) return false; } for (const q of cerca) if (Math.hypot(x - q.x, z - q.z) < 9 + m) return false; return true; };
    { const surco = FX.canvas('surcos', 128, (x, n) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, n, n); for (let y = 0; y < n; y += 8) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, y, n, 3); } }, 1).clone(); surco.wrapS = surco.wrapT = T.RepeatWrapping; surco.repeat.set(6, 6); surco.needsUpdate = true;
      const CAMPO = ['#8d9a4a', '#a7a05a', '#c2b06a', '#6f8a3e', '#9c7f52', '#7d9a52', '#b9a35e', '#5f7a3a'], lista = [];
      for (let x = -420; x <= 420; x += 38) for (let z = -400; z <= 430; z += 38) { const jx = x, jz = z, r = Math.hypot(jx, jz - 20); if (r > 430 || !libre(jx, jz, 16)) continue; const h = altura(jx, jz); if (h > 22) continue; lista.push([jx, h, jz]); }
      const campos = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), K.mS(0xffffff, { map: surco, roughness: 0.97 }), lista.length);
      lista.forEach(([x, h, z], i) => { dummy.position.set(x, h + 0.14, z); dummy.rotation.set(0, R3() < 0.5 ? 0 : Math.PI / 2, 0); dummy.scale.set(36.6, 1, 36.6); /* mosaico: lindes finas entre parcelas */ dummy.updateMatrix(); campos.setMatrixAt(i, dummy.matrix); campos.setColorAt(i, new T.Color(CAMPO[Math.floor(R3() * CAMPO.length)])); });
      campos.receiveShadow = true; g.add(campos); }
    { const NT = 1600, tron = new T.InstancedMesh(new T.CylinderGeometry(0.25, 0.4, 3, 5).translate(0, 1.5, 0), K.mS(0x4a3a2c), NT), copa = new T.InstancedMesh(new T.IcosahedronGeometry(2.4, 1).translate(0, 4.6, 0), K.mS(0xffffff, { roughness: 0.9, flatShading: true }), NT); let n = 0, intentos = 0;
      while (n < NT && intentos++ < 30000) { const a = R3() * 6.283, r = 150 + Math.sqrt(R3()) * 280, x = Math.cos(a) * r, z = Math.sin(a) * r + 20; if (!libre(x, z, 4)) continue; const h = altura(x, z); if (h < 2 && R3() < 0.75) continue; const sc = 0.7 + R3() * 0.9;
        dummy.position.set(x, h - 0.2, z); dummy.rotation.set(0, R3() * 6, 0); dummy.scale.set(sc, sc * (0.9 + R3() * 0.5), sc); dummy.updateMatrix(); tron.setMatrixAt(n, dummy.matrix); copa.setMatrixAt(n, dummy.matrix); copa.setColorAt(n, new T.Color().setHSL(0.24 + R3() * 0.08, 0.42, 0.2 + R3() * 0.12)); n++; }
      tron.count = copa.count = n; copa.castShadow = true; g.add(tron, copa); }
    { const NC2 = 150, cuerpo = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), K.mS(0xffffff, { roughness: 0.85 }), NC2), techo = new T.InstancedMesh(new T.ConeGeometry(0.75, 0.6, 4).rotateY(Math.PI / 4).translate(0, 0.3, 0), K.mS(0xffffff, { roughness: 0.8 }), NC2); let n = 0;
      const aldeas = [[-200, 60], [-180, -120], [170, 110], [210, -140], [-60, -170], [60, 180], [250, 20], [-260, -20]];
      aldeas.forEach(([ax, az]) => { for (let k = 0; k < 19 && n < NC2; k++) { const x = ax + (R3() - 0.5) * 60, z = az + (R3() - 0.5) * 50; if (!libre(x, z, 2)) continue; const h = altura(x, z), w = 7 + R3() * 5, d = 6 + R3() * 4, al = 3 + Math.floor(R3() * 2) * 3, rot = Math.floor(R3() * 4) * Math.PI / 2 + (R3() - 0.5) * 0.2;
        dummy.position.set(x, h, z); dummy.rotation.set(0, rot, 0); dummy.scale.set(w, al, d); dummy.updateMatrix(); cuerpo.setMatrixAt(n, dummy.matrix); cuerpo.setColorAt(n, new T.Color().setHSL(0.08 + R3() * 0.05, 0.25, 0.75 + R3() * 0.15));
        dummy.position.set(x, h + al, z); dummy.scale.set(w * 0.98, 2.2, d * 0.98); dummy.updateMatrix(); techo.setMatrixAt(n, dummy.matrix); techo.setColorAt(n, new T.Color().setHSL(0.03, 0.55, 0.36 + R3() * 0.1)); n++; } });
      cuerpo.count = techo.count = n; cuerpo.castShadow = techo.castShadow = true; cuerpo.receiveShadow = true; g.add(cuerpo, techo); }
    const molinos = [[-150, -150], [-100, -190], [40, -200], [110, -170], [190, -90], [-230, -80]].map(([x, z], i) => { const a = new T.Group(), h = altura(x, z); a.position.set(x, h - 0.5, z); K.cil(1.0, 1.6, 52, K.mS(0xe9ecef, { roughness: 0.5 }), 0, 26, 0, a, 14); K.caja(5, 2.6, 2.6, K.mS(0xe9ecef), 0, 52, 1, a); const rotor = new T.Group(); rotor.position.set(0, 52, 2.6); a.add(rotor);
      for (let k = 0; k < 3; k++) { const p = K.caja(1.6, 27, 0.35, K.mS(0xf2f4f6, { roughness: 0.4 }), 0, 13.5, 0, null); const hh = new T.Group(); hh.rotation.z = k * 2.094; hh.add(p); rotor.add(hh); } a.rotation.y = 0.6; g.add(a); return { rotor, fase: i }; });
    // ---------- parcelas de las instalaciones: patio, vallado, aparcamiento y cinturón de árboles (no son islas) ----------
    const sitios = []; const cemento = K.mS(0xbab4a8, { roughness: 0.9, map: OB.tex.hormigon(30) });
    // CC 4.3 · puertas en el vallado donde entra una carretera; árboles y coches del patio fuera del paso de los camiones
    const enRuta = (x, z, m) => cerca.some(q => Math.hypot(x - q.x, z - q.z) < m), segRuta = (a, b, c, d, m) => cerca.some(q => { const vx = c - a, vz = d - b, L2 = vx * vx + vz * vz || 1, f = cl(((q.x - a) * vx + (q.z - b) * vz) / L2); return Math.hypot(q.x - a - vx * f, q.z - b - vz * f) < m; });
    const sitio = (box) => { const x0 = box.min.x - 8, x1 = box.max.x + 8, z0 = box.min.z - 8, z1 = box.max.z + 8, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, L = x1 - x0, W = z1 - z0;
      const patio = new T.Mesh(new T.PlaneGeometry(L, W).rotateX(-Math.PI / 2), cemento); patio.position.set(cx, 0.08 + sitios.length * 0.016, cz); /* CC 4.4: patios que se solapan, a cotas distintas (1,6 cm: sobre la carretera, 0,07, y bajo las maquetas) */ patio.receiveShadow = true; g.add(patio);
      const per = 2 * (L + W), np = Math.floor(per / 4), postes = new T.InstancedMesh(new T.BoxGeometry(0.12, 2.0, 0.12).translate(0, 1, 0), K.mS(0x6b7178, { metalness: 0.6, roughness: 0.4 }), np), malla = []; let k = 0;
      const borde = (s2) => { if (s2 < L) return [x0 + s2, z0]; s2 -= L; if (s2 < W) return [x1, z0 + s2]; s2 -= W; if (s2 < L) return [x1 - s2, z1]; s2 -= L; return [x0, z1 - s2]; };
      for (let i = 0; i < np; i++) { const [x, z] = borde(i * 4); dummy.position.set(x, 0, z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(enRuta(x, z, 5.5) ? 0.0001 : 1); dummy.updateMatrix(); postes.setMatrixAt(k++, dummy.matrix); } g.add(postes);
      [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]].forEach(([a, b, c, d], i) => { if (i === 2 || segRuta(a, b, c, d, 5.5)) return; const m = new T.Mesh(new T.PlaneGeometry(Math.hypot(c - a, d - b), 1.8), K.mats().malla); m.position.set((a + c) / 2, 1.0, (b + d) / 2); m.rotation.y = -Math.atan2(d - b, c - a); g.add(m); });
      const nA = Math.floor(per / 9), arb = new T.InstancedMesh(new T.IcosahedronGeometry(2.2, 1).translate(0, 4, 0), K.mS(0xffffff, { roughness: 0.9, flatShading: true }), nA); let n2 = 0;
      for (let i = 0; i < nA; i++) { const s2 = i * 9 + 4, [x, z] = borde(s2); const ox = x === x0 ? -4 : x === x1 ? 4 : 0, oz = z === z0 ? -4 : z === z1 ? 4 : 0; if (Math.abs(oz) > 0 && z === z1 && Math.abs(x - cx) < 14) continue; if (enRuta(x + ox, z + oz, 7)) continue; dummy.position.set(x + ox, 0, z + oz); dummy.rotation.set(0, i, 0); const sc = 0.8 + R3() * 0.6; dummy.scale.set(sc, sc, sc); dummy.updateMatrix(); arb.setMatrixAt(n2, dummy.matrix); arb.setColorAt(n2++, new T.Color().setHSL(0.26 + R3() * 0.06, 0.4, 0.22 + R3() * 0.1)); }
      arb.count = n2; arb.castShadow = true; g.add(arb);
      const coches = new T.InstancedMesh(new T.BoxGeometry(4.2, 1.4, 1.9).translate(0, 0.7, 0), K.mS(0xffffff, { roughness: 0.35, metalness: 0.5 }), 14); for (let i = 0; i < 14; i++) { dummy.position.set(x0 + 6 + (i % 7) * 2.6, 0.06, z1 - 4 - Math.floor(i / 7) * 5.5); dummy.rotation.set(0, Math.PI / 2, 0); dummy.scale.setScalar(enRuta(dummy.position.x, dummy.position.z, 5) ? 0.0001 : 1); dummy.updateMatrix(); coches.setMatrixAt(i, dummy.matrix); coches.setColorAt(i, new T.Color().setHSL(R3(), 0.3, 0.3 + R3() * 0.5)); } g.add(coches);
      sitios.push(patio); };
    // aves: bandadas que planean sobre el barrio
    const NA = 60, ave = (() => { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -0.5, 0, 0.9, -0.15, 0, 0, 0, 0, 0, -0.15, 0, 0, -0.5, 0, -0.9], 3)); geo.computeVertexNormals(); return geo; })();
    const aves = new T.InstancedMesh(ave, new T.MeshBasicMaterial({ color: 0x1b2026, side: T.DoubleSide }), NA); aves.frustumCulled = false; g.add(aves); const SA = new Float32Array(NA * 4); for (let i = 0; i < SA.length; i++) SA[i] = R();
    function pintar(u, t, noche) {
      g.visible = true;
      CAMS.forEach((c, i) => { const cur = curvas[c.r]; let s = (c.off + c.dir * t * c.v / cur.L) % 1; if (s < 0) s += 1; const dentro = s > 0.025 && s < 0.975; /* en los extremos entra en la parcela: no se ve el salto al reiniciar */ cur.getPointAt(s, fP); cur.getTangentAt(s, fT); if (c.dir < 0) fT.negate(); const a = Math.atan2(-fT.z, fT.x), side = 1.7 * c.dir, px = fP.x + fT.z * side, pz = fP.z - fT.x * side;
        dummy.rotation.set(0, a, 0); dummy.scale.setScalar(dentro ? 1 : 0.0001); dummy.position.set(px + Math.cos(a) * 3.6, 1.6, pz - Math.sin(a) * 3.6); dummy.updateMatrix(); camC.setMatrixAt(i, dummy.matrix);
        dummy.position.set(px - Math.cos(a) * 1.4, 1.9, pz + Math.sin(a) * 1.4); dummy.updateMatrix(); camB.setMatrixAt(i, dummy.matrix); dummy.position.set(px + Math.cos(a) * 0.6, 0.6, pz - Math.sin(a) * 0.6); dummy.updateMatrix(); camR.setMatrixAt(i, dummy.matrix); });
      camC.instanceMatrix.needsUpdate = camB.instanceMatrix.needsUpdate = camR.instanceMatrix.needsUpdate = true;
      focos.material.color.setRGB(1, 0.85, 0.6).multiplyScalar(0.15 + noche * 3.2);
      for (let i = 0; i < NA; i++) { const o = i * 4, bandada = i % 3, cx = [-30, 40, 0][bandada], cz = [10, -20, 60][bandada], rr = 26 + SA[o] * 10, a = t * (0.18 + SA[o + 1] * 0.05) * (bandada === 1 ? -1 : 1) + SA[o + 2] * 0.9, y = 34 + SA[o + 3] * 8 + Math.sin(t * 0.4 + i) * 1.5;
        dummy.position.set(cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr); dummy.rotation.set(0, -a + (bandada === 1 ? Math.PI : 0), Math.sin(t * 6 + i) * 0.5); dummy.scale.setScalar(1.6); dummy.updateMatrix(); aves.setMatrixAt(i, dummy.matrix); }
      aves.instanceMatrix.needsUpdate = true; molinos.forEach(m => { m.rotor.rotation.z = t * 0.8 + m.fase; });
    }
    return { g, pintar, sitio, altura, camiones: camB, ruta: cerca }; // camiones: diagnóstico; ruta: puntos de las carreteras (para no plantar árboles encima)
  };
})(window);
