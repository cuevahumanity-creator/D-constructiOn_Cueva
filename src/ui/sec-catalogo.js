(function () {
  'use strict';
  const CC = window.CC, A = CC.app, D = CC.datos, M = CC.mat, f = A.f, T = window.THREE;
  let filtro = 'todas', busca = '', sel = 'A1', pestana = 'comp', visorPieza = null;
  const FAM = [['todas', 'Todas'], ['islab', 'iSLAB'], ['acero', 'Acero'], ['madera', 'Madera'], ['cimentacion', 'Cimentación'], ['union', 'Enlace'], ['plaex', 'PLAEX'], ['pboard', 'Plastic Board'], ['lab', 'Piezas CC'], ['envolvente', 'Envolvente'], ['carpinteria', 'Carpintería'], ['escalera', 'Escaleras'], ['cubierta', 'Cubierta inclinada'], ['exterior', 'Exteriores D-con'], ['util', 'Útiles']];

  function enDiseno(id) {
    const an = A.estado.an, l = an.masas.lineas.filter(x => String(x.id).split(' ')[0] === id || String(x.id).split('-')[0] === id && x.id !== id);
    const n = M.sum(l, x => x.unidad === 'ud' || x.unidad === 'tablero' ? x.n : 0), m = M.sum(l, x => x.masa);
    return { n, m };
  }

  // modelos de catálogo con despiece: cada parte lleva userData.dir (dirección de despiece) y userData.base
  let acabado = null, despiece = 0, tipCat = 'A', cantoCat = 180, verAbajo = false;
  function parte(g, m, dir = [0, 0, 0]) { m.castShadow = m.receiveShadow = true; m.userData.dir = new T.Vector3(...dir); m.userData.base = m.position.clone(); g.add(m); return m; }
  function aplicarDespiece(g, ex) { g.traverse(o => { if (o.userData && o.userData.dir && o.userData.base) o.position.copy(o.userData.base).addScaledVector(o.userData.dir, ex); }); }
  function modelo(c) {
    const g = new T.Group(), V = CC.visor, mats = V.materiales(), d = (c.dims || [400, 200, 100]).map(v => v / 1000), AC = CC.acero;
    const caja = (sx, sy, sz, mat, x = 0, y = 0, z = 0, dir) => { const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); return parte(g, m, dir); };
    const pp = (id) => V.matPP(id || acabado || (A.estado.d.aspecto || {}).fachada || 'SPA-GY');
    if (['A1', 'A2', 'A2D', 'C1', 'C2', 'RC1', 'RC2'].includes(c.id)) {
      const m = new T.Mesh(V.geoBloque(d[0], d[2], d[1], c.nucleos), mats.plaex); parte(g, m, [-0.3, 0, 0]);
      const m2 = new T.Mesh(V.geoBloque(d[0], d[2], d[1], c.nucleos), mats.plaexC); m2.position.set(d[0], 0, 0); parte(g, m2, [0.3, 0, 0]);
      const m3 = new T.Mesh(V.geoBloque(d[0], d[2], d[1], c.nucleos), mats.plaex); m3.position.set(d[0] / 2, d[2], 0); parte(g, m3, [0, 0.5, 0]);
      g.position.x = -d[0] / 2;
    } else if (c.id === 'JC') { // CLT de 5 capas cruzadas, despiece por capas
      const L = 3, W = 1.5, h = cantoCat >= 120 ? cantoCat / 1000 : 0.16, n = CC.madera.CLT.capas[Math.round(h * 1000)] || 5, e = h / n;
      for (let i = 0; i < n; i++) { const mat = mats.madera.clone(); mat.map = mats.madera.map.clone(); mat.map.needsUpdate = true; mat.map.repeat.set(i % 2 ? 1 : 4, i % 2 ? 4 : 1); mat.map.rotation = i % 2 ? Math.PI / 2 : 0;
        caja(L, e - 0.001, W, mat, 0, -h / 2 + e * (i + 0.5), 0, [0, (i - (n - 1) / 2) * 0.35, 0]); }
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.2, 0.01, 0.2, mats.galv, a * (L / 2 - 0.1), h / 2 + 0.005, b * (W / 2 - 0.1), [a * 0.2, 1.6, b * 0.2]));
      g.userData.cotas = [[`CLT ${Math.round(h * 1000)} · ${n} capas cruzadas`, [0, h / 2 + 0.4, 0]], [`${f(h * CC.madera.CLT.rho, 0)} kg/m² · ${f(h * CC.madera.CLT.rho * CC.madera.BIOGENICO, 0)} kg CO₂ biogénico/m²`, [L / 2, 0, W / 2]]];
    } else if (c.id === 'PIM' || c.id === 'VIM') {
      if (c.id === 'PIM') { caja(0.16, 2.2, 0.16, mats.madera, 0, 1.14, 0, [0, 0.3, 0]); caja(0.2, 0.01, 0.2, mats.galv, 0, 0.005, 0); caja(0.006, 0.2, 0.2, mats.galv, -0.083, 0.1, 0, [-0.2, 0, 0]); caja(0.006, 0.2, 0.2, mats.galv, 0.083, 0.1, 0, [0.2, 0, 0]); g.userData.cotas = [['GL24h 160 × 160 · pandeo kc (EN 1995)', [0, 2.5, 0]]]; }
      else { caja(2.4, 0.32, 0.16, mats.madera, 0, 0.16, 0); g.userData.cotas = [['GL24h 160 × 320 · flecha final L/300 con fluencia', [0, 0.6, 0]]]; }
    } else if (c.id === 'STM') { [-0.5775, 0, 0.5775].forEach(x => caja(0.045, 1.4, 0.2, mats.madera, x, 0.7 + 0.045, 0)); [0.0225, 1.4675].forEach(y => caja(1.2, 0.045, 0.2, mats.madera, 0, y, 0, [0, y > 0.5 ? 0.2 : -0.2, 0])); caja(1.2, 1.4, 0.012, pp(), 0, 0.745, 0.106, [0, 0, 0.5]); }
    else if (c.id === 'KLIMA') { const v = CC.visor.Visor.prototype._carpinteria.call({ mats }, { tipo: 'VEN', modelo: 'KLIMA', sx: 1.2, sy: 1.2, x: 0, y: 0.6, z: 0, rot: 0, n: 0 }, 0); g.add(v); g.userData.cotas = [['KLIMA-PUR · Uw 1,00 · triple 4/14/4/14/4', [0, 1.45, 0]], ['marco 69 mm bio-PUR', [0.6, 0.2, 0]]]; }
    else if (c.id === 'JM') {
      const L = 3, W = 1.5, h = 0.22, pm = AC.placaMetalica(L * 1000, W * 1000, 220), sup = 0.02, inf = 0.012;
      caja(L, sup, W, V.matPP((A.estado.d.aspecto || {}).suelo || 'TRZ-W2'), 0, h / 2 - sup / 2, 0, [0, 0.9, 0]);
      caja(L, inf, W, pp('SPA-GY'), 0, -h / 2 + inf / 2, 0, [0, -0.6, 0]);
      const hc = h - sup - inf; [-W / 2 + 0.025, W / 2 - 0.025].forEach(z => caja(L, hc, 0.05, mats.galv, 0, 0, z, [0, 0, Math.sign(z) * 0.25]));
      for (let x = -L / 2 + 0.025; x <= L / 2; x += 0.6) caja(0.05, hc, W - 0.1, mats.galv, Math.min(x, L / 2 - 0.025), 0, 0, [0, 0.25, 0]);
      for (let x = -L / 2 + 0.05; x < L / 2 - 0.3; x += 0.6) caja(0.55, hc * 0.96, W - 0.12, mats.ais, x + 0.3, 0, 0, [0, 0.5, 0]);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(0.2, 0.01, 0.2, mats.galv, a * (L / 2 - 0.1), h / 2 + 0.005, b * (W / 2 - 0.1), [a * 0.2, 1.1, b * 0.2]));
      g.userData.cotas = [[`${L * 1000} × ${W * 1000} × ${h * 1000} mm (muestra)`, [0, h / 2 + 0.3, 0]], [`${f(pm.kgM2, 1)} kg/m² ◇`, [L / 2, 0.1, W / 2]]];
    } else if (c.familia === 'islab') {
      const L = d[0], W = d[1], h = cantoCat / 1000, mat = mats.islab.clone(); mat.map = mat.map.clone(); mat.map.needsUpdate = true; mat.map.repeat.set(L / 0.75, W / 0.75);
      const pl = new T.Mesh(V.geoPlaca(L, W, tipCat, h), mat); parte(g, pl, [0, 0, 0]);
      const tr = CC.islab.trama(Math.round(L * 1000), Math.round(W * 1000)).flatMap(q => q.taladros);
      const ti = new T.InstancedMesh(new T.CylinderGeometry(0.016, 0.016, 0.004, 12), mats.taladro, tr.length), o = new T.Object3D();
      tr.forEach(([a, b], i) => { o.position.set(a / 1000 - L / 2, h / 2 + 0.002, b / 1000 - W / 2); o.updateMatrix(); ti.setMatrixAt(i, o.matrix); }); pl.add(ti);
      // placas UH y pernos M24 de las esquinas, anclajes de izado (despiezables)
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => {
        const x = a * (L / 2 - 0.1), z = b * (W / 2 - 0.1);
        caja(0.2, 0.01, 0.2, mats.galv, x, h / 2 + 0.005, z, [a * 0.15, 0.7, b * 0.15]);
        const per = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, h + 0.06, 10), mats.tuerca); per.position.set(x, 0.01, z); parte(g, per, [a * 0.15, 1.2, b * 0.15]);
        const tu = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.02, 6), mats.tuerca); tu.position.set(x, h / 2 + 0.02, z); parte(g, tu, [a * 0.15, 1.4, b * 0.15]);
        const an = new T.Mesh(new T.TorusGeometry(0.035, 0.008, 8, 16, Math.PI), mats.acero); an.position.set(a * L / 4, h / 2, b * W / 4); parte(g, an, [0, 0.4, 0]);
      });
      g.userData.cotas = [[`${f(L * 1000)} × ${f(W * 1000)} × ${cantoCat} mm · ${tipCat}`, [0, h / 2 + 0.45, 0]], [`${f(CC.islab.peso(L * 1000, W * 1000, tipCat, cantoCat), 2)} t`, [L / 2, 0, W / 2]], [`${tr.length} taladros Ø32`, [-L / 2, 0, -W / 2]]];
    } else if (c.id === 'HEB' || c.id === 'VIG') {
      const p = { perfil: 'HEB140', sx: 1.2, sy: 1.2, sz: 0.14 }, geo = V.geoPerfil(c.id, p), m = new T.Mesh(geo, mats.acero);
      if (c.id === 'HEB') { m.scale.set(1, 1.2, 1); m.position.y = 0.62; parte(g, m, [0, 0.4, 0]); caja(0.24, 0.02, 0.24, mats.acero, 0, 0.01, 0, [0, 0, 0]); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const pe = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.08, 8), mats.tuerca); pe.position.set(a * 0.09, 0.03, b * 0.09); parte(g, pe, [a * 0.1, 0.3, b * 0.1]); }); }
      else { m.scale.set(1.2, 1, 1); parte(g, m, [0, 0, 0]); }
      g.userData.cotas = [['HEB140 · 33,7 kg/m · Wpl 245 cm³', [0, 1.4, 0]]];
    } else if (['STU', 'TRK', 'CAB', 'AIC', 'PBE', 'PBI'].includes(c.id)) { // muestra de panel steel frame de 1,2 m
      const mont = 0.2, Hh = 1.4, Wd = 1.2, tb = 0.012;
      [-Wd / 2 + 0.0225, 0, Wd / 2 - 0.0225].forEach(x => { const s = new T.Mesh(V.geoPerfil('STU', { sz: mont, sy: Hh }), mats.galv); s.scale.set(1, Hh - 0.06, 1); s.position.set(x, Hh / 2, 0); parte(g, s, [0, 0, 0]); });
      [0.015, Hh - 0.015].forEach(y => { const t2 = new T.Mesh(V.geoPerfil('TRK', { sz: mont, sy: 0.03 }), mats.galv); t2.scale.set(Wd, 1, 1); t2.position.set(0, y, 0); parte(g, t2, [0, y > 0.5 ? 0.25 : -0.25, 0]); });
      [[-Wd / 4, 1], [Wd / 4, 1]].forEach(([x]) => caja(Wd / 2 - 0.05, Hh - 0.07, mont * 0.98, mats.ais, x, Hh / 2, 0, [0, 0, 0]));
      caja(Wd, Hh, tb, pp(), 0, Hh / 2, mont / 2 + tb / 2, [0, 0, 0.55]);
      caja(Wd, Hh, tb, V.matPP((A.estado.d.aspecto || {}).interior || 'FIR-CR'), 0, Hh / 2, -mont / 2 - tb / 2, [0, 0, -0.55]);
      g.userData.cotas = [['C200 a 600 · PET 200 · tablero 12 a dos caras', [0, Hh + 0.25, 0]]];
    } else if (c.familia === 'pboard' || ['PB6', 'PB12', 'PB20', 'PB3x1', 'TRA', 'REC', 'VIE', 'REM', 'ALB'].includes(c.id)) {
      const L = Math.min(d[0], 2.4), Wd = Math.min(d[1], 1.2), t = Math.max(d[2], 0.006);
      for (let k = 0; k < 3; k++) caja(L, t, Wd, pp(), 0, t / 2 + k * (t + 0.001), 0, [0, k * 0.15, 0]);
      const de = caja(Wd * 0.6, L * 0.6, t, pp(), L * 0.75, L * 0.3, 0, [0.3, 0, 0]); de.rotation.z = 0.06;
      const tb = CC.pp.tablero(acabado || (A.estado.d.aspecto || {}).fachada); g.userData.cotas = [[`${A.esc(tb ? tb.nombre : '')} · ${f(t * 1000)} mm`, [0, 0.5, 0]]];
    }
    else if (c.id === 'PINZA') { const p = V.pinza(); p.position.y = 0.36; g.add(p); const b = new T.Mesh(V.geoBloque(0.4064, 0.1016, 0.2032, 2), mats.plaex); b.position.y = 0.36 - 0.33; parte(g, b, [0, -0.3, 0]); }
    else if (c.id === 'B-01' || c.id === 'F-01') { const m = new T.Mesh(V.geoCasete(), mats.cub); m.scale.set(d[0], d[2], d[1]); g.add(m); }
    else if (c.id === 'VEN' || c.id === 'PUE') { const v = V.Visor.prototype._carpinteria.call({ mats }, { tipo: c.id, sx: d[0], sy: d[2], x: 0, y: d[2] / 2, z: 0, rot: 0, n: 0 }, 0); g.add(v); }
    else if (c.id === 'UH') { caja(0.4, 0.01, 0.4, mats.galv); const ti = new T.InstancedMesh(new T.CylinderGeometry(0.014, 0.014, 0.012, 12), mats.taladro, 4), o = new T.Object3D(); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b], i) => { o.position.set(a * 0.1, 0.001, b * 0.1); o.updateMatrix(); ti.setMatrixAt(i, o.matrix); }); g.add(ti); }
    else if (c.id === 'PERNO') { const per = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.28, 12), mats.tuerca); per.position.y = 0.14; parte(g, per); [0.02, 0.27].forEach((y, i) => { const tu = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.02, 6), mats.tuerca); tu.position.y = y; parte(g, tu, [0, i ? 0.2 : -0.2, 0]); }); }
    else if (['CM', 'NIV', 'ENA', 'ZAP'].includes(c.id)) { caja(0.9, 0.1, 0.9, mats.cim, 0, 0.05, 0, [0, -0.2, 0]); caja(0.74, 0.14, 0.74, mats.cim, 0, 0.17, 0, [0, 0, 0]); caja(0.16, 0.6, 0.16, mats.acero, 0, 0.54, 0, [0, 0.3, 0]); caja(0.4, 0.01, 0.4, mats.galv, 0, 0.85, 0, [0, 0.6, 0]); }
    // ---------- D-constructiOn ----------
    else if (c.id === 'ESP' || c.id === 'ESZ') { // tramo de muestra: 5 peldaños sobre zancas dentadas
      for (let q = 0; q < 5; q++) { caja(0.3, 0.04, 1.0, mats.peldano, q * 0.28, 0.18 * (q + 1) - 0.02, 0, [0, 0.25 + q * 0.05, 0]); [-1, 1].forEach(sd => caja(0.28, 0.2, 0.05, mats.acero, q * 0.28 - 0.01, 0.18 * (q + 1) - 0.14, sd * 0.47, [0, -0.1, sd * 0.3])); }
      g.position.x = -0.6; g.userData.cotas = [['huella 0,28 · tabica 0,18 · ancho 1,0 m', [0.6, 1.3, 0]]];
    } else if (c.id === 'ESC') { caja(0.12, 2.9, 0.12, mats.acero, 0, 1.45, 0); for (let q = 0; q < 14; q++) { const th = q * 0.5, m = new T.Mesh(new T.BoxGeometry(0.7, 0.04, 0.3), mats.peldano); m.position.set(0.41 * Math.cos(th), 0.18 * (q + 1), 0.41 * Math.sin(th)); m.rotation.y = -th; parte(g, m, [Math.cos(th) * 0.4, 0, Math.sin(th) * 0.4]); } g.userData.cotas = [['caracol Ø 1,6 m · 15 tabicas', [0, 3.1, 0]]]; }
    else if (c.id === 'BAR') { caja(1.0, 0.95, 0.02, mats.barandilla, 0, 0.6, 0); [-0.48, 0.48].forEach(x => caja(0.04, 1.0, 0.04, mats.acero, x, 0.5, -0.03, [x, 0, 0])); caja(1.0, 0.04, 0.06, mats.acero, 0, 1.02, -0.01, [0, 0.3, 0]); }
    else if (c.id === 'TAR' || c.id === 'RAT' || c.id === 'PLT') { caja(2.4, 0.025, 1.2, mats.tarima, 0, 0.2, 0, [0, 0.5, 0]); [-0.5, 0, 0.5].forEach(z => caja(2.36, 0.05, 0.06, mats.ras, 0, 0.1625, z, [0, 0.2, 0])); [-1.1, -0.3, 0.5, 1.1].forEach(x => [-0.5, 0, 0.5].forEach(z => caja(0.1, 0.1375, 0.1, mats.plot, x, 0.06875, z))); g.userData.cotas = [['tarima 25 · rastrel 60 × 50 · plot', [0, 0.6, 0]]]; }
    else if (c.id === 'POS' || c.id === 'VPO' || c.id === 'VPR') { // segmento de pala: sección hueca de GFRP con alma
      const L = c.id === 'POS' ? 2.4 : 3.0, sh = new T.Shape(); sh.absellipse(0, 0, 0.09, 0.13, 0, Math.PI * 2); const ho = new T.Path(); ho.absellipse(0, 0, 0.072, 0.11, 0, Math.PI * 2); sh.holes.push(ho);
      const geo = new T.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false, curveSegments: 28 }); const m = new T.Mesh(geo, mats.pala);
      if (c.id === 'POS') { m.rotation.x = -Math.PI / 2; m.position.y = 0; } else { m.rotation.y = Math.PI / 2; m.position.set(-L / 2, 0.5, 0); }
      parte(g, m); caja(0.012, c.id === 'POS' ? 0.2 : 0.2, 0.012, mats.galv, 0, 0, 0); if (c.id === 'POS') caja(0.24, 0.3, 0.24, mats.cim, 0, -0.15, 0, [0, -0.3, 0]);
      g.userData.cotas = [['segmento de pala recuperada · GFRP hueco ◇', [0, c.id === 'POS' ? 2.7 : 0.9, 0]]];
    } else if (c.id === 'LAM') { for (let q = 0; q < 9; q++) caja(0.023, 2.4, 0.053, mats.lama, -0.6 + q * 0.15, 1.2, 0, [0, 0, (q - 4) * 0.05]); [0.03, 2.37].forEach(y => caja(1.3, 0.06, 0.09, mats.lama, 0, y, 0)); g.userData.cotas = [['Poles 23 × 53 · paso 150', [0, 2.7, 0]]]; }
    else if (c.id === 'CUB') { caja(2.4, 0.02, 1.2, mats.cub, 0, 0.18, 0, [0, 0.4, 0]); [-1.1, -0.5, 0.1, 0.7].forEach(x => caja(0.06, 0.16, 1.2, mats.pala, x, 0.08, 0)); }
    else if (c.id === 'DAP') caja(0.5, 0.5, 0.5, mats.cim, 0, 0.25, 0);
    else if (c.id === 'PIS') { caja(3, 0.6, 1.6, mats.agua, 0, 0.3, 0); }
    else {
      const mat = c.id === 'TAB' ? mats.piel : c.id === 'AIS' ? mats.ais : c.id === 'R-01' ? mats.carril : c.id === 'J-01' ? mats.junta : c.id === 'RAS' ? mats.ras : c.id === 'VAR' ? mats.var : c.id === 'ARR' || c.id === 'PLB' ? mats.galv : mats.tapa;
      const L = c.porMetro ? Math.min(d[0], 1.2) : d[0];
      caja(Math.max(L, 0.004), Math.max(d[2], 0.004), Math.max(d[1], 0.004), mat, 0, d[2] / 2);
    }
    return g;
  }
  function verPieza(cont, c) {
    if (A.sin3D) return;
    if (!visorPieza) { visorPieza = new CC.visor.Visor(cont, { fov: 30 }); visorPieza.rejilla.visible = true; }
    else visorPieza.mover(cont);
    visorPieza.limpiar();
    const g = modelo(c); visorPieza.grupo.add(g); aplicarDespiece(g, despiece); visorPieza._modelo = g;
    const box = new T.Box3().setFromObject(g); visorPieza.controls.maxPolarAngle = verAbajo ? Math.PI : Math.PI * 0.495; visorPieza.encuadrar(box, verAbajo ? [1, -0.7, 1.1] : [1, 0.85, 1.1], c.familia === 'islab' ? 0.85 : 1.15);
    (g.userData.cotas || []).forEach(([t, p]) => visorPieza.etiqueta(t, [p[0] + g.position.x, p[1], p[2]], 'cota'));
    visorPieza.controls.autoRotate = true; visorPieza.controls.autoRotateSpeed = 1.2; visorPieza.visible = true;
    visorPieza.rejilla.position.y = box.min.y - 0.001;
  }

  function ficha(el, c) {
    const mat = D.MAT[c.mat] || {}, ud = enDiseno(c.id), fu = D.FUENTES[c.fuente] || {};
    const ergo = c.masa && CC.montaje.ergonomia(c.id, c.masa);
    const co2 = c.masa && mat.ef != null ? c.masa * mat.ef : null;
    const prop = (k, n, u, dec = 0) => mat[k] != null ? `<tr><td>${n}</td><td class="r num">${typeof mat[k] === 'number' ? f(mat[k] * (k === 'alfa' ? 1e6 : 1), dec) : A.esc(mat[k])} ${u}</td><td>${A.ev((mat.ev && mat.ev[k]) || 'ref')}</td></tr>` : '';
    el.innerHTML = `
      <div class="esc" id="escPieza" style="height:360px"><div class="hud"><span class="fam ${c.familia} vidrio">${A.esc(c.marca)}</span></div>
        <div class="hud-b"><div class="vidrio fila" style="font-size:12px;gap:8px"><span class="ceja">Despiece</span><input type="range" id="rngDespCat" min="0" max="1" step="0.02" value="${despiece}" style="width:120px">
          ${c.familia === 'islab' ? `<button class="btn peq ${verAbajo ? 'on' : ''}" id="btnAbajo">Cara inferior</button>` : ''}${c.familia === 'islab' && c.id !== 'JM' ? `${A.seg('tipCat', [['A', 'A'], ['M', 'M'], ['N', 'N']], tipCat)}${A.seg('cantoCat', [[140, '140'], [180, '180'], [220, '220'], [300, '300']], cantoCat)}` : ''}</div>
          ${['pboard'].includes(c.familia) || ['STU', 'TRK', 'CAB', 'AIC', 'PBE', 'PBI', 'TAB'].includes(c.id) ? `<div class="vidrio fila" style="gap:4px;flex-wrap:wrap;max-width:520px">${CC.pp.TABLEROS.slice(0, 18).map(t => `<button class="sw ${acabado === t.id ? 'on' : ''}" data-acab="${t.id}" title="${A.esc(t.nombre)}" style="background:url(${CC.visor.texURL(t.id)}) center/cover"></button>`).join('')}</div>` : ''}</div></div>
      <div class="blq"><div class="ceja">${A.esc(c.id)} · ${A.esc(c.rev)}</div><h2 style="margin:4px 0 8px">${A.esc(c.nombre)}</h2><p class="muted">${A.esc(c.rol)}</p>${c.nota ? `<div class="aviso m">${A.esc(c.nota)}</div>` : ''}${c.noPublicado ? `<div class="aviso m"><b>No publicado por el fabricante:</b> ${c.noPublicado.map(A.esc).join(' · ')}. No se ha inventado ningún valor.</div>` : ''}${c.Uw ? `<div class="kpis mt">${A.kpi(f(c.Uw, 2), 'W/m²K', 'Uw ventana', 'real', A.ev(c.ev && c.ev.Uw || 'ref'))}${c.Uf ? A.kpi(f(c.Uf, 2), 'W/m²K', 'Uf marco', 'real', A.ev('doc')) : ''}</div>` : ''}</div>
      <div class="blq"><div class="kpis">
        ${A.kpi(c.dims.map(v => f(v, v % 1 ? 1 : 0)).join(' × '), 'mm', 'dimensiones', 'real', A.ev((c.ev && c.ev.dims) || 'sim'))}
        ${A.kpi(c.masa != null ? f(c.masa, c.masa < 10 ? 2 : 1) : '—', 'kg', 'masa unitaria', c.ev && c.ev.masa === 'doc' ? 'real' : 'sim', A.ev((c.ev && c.ev.masa) || 'sim'))}
        ${A.kpi(co2 != null ? f(co2, co2 < 10 ? 2 : 0) : '—', 'kgCO₂e', 'A1–A3 por unidad', 'sim', A.ev((mat.ev && mat.ev.ef) || 'ref'))}
        ${A.kpi(f(ud.n), 'ud', `en este diseño · ${f(ud.m, 0)} kg`)}
      </div>${c.co2Tipo === 'desviado' ? `<div class="aviso ok mt">PLAEX declara ${c.co2Pieza} kg de CO₂ <b>desviado</b> por bloque ${A.ev(c.ev.co2Pieza || 'val')}: es un beneficio de desvío de residuo, no la huella incorporada.</div>` : ''}</div>
      <div class="blq"><h3>Interfaces y ciclo de vida</h3>
        <table class="t"><tr><td style="width:30%">Interfaz</td><td>${A.esc(c.interfaz)}</td></tr><tr><td>Reparación / desmontaje</td><td>${A.esc(c.reparacion)}</td></tr>
        <tr><td>Montaje</td><td>${c.montaje === 'robot' ? 'Robotizable (R-COL / R-GRU)' : c.montaje === 'grua' ? 'Medio mecánico' : 'Manual'} · automontaje ${c.automontaje ? '<span class="okc">sí</span>' : '<span class="alerta">no</span>'}</td></tr>
        ${ergo ? `<tr><td>Ergonomía</td><td>${A.esc(ergo.medida)} · LI NIOSH ${f(ergo.LI1, 2)}</td></tr>` : ''}
        <tr><td>IFC</td><td class="mono">${A.esc(c.ifc)}</td></tr><tr><td>Fuente</td><td>${A.esc(fu.nombre || c.fuente)}<br><span class="faint mono" style="font-size:11px">${A.esc(fu.ruta || '')} · ${A.esc(fu.estado || '')}</span></td></tr></table></div>
      ${mat.nombre ? `<div class="blq"><h3>Material · ${A.esc(mat.nombre)}</h3><table class="t"><thead><tr><th>Propiedad</th><th class="r">Valor</th><th>ev.</th></tr></thead><tbody>
        ${prop('rho', 'Densidad', 'kg/m³')}${prop('lambda', 'Conductividad λ', 'W/mK', 3)}${prop('mu', 'Difusión de vapor μ', '')}${prop('alfa', 'Dilatación α', '·10⁻⁶ K⁻¹')}${prop('E', 'Módulo E (corto plazo)', 'GPa', 2)}${prop('fck', 'Resistencia fc', 'MPa', 1)}${prop('Hc', 'Poder calorífico', 'MJ/kg')}${prop('ef', 'Factor A1–A3', 'kgCO₂e/kg', 2)}${prop('rec', 'Contenido reciclado', '', 2)}${prop('fin', 'Reciclado al final', '', 2)}${prop('euro', 'Reacción al fuego esperable', '')}
        </tbody></table>${mat.nota ? `<p class="faint mt" style="font-size:12px">${A.esc(mat.nota)}</p>` : ''}</div>` : ''}
      <div class="blq"><h3>Pasaporte de ejemplo <span class="ceja">JSON-LD · demo</span></h3><pre class="json">${A.esc(JSON.stringify({ '@context': { '@vocab': 'urn:cueva:dpp:' }, '@type': 'Pasaporte', epc: CC.gemelo.epc(c.id, c.familia, 1, 1), producto: { tipo: c.id, marca: c.marca, revision: c.rev, dims_mm: c.dims, masa_kg: c.masa, material: mat.nombre, reciclado: mat.rec }, lote: `DEMO-${c.id}-01`, aviso: 'Lote de demostración: no acredita procedencia.' }, null, 2))}</pre></div>`;
    verPieza(el.querySelector('#escPieza'), c);
    const rd = el.querySelector('#rngDespCat'); if (rd) rd.oninput = () => { despiece = +rd.value; if (visorPieza && visorPieza._modelo) { aplicarDespiece(visorPieza._modelo, despiece); visorPieza.necesita = true; } };
    el.querySelectorAll('[data-acab]').forEach(b => b.onclick = () => { acabado = b.dataset.acab; ficha(el, c); });
    const ba = el.querySelector('#btnAbajo'); if (ba) ba.onclick = () => { verAbajo = !verAbajo; ficha(el, c); };
    A.onSeg(el.querySelector('.hud-b'), (k, v) => { if (k === 'tipCat') tipCat = v; if (k === 'cantoCat') cantoCat = +v; ficha(el, c); });
  }

  function lista(el) {
    let items = D.COMP.filter(c => (filtro === 'todas' || c.familia === filtro) && (!busca || (c.id + ' ' + c.nombre + ' ' + c.marca + ' ' + c.rol).toLowerCase().includes(busca)));
    el.innerHTML = `<div class="cat-grid">${items.map(c => { const u = enDiseno(c.id); const evm = (c.ev && c.ev.masa) || 'sim'; return `<div class="tarjeta ${sel === c.id ? 'sel' : ''}" data-id="${c.id}"><div class="mini">${CC.graf.mini(c)}</div><div class="cuerpo"><span class="fam ${c.familia}">${A.esc(c.marca)}</span><b>${A.esc(c.nombre)}</b><span class="num faint" style="font-size:12px">${c.dims.map(v => f(v, v % 1 ? 1 : 0)).join(' × ')} mm</span><div class="fila sb mt" style="margin-top:auto"><span class="num">${c.masa != null ? f(c.masa, c.masa < 10 ? 2 : 1) + ' kg' : ''} ${A.ev(evm)}</span><span class="ceja ${u.n ? 'real' : ''}">${u.n ? f(u.n) + ' en diseño' : '—'}</span></div></div></div>`; }).join('')}</div>`;
    el.querySelectorAll('.tarjeta').forEach(t => t.onclick = () => { sel = t.dataset.id; el.querySelectorAll('.tarjeta').forEach(x => x.classList.toggle('sel', x === t)); ficha(document.getElementById('fichaCat'), D.comp(sel)); });
  }

  function materiales(el) {
    const an = A.estado.an;
    el.innerHTML = `<div class="pad"><table class="t"><thead><tr><th>Material</th><th class="r">ρ kg/m³</th><th class="r">λ W/mK</th><th class="r">μ</th><th class="r">α ·10⁻⁶</th><th class="r">E GPa</th><th class="r">Hc MJ/kg</th><th class="r">A1–A3 kgCO₂e/kg</th><th class="r">Reciclado</th><th class="r">Fin de vida</th><th>Fuego</th><th class="r">En diseño kg</th></tr></thead><tbody>
      ${Object.entries(D.MAT).map(([k, m]) => `<tr><td><i style="display:inline-block;width:10px;height:10px;background:${m.color};margin-right:8px"></i>${A.esc(m.nombre)} <span class="faint mono">${k}</span></td><td class="r num">${f(m.rho)}</td><td class="r num">${f(m.lambda, 3)}</td><td class="r num">${f(m.mu)}</td><td class="r num">${f(m.alfa * 1e6)}</td><td class="r num">${f(m.E, 2)}</td><td class="r num">${f(m.Hc)}</td><td class="r num">${f(m.ef, 2)} ${A.ev((m.ev && m.ev.ef) || 'ref')}</td><td class="r num">${f(m.rec * 100)} %</td><td class="r num">${f(m.fin * 100)} %</td><td>${A.esc(m.euro)}</td><td class="r num">${f(an.masas.porMat[k] || 0)}</td></tr>`).join('')}
      </tbody></table><p class="faint mt" style="font-size:12px">Los factores marcados «ref» son órdenes de magnitud de literatura (ICE v3, EPD típicas) y deben sustituirse por la EPD del fabricante. PLAEX-crete: densidad, λ, E y fc documentados en la plataforma PLAEX; su factor de emisión es hipótesis.</p></div>`;
  }
  function robots(el) {
    const R = D.ROBOTS;
    el.innerHTML = `<div class="pad"><div class="g3">
      ${['R-COL', 'R-GRU'].map(k => { const r = R[k]; return `<div class="caja"><span class="fam util">Plataforma PLAEX · especificación de concepto ${A.ev('doc')}</span><h3 class="mt">${A.esc(r.nombre)}</h3><p class="muted">${A.esc(r.base)} · ${A.esc(r.brazo)}</p><table class="t"><tr><td>Alcance vertical</td><td class="r num">${r.alcanceZ} m</td></tr><tr><td>Alcance horizontal</td><td class="r num">${r.alcanceXY} m</td></tr><tr><td>Carga útil</td><td class="r num">${r.carga} kg</td></tr><tr><td>Velocidad</td><td class="r num">${r.v} m/s</td></tr><tr><td>Radio de exclusión</td><td class="r num">${r.R} m</td></tr><tr><td>Huella</td><td class="r num">${r.huella.join(' × ')} m</td></tr><tr><td>Eslabones L1 + L2</td><td class="r num">${r.L1} + ${r.L2} m</td></tr><tr><td>Potencia media ◇</td><td class="r num">${r.energiaKW} kW</td></tr></table></div>`; }).join('')}
      <div class="caja"><span class="fam util">Útiles de agarre</span><h3 class="mt">Pinzas</h3><table class="t"><thead><tr><th>Variante</th><th class="r">Éxito 1.er intento</th><th class="r">Habilidad</th></tr></thead><tbody>${Object.keys(D.PINZAS).map(k => { const r = CC.robotica.tasaPinza(k, 1500, 7); return `<tr><td>${A.esc(D.PINZAS[k].nombre)}</td><td class="r num">${f(r.rate * 100, 1)} %</td><td class="r num">${f(r.skill, 3)}</td></tr>`; }).join('')}</tbody></table><p class="faint mt" style="font-size:12px">Monte Carlo de 1.500 bajadas (σ 4 mm, 1,5°), reimplementación del modelo PLAEX. El collarín recupera el 75 % de los fallos ${A.ev('sim')}.</p></div>
    </div></div>`;
  }
  function neuronas(el) {
    el.innerHTML = `<div class="pad"><div class="g2">
      <div class="caja"><h3>Neuronas lectoras · transiciones de estado <span class="ceja">Manager CUEVA ${A.ev('doc')}</span></h3><table class="t"><thead><tr><th>Neurona</th><th>Etapa</th><th>Estado</th><th>Hardware propuesto</th></tr></thead><tbody>${D.NEURONA_TIPOS.map(n => `<tr><td class="mono">${n.tipo}</td><td>${n.etapa} · ${D.ETAPAS[n.etapa]}</td><td class="mono">${n.estado}</td><td>${A.esc(n.hw)}</td></tr>`).join('')}</tbody></table><p class="faint mt" style="font-size:12px">Una neurona solo cambia el estado de una pieza si está dada de alta y activa. Las lecturas regresivas se sellan como rechazo. ROBOT_PINZA es una neurona nueva de esta plataforma: lector UHF en el plato de la pinza.</p></div>
      <div class="caja"><h3>Familias de hardware <span class="ceja">Neuronas CUEVA v07 ${A.ev('doc')}</span></h3><table class="t"><thead><tr><th>Código</th><th>Nombre</th><th>Nivel</th><th>Notas</th></tr></thead><tbody>${D.NEURONA_HW.map(n => `<tr><td class="mono">${n.cod}</td><td>${A.esc(n.nombre)}</td><td>${n.nivel}</td><td>${A.esc(n.nota)}${n.w ? ' · ' + n.w + ' W' : ''}${n.ip ? ' · ' + n.ip : ''}</td></tr>`).join('')}</tbody></table></div>
    </div></div>`;
  }

  function islab(el) {
    const I = CC.islab, L = A.estado.d.losa || { tip: 'A', h: 180, arm: 'I' };
    el.innerHTML = `<div class="pad"><div class="g2">
      <div class="caja"><h3>Serie J · catálogo CUEVA 2026.1 <span class="ceja">${A.ev('doc', 'i-Slab')} pesos con fórmula de fracción de macizo</span></h3>
        <div class="scroll" style="max-height:520px"><table class="t"><thead><tr><th>Formato</th><th class="r">L × W mm</th><th class="r">A-${L.h} t</th><th class="r">M-140 t</th><th class="r">M-300 t</th><th class="r">Puntos</th><th class="r">Taladros</th><th class="r">Camión</th></tr></thead><tbody>
        ${I.FORMATOS.map(([id, Lm, Wm]) => { const tr = I.trama(Lm, Wm), tp = I.transporte(Lm, Wm, L.tip, L.h); return `<tr><td class="mono">${id}</td><td class="r num">${Lm} × ${Wm}</td><td class="r num">${f(I.peso(Lm, Wm, L.tip, L.h), 2)}</td><td class="r num">${f(I.peso(Lm, Wm, 'M', 140), 2)}</td><td class="r num">${f(I.peso(Lm, Wm, 'M', 300), 2)}</td><td class="r num">${tr.length}</td><td class="r num">${tr.reduce((a, q) => a + q.taladros.length, 0)}</td><td class="r num">${tp.plano}${tp.especial ? ' ⚠' : ''}</td></tr>`; }).join('')}</tbody></table></div>
        <p class="faint" style="font-size:12px">Trama de enlace cada 750 mm sobre los ejes del módulo de 1.500, taladros Ø32 a ±100 (TP1 esquina, TP2 borde, TP4 interior). Camión: semirremolque 13.600 × 2.550, 25 t; ⚠ ancho > 2,55 m = transporte especial en plano.</p></div>
      <div class="caja"><h3>Tipologías y cantos <span class="ceja">autopeso kN/m² · luz simple vivienda m</span></h3><table class="t"><thead><tr><th>Canto</th>${['M', 'A', 'N'].map(t => `<th class="r">${t} kN/m²</th><th class="r">${t} luz</th>`).join('')}</tr></thead><tbody>
        ${I.CANTOS.forjado.map(h => `<tr><td class="num">${h}</td>${['M', 'A', 'N'].map(t => `<td class="r num">${f(I.autopeso(t, h), 2)}</td><td class="r num">${f(I.luzUni(t, h).L, 2)}</td>`).join('')}</tr>`).join('')}</tbody></table>
        <p class="muted mt" style="font-size:12.5px">${Object.entries(I.TIPOLOGIAS).map(([k, t]) => `<b>${k}</b> ${A.esc(t.nombre)}: ${A.esc(t.desc)}`).join('<br>')}</p>
        <table class="t mt"><tr><td>Material</td><td>${A.esc(I.MATERIAL.nombre)} · acero ${I.MATERIAL.acero} · recubrimiento ${I.MATERIAL.recubrimiento} mm</td></tr><tr><td>Enlace</td><td>${I.SISTEMA.metrica} · par ${I.SISTEMA.parMontaje} / ${I.SISTEMA.parEstructural} N·m · placas UH-20 S355 e 10 mm · voladizo ≤ ${I.SISTEMA.voladizoMax} mm</td></tr><tr><td>Pernos canto ${L.h}</td><td>${A.esc(I.pernos(L.h).cosido)} · nivelación ${I.pernos(L.h).nivelacion} mm</td></tr><tr><td>Patente</td><td>${A.esc(I.PATENTE)}</td></tr></table></div>
      <div class="caja"><h3>Forjado sanitario sobre dados <span class="ceja">pila de cotas, canto ${L.h}</span></h3><table class="t">${I.alturasSanitario(L.h, A.estado.d.enano || 600).capas.map(c => `<tr><td>${A.esc(c.n)}</td><td class="r num">${c.e} mm</td><td class="r num faint">${c.z0} → ${c.z1}</td></tr>`).join('')}<tr><td><b>Cara superior de la pieza</b></td><td></td><td class="r num"><b>${I.alturasSanitario(L.h, A.estado.d.enano || 600).caraSuperior} mm</b></td></tr></table></div>
      <div class="caja"><h3>Montaje (manual v19) y obras</h3><ol style="margin:0;padding-left:18px;color:var(--muted);font-size:13px">${I.MONTAJE.map(m => `<li>${A.esc(m)}</li>`).join('')}</ol>
        <div class="ceja mt mb">Seguridad</div><ul style="margin:0;padding-left:18px;color:var(--muted);font-size:13px">${I.SEGURIDAD.map(m => `<li>${A.esc(m)}</li>`).join('')}</ul>
        <div class="ceja mt mb">Obras de referencia</div>${I.OBRAS.map(o => `<div class="aviso ok"><b>${A.esc(o.nombre)}</b> · ${A.esc(o.fecha)} — ${A.esc(o.datos)}</div>`).join('')}</div>
    </div></div>`;
  }
  function plasticpeople(el) {
    const P = CC.pp;
    el.innerHTML = `<div class="pad"><div class="aviso m">Datos de fuentes públicas consultadas el 17-12-2026 (web, catálogo B2B Aug26, Material Bank, prensa). Colores aproximados a partir de fotos de muestra; sin densidad ni Euroclase publicadas. Pendientes: ${P.EMPRESA.pendientes.join(', ')}.</div>
      <div class="cat-grid mt" style="grid-template-columns:repeat(auto-fill,minmax(210px,1fr))">${P.TABLEROS.map(t => `<div class="tarjeta" style="min-height:0"><div class="mini" style="height:110px;background:url(${CC.visor.texURL(t.id)}) center/cover"></div><div class="cuerpo"><span class="fam pboard">${A.esc(t.familia)} · ${t.aspecto}</span><b>${A.esc(t.nombre)}</b>
        <span class="faint num" style="font-size:11.5px">${t.espesores.join('/')} mm · ${t.formatos.map(x => x.join('×')).join(', ')}</span>
        <span class="muted" style="font-size:11.5px">ext. ${t.ext} · UV ${t.uv ? 'sí' : 'recubrir'} · suelo ${t.suelo}${t.precio ? ' · ' + t.precio : ''}</span>
        <span class="faint" style="font-size:11px">${A.esc(t.residuo)}</span></div></div>`).join('')}</div>
      <table class="t mt"><tr><td>Empresa</td><td>${A.esc(P.EMPRESA.nombre)} · ${A.esc(P.EMPRESA.sede)}</td></tr><tr><td>Web</td><td class="mono">${A.esc(P.EMPRESA.web)} · ${A.esc(P.EMPRESA.matriz)}</td></tr><tr><td>Declaraciones</td><td>${P.EMPRESA.claims.map(A.esc).join(' · ')}</td></tr><tr><td>Perfiles Poles</td><td>${P.POLES.map(x => x.seccion ? x.seccion.join('×') : 'Ø' + x.diametro).join(', ')} mm · largo 2.400</td></tr></table></div>`;
  }
  function mobiliario(el) {
    const P = CC.pp;
    el.innerHTML = `<div class="pad"><div class="cat-grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${P.MUEBLES.map(m => { const c = P.consumo(m); return `<div class="caja"><span class="fam ${m.fuente === 'LAB' ? 'lab' : 'pboard'}">${A.esc(m.colaborador)}</span><h3 class="mt">${A.esc(m.nombre)}</h3>
        <div class="num muted">${m.dims.join(' × ')} mm ${A.ev('sim', 'medidas')}</div><p class="faint" style="font-size:12px">${A.esc(m.desc || '')} ${A.esc(m.verificado)} · fuente ${A.esc(m.fuente)}</p>
        <div class="kpis">${A.kpi(f(c.kg, 1), 'kg', 'plástico ◇')}${A.kpi(f(c.tableros, 2), '', 'tableros equivalentes')}</div><div class="faint" style="font-size:11.5px;margin-top:6px">Estancias: ${m.estancia.join(', ')}</div></div>`; }).join('')}</div>
      <div class="aviso m mt">«${P.SIN_IDENTIFICAR.join('», «')}»: sin rastro público ni vínculo con PLASTICPeople; no se han inventado productos. Con enlace o cuenta se incorporan.</div></div>`;
  }

  // ---------- iPath · exteriores e infraestructura urbana (CC 3.7) ----------
  function ipathSVG() {
    // despiece axonométrico de la pieza bicomponente: losa HA350 con fibra, etiqueta RFID y plancha reciclada con nervios
    const iso = (x, y, z) => [165 + (x - z) * 0.866 * 50, 150 + (x + z) * 0.5 * 50 - y * 50], P = (x, y, z) => iso(x, y, z).map(n => n.toFixed(1)).join(',');
    const caja = (x0, y0, z0, lx, ly, lz, c) => `<polygon points="${P(x0, y0 + ly, z0)} ${P(x0 + lx, y0 + ly, z0)} ${P(x0 + lx, y0 + ly, z0 + lz)} ${P(x0, y0 + ly, z0 + lz)}" fill="${c[0]}"/><polygon points="${P(x0, y0, z0 + lz)} ${P(x0 + lx, y0, z0 + lz)} ${P(x0 + lx, y0 + ly, z0 + lz)} ${P(x0, y0 + ly, z0 + lz)}" fill="${c[1]}"/><polygon points="${P(x0 + lx, y0, z0)} ${P(x0 + lx, y0, z0 + lz)} ${P(x0 + lx, y0 + ly, z0 + lz)} ${P(x0 + lx, y0 + ly, z0)}" fill="${c[2]}"/>`;
    const L = 3, W = 1.5, NAR = ['#E8894A', '#b8622b', '#cf7438'], HOR = ['#d9d4ca', '#a9a398', '#bdb7ac'];
    let s = ''; for (let i = 0; i < 4; i++) s += caja(-L / 2 + 0.25 + i * 0.83, -0.72, -W / 2 + 0.1, 0.08, 0.07, W - 0.2, ['#c96f37', '#9e5226', '#b35e2d']);
    s += caja(-L / 2, -0.65, -W / 2, L, 0.06, W, NAR) + caja(-0.2, 0.0, 0.1, 0.24, 0.03, 0.16, ['#56DCE6', '#2f9aa3', '#3cb3bd']) + caja(-L / 2, 0.3, -W / 2, L, 0.24, W, HOR);
    const t = (x, y, z, dx, dy, txt) => { const [a, b] = iso(x, y, z); return `<line x1="${a}" y1="${b}" x2="${a + dx}" y2="${b + dy}"/><text x="${a + dx + 4}" y="${b + dy + 4}">${txt}</text>`; };
    return `<svg viewBox="0 0 470 300" class="ip-svg" role="img" aria-label="Pieza bicomponente iPath">${s}<g class="ip-cota">${t(L / 2, 0.42, -W / 2, 36, 0, 'Losa HA350 + fibra · 80/220')}${t(0.04, 0.02, 0.18, 150, 62, 'RFID · DPP + POI')}${t(L / 2, -0.62, -W / 2, 36, 0, 'Plancha 20 mm · molde perdido')}</g></svg>`;
  }
  // texturas de superficie iPath (acabados propuestos ◇: el catálogo cita formato, textura y accesibilidad) y modulación J
  const TEXIP = [['fratasado', 'Fratasado fino', 'aceras y terrazas'], ['estriado', 'Estriado antideslizante', 'rampas, pasos y carril bici'], ['arido', 'Árido visto', 'plazas y espacios cívicos'],
    ['botones', 'Botones táctiles', 'aviso podotáctil · accesibilidad'], ['barras', 'Barras direccionales', 'encaminamiento podotáctil'], ['drenante', 'Ranurado drenante', 'drenaje y resiliencia'], ['led', 'Canto con banda LED', 'pasos y cruces seguros']];
  const texCache = {};
  function texIPath(k, n = 160) { if (texCache[k + n]) return texCache[k + n]; const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); let sd = 7 + k.length; const R = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    x.fillStyle = '#c4bdb1'; x.fillRect(0, 0, n, n); for (let i = 0; i < n * n / 9; i++) { const v = 160 + Math.floor(R() * 60); x.fillStyle = `rgba(${v},${v - 4},${v - 12},${0.3 + R() * 0.4})`; const s = 1 + R() * (k === 'arido' ? 4 : 2); x.fillRect(R() * n, R() * n, s, s); }
    if (k === 'arido') for (let i = 0; i < n * 1.6; i++) { const v = 90 + Math.floor(R() * 90); x.fillStyle = `rgb(${v + 20},${v + 10},${v})`; x.beginPath(); x.ellipse(R() * n, R() * n, 1.5 + R() * 3.5, 1.2 + R() * 2.6, R() * 3, 0, 7); x.fill(); }
    if (k === 'estriado') for (let y = 4; y < n; y += 9) { x.fillStyle = 'rgba(60,56,50,.38)'; x.fillRect(0, y, n, 3); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, y + 3, n, 1.5); }
    if (k === 'botones') for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const cx = (i + 0.5) * n / 6, cy = (j + 0.5) * n / 6; const g = x.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, n / 15); g.addColorStop(0, '#f2efe8'); g.addColorStop(1, '#8f897e'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, n / 15, 0, 7); x.fill(); }
    if (k === 'barras') for (let i = 0; i < 4; i++) { const cx = (i + 0.5) * n / 4; const g = x.createLinearGradient(cx - n / 18, 0, cx + n / 18, 0); g.addColorStop(0, '#8f897e'); g.addColorStop(0.5, '#f2efe8'); g.addColorStop(1, '#8f897e'); x.fillStyle = g; x.fillRect(cx - n / 18, n * 0.06, n / 9, n * 0.88); }
    if (k === 'drenante') for (let i = 0; i < 5; i++) { x.fillStyle = '#2b2824'; x.fillRect(n * 0.1, (i + 0.5) * n / 5 - 2, n * 0.8, 4); }
    if (k === 'led') { x.fillStyle = 'rgba(86,220,230,.9)'; x.fillRect(0, n * 0.44, n, n * 0.12); x.fillStyle = 'rgba(86,220,230,.25)'; x.fillRect(0, n * 0.36, n, n * 0.28); }
    for (let i = 0; i < 30; i++) { x.strokeStyle = 'rgba(40,40,44,.5)'; x.lineWidth = 1; const px = R() * n, py = R() * n, a = R() * 6.28, l = 3 + R() * 4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } // fibra de neumático que asoma
    x.strokeStyle = 'rgba(60,56,50,.55)'; x.lineWidth = 2; x.strokeRect(1, 1, n - 2, n - 2); x.fillStyle = '#d6542f'; x.globalAlpha = 0.85; x.fillRect(0, n - 4, n, 4); x.globalAlpha = 1; // junta y canto de plancha reciclada
    return (texCache[k + n] = c.toDataURL('image/png')); }
  // modulación: llena una franja de ancho W y largo L (m) con la serie J (módulo 1,5 m) según el aparejo
  function modular(W, L, ap) { W = Math.max(1.5, Math.round(W / 1.5) * 1.5); L = Math.max(1.5, Math.round(L / 1.5) * 1.5); const out = [], bandas = [];
    if (ap === 'j2') { for (let z = 0; z < W - 1e-6; z += 1.5) bandas.push(1.5); }
    else if (ap === 'mixto') { let z = 0, k = 0; while (z < W - 1e-6) { const b = (k++ % 2 === 0 && W - z >= 3) ? 3 : 1.5; bandas.push(b); z += b; } }
    else { let z = 0; while (z < W - 1e-6) { const b = W - z >= 3 ? 3 : 1.5; bandas.push(b); z += b; } }
    const pref = { j2: 3, j4: 3, j8: 6, mixto: 4.5 }[ap] || 3, id = (l, a) => a === 1.5 ? (l === 1.5 ? 'J1' : 'J2') : ({ 3: 'J4', 4.5: 'J6', 6: 'J8', 7.5: 'J10', 1.5: 'J2' })[l];
    let z = 0; bandas.forEach((b, fila) => { let x = 0; const largos = b === 1.5 ? [3, 1.5] : [Math.min(pref, 7.5), 6, 4.5, 3, 1.5].filter((v, i, A) => A.indexOf(v) === i && v <= Math.max(pref, 3));
      if (fila % 2 === 1 && (ap === 'j2' || ap === 'j8')) { const l0 = b === 1.5 ? 1.5 : 3; out.push({ x, z, l: l0, a: b, id: id(l0, b) }); x += l0; }
      while (x < L - 1e-6) { const resto = L - x, l = largos.find(v => v <= resto + 1e-6) || 1.5; out.push({ x, z, l, a: b, id: id(l, b) }); x += l; } z += b; });
    return { W, L, piezas: out }; }
  function modSVG(m, tex) { const s = Math.min(640 / m.L, 230 / m.W), w = m.L * s, h = m.W * s, col = { J1: '#56DCE6', J2: '#C6F04D', J4: '#F2B705', J6: '#E8894A', J8: '#B79CF2', J10: '#9FD3E6' };
    return `<svg viewBox="-4 -4 ${w + 8} ${h + 8}" style="width:100%;max-height:270px" role="img" aria-label="Modulación iPath"><defs><pattern id="ipTex" patternUnits="userSpaceOnUse" width="${1.5 * s}" height="${1.5 * s}"><image href="${tex}" width="${1.5 * s}" height="${1.5 * s}" preserveAspectRatio="none"/></pattern></defs>
      ${m.piezas.map(p => `<g><rect x="${(p.x * s).toFixed(1)}" y="${(p.z * s).toFixed(1)}" width="${(p.l * s - 1.2).toFixed(1)}" height="${(p.a * s - 1.2).toFixed(1)}" fill="url(#ipTex)" stroke="${col[p.id]}" stroke-width="1.6"/>${p.l * s > 26 && p.a * s > 14 ? `<text x="${(p.x * s + 4).toFixed(1)}" y="${(p.z * s + 12).toFixed(1)}" font-size="10" font-family="JetBrains Mono,monospace" fill="#1d2228">${p.id}</text>` : ''}</g>`).join('')}</svg>`; }
  function ipath(el) {
    const IP = CC.ipath;
    if (!IP) { el.innerHTML = '<div class="pad"><div class="aviso">Datos de iPath no cargados.</div></div>'; return; }
    const M = IP.MODELO_M2, an = A.estado.an, casa = an.casa;
    // anillo de obra ◇: perímetro de la huella más 1,2 m de holgura, 1,5 m de ancho (J2 + J1 en esquinas)
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; casa.piezas.forEach(p => { if (p.oculto || !p.sx || p.fam === 'exterior') return; const b = CC.casa.caja(p); x0 = Math.min(x0, b[0]); x1 = Math.max(x1, b[3]); z0 = Math.min(z0, b[2]); z1 = Math.max(z1, b[5]); });
    const lx = (x1 - x0) + 2 * 1.2, lz = (z1 - z0) + 2 * 1.2, pbA = IP.anilloPB ? IP.anilloPB(casa.piezas) : null, anillo = pbA ? IP.tramo(pbA.m2 / 1.5, 1.5) : IP.tramo(2 * (lx + lz) + 4 * 1.5, 1.5); /* CC 3.9: perímetro de planta baja */
    const grupos = [...new Set(IP.APLICACIONES.map(a => a.grupo))];
    el.innerHTML = `<div class="pad">
      <div class="ip-cab"><div><span class="fam util">iPath · Eco-iPath by CUEVA ${A.ev('doc', 'catálogo municipal')}</span><h2 class="mt">${A.esc(IP.LEMA)}</h2>
        <p class="muted" style="max-width:62em">Infraestructura urbana modular y circular para los exteriores de la vivienda y para la ciudad: pavimentos, espacios públicos y equipamientos como activos reparables, verificables y preparados para nuevos usos. Pieza bicomponente de la serie J (los mismos formatos que i-Slab): ${A.esc(IP.PIEZA.base.material)} y ${A.esc(IP.PIEZA.losa.hormigon)} con ${A.esc(IP.PIEZA.losa.fibra)}. ${A.esc(IP.PIEZA.montaje)}.</p>
        <div class="ip-ciclo">${IP.CICLO.map((c, i) => { const [a, b] = c.split(' · '); return `<div><small>0${i + 1}</small><b>${A.esc(a)}</b><span>${A.esc(b)}</span></div>`; }).join('')}</div></div>
        <div class="ip-fig">${ipathSVG()}</div></div>
      <div class="kpis mt">${A.kpi(f(M.plasticoKg), 'kg/m²', 'plástico reciclado', 'real', A.ev('doc'))}${A.kpi(f(M.ha350M3, 2), 'm³/m²', 'hormigón HA350', '', A.ev('doc'))}${A.kpi(f(M.fibraKg, 1), 'kg/m²', 'fibra de neumático', '', A.ev('doc'))}${A.kpi(f(M.masaKg), 'kg/m²', 'masa total', '', A.ev('doc'))}${A.kpi(f(IP.PIEZA.losa.fibraKgM3), 'kg/m³', 'fibra en la losa (prefabricador)', '', A.ev('doc'))}</div>
      <div class="g2 mt">
        <div class="caja"><h3>Formatos de la serie J <span class="ceja">modelo material de Aspe aplicado por m² · J2 ${A.ev('doc')} resto ${A.ev('sim', 'derivado')}</span></h3>
          <table class="t"><thead><tr><th>Formato</th><th class="r">L × A m</th><th class="r">m²</th><th class="r">Plástico kg</th><th class="r">HA350 m³</th><th class="r">Fibra kg</th><th class="r">Masa t</th><th></th></tr></thead><tbody>
          ${IP.FORMATOS.map(j => `<tr><td class="mono">${j.id}</td><td class="r num">${f(j.l, 1)} × ${f(j.a, 1)}</td><td class="r num">${f(j.m2, 2)}</td><td class="r num">${f(j.plasticoKg, 1)}</td><td class="r num">${f(j.ha350M3, 2)}</td><td class="r num">${f(j.fibraKg, 1)}</td><td class="r num">${f(j.masaKg / 1000, 2)}</td><td>${A.ev(j.ev === 'doc' ? 'doc' : 'sim', j.ev === 'doc' ? 'Aspe' : '◇')}</td></tr>`).join('')}</tbody></table>
          <p class="faint mt" style="font-size:12px">Canto de losa ≈80 mm peatonal y ≈220 mm rodado (prefabricador). Las series J coinciden con los formatos i-Slab 2026.1; la masa por formato aplica el modelo de 225 kg/m² de Aspe, que corresponde a la losa peatonal: en rodado la masa sube con el canto ◇.</p></div>
        <div class="caja"><h3>Exteriores de la vivienda CC <span class="ceja">${A.ev('sim', 'propuesta de la plataforma')}</span></h3>
          ${IP.EXTERIORES.map(e => `<div class="aviso m" style="margin-bottom:6px"><b>${A.esc(e.nombre)}</b> — ${A.esc(e.uso)}</div>`).join('')}
          <table class="t mt"><tr><td>Anillo de obra de tu diseño activo</td><td class="r num">${f(anillo.m2, 0)} m² · ${f(anillo.piezasJ2)} J2 eq.</td></tr><tr><td>Plástico reciclado</td><td class="r num">${f(anillo.plasticoKg / 1000, 2)} t</td></tr><tr><td>Hormigón HA350</td><td class="r num">${f(anillo.ha350M3, 1)} m³</td></tr><tr><td>Masa</td><td class="r num">${f(anillo.masaKg / 1000, 1)} t</td></tr></table>
          <p class="faint mt" style="font-size:12px">Anillo de 1,5 m a 0,75 m del perímetro de planta baja del diseño activo (J2, J1 y piezas de ajuste). Primero pista de los robots durante el montaje; después acera o vuelta al stock. Orden de magnitud ◇.</p></div>
      </div>
      <div class="caja mt"><h3>Texturas y modulación <span class="ceja">módulo de 1,5 m · series J ${A.ev('doc')} · acabados ${A.ev('sim', 'propuesta')}</span></h3>
        <div class="ip-tex">${TEXIP.map(([k, n, u], i) => `<button class="ip-t${i === 1 ? ' on' : ''}" data-tex="${k}"><img src="${texIPath(k)}" alt=""><b>${A.esc(n)}</b><span>${A.esc(u)}</span></button>`).join('')}</div>
        <div class="ip-mod mt"><div class="ip-ctl">
          <label>Ancho <select id="ipW">${[1.5, 3, 4.5, 6, 9, 12].map(v => `<option value="${v}"${v === 4.5 ? ' selected' : ''}>${f(v, 1)} m</option>`).join('')}</select></label>
          <label>Largo <input id="ipL" type="range" min="6" max="48" step="1.5" value="21"><output id="ipLo">21 m</output></label>
          <label>Aparejo <select id="ipA"><option value="j2">J2 a matajuntas (acera)</option><option value="j4">J4 en cuadrícula (plaza)</option><option value="j8">J8 rodado (aparcamiento)</option><option value="mixto">J6 + J2 por bandas (carril y acera)</option></select></label></div>
          <div id="ipPlano" class="mt"></div><div id="ipRes" class="kpis mt"></div>
          <p class="faint" style="font-size:12px">Las piezas salen de la serie J con juntas de 1,5 m y canto de plancha reciclada visible; la masa y el plástico aplican el modelo por m² de Aspe ${A.ev('doc')}. Acabados y aparejos: propuesta de la plataforma ◇; ninguna combinación acredita resbaladicidad, accesibilidad ni carga.</p></div></div>
      <div class="caja mt"><h3>Catálogo urbano · ${IP.APLICACIONES.length} aplicaciones <span class="ceja">${A.ev('doc', 'catálogo municipal iPath')}</span></h3>
        <div class="ip-apl">${grupos.map(g => `<div class="ip-gr"><div class="ceja mb">${A.esc(g)}</div>${IP.APLICACIONES.filter(a => a.grupo === g).map(a => `<div class="ip-a"><i>${A.esc(a.icono)}</i><div><b>${String(a.n).padStart(2, '0')} · ${A.esc(a.nombre)}</b><span class="mono faint">${A.esc(a.series)}</span></div></div>`).join('')}</div>`).join('')}</div>
        <p class="muted mt" style="font-size:12.5px">Prestaciones transversales: ${IP.TRANSVERSALES.map(A.esc).join(' · ')}. Fases: ${IP.FASES.map((x, i) => `${i + 1}. ${A.esc(x)}`).join(' · ')}.</p></div>
      <div class="caja mt"><h3>Demostrador municipal de Aspe · LIFE R-Mob TraceLoop <span class="ceja">${A.ev('doc', 'Aspe Municipal OS v21')} base de diseño, no medición</span></h3>
        <div class="kpis">${A.kpi(f(IP.ASPE.superficie), 'm²', 'infraestructura cuantificada')}${A.kpi(f(IP.ASPE.plasticoKg / 1000, 1), 't', 'plástico')}${A.kpi(f(IP.ASPE.ha350M3, 2), 'm³', 'HA350')}${A.kpi(f(IP.ASPE.fibraKg / 1000, 2), 't', 'fibra reciclada')}${A.kpi(f(IP.ASPE.masaKg / 1000, 1), 't', 'masa total')}${A.kpi(f(IP.ASPE.lectores), '', 'lectores de referencia')}</div>
        <table class="t mt"><thead><tr><th>Familia</th><th>Actuación</th><th class="r">m²</th><th>Notas</th></tr></thead><tbody>${IP.ASPE.familias.map(x => `<tr><td class="mono">${A.esc(x.id)}</td><td>${A.esc(x.nombre)}</td><td class="r num">${x.m2 ? f(x.m2) : '—'}</td><td class="muted">${A.esc(x.nota)}</td></tr>`).join('')}</tbody></table></div>
      <p class="faint mt" style="font-size:12px">Fuentes: ${IP.FUENTES.map(x => A.esc(x.txt)).join(' · ')}. Nada de esta ficha acredita aptitud estructural ni de uso; las cifras de Aspe son base de proyecto.</p>
    </div>`;
    let tex = 'estriado'; const $q = (q) => el.querySelector(q);
    const pintarMod = () => { const m = modular(+$q('#ipW').value, +$q('#ipL').value, $q('#ipA').value), cnt = {}; m.piezas.forEach(p => { cnt[p.id] = (cnt[p.id] || 0) + 1; }); const m2 = m.W * m.L, t = IP.tramo(m.L, m.W);
      $q('#ipLo').textContent = f(m.L, 1) + ' m'; $q('#ipPlano').innerHTML = modSVG(m, texIPath(tex, 120));
      $q('#ipRes').innerHTML = A.kpi(f(m.piezas.length), 'piezas', Object.entries(cnt).map(([k, v]) => v + ' ' + k).join(' · ')) + A.kpi(f(m2, 1), 'm²', f(m.W, 1) + ' × ' + f(m.L, 1) + ' m') + A.kpi(f(t.plasticoKg / 1000, 2), 't', 'plástico reciclado', 'real') + A.kpi(f(t.masaKg / 1000, 1), 't', 'masa (losa peatonal)') + A.kpi(f(t.ha350M3, 1), 'm³', 'HA350'); };
    el.querySelectorAll('.ip-t').forEach(b => b.onclick = () => { el.querySelectorAll('.ip-t').forEach(x => x.classList.toggle('on', x === b)); tex = b.dataset.tex; pintarMod(); });
    ['#ipW', '#ipL', '#ipA'].forEach(q => $q(q).addEventListener('input', pintarMod)); pintarMod();
  }

  A.secciones.catalogo = {
    mostrar(el) {
      if (this.pestana) { pestana = this.pestana; this.pestana = null; }
      el.innerHTML = `<div class="cabsec"><div><div class="ceja"><span class="n">04</span>Catálogo interactivo · ${D.COMP.length} componentes · ${Object.keys(D.MAT).length} materiales</div><h1>Catálogo verificable</h1><p class="lead">Cada referencia separa geometría CUEVA documentada, referencia comercial transcrita y pieza especial del laboratorio. Las masas y emisiones llevan su evidencia: cian documentado, ámbar hipótesis.</p></div>
        ${A.seg('pest', [['comp', 'Componentes'], ['islab', 'i-Slab 2026.1'], ['pp', 'PlasticPeople'], ['ipath', 'iPath · exteriores'], ['mue', 'Mobiliario'], ['mat', 'Materiales'], ['rob', 'Robots'], ['neu', 'Neuronas']], pestana)}</div>
        <div id="catCuerpo"></div>`;
      A.onSeg(el.querySelector('.cabsec'), (k, v) => { pestana = v; this.cuerpo(el); });
      this.cuerpo(el);
    },
    cuerpo(el) {
      const c = el.querySelector('#catCuerpo');
      if (pestana === 'islab') return islab(c); if (pestana === 'ipath') return ipath(c); if (pestana === 'pp') return plasticpeople(c); if (pestana === 'mue') return mobiliario(c);
      if (pestana === 'mat') return materiales(c); if (pestana === 'rob') return robots(c); if (pestana === 'neu') return neuronas(c);
      c.innerHTML = `<div class="split" style="min-height:auto"><div><div class="pad fila" style="border-bottom:1px solid var(--line)">${A.seg('fam', FAM, filtro)}<input type="text" id="busca" placeholder="Buscar pieza, marca o función…" value="${A.esc(busca)}" style="max-width:280px"></div><div id="catLista"></div></div><div class="lado" id="fichaCat"></div></div>`;
      A.onSeg(c, (k, v) => { if (k === 'fam') { filtro = v; lista(c.querySelector('#catLista')); } });
      c.querySelector('#busca').oninput = (e) => { busca = e.target.value.toLowerCase(); lista(c.querySelector('#catLista')); };
      lista(c.querySelector('#catLista')); ficha(c.querySelector('#fichaCat'), D.comp(sel));
    },
    actualizar(el) { this.cuerpo(el); }
  };
})();
