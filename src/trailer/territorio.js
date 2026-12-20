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
    { const S = 1100, seg = 150, geo = new T.PlaneGeometry(S, S, seg, seg); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new T.Color();
      const ruido = (x, z) => Math.sin(x * 0.011) * Math.cos(z * 0.013) * 0.5 + Math.sin(x * 0.027 + 1.3) * Math.sin(z * 0.021 + 0.4) * 0.3 + Math.sin(x * 0.061 + z * 0.047) * 0.15 + 0.35;
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z - 20), dr = Math.abs(x - rioX(z)); let h = sm((r - 165) / 170) * (ruido(x, z) * 55 + 8) * sm((dr - 12) / 40); h = Math.max(h, 0) - (dr < 9 ? (1 - dr / 9) * 2.2 : 0); P.setY(i, h - 0.06);
        const k = cl(h / 50); c.setRGB(...(h < 0 ? [0.32, 0.3, 0.26] : [lerp(0.33, 0.52, k), lerp(0.42, 0.47, k), lerp(0.24, 0.36, k)])); col.set([c.r, c.g, c.b], i * 3); }
      geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.98, map: OB.tex.cesped ? OB.tex.cesped(220) : null })); m.receiveShadow = true; g.add(m); }
    // río
    { const pts = []; for (let z = -560; z <= 560; z += 20) pts.push(new T.Vector3(rioX(z), 0.05, z)); const cur = new T.CatmullRomCurve3(pts), n = 220, pos = [], idx = [];
      for (let i = 0; i <= n; i++) { const p = cur.getPointAt(i / n), tg = cur.getTangentAt(i / n), nx = -tg.z, nz = tg.x; pos.push(p.x + nx * 8, 0.05, p.z + nz * 8, p.x - nx * 8, 0.05, p.z - nz * 8); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const agua = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0x23495a, roughness: 0.06, metalness: 0.45 })); agua.receiveShadow = true; g.add(agua); }
    // carreteras (cinta de asfalto con eje) y camiones por flujo
    const RUTAS = [[N.ciudad, [-60, 90], N.cgm], [N.cgm, [-120, -10], N.islab], [N.cgm, [-40, 42], [40, 42], N.plaex], [[40, 42], [80, -6], N.tablero], [N.eolico, [-58, -62], N.islab], [N.casas, [2, 42]], [N.islab, [-40, -40], [20, -36], N.tablero]].map(r => r.map(p => p.isVector3 ? new T.Vector3(p.x, 0.07, p.z) : new T.Vector3(p[0], 0.07, p[1])));
    const asf = K.mS(0xffffff, { roughness: 0.92, map: OB.tex.asfalto(60) }), raya = K.brillo(0xf2f2f2, 0.9);
    const curvas = RUTAS.map(pts => { const cur = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.2), L = cur.getLength(), n = Math.max(8, Math.round(L / 4)), pos = [], idx = [], ry = [];
      for (let i = 0; i <= n; i++) { const p = cur.getPointAt(i / n), tg = cur.getTangentAt(i / n), nx = -tg.z, nz = tg.x; pos.push(p.x + nx * 3.4, 0.07, p.z + nz * 3.4, p.x - nx * 3.4, 0.07, p.z - nz * 3.4); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const me = new T.Mesh(geo, asf); me.receiveShadow = true; g.add(me);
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
      const s = new T.Mesh(new T.PlaneGeometry(126, 96), K.mS(0xffffff, { map: tx, roughness: 0.85 })); s.rotation.x = -Math.PI / 2; s.position.set(2, 0.03, 0); s.receiveShadow = true; g.add(s);
      const borde = new T.Mesh(new T.RingGeometry(0, 1, 4), K.brillo(0xc6f432, 1.2)); borde.visible = false; g.add(borde); }
    // anillos marcadores bajo cada instalación (se leen desde la vista de conjunto)
    [['cgm', 54], ['tablero', 28], ['plaex', 26], ['islab', 30]].forEach(([k, r]) => { const p = N[k]; const m = new T.Mesh(new T.RingGeometry(r - 0.7, r, 120), new T.MeshBasicMaterial({ color: new T.Color(0.78, 0.96, 0.2).multiplyScalar(1.5), transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(p.x, 0.14, p.z); g.add(m); });
    // aves: bandadas que planean sobre el barrio
    const NA = 60, ave = (() => { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -0.5, 0, 0.9, -0.15, 0, 0, 0, 0, 0, -0.15, 0, 0, -0.5, 0, -0.9], 3)); geo.computeVertexNormals(); return geo; })();
    const aves = new T.InstancedMesh(ave, new T.MeshBasicMaterial({ color: 0x1b2026, side: T.DoubleSide }), NA); aves.frustumCulled = false; g.add(aves); const SA = new Float32Array(NA * 4); for (let i = 0; i < SA.length; i++) SA[i] = R();
    function pintar(u, t, noche) {
      g.visible = true;
      CAMS.forEach((c, i) => { const cur = curvas[c.r]; let s = (c.off + c.dir * t * c.v / cur.L) % 1; if (s < 0) s += 1; cur.getPointAt(s, fP); cur.getTangentAt(s, fT); if (c.dir < 0) fT.negate(); const a = Math.atan2(-fT.z, fT.x), side = 1.7 * c.dir, px = fP.x + fT.z * side, pz = fP.z - fT.x * side;
        dummy.rotation.set(0, a, 0); dummy.scale.setScalar(1); dummy.position.set(px + Math.cos(a) * 3.6, 1.6, pz - Math.sin(a) * 3.6); dummy.updateMatrix(); camC.setMatrixAt(i, dummy.matrix);
        dummy.position.set(px - Math.cos(a) * 1.4, 1.9, pz + Math.sin(a) * 1.4); dummy.updateMatrix(); camB.setMatrixAt(i, dummy.matrix); dummy.position.set(px + Math.cos(a) * 0.6, 0.6, pz - Math.sin(a) * 0.6); dummy.updateMatrix(); camR.setMatrixAt(i, dummy.matrix); });
      camC.instanceMatrix.needsUpdate = camB.instanceMatrix.needsUpdate = camR.instanceMatrix.needsUpdate = true;
      focos.material.color.setRGB(1, 0.85, 0.6).multiplyScalar(0.15 + noche * 3.2);
      for (let i = 0; i < NA; i++) { const o = i * 4, bandada = i % 3, cx = [-30, 40, 0][bandada], cz = [10, -20, 60][bandada], rr = 26 + SA[o] * 10, a = t * (0.18 + SA[o + 1] * 0.05) * (bandada === 1 ? -1 : 1) + SA[o + 2] * 0.9, y = 34 + SA[o + 3] * 8 + Math.sin(t * 0.4 + i) * 1.5;
        dummy.position.set(cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr); dummy.rotation.set(0, -a + (bandada === 1 ? Math.PI : 0), Math.sin(t * 6 + i) * 0.5); dummy.scale.setScalar(1.6); dummy.updateMatrix(); aves.setMatrixAt(i, dummy.matrix); }
      aves.instanceMatrix.needsUpdate = true;
    }
    return { g, pintar };
  };
})(window);
