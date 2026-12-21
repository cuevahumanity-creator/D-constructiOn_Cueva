/* D-constructiOn · tráiler · «la casa en residuo» y «de cosas a casa» (CC 3.7: montones por lluvia de objetos).
   Escala real: el plástico que desvía la casa Natura traducida (balance D-con del núcleo) convertido en objetos cotidianos
   con masas unitarias declaradas ◇, primero esparcidos por el paisaje (todas las sillas, una a una, instanciadas) y luego
   en volumen aparente (montones de botellas y de vasos desechables de forma natural, balas prensadas apiladas) junto a la casa.
   Después, la transformación: los objetos giran en remolino, se trituran en escamas y las escamas construyen la casa. */
(function (root) {
  'use strict';
  const T = root.THREE, TR = root.TRAILER, FX = TR.fx, OB = TR.obj;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t, rango = (u, a, b) => cl((u - a) / (b - a));
  const TALUD = 32 * Math.PI / 180; // ángulo de reposo de un montón suelto ◇

  TR.escala = function (ctx) {
    const { escena, D } = ctx, M = OB.materiales(), g = new T.Group(); g.visible = false; escena.add(g);
    const R = FX.rng(2024), dummy = new T.Object3D(), q = new T.Quaternion(), e = new T.Euler();
    const kg = D.bal.plastico, U = OB.UNIDAD, DEN = OB.DENSIDAD;
    const b = D.box, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, rCasa = Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2;
    g.position.set(cx, 0, cz); const yT = D.casa.yTerreno != null ? D.casa.yTerreno : -0.18;
    const cifras = { kg, sillas: kg * 1000 / U.silla.g, botellas: kg * 1000 / U.botella.g, vasos: kg * 1000 / U.vaso.g, vBot: kg / DEN.botella, vVas: kg / DEN.vaso, vBala: kg / DEN.bala, masaBala: 1.1 * 0.75 * 0.95 * DEN.bala };
    cifras.balas = Math.ceil(kg / cifras.masaBala);

    // ---------- 1 · sillas esparcidas (todas) ----------
    const nS = Math.round(cifras.sillas), RS = Math.sqrt((nS * 0.32 / 0.22) / Math.PI + (rCasa + 4) ** 2); // ~22 % del suelo cubierto
    const posS = new Float32Array(nS * 8); // x, z, ry, pose, t, h0, spin, —
    for (let i = 0; i < nS; i++) { let x, z; do { const r = Math.sqrt(lerp((rCasa + 3) ** 2, RS * RS, R())), a = R() * Math.PI * 2; x = Math.cos(a) * r; z = Math.sin(a) * r; } while (Math.abs(x) < (b.max.x - b.min.x) / 2 + 2 && Math.abs(z) < (b.max.z - b.min.z) / 2 + 2);
      posS.set([x, z, R() * Math.PI * 2, R() < 0.55 ? 0 : R() < 0.5 ? 1 : 2, Math.hypot(x, z) / RS * 0.75 + R() * 0.2, 8 + R() * 14, R() * 6, 0], i * 8); }
    const cerca = [], lejos = []; for (let i = 0; i < nS; i++) (Math.hypot(posS[i * 8], posS[i * 8 + 1]) < 34 ? cerca : lejos).push(i);
    const sillasC = OB.instancias(OB.silla(true), M.pp, cerca.length, OB.PALETA.silla, 3), sillasL = OB.instancias(OB.silla(false), M.pp, lejos.length, OB.PALETA.silla, 4); sillasL.castShadow = false;
    g.add(sillasC, sillasL);
    const POSE = [[0, 0, 0, 0], [-Math.PI / 2 + 0.18, 0, 0, 0.235], [0, 0, Math.PI / 2 - 0.1, 0.25]]; // de pie, de espaldas, de lado (rot x, y, z, altura)
    let sillasK = -1;
    function sillas(k) { // k: 0 → caen, 1 → en el suelo
      if (Math.abs(k - sillasK) < 1e-4) return; sillasK = k;
      [[sillasC, cerca], [sillasL, lejos]].forEach(([im, L]) => { for (let j = 0; j < L.length; j++) { const i = L[j], o = i * 8, P = POSE[posS[o + 3]], kk = sm(rango(k, posS[o + 4] * 0.8, posS[o + 4] * 0.8 + 0.2)), fall = 1 - kk;
        dummy.position.set(posS[o], yT + P[3] + fall * fall * posS[o + 5], posS[o + 1]); e.set(P[0] + fall * posS[o + 6], posS[o + 2] + fall * 2, P[2] + fall * posS[o + 6] * 0.5, 'YXZ'); dummy.rotation.copy(e);
        dummy.scale.setScalar(kk > 0 || k > 0 ? 1 : 0.0001); dummy.updateMatrix(); im.setMatrixAt(j, dummy.matrix); } im.instanceMatrix.needsUpdate = true; });
    }
    function hundirSillas(k) { sillasC.position.y = sillasL.position.y = -k * 1.2; sillasC.visible = sillasL.visible = k < 0.999; }

    // ---------- 2 · montones con talud (botellas y vasos) ----------
    const tan = Math.tan(TALUD), radioMonton = (V) => Math.cbrt(3 * V / (Math.PI * tan));
    function monton(V, xC, zC, geo, mat, pal, nSup, colorInt, semilla) {
      const r = radioMonton(V), h = r * tan, gm = new T.Group(); gm.position.set(xC, yT, zC); g.add(gm);
      // núcleo: cono con perfil irregular (ruido) y textura del material compactado
      const perfil = []; for (let k = 0; k <= 16; k++) { const s = k / 16; perfil.push(new T.Vector2(r * (1 - s) + 0.001, h * s * (1 + 0.04 * Math.sin(s * 9)))); }
      const nuc = new T.Mesh(new T.LatheGeometry(perfil, 48), new T.MeshStandardMaterial({ color: colorInt, roughness: 0.8, map: OB.tex.bala(), metalness: 0 })); nuc.material.map = nuc.material.map.clone(); nuc.material.map.repeat.set(6, 3); nuc.material.map.needsUpdate = true;
      nuc.receiveShadow = true; nuc.castShadow = true; gm.add(nuc);
      // superficie: objetos tumbados sobre el talud (cada uno es uno real; debajo hay millones más)
      const im = OB.instancias(geo, mat, nSup, pal, semilla), RR = FX.rng(semilla * 13), n0 = new T.Vector3(), up = new T.Vector3(0, 1, 0), m4 = new T.Matrix4();
      for (let i = 0; i < nSup; i++) { const a = RR() * Math.PI * 2, s = Math.sqrt(RR()), rr = r * s, y = (r - rr) * tan + 0.04;
        n0.set(Math.cos(a) * Math.sin(TALUD), Math.cos(TALUD), Math.sin(a) * Math.sin(TALUD)); q.setFromUnitVectors(up, n0);
        const tumb = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2 * (RR() < 0.8 ? 1 : 0), RR() * 6.28, RR() * 0.6)); q.multiply(tumb);
        dummy.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); dummy.quaternion.copy(q); dummy.scale.setScalar(1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }
      im.instanceMatrix.needsUpdate = true; im.castShadow = false; gm.add(im);
      gm.userData = { r, h, nuc, im }; return gm;
    }
    const geoBot = OB.botella(), geoVas = OB.vaso();
    // CC 3.7: los montones se forman por lluvia real (K.montonLluvia): cada objeto cae, toca el talud y se queda; los primeros
    // quedan enterrados. Mismo volumen aparente y mismo talud que antes.
    // CC 4.0: forma natural (lóbulos de vertido, cresta redondeada, pie tendido) con el mismo volumen aparente del dato
    const lluvioso = (V, lado, zC, geo, mat, pal, n, colorInt, semilla) => { const r = radioMonton(V), h = r * tan, gm = TR.kit.montonLluvia({ r, h, capas: [{ geo, mat, pal, n }], nucleo: colorInt, semilla, altura: 28, dk: 0.47, chorro: Math.max(1.2, r * 0.08), lluvia: 1, lobulos: 4 }); /* CC 4.4: llueve desde fuera de plano (28 m, caída libre ≈ 2,4 s) sobre todo el montón */ /* CC 4.3: vertido en chorro corto sobre la cresta (antes, nube de puntos a 20 m) */ gm.position.set(lado * (rCasa + gm.userData.r + 5), yT, zC); g.add(gm); gm.visible = false; return gm; };
    const MB = lluvioso(cifras.vBot, 1, -2, geoBot, M.pet, OB.PALETA.botella, 11000, 0x9fc6d6, 5);
    const MP = lluvioso(cifras.vVas, -1, 4, geoVas, M.vaso, OB.PALETA.vaso, 16000, 0xe2ddd3, 7);
    // lluvia de primer plano alrededor de la cámara: los objetos caen, rebotan y quedan en la hierba (la potencia está cerca)
    const lluviaB = FX.emisor({ n: 6500, geo: geoBot, colores: OB.PALETA.botella.concat(['#2f7fd0', '#1f9e6a', '#e8e8e8']), rugosidad: 0.12, semilla: 41 }), lluviaP = FX.emisor({ n: 6500, geo: geoVas, colores: OB.PALETA.vaso, rugosidad: 0.3, semilla: 43 });
    g.add(lluviaB, lluviaP);
    function crecer(Mn, k, t) { Mn.visible = k > 0.001 - (Mn.userData.dk || 0); if (Mn.visible) Mn.pintar(k, t || 0); }

    // ---------- 3 · balas prensadas apiladas ----------
    const BX = 1.1, BY = 0.75, BZ = 0.95, nb = cifras.balas, filas = Math.ceil(Math.sqrt(nb / 7 * 1.6)), col = Math.ceil(nb / 7 / filas);
    const balas = OB.instancias(OB.bala(), M.bala, nb, OB.PALETA.bala, 9); g.add(balas);
    const posB = []; for (let i = 0; i < nb; i++) { const capa = Math.floor(i / (filas * col)), r2 = i % (filas * col), fx = r2 % col, fz = Math.floor(r2 / col); posB.push([(fx - (col - 1) / 2) * (BX + 0.04), yT + capa * BY, (b.max.z - b.min.z) / 2 + 5 + fz * (BZ + 0.04), (R() - 0.5) * 0.04]); }
    const ladoBloque = Math.cbrt(cifras.vBala);
    function apilar(k) { for (let i = 0; i < nb; i++) { const p = posB[i], kk = sm(rango(k, i / nb * 0.88, i / nb * 0.88 + 0.1)); dummy.position.set(p[0], p[1] + (1 - kk) * 3.2, p[2]); dummy.rotation.set(0, p[3] + (1 - kk) * 0.35, 0); /* CC 4.3: se apilan, caída corta */ dummy.scale.setScalar(kk > 0.001 ? 1 : 0.0001); dummy.updateMatrix(); balas.setMatrixAt(i, dummy.matrix); } balas.instanceMatrix.needsUpdate = true; }
    const centroBalas = new T.Vector3(cx, yT + 3, cz + (b.max.z - b.min.z) / 2 + 5 + filas * (BZ + 0.04) / 2);

    // ---------- transformación: objetos → escamas → casa ----------
    const TIPOS = [['silla', OB.silla(true), M.pp, 720], ['botella', geoBot, M.pet, 700], ['brik', OB.brik(), M.brik, 480], ['bolsa', OB.bolsa(), M.bolsa, 480], ['caja', OB.caja(), M.pp, 280]];
    const TF = new T.Group(); TF.visible = false; escena.add(TF);
    const plas = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.36, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.22, sheen: 0.2, side: T.DoubleSide }); // polipropileno con brillo
    const objs = TIPOS.map(([k, geo, mat, n], ti) => { const im = OB.instancias(geo, k === 'silla' || k === 'caja' ? plas : mat, n, OB.PALETA[k] || OB.PALETA.silla, 50 + ti); im.castShadow = true; im.receiveShadow = true; TF.add(im); const s = new Float32Array(n * 8); for (let i = 0; i < s.length; i++) s[i] = R(); return { k, im, n, s }; });
    const NF = objs.reduce((a, o) => a + o.n, 0) * 3, escamas = new T.InstancedMesh(FX.geoEscama(), new T.MeshStandardMaterial({ roughness: 0.45, side: T.DoubleSide }), NF); escamas.frustumCulled = false; escamas.castShadow = true; TF.add(escamas);
    { const c = new T.Color(); for (let i = 0; i < NF; i++) { c.set(OB.PALETA.escama[Math.floor(R() * OB.PALETA.escama.length)]); escamas.setColorAt(i, c); } }
    // destinos: puntos sobre las caras de las piezas de la casa (pesados por área)
    const tx = new Float32Array(NF * 3); { const ps = D.casa.piezas.filter(p => !p.oculto && ['plaex', 'pboard', 'islab', 'envolvente', 'exterior'].includes(p.fam) && p.tipo !== 'SUE'), w = ps.map(p => p.sx * p.sy + p.sy * p.sz + p.sx * p.sz), W = w.reduce((a, c) => a + c, 0);
      for (let i = 0; i < NF; i++) { let r = R() * W, k = 0; while (r > w[k] && k < ps.length - 1) { r -= w[k]; k++; } const p = ps[k]; let lx = (R() - 0.5) * p.sx, ly = (R() - 0.5) * p.sy, lz = (R() - 0.5) * p.sz; const cara = Math.floor(R() * 3); if (cara === 0) ly = Math.sign(ly || 1) * p.sy / 2; else if (cara === 1) lx = Math.sign(lx || 1) * p.sx / 2; else lz = Math.sign(lz || 1) * p.sz / 2;
        const r0 = p.rot || 0, c = Math.cos(r0), s = Math.sin(r0); tx[i * 3] = p.x + lx * c + lz * s - cx; tx[i * 3 + 1] = p.y + ly; tx[i * 3 + 2] = p.z - lx * s + lz * c - cz; } }
    TF.position.set(cx, 0, cz);
    const sf = new Float32Array(NF * 6); for (let i = 0; i < sf.length; i++) sf[i] = R();
    // CC 4.2 · los objetos salen del estallido del montón y quedan en suspensión por todas partes (nube de restos); el efecto matrix
    // recorre esa nube y la tritura en el vórtice; las escamas que salen construyen la casa. reloj c: tiempo «vivido» (se ralentiza)
    const nube = (s, o, c, out) => { const a = s[o + 1] * 6.283 + c * (0.18 + s[o + 2] * 0.24) * (s[o + 6] > 0.5 ? 1 : -1), rr = 2.6 + Math.pow(s[o + 3], 0.75) * 25, y = 1.0 + s[o + 4] * 14 + Math.sin(c * 0.45 + s[o + 5] * 6) * 0.5;
      out[0] = Math.cos(a) * rr; out[1] = y; out[2] = Math.sin(a) * rr; return out; };
    const Pn = [0, 0, 0];
    // CC 4.3 · la cámara atraviesa la nube sin que ningún objeto le llene el plano: cada objeto se aparta con suavidad de las cámaras
    // dadas (posición deseada y real), sin cambiar su trayectoria lejos de ellas; motas finas en suspensión dan profundidad
    let CAMS = []; const RCAM = 1.7, aparta = (x, y, z) => { for (const c of CAMS) { const dx = x - c[0], dy = y - c[1], dz = z - c[2], L = Math.hypot(dx, dy, dz) || 1e-4; if (L < 2 * RCAM) { const nl = L + (2 * RCAM - L) ** 2 / (4 * RCAM); x = c[0] + dx / L * nl; y = c[1] + dy / L * nl; z = c[2] + dz / L * nl; } } dummy.position.set(x, y, z); };
    const camaras = (lista) => { CAMS = (lista || []).map(c => [c[0] - cx, c[1], c[2] - cz]); };
    const motas = FX.emisor({ n: 2600, geo: new T.OctahedronGeometry(1, 0), colores: ['#fff4dc', '#ffffff', '#d6ecf2', '#f2c14e'], basico: true, aditivo: true, semilla: 61 }); motas.frustumCulled = false; TF.add(motas);
    const pintarMotas = (c, dens) => { motas.visible = dens > 0.001; if (motas.visible) motas.pintar(c, { origen: [0, 7, 0], caja: [64, 15, 64], vel: [0.05, 0.12, 0.03], disp: [0.25, 0.12, 0.25], g: 0, vidaA: 9, vidaB: 14, escala: 0.035, giro: 1.2, densidad: dens }); };
    function suspension(v, c, cams) { // v: avance del estallido (0..1)
      TF.visible = true; escamas.visible = false; camaras(cams); pintarMotas(c, sm(rango(v, 0.35, 0.8)));
      objs.forEach(O => { for (let i = 0; i < O.n; i++) { const o = i * 8, s = O.s, e = 0.08 + s[o] * 0.32, k = cl((v - e) / 0.32), ke = 1 - (1 - k) * (1 - k) * (1 - k);
          nube(s, o, c, Pn); const lx = -cx + Math.cos(s[o + 7] * 6.283) * 3.5 * s[o + 5], lz = -cz + Math.sin(s[o + 7] * 6.283) * 3.5 * s[o + 5];
          aparta(lerp(lx, Pn[0], ke), lerp(yT + 0.8, Pn[1], ke) + Math.sin(k * Math.PI) * (3 + s[o + 4] * 5), lerp(lz, Pn[2], ke));
          const sp = c * (0.8 + s[o + 7]) + s[o + 2] * 6; dummy.rotation.set(sp, sp * 0.7 + s[o + 3] * 6, s[o + 4] * 6); dummy.scale.setScalar(v > e ? 1 : 0.0001); dummy.updateMatrix(); O.im.setMatrixAt(i, dummy.matrix); }
        O.im.instanceMatrix.needsUpdate = true; }); }
    function transformar(u, c, cams) {
      TF.visible = true; escamas.visible = true; camaras(cams); pintarMotas(c, 1 - sm(rango(u, 0.62, 0.9)));
      objs.forEach(O => { for (let i = 0; i < O.n; i++) { const o = i * 8, s = O.s, fase = s[o] * 0.22, kOut = rango(u, 0.17 + fase, 0.31 + fase); /* CC 4.4: la trituración arranca antes */
          nube(s, o, c, Pn); const a = Math.atan2(Pn[2], Pn[0]), rr = lerp(Math.hypot(Pn[0], Pn[2]), 1.5 + s[o + 3] * 2, sm(kOut)), y = Pn[1] - kOut * 3;
          aparta(Math.cos(a) * rr, y, Math.sin(a) * rr); const sp = c * (0.8 + s[o + 7]) + s[o + 2] * 6; dummy.rotation.set(sp, sp * 0.7 + s[o + 3] * 6, s[o + 4] * 6);
          dummy.scale.setScalar(kOut < 1 ? Math.max(0.0001, 1 - sm(kOut)) : 0.0001); dummy.updateMatrix(); O.im.setMatrixAt(i, dummy.matrix); }
        O.im.instanceMatrix.needsUpdate = true; });
      // escamas: nacen en el vórtice cuando su objeto se tritura y vuelan a la superficie de la casa
      for (let i = 0; i < NF; i++) { const o = i * 6, nace = 0.22 + sf[o] * 0.26, kv = rango(u, nace, nace + 0.14), kc = sm(rango(u, nace + 0.08, nace + 0.34 + sf[o + 1] * 0.1));
        const a = sf[o + 2] * 6.283 + c * (1.4 + sf[o + 3]), rr = 1 + sf[o + 4] * 3 + kv * 4, h = 1 + kv * (6 + sf[o + 5] * 8);
        const vx = Math.cos(a) * rr, vz = Math.sin(a) * rr, arc = Math.sin(kc * Math.PI) * (3 + sf[o + 1] * 4);
        aparta(lerp(vx, tx[i * 3], kc), lerp(h, tx[i * 3 + 1], kc) + arc, lerp(vz, tx[i * 3 + 2], kc));
        const sp = (1 - kc) * c * 3; dummy.rotation.set(sp + sf[o] * 6, sp * 0.7 + sf[o + 2] * 6, 0); dummy.scale.setScalar(kv > 0 ? 0.09 * (1 - 0.4 * kc) : 0.0001); dummy.updateMatrix(); escamas.setMatrixAt(i, dummy.matrix); }
      escamas.instanceMatrix.needsUpdate = true;
      return sm(rango(u, 0.52, 0.93)); // avance de la casa
    }

    function ocultar() { g.visible = false; TF.visible = false; }
    return { g, TF, cifras, MB, MP, sillas, hundirSillas, crecer, apilar, balas, transformar, suspension, ocultar, aparta: (x, y, z, cams) => { camaras(cams); aparta(x - cx, y, z - cz); return [dummy.position.x + cx, dummy.position.y, dummy.position.z + cz]; }, lluviaB, lluviaP, centroBalas, rCasa, yT, cx, cz, RS, ladoBloque };
  };
})(window);
