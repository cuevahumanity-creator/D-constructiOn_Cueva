/* Análisis integral del diseño: masas, materiales, ciclo de vida, energía, higrotermia, estructura,
   piel, dilatación, fuego, acústica, circularidad y coste. Resultados orientativos de concepto. */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const A = CC.analisis = {};
  const M = CC.mat, F = CC.fisica, D = CC.datos;

  A.opcionesDefecto = () => ({
    vida: 50, redKg: D.LCA.redKg, redDescarbon: 0.03, origenIslab: 'auto', distPXC: D.LCA.distancias.PXC, importarPXC: false, finPlastico: 'reciclado', recPB: 1.0,
    ce: 2.0, cpPiel: 1.2, dTcal: 50, dTfrio: 30, ventRen: 0.4, recuperador: 0.75, aislSuelo: 0.08, fkPXC: 18.1, gammaM: 3, kTemp: 0.75, kCreep: 0.5
  });

  // separación de rastreles a partir del viento sobre la piel (se calcula antes de generar)
  A.viento = function (d, o) {
    o = o || A.opcionesDefecto();
    const cl = D.CLIMAS[d.clima], piel = D.comp(d.piel), m = D.MAT.PB;
    const q = cl.qb * o.ce * o.cpPiel * 1000; // N/m²
    const t = piel.dims[2] / 1000;
    const r = F.pielViento({ q, t, E: m.E * 1e9, s: 0.4, limite: 150, fy: m.fy * 1e6 / 1.5 });
    const s = Math.max(0.15, Math.min(0.6, Math.floor(r.sMax * 20) / 20));
    const chk = F.pielViento({ q, t, E: m.E * 1e9, s, limite: 150, fy: m.fy * 1e6 / 1.5 });
    const astra = F.pielViento({ q, t, E: m.E * 1e9, s: 1.15, limite: 150, fy: m.fy * 1e6 / 1.5 }); // clips a 1.150 mm en Astra-02
    return { q, s, sMax: r.sMax, delta: chk.delta, sigma: chk.sigma, astra, t };
  };

  A.GRUPOS = { exterior: 'Exteriores (tarimas, porches, celosías)', islab: 'i-Slab de hormigón', islabM: 'i-Slab metálica', islabC: 'i-Slab de madera CLT', cimentacion: 'Cimentación', estructura: 'Muros y estructura', envolvente: 'Envolvente y remates', cubierta: 'Cubierta y forjado ligeros', interior: 'Interior', carpinteria: 'Carpinterías', instalaciones: 'Instalaciones', mobiliario: 'Mobiliario', obra: 'Obra, maquinaria y desmontaje' };
  A.GRUPO_COLOR = { exterior: '#9bc48a', islab: '#9aa0ab', islabM: '#b9c2cc', islabC: '#c9a56b', cimentacion: '#7d8796', estructura: '#29BC29', envolvente: '#E8894A', cubierta: '#e1d7bc', interior: '#56dce6', carpinteria: '#9fd3e6', instalaciones: '#4a8fd4', mobiliario: '#F2B84B', obra: '#F59E0B' };
  A.masas = function (casa) {
    const d = casa.d, lineas = [], AC = CC.acero, IS = CC.islab, LO = Object.assign({ tip: 'A', h: 180 }, d.losa || {});
    const hayHA = casa.piezas.some(p => p.fam === 'islab' && !p.metalica);
    const push = (id, n, unidad, masaU, mat, mezcla, nota, grupo = 'estructura', origen = 'PP') => { if (n > 0 && masaU > 0) lineas.push({ id, n, unidad, masaU, masa: n * masaU, mat, mezcla, nota, grupo, origen }); };
    const cuenta = (t) => casa.piezas.filter(p => p.tipo === t);
    const vol = (ps) => M.sum(ps, p => p.sx * p.sy * p.sz), area = (ps) => M.sum(ps, p => p.sx * p.sy);
    // matriz i-Slab: placas por formato (planta, forjado y cubierta), hormigón o entramado metálico
    const grupoPl = {};
    casa.piezas.filter(p => p.fam === 'islab' && p.placa).forEach(p => { const k = (p.metalica ? 'JM ' : p.clt ? 'CLT ' : '') + p.tipo + (p.forjado ? ' forjado' : p.cubiertaPlaca ? ' cubierta' : ''); const q = grupoPl[k] = grupoPl[k] || { n: 0, m: 0, met: p.metalica, clt: p.clt, tipo: p.tipo }; q.n++; q.m += p.masa || 0; });
    Object.entries(grupoPl).forEach(([k, q]) => { if (q.clt) { push(k, q.n, 'ud', q.m / q.n, 'MAD', null, 'placa i-Slab de madera contralaminada ◇', 'islabC', 'PP'); return; } if (q.met) { const pm = AC.placaMetalica(D.comp(q.tipo).dims[0], D.comp(q.tipo).dims[1], Math.round(casa.cantoJM * 1000)); push(k, q.n, 'ud', q.m / q.n, 'ACL', pm.mezcla, 'placa de entramado metálico + PLASTICPeople ◇', 'islabM', 'PP'); }
      else push(k, q.n, 'ud', q.m / q.n, 'HA', null, 'i-Slab ' + LO.tip + '-' + LO.h, 'islab', 'ISLAB'); });
    casa.piezas.filter(p => p.tipo === 'RESTO').forEach(() => push('RESTO', 1, 'ud', 0.5625 * LO.h / 1000 * 2500 * IS.fraccion(LO.tip, LO.h), 'HA', null, 'resto in situ', 'islab', 'OBRA'));
    const cub = cuenta('J-cub'); if (cub.length && cub[0].clt) push('Cubierta i-Slab CLT', M.sum(cub, p => p.sx * p.sz), 'm²', casa.cantoJC * CC.madera.CLT.rho, 'MAD', null, '', 'islabC', 'PP');
    else if (cub.length) { const met = cub[0].metalica, kgm2 = met ? AC.placaMetalica(6000, 3000, Math.round(casa.cantoJM * 1000), 'cubierta').kgM2 : IS.autopeso(LO.tip, LO.h) * 1000 / 9.81;
      push(met ? 'Cubierta i-Slab metálica' : 'Cubierta i-Slab', M.sum(cub, p => p.sx * p.sz), 'm²', kgm2, met ? 'ACL' : 'HA', met ? AC.placaMetalica(6000, 3000, Math.round(casa.cantoJM * 1000), 'cubierta').mezcla : null, '', met ? 'islabM' : 'islab', met ? 'PP' : 'ISLAB'); }
    ['UH', 'PERNO'].forEach(t => { const ps = cuenta(t); if (ps.length) push(t, ps.length, 'ud', D.comp(t).masa, 'AC', null, 'enlace en seco i-Slab', hayHA ? 'islab' : 'islabM', hayHA ? 'ISLAB' : 'PP'); });
    // cimentación
    const zap = cuenta('ZAP'); if (zap.length) push('ZAP', M.sum(zap, p => p.volumen || p.sx * p.sy * p.sz), 'm³', 2400, 'HA', null, 'zapata corrida in situ', 'cimentacion', 'OBRA');
    const murG = casa.piezas.filter(p => p.murete && p.grout); if (murG.length) push('Relleno núcleos (grout)', murG.length * 2 * Math.PI * 0.04445 ** 2 * 0.2032, 'm³', 2300, 'HA', null, '', 'cimentacion', 'OBRA');
    const niv = cuenta('NIV'); if (niv.length) push('NIV', vol(niv), 'm³', 2400, 'HA', null, 'nivelación in situ', 'cimentacion', 'OBRA');
    const cm = cuenta('CM'); if (cm.length) push('CM', vol(cm), 'm³', 2400, 'HA', null, 'placa CM prefabricada i-Slab', 'cimentacion', 'ISLAB');
    ['REJ', 'ENA'].forEach(t => { const ps = cuenta(t); if (ps.length) push(t, ps.length, 'ud', D.comp(t).masa, D.comp(t).mat, null, '', 'cimentacion', t === 'ENA' ? 'ISLAB' : 'PP'); });
    ['A2', 'C2'].forEach(t => { const n = casa.piezas.filter(p => p.murete && p.tipo === t).length; if (n) push(t + ' murete', n, 'ud', D.comp(t).masa, 'PXC', null, '', 'cimentacion'); });
    const nMur = (t) => casa.piezas.filter(p => p.murete && p.tipo === t).length;
    // muros PLAEX
    ['A1', 'A2', 'C1', 'C2', 'DIN', 'VAR', 'J-01', 'R-01', 'S-01'].forEach(id => { const c = D.comp(id); push(id, (casa.bom[id] || 0) - nMur(id), 'ud', c.masa, c.mat, c.mezcla, null, 'estructura'); });
    if (d.relleno === 'PET' && casa.sistema === 'plaex') push('Relleno núcleos PET', ((casa.bom.A1 || 0) + (casa.bom.A2 || 0) * 2) * 2 * Math.PI * 0.04445 ** 2 * 0.1016, 'm³', D.MAT.PET.rho, 'PET', null, '', 'estructura');
    // acero: pilares, vigas, placas base y entramado
    ['HEB', 'VIG', 'PLB'].forEach(t => { const ps = cuenta(t); if (ps.length) push(t === 'HEB' && ps[0].madera ? 'PIM' : t === 'VIG' && ps[0].madera ? 'VIM' : t, ps.length, 'ud', t === 'PLB' ? D.comp('PLB').masa : M.mean(ps.map(p => p.masa)), ps[0].madera ? 'GLU' : 'ACE', null, ps[0].perfil || '', 'estructura'); });
    if (casa.sistema === 'acero') {
      const mt = AC.MONTANTES[Math.round(casa.mont * 1000)] || AC.MONTANTES[140], cn = AC.CANAL(Math.round(casa.mont * 1000));
      const madE = cuenta('STU').some(p => p.madera), kgMad = 0.045 * casa.mont * 420;
      push(madE ? 'STM' : 'STU', M.sum(cuenta('STU'), p => p.sy), 'm', madE ? kgMad : mt.kg, madE ? 'C24' : 'ACL', null, madE ? `C24 45×${Math.round(casa.mont * 1000)}` : `C${Math.round(casa.mont * 1000)}×${mt.b}×${mt.t}`, 'estructura');
      push(madE ? 'Durmiente y carrera C24' : 'TRK', M.sum(cuenta('TRK'), p => p.sx), 'm', madE ? kgMad : cn.kg, madE ? 'C24' : 'ACL', null, madE ? 'C24' : 'canal U', 'estructura');
      push(madE ? 'Cargadero C24' : 'CAB', M.sum(cuenta('CAB'), p => p.sx), 'm', madE ? 2 * kgMad : 2 * mt.kg, madE ? 'C24' : 'ACL', null, madE ? 'doble C24' : 'cargadero doble C', 'estructura');
      push('AIC', vol(cuenta('AIC')), 'm³', D.MAT.PET.rho, 'PET', null, 'PET entre montantes', 'envolvente');
      push('PBE', area(cuenta('PBE')) * 1.08, 'm²', casa.tbA * 950, 'PB', null, 'tablero exterior (8 % de retal ◇)', 'envolvente');
      push('PBI', area(cuenta('PBI')) * 1.08, 'm²', casa.tbA * 950, 'PB', null, 'tablero interior', 'interior');
    }
    // envolvente PLAEX y remates
    if (casa.sistema === 'plaex') {
      const piel = D.comp(d.piel); push(d.piel, casa.corte.tableros, 'tablero', piel.masa, 'PB', null, `${casa.corte.tableros} tableros · aprovechamiento ${(casa.corte.aprovechamiento * 100).toFixed(0)} %`, 'envolvente');
      push('RAS', casa.corte.rastreles * casa.niveles.length, 'ud', D.comp('RAS').masa * casa.Hmuro / 2.4, 'HDPE', null, '', 'envolvente');
      push('K-01', casa.corte.clips, 'ud', D.comp('K-01').masa, 'GFP', null, '', 'envolvente');
      const areaAis = M.sum(cuenta('AIS'), p => p.area);
      push('AIS', areaAis * casa.eA, 'm³', D.MAT[d.aislMat].rho, d.aislMat, null, `${areaAis.toFixed(1)} m² × ${(casa.eA * 1000).toFixed(0)} mm`, 'envolvente');
      const tra = cuenta('TRA'); if (tra.length) push('PB6-trasdosado', area(tra) * 1.08, 'm²', 0.006 * 950 + 0.4, 'PB', { PB: 0.93, HDPE: 0.07 }, 'PB6 + rastreles 30 mm', 'interior');
    }
    ['REC', 'VIE', 'REM', 'ALB'].forEach(t => { const ps = cuenta(t); if (ps.length) push(t, vol(ps), 'm³', 950, 'PB', null, D.comp(t).nombre, 'envolvente'); });
    const arr = cuenta('ARR'); if (arr.length) push('ARR', M.sum(arr, p => p.sx), 'm', 0.6, 'AC', null, 'perfil de arranque', 'envolvente');
    push('MEM', casa.areaCub + (d.trasdosado && casa.sistema === 'plaex' ? casa.areaTras : 0), 'm²', 0.15, 'LDPE', null, '', 'envolvente');
    if (!casa.losaMet) push('AIS-suelo', casa.area * 0.08, 'm³', D.MAT.PET.rho, 'PET', null, 'PET bajo suelo técnico', 'interior');
    // cubierta y forjado ligeros
    const bF = casa.piezas.filter(p => p.tipo === 'B-01' || p.tipo === 'F-01');
    ['B-01', 'F-01'].forEach(id => { const ps = bF.filter(p => p.tipo === id); if (ps.length) push(id, ps.length, 'ud', M.mean(ps.map(p => D.comp(id).masa * p.luz / 3)), 'CEL', null, '', 'cubierta'); });
    // interior
    const sue = cuenta('SUE'); if (sue.length) push('SUE', M.sum(sue, p => p.sx * p.sz), 'm²', 24, 'PB', D.comp('SUE').mezcla, 'suelo técnico PB20 + rastreles + PET', 'interior');
    if (casa.sistema === 'acero') { const hT = casa.Hmuro, mt70 = AC.MONTANTES[70]; const kgm = 2 * 0.012 * 950 * hT + mt70.kg * hT / 0.6 + 2 * 0.94 + 0.07 * hT * 20;
      push('TAB', casa.mTabique, 'm', kgm, 'PB', { PB: 2 * 0.012 * 950 * hT / kgm, ACL: (mt70.kg * hT / 0.6 + 1.88) / kgm, PET: 0.07 * hT * 20 / kgm }, 'tabique C70 + PET + 2 × PLASTICPeople 12', 'interior'); }
    else push('TAB', casa.mTabique, 'm', D.comp('TAB').masa, 'PB', D.comp('TAB').mezcla, '', 'interior');
    const pui = cuenta('PUI'); if (pui.length) push('PUI', pui.length, 'ud', 0.72 * 2.03 * 0.04 * 950 * 0.5, 'PB', null, 'hoja de puerta interior aligerada ◇', 'interior');
    const klima = casa.piezas.some(p => p.modelo === 'KLIMA'), K = D.comp('KLIMA');
    ['VEN', 'PUE'].forEach(id => { const c = D.comp(id); push(klima ? id + ' KLIMA-PUR' : id, casa.bom[id] || 0, 'ud', klima ? K.masa * (id === 'PUE' ? 1.3 : 1) : c.masa, klima ? 'BPU' : c.mat, klima ? K.mezcla : c.mezcla, klima ? 'bio-PUR + triple vidrio (masa ◇)' : null, 'carpinteria'); });
    push('INS', casa.areaUtil, 'm²', D.comp('INS').masa, 'PP', null, '', 'instalaciones');
    const mue = cuenta('MUE'); if (mue.length && CC.pp) push('Mobiliario PLASTICPeople', mue.length, 'ud', M.mean(mue.map(p => CC.pp.consumo(CC.pp.mueble(p.mueble)).kg)), 'PB', null, 'muebles de colaboradores y diseños CC (masa ◇)', 'mobiliario');
    // D-constructiOn: escaleras, barandillas, pórtico de volado, tarimas, porches, pérgolas y celosías
    const fracEst = (fam) => fam === 'acero' ? 0.12 : fam === 'pala' ? (CC.dcon ? CC.dcon.MAT.GFR.macizo : 0.32) : 1; // sección hueca equivalente ◇
    const matEst = (fam) => fam === 'acero' ? 'ACE' : fam === 'pala' ? 'GFR' : 'GLU', rhoEst = (fam) => fam === 'acero' ? 7850 : fam === 'pala' ? 1900 : 420;
    const estr = (ps, id, nota, grupo) => { if (!ps.length) return; const fam = ps[0].fam; push(id, vol(ps), 'm³', rhoEst(fam) * fracEst(fam), matEst(fam), null, nota + (fam === 'pala' ? ' · segmento de pala recuperada ◇' : fam === 'acero' ? ' · perfil hueco equivalente ◇' : ' · GL24h'), grupo, 'PP'); };
    const esp = cuenta('ESP'); if (esp.length) push('ESP', vol(esp), 'm³', 950, 'PB', null, `${esp.length} peldaños de tablero 2 × 20 mm`, 'interior');
    const esz = cuenta('ESZ'); if (esz.length) push('ESZ', M.sum(esz, p => Math.max(p.sx, p.sz)) * 1.15, 'm', 16, 'ACE', null, 'zanca UPN 140 equivalente ◇', 'interior');
    const esc = cuenta('ESC'); if (esc.length) push('ESC', M.sum(esc, p => p.sy), 'm', 15, 'ACE', null, 'mástil de caracol Ø 120 ◇', 'interior');
    const bar = cuenta('BAR'); if (bar.length) push('BAR', M.sum(bar, p => p.metros || Math.max(p.sx, p.sz)), 'm', 21, 'PB', { PB: 0.86, AC: 0.14 }, 'peto de tablero 20 mm sobre montantes', 'exterior');
    estr(casa.piezas.filter(p => p.portico), 'Pórtico de volado (postes y jácena)', 'bajo el forjado sobre el porche', 'estructura');
    estr(casa.piezas.filter(p => (p.tipo === 'POS' || p.tipo === 'VPR') && !p.portico && p.fam !== 'exterior'), 'Postes, jácenas y viguetas exteriores', 'porches y pérgolas', 'exterior');
    const tar = cuenta('TAR'); if (tar.length) push('TAR', M.sum(tar, p => p.area || p.sx * p.sz), 'm²', 0.025 * 950, 'PB', null, 'tarima de tablero PLASTICPeople 25 mm ◇', 'exterior');
    const rat = cuenta('RAT'); if (rat.length) push('RAT', vol(rat), 'm³', 950 * 0.6, 'HDPE', null, 'rastrel de perfil reciclado (sección aligerada ◇)', 'exterior');
    const plt = cuenta('PLT'); if (plt.length) push('PLT', plt.length, 'ud', 0.8, 'PP', null, 'plot regulable', 'exterior');
    const lam = casa.piezas.filter(p => p.tipo === 'LAM' || (p.tipo === 'VPR' && p.fam === 'exterior')); if (lam.length) push('LAM', vol(lam), 'm³', 950, 'PB', null, 'lamas de pérgola de plástico reciclado (rejilla Nanca)', 'exterior');
    estr(casa.piezas.filter(p => ['PAR', 'CMB', 'DUR'].includes(p.tipo)), 'Pares, cumbrera y durmientes de cubierta inclinada', 'cubierta ligera sobre la placa', 'cubierta');
    const fal = cuenta('FAL'); if (fal.length) push('FAL', M.sum(fal, p => p.area || p.sx * p.sz), 'm²', 0.02 * 950 + 0.10 * 40, 'PB', { PB: 0.83, PET: 0.17 }, 'faldón: tablero CPA 20 mm + aislamiento PET 100 mm ◇', 'cubierta');
    const pin = cuenta('PIN'); if (pin.length) push('PIN', M.sum(pin, p => p.area || 0), 'm²', 0.03 * 950, 'PB', null, 'piñones de tablero PLASTICPeople 30 mm', 'cubierta');
    const lmv = cuenta('LMV'); if (lmv.length) push('LMV', vol(lmv), 'm³', 950, 'PB', null, 'lamas verticales de celosía de plástico reciclado ◇', 'exterior');
    const rie = cuenta('RIE'); if (rie.length) push('RIE', vol(rie), 'm³', 950, 'PB', null, 'rieles de anclaje de celosía', 'exterior');
    const cubP = cuenta('CUB'); if (cubP.length) push('CUB', M.sum(cubP, p => p.area || p.sx * p.sz), 'm²', 0.02 * 950, 'PB', null, 'tablero CPA de cubierta de porche', 'exterior');
    const dap = cuenta('DAP'); if (dap.length) push('DAP', vol(dap), 'm³', 2400, 'HA', null, 'dados de poste con árido RCD ◇', 'cimentacion', 'OBRA');
    lineas.forEach(l => { if (!l.mat) l.mat = D.comp(l.id) ? D.comp(l.id).mat : 'HA'; });
    const porMat = {}, porGrupo = {};
    lineas.forEach(l => { const mz = l.mezcla || { [l.mat]: 1 }; const g = porGrupo[l.grupo] = porGrupo[l.grupo] || { masa: 0, porMat: {} }; g.masa += l.masa;
      Object.entries(mz).forEach(([k, f]) => { porMat[k] = (porMat[k] || 0) + l.masa * f; g.porMat[k] = (g.porMat[k] || 0) + l.masa * f; }); });
    const total = M.sum(Object.values(porMat));
    const plastico = ['PB', 'TPE', 'GFP', 'PET', 'EPS', 'HDPE', 'PVC', 'LDPE', 'PP', 'CEL', 'BPU'];
    const mMadera = (porMat.MAD || 0) + (porMat.GLU || 0) + (porMat.C24 || 0);
    const mPlast = M.sum(plastico, k => porMat[k] || 0), mPXC = porMat.PXC || 0, mHA = porMat.HA || 0, mAcero = (porMat.ACE || 0) + (porMat.ACL || 0) + (porMat.AC || 0);
    const sinMatriz = total - mHA;
    return { lineas, porMat, porGrupo, total, mHA, mPXC, mPlast, mAcero, mMadera, sinMatriz, plastico, fracPlastSinMatriz: (mPlast + mPXC) / Math.max(1, sinMatriz), fracPolimerica: mPlast / Math.max(1, sinMatriz) };
  };

  /* ---------- Higrotermia y energía ---------- */
  A.FACTOR_MONTANTE = 0.5; // R efectiva / R nominal del PET entre montantes de acero (orden de magnitud ASHRAE 90.1 A9.2B) ◇
  A.capasMuro = function (d, o, variante = 'proyecto') {
    const m = D.MAT, rel = d.relleno === 'PET' ? m.PET.lambda : null;
    if (d.sistema === 'acero') {
      const AP = Object.assign({}, CC.acero.DEF, d.acero || {}), tb = AP.tablero / 1000, h = AP.montante / 1000;
      return { capas: [{ nombre: 'Tablero PLASTICPeople interior', d: tb, lambda: m.PB.lambda, mu: m.PB.mu },
        AP.entramado === 'madera' ? (() => { const fr = 0.045 / AP.paso, R = 1 / (fr / (h / m.C24.lambda) + (1 - fr) / (h / m.PET.lambda)); return { nombre: `Montantes C24 45×${AP.montante} a ${AP.paso * 1000} + PET (caminos paralelos)`, d: h, R, mu: m.PET.mu }; })()
          : { nombre: `Montantes C${AP.montante} a ${AP.paso * 1000} + PET (puente térmico ×${A.FACTOR_MONTANTE})`, d: h, R: h / m.PET.lambda * A.FACTOR_MONTANTE, mu: m.PET.mu },
        { nombre: 'Tablero PLASTICPeople exterior', d: tb, lambda: m.PB.lambda, mu: m.PB.mu }], blq: { R: 0 } };
    }
    const blq = F.bloqueNucleos({ espesor: 0.2032, fraccionMacizo: 0.85, lambdaMacizo: m.PXC.lambda, lambdaRelleno: rel });
    const capas = [];
    if (d.trasdosado) { capas.push({ nombre: 'Trasdosado PB6', d: 0.006, lambda: m.PB.lambda, mu: m.PB.mu }); capas.push({ nombre: 'Cámara de instalaciones', d: 0.03, R: 0.17, mu: 1 }); capas.push({ nombre: 'Membrana difusión variable', d: 0.0002, lambda: 0.33, sd: 10 }); }
    capas.push({ nombre: 'Bloque PLAEX' + (rel ? ' + núcleos PET' : ''), d: 0.2032, R: blq.R, mu: 25 });
    capas.push({ nombre: m[d.aislMat].nombre, d: d.aislE, lambda: m[d.aislMat].lambda, mu: m[d.aislMat].mu });
    if (variante === 'proyecto') capas.push({ nombre: 'Cámara ventilada 27 mm', d: 0.027, ventilada: true, mu: 1 });
    capas.push({ nombre: D.comp(d.piel).nombre, d: D.comp(d.piel).dims[2] / 1000, lambda: m.PB.lambda, mu: m.PB.mu });
    return { capas, blq };
  };
  A.energia = function (casa, o) {
    const d = casa.d, cl = D.CLIMAS[d.clima], zona = cl.zona[0], lim = D.ULIM[zona];
    const muro = A.capasMuro(d, o);
    const Um = F.transmitancia(muro.capas, 'muro').U;
    const hJM = casa.cantoJM || 0.22, Rjm = (hJM - 0.032) / D.MAT.PET.lambda * 0.6;
    const capasCub = casa.cubT === 'JC' ? [{ nombre: 'Placa CLT', d: casa.cantoJC, lambda: D.MAT.MAD.lambda }, { nombre: 'PET sobre CLT', d: 0.14, lambda: 0.037 }, { nombre: 'Membrana', d: 0.001, lambda: 0.33 }]
      : casa.cubT === 'JM' ? [{ nombre: 'Tablero 12 (techo)', d: 0.012, lambda: 0.4 }, { nombre: 'Viguetas C + PET (puente ×0,6 ◇)', d: hJM - 0.032, R: Rjm }, { nombre: 'Tablero 20', d: 0.02, lambda: 0.4 }, { nombre: 'Membrana', d: 0.001, lambda: 0.33 }]
      : casa.cubT === 'J' ? [{ nombre: 'Placa J', d: 0.18, lambda: 2.3 }, { nombre: 'PET', d: 0.16, lambda: 0.037 }, { nombre: 'Membrana', d: 0.001, lambda: 0.33 }]
      : [{ nombre: 'Casete B-01 (polímero celular)', d: 0.16, lambda: D.MAT.CEL.lambda }, { nombre: 'PET sobre casete', d: 0.10, lambda: 0.037 }, { nombre: 'Membrana', d: 0.001, lambda: 0.33 }];
    const Uc = F.transmitancia(capasCub, 'cubierta').U;
    const capasSuelo = casa.losaClt ? [{ nombre: 'PB20 suelo técnico', d: 0.02, lambda: 0.4 }, { nombre: 'Cámara', d: 0.03, R: 0.16 }, { nombre: 'PET', d: o.aislSuelo, lambda: 0.037 }, { nombre: 'Placa CLT', d: casa.cantoJC, lambda: D.MAT.MAD.lambda }]
      : casa.losaMet ? [{ nombre: 'Tablero 20 (pisable)', d: 0.02, lambda: 0.4 }, { nombre: 'Viguetas C + PET (puente ×0,6 ◇)', d: hJM - 0.032, R: Rjm }, { nombre: 'Tablero 12', d: 0.012, lambda: 0.4 }] : [{ nombre: 'PB20 suelo técnico', d: 0.02, lambda: 0.4 }, { nombre: 'Cámara', d: 0.03, R: 0.16 }, { nombre: 'PET', d: o.aislSuelo, lambda: 0.037 }, { nombre: 'Placa iSLAB', d: (casa.d.losa ? casa.d.losa.h : 180) / 1000 * (casa.d.losa && casa.d.losa.tip !== 'M' ? CC.islab.fraccion(casa.d.losa.tip, casa.d.losa.h) : 1), lambda: 2.3 }];
    const Us = F.transmitancia(capasSuelo, 'suelo').U;
    const Uw = casa.piezas.some(p => p.modelo === 'KLIMA') ? D.comp('KLIMA').Uw : 0.9;
    const Am = casa.areaMuroNeta, Ac = casa.areaCub, As = casa.area, Aw = casa.areaHuecos;
    const psi = 0.10 * casa.perimetro * casa.niveles.length + 0.05 * M.sum(casa.huecos, h => 2 * (h.ancho + h.alto)); // puentes térmicos ◇
    const HT = Um * Am + Uc * Ac + Us * As * 0.7 + Uw * Aw + psi; // b = 0,7 para suelo sobre cámara
    const V = casa.area * casa.niveles.length * 2.5;
    const HV = 0.34 * o.ventRen * V * (1 - o.recuperador);
    const H = HT + HV;
    const Qperd = 0.024 * cl.HDD * H; // kWh/a
    const solar = M.sum(casa.huecos, h => h.area * 0.5 * (h.n[1] === 1 ? 380 : h.n[1] === -1 ? 90 : 210)) * 0.6; // kWh/a temporada (◇)
    const internas = 3.5 * casa.areaUtil * 24 * 200 / 1000;
    const gamma = (solar + internas) / Math.max(Qperd, 1), eta = gamma === 1 ? 0.8 : (1 - gamma ** 4) / (1 - gamma ** 5);
    const Qcal = Math.max(0, Qperd - eta * (solar + internas));
    const Qref = 0.024 * cl.CDD * H * 0.5 + solar * 0.4;
    const Qacs = 18 * casa.areaUtil;
    const elec = Qcal / D.LCA.scopCal + Qref / D.LCA.seerRef + Qacs / 2.8 + 15 * casa.areaUtil; // + electrodomésticos/iluminación
    return { Um, Uc, Us, Uw, lim, zona, cumple: { muro: Um <= lim.muro, cubierta: Uc <= lim.cubierta, suelo: Us <= lim.suelo, hueco: Uw <= lim.hueco },
      HT, HV, H, V, Qperd, solar, internas, Qcal, Qref, Qacs, elec, kwhM2: Qcal / casa.areaUtil, capasMuro: muro.capas, blq: muro.blq, capasCub, capasSuelo, psi };
  };
  A.glaser = function (d, variante) {
    const cl = D.CLIMAS[d.clima]; const { capas } = A.capasMuro(d, null, variante);
    return F.glaser(capas, 20, 0.55, cl.Tene, cl.HRene, 'muro');
  };

  /* ---------- Estructura (bajada de cargas por metro de muro) ---------- */
  A.estructura = function (casa, o) {
    const d = casa.d, cl = D.CLIMAS[d.clima];
    if (casa.sistema === 'acero') {
      const E = casa.acero, utilV = Math.max(...E.checksV.map(c => Math.max(c.util, c.flecha / c.lim))), qv = cl.qb * o.ce * 0.8;
      return { sistema: 'acero', viga: E.viga, pilar: E.pilar, checksV: E.checksV, chkP: E.chkP, vigueta: E.vigueta, nPilares: E.nPilares, cargas: E.cargas, utilV, util: Math.max(utilV, E.chkP.util), ok: utilV <= 1 && E.chkP.ok,
        curva: [], maxPlantas: null, lim: E.chkP.NbRd, Nact: E.chkP.N,
        montajeLibre: { Mvuelco: qv * casa.Hmuro ** 2 / 2, Mest: Infinity, ok: true, nota: 'Paneles de entramado atornillados a pilar y canal: no hay paño libre; arriostrar los pilares hasta colocar vigas y placas.' }, zapata: E.chkP.N / 150 };
    }
    const gMuro = 11.3 * 9.81 / 1000 / (0.4064 * 0.1016); // kN/m² de paño (A1 documentado) ≈ 2,68
    const gCub = d.cubierta === 'J' ? 3.155 + 0.6 : (58 * 9.81 / 1000) / 2.25 + 0.6; // kN/m²
    const gFor = d.forjado === 'J' ? 3.155 + 1.0 : (96 * 9.81 / 1000) / 2.25 + 1.0;
    const qUso = 2.0, qNieve = cl.sk, qMant = 1.0;
    const trib = casa.luzMax / 2 + 0.1; // franja tributaria del muro más cargado (luz/2)
    const tribInt = casa.lineasApoyo.length ? casa.luzMax : trib;
    const hPl = casa.pitchNivel, curva = [];
    const Anet = 0.19, E = D.MAT.PXC.E * 1e9, I = (0.2032 ** 3 / 12) * (0.19 / 0.2032);
    const NRd = o.fkPXC * 1000 * Anet / o.gammaM * o.kTemp * o.kCreep; // kN/m
    const Nb = Math.PI ** 2 * E * o.kCreep * I / (casa.Hmuro ** 2) / o.gammaM / 1000; // kN/m
    const lim = Math.min(NRd, Nb);
    const porPlanta = 1.35 * (gMuro + 0.35) * hPl;
    let maxPlantas = 0;
    for (let n = 1; n <= 10; n++) {
      const N = n * porPlanta + (n - 1) * (1.35 * gFor + 1.5 * qUso) * tribInt + (1.35 * gCub + 1.5 * Math.max(qNieve, qMant)) * tribInt;
      curva.push({ n, N, util: N / lim, alturaM: n * hPl });
      if (N <= lim) maxPlantas = n;
    }
    const nAct = casa.niveles.length, Nact = curva[nAct - 1].N;
    // viento sobre el muro (vuelco del paño libre durante el montaje antes de la cubierta)
    const qv = cl.qb * o.ce * 0.8; // kN/m² presión media
    const Mvuelco = qv * casa.Hmuro ** 2 / 2, Mest = (gMuro * casa.Hmuro) * 0.2032 / 2 * 0.9;
    return { gMuro, gCub, gFor, qNieve, trib: tribInt, NRd, Nb, lim, curva, maxPlantas, Nact, util: Nact / lim, ok: Nact <= lim,
      montajeLibre: { Mvuelco, Mest, ok: Mest >= Mvuelco, nota: 'Paño libre sin arriostrar antes de cubierta: requiere varillas atadas o puntales provisionales.' },
      zapata: Nact / 150 };
  };

  /* ---------- Piel: dilatación y viento ---------- */
  A.piel = function (casa, o) {
    const d = casa.d, piel = D.comp(d.piel), alfa = D.MAT.PB.alfa;
    const Lmax = Math.max(piel.dims[0], piel.dims[1]) / 1000;
    const dil = F.dilatacion(alfa, Lmax, o.dTcal), con = F.dilatacion(alfa, Lmax, o.dTfrio);
    const junta = 0.006;
    const colisa = dil / 2 + 0.002; // punto fijo central: la mitad a cada lado + 2 mm
    const juntaNecesaria = Math.max(junta, dil + 0.002);
    const ha = F.dilatacion(10e-6, Lmax, o.dTcal);
    return { alfa, Lmax, dil, con, junta, colisa, juntaNecesaria, ok: junta >= dil + 0.001, hormigon: ha, viento: A.viento(d, o) };
  };

  /* ---------- Fuego y acústica ---------- */
  A.fuego = function (casa, masas) {
    const interior = masas.lineas.filter(l => ['PB6-trasdosado', 'PB20-suelo', 'SUE', 'TAB', 'INS', 'MEM', 'PBI', 'PUI', 'Mobiliario PLASTICPeople'].includes(l.id));
    const qf = F.cargaFuego(interior.map(l => ({ masa: l.masa, Hc: l.mezcla ? M.sum(Object.entries(l.mezcla), ([k, f]) => f * (D.MAT[k].Hc || 0)) : D.MAT[l.mat].Hc })), casa.areaUtil);
    const pielEuro = D.MAT.PB.euro, aisEuro = D.MAT[casa.d.aislMat].euro;
    const altura = casa.yCub + 0.2;
    const reqPiel = altura <= 10 ? 'D-s3,d0' : altura <= 18 ? 'C-s3,d0' : 'B-s3,d0';
    const reqCamara = 'B-s3,d0';
    return { qf, interior, pielEuro, aisEuro, altura, reqPiel, reqCamara, pielOk: /^[A-D]/.test(pielEuro), camaraOk: /^[AB]/.test(aisEuro),
      mitigacion: ['Grado ignifugado de Plastic Board con clasificación ensayada (EN 13501-1)', 'Barreras cortafuegos horizontales en la cámara ventilada en cada forjado y alrededor de huecos', 'Zócalo y contorno de huecos con piezas A1/A2-s1,d0', 'Ensayo a escala (tipo BS 8414 / LEPIR 2) del sistema completo'] };
  };
  A.acustica = function (casa) {
    const acero = casa.sistema === 'acero';
    const m = acero ? 2 * casa.tbA * 950 + 4 : 11.3 / (0.4064 * 0.1016) + 11.4 + (casa.d.trasdosado ? 5.7 : 0); // kg/m²
    const Rm = acero ? F.leyMasa(m) + 10 : F.leyMasa(m) + (casa.d.trasdosado ? 4 : 0), Rv = 34; // doble hoja con absorbente: +10 dB ◇
    const Sm = casa.areaMuroNeta, Sw = casa.areaHuecos, S = Sm + Sw;
    const Rg = -10 * Math.log10((Sm * 10 ** (-Rm / 10) + Sw * 10 ** (-Rv / 10)) / S);
    return { m, Rm, Rv, Rg, D2m: Rg - 2, req: 30, ok: Rg - 2 >= 30 };
  };

  /* ---------- Ciclo de vida EN 15978 · por línea, grupo y material ----------
     A4 con la ruta real: el hormigón i-Slab sale de la planta más cercana (PLASTICPeople, Plasencia o Menorca); el resto, de
     PLASTICPeople (criterio del encargo); el hormigón in situ, de una central a 30 km ◇. Camión articulado con carga completa
     y ferry RoPax en los tramos marítimos. */
  A.acv = function (casa, masas, energia, o) {
    const L = D.LCA, MAT = D.MAT, UB = CC.ubic;
    const sitio = (casa.d.parcela && casa.d.parcela.lat != null) ? casa.d.parcela : (UB ? UB.sitioPorDefecto(casa.d) : null);
    const sum = UB && sitio ? UB.suministro(sitio) : null;
    const rutaDe = (origen) => !sum ? { carretera: origen === 'OBRA' ? L.obraHormigon : 250, mar: 0 } : origen === 'OBRA' ? { carretera: L.obraHormigon, mar: 0, tramos: ['central de hormigón ◇'] } : origen === 'ISLAB' ? sum.rutas[o.origenIslab && o.origenIslab !== 'auto' ? o.origenIslab : sum.islab] : sum.rutas.PP;
    const vacio = () => ({ A1A3: 0, A4: 0, A5: 0, B4: 0, C1: 0, C2: 0, C3: 0, C4: 0, D: 0, masa: 0 });
    const mod = vacio(), porGrupo = {}, porMatAcc = {}, lineasAcv = [];
    const efDe = (k) => k === 'PB' ? MAT.PB.ef * o.recPB + MAT.PB.efV * (1 - o.recPB) : MAT[k].ef;
    masas.lineas.forEach(l => {
      const g = porGrupo[l.grupo] = porGrupo[l.grupo] || vacio(), ru = rutaDe(l.origen), mz = l.mezcla || { [l.mat]: 1 }, la = { id: l.id, grupo: l.grupo, origen: l.origen, ...vacio() };
      Object.entries(mz).forEach(([k, f]) => {
        const m = l.masa * f, mt = MAT[k]; if (!mt || m <= 0) return; const ef = efDe(k);
        const a13 = m * ef;
        let a4 = m / 1000 * (ru.carretera * (l.origen === 'OBRA' ? L.camion : L.articulado) + (ru.mar || 0) * L.ropax);
        if (k === 'PXC' && o.importarPXC) a4 += m / 1000 * 6000 * L.barco;
        const a5 = m * (L.residuoObra[k] ?? L.residuoObra.otros) * ef;
        const plast = !['HA', 'AC', 'ACE', 'ACL', 'VID', 'MAD', 'GLU', 'C24'].includes(k);
        let fin = mt.fin; if (plast && (o.finPlastico === 'incineracion' || o.finPlastico === 'vertedero')) fin = 0;
        const c2 = m / 1000 * 50 * L.camion, c3 = m * fin * (k === 'PXC' ? 0.08 : plast ? L.reciclaje : 0.005), noRec = m * (1 - fin);
        const c4 = plast && o.finPlastico === 'incineracion' ? noRec * L.incineracion * (k === 'PXC' ? 0.6 : 1) : noRec * L.vertedero;
        const neto = Math.max(0, m * fin - m * mt.rec), dmod = -neto * Math.max(0, mt.efV - L.reciclaje) * L.calidadD * (plast ? 1 : 0.3);
        const v = { A1A3: a13, A4: a4, A5: a5, C2: c2, C3: c3, C4: c4, D: dmod, masa: m };
        [mod, g, la].forEach(t => Object.entries(v).forEach(([q, x]) => t[q] += x));
        const pm = porMatAcc[k] = porMatAcc[k] || { k, nombre: mt.nombre, m: 0, ef, a13: 0, a4: 0, a5: 0, c3: 0, c4: 0, d: 0 };
        pm.m += m; pm.a13 += a13; pm.a4 += a4; pm.a5 += a5; pm.c3 += c3; pm.c4 += c4; pm.d += dmod;
      });
      lineasAcv.push(la);
    });
    // obra: maquinaria (A5) y desmontaje (C1)
    const go = porGrupo.obra = vacio();
    go.A5 = (o.horasGrua || 6) * L.gasoilGrua + (o.kwhRobots || 0) * o.redKg; go.C1 = casa.area * 2.0; mod.A5 += go.A5; mod.C1 += go.C1;
    // B4: reposiciones (piel o tablero exterior, instalaciones, carpinterías) dentro de su grupo
    const rep = (vidaE) => Math.max(0, Math.ceil(o.vida / vidaE) - 1), efPB = efDe('PB');
    masas.lineas.forEach(l => { let b4 = 0;
      if (l.id === casa.d.piel || l.id === 'PBE') b4 = l.masa * efPB * rep(L.vidaPiel);
      if (l.id === 'INS') b4 = l.masa * MAT.PP.ef * rep(L.vidaInstal);
      if (l.id === 'VEN' || l.id === 'PUE') b4 = l.masa * 1.25 * rep(L.vidaCarpinteria);
      if (b4) { porGrupo[l.grupo].B4 += b4; mod.B4 += b4; } });
    let b6 = 0; for (let y = 0; y < o.vida; y++) b6 += energia.elec * o.redKg * Math.pow(1 - o.redDescarbon, y);
    mod.B6 = b6;
    const inc = (t) => t.A1A3 + t.A4 + t.A5 + t.B4 + t.C1 + t.C2 + t.C3 + t.C4;
    Object.values(porGrupo).forEach(g => g.incorporado = inc(g));
    const incorporado = inc(mod), area = casa.areaUtil;
    const recIn = M.sum(Object.entries(masas.porMat), ([k, m]) => ['HA', 'AC', 'ACE', 'ACL', 'VID', 'MAD', 'GLU', 'C24'].includes(k) ? 0 : m * (MAT[k] ? MAT[k].rec : 0));
    const detalle = Object.values(porMatAcc);
    const biogenico = M.sum(Object.entries(masas.porMat), ([k, m]) => m * (MAT[k] && MAT[k].biog || 0)); // kgCO₂ almacenado (EN 16485), informado aparte
    return { mod, detalle, porGrupo, lineas: lineasAcv, incorporado, total: incorporado + mod.B6, porM2: { A1A3: mod.A1A3 / area, incorporado: incorporado / area, total: (incorporado + mod.B6) / area, D: mod.D / area },
      recIn, biogenico, botellas: recIn / L.botella, desviadoPLAEX: (masas.porMat.PXC || 0) * MAT.PXC.desviado, evitadoIncineracion: recIn * L.incineracion, base: L.base, area, sitio, suministro: sum };
  };
  // suma de módulos de los grupos elegidos (para el filtro de la huella)
  A.acvGrupos = function (acv, grupos) {
    const t = { A1A3: 0, A4: 0, A5: 0, B4: 0, C1: 0, C2: 0, C3: 0, C4: 0, D: 0, masa: 0, incorporado: 0 };
    grupos.forEach(g => { const q = acv.porGrupo[g]; if (q) Object.keys(t).forEach(k => t[k] += q[k] || 0); });
    return t;
  };

  A.circularidad = function (masas, o) {
    let num = 0, den = 0, desm = 0; const filas = [];
    Object.entries(masas.porMat).forEach(([k, m]) => {
      const mt = D.MAT[k];
      const vidaRel = k === 'PB' ? D.LCA.vidaPiel / 30 : 1;
      const r = F.mci({ M: m, Fr: mt.rec, Fu: 0, Cr: mt.fin, Ec: 0.85, Ef: 0.85, X: vidaRel });
      num += r.MCI * m; den += m; filas.push({ k, m, mci: r.MCI });
    });
    masas.lineas.forEach(l => { if (!['RESTO', 'AIS-suelo', 'Relleno núcleos PET'].includes(l.id) && !String(l.id).startsWith('Cubierta J')) desm += l.masa; });
    return { MCI: num / den, filas, desmontable: desm / masas.total, nota: 'MCI ponderado en masa (Ellen MacArthur Foundation, 2019). Uniones en seco: cola de milano, clips, rastreles atornillados.' };
  };

  A.coste = function (casa, masas) {
    let mat = 0; const filas = [];
    masas.lineas.forEach(l => {
      const c = D.comp(String(l.id).split(' ')[0]);
      let eur = c && c.eurPieza ? l.n * c.eurPieza : l.masa * (D.MAT[l.mat] ? D.MAT[l.mat].eur : 1);
      if (l.id === 'VEN') eur = l.n * 650; if (l.id === 'PUE') eur = l.n * 900; if (/^J\d/.test(l.id) || l.id === 'RESTO') eur = l.masa * 0.12 + l.n * 180;
      if (l.id === 'INS') eur = l.n * 95;
      mat += eur; filas.push({ id: l.id, eur });
    });
    return { material: mat, filas, porM2: mat / casa.areaUtil };
  };

  A.todo = function (d, o) {
    o = Object.assign(A.opcionesDefecto(), o || {});
    const vi = A.viento(d, o); d._sRastrel = vi.s;
    const casa = CC.casa.generar(d);
    const masas = A.masas(casa), energia = A.energia(casa, o);
    const est = A.estructura(casa, o), piel = A.piel(casa, o), fuego = A.fuego(casa, masas), acus = A.acustica(casa);
    const acv = A.acv(casa, masas, energia, o), circ = A.circularidad(masas, o), coste = A.coste(casa, masas);
    const glaser = { proyecto: A.glaser(d, 'proyecto'), sinCamara: A.glaser(d, 'sinCamara') };
    return { o, casa, masas, energia, est, piel, fuego, acus, acv, circ, coste, glaser, viento: vi };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
