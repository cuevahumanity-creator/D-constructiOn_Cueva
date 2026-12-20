/* Planificación del montaje: tareas derivadas del modelo, precedencias, camino crítico (CPM) y
   programación con recursos limitados (SGS serie) en tres modos: cuadrilla, automontaje y robotizado.
   Automontaje: pasos con ergonomía NIOSH por pieza. Logística: palés y camiones. Valores ◇ estimados. */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const MT = CC.montaje = {};
  const M = CC.mat, D = CC.datos, F = CC.fisica;

  MT.MODOS = {
    cuadrilla: { nombre: 'Cuadrilla profesional', personas: 4, robots: 0, rend: 'manual', eurHora: 32 },
    automontaje: { nombre: 'Automontaje asistido', personas: 3, robots: 0, rend: 'automontaje', eurHora: 0 },
    robotizado: { nombre: 'Robotizado: misma cuadrilla + 3 R-COL', personas: 4, robots: 3, rend: 'robot', eurHora: 32 }
  };

  // tareas: id, nombre, dur (h), pre, rec {personas, grua, robot}, fase (para 4D), grupo
  MT.tareas = function (an, modo, opc = {}) {
    const casa = an.casa, mo = MT.MODOS[modo], R = D.RENDIMIENTOS[mo.rend];
    const nRob = opc.robots ?? mo.robots, cicloRobot = opc.cicloRobot || 42; // s por bloque y robot (plataforma PLAEX: 255,6 bloques/h con 3 R-COL; se sustituye por el de la simulación)
    const T = [], add = (t) => { T.push(t); return t.id; };
    const P = Math.min(mo.personas, 4);
    add({ id: 'T00', nombre: 'Replanteo, ejes y verificación de lotes', dur: 3, pre: [], rec: { personas: 2 }, fase: -1, grupo: 'previos' });
    const nPlacas = casa.teselado.placas.length + casa.teselado.restos.length;
    // cimentación (muretes PLAEX o dados i-Slab) antes de la matriz
    const cuenta = (f) => casa.piezas.filter(f).length;
    let preMatriz = ['T00'];
    if (casa.cim && casa.cim.tipo !== 'solera') {
      const vol = casa.piezas.filter(p => ['ZAP', 'NIV'].includes(p.tipo)).reduce((a, p) => a + p.sx * p.sy * p.sz, 0);
      add({ id: 'TC1', nombre: `Excavación y hormigonado de ${casa.cim.tipo === 'dados' ? 'nivelaciones' : 'zapatas'} (${vol.toFixed(1)} m³)`, dur: 3 + vol * 1.5, pre: ['T00'], rec: { personas: 3 }, fase: -2, grupo: 'cimentacion', profesional: true });
      add({ id: 'TC2', nombre: 'Curado mínimo del hormigón ◇', dur: 48, pre: ['TC1'], rec: {}, fase: -2, grupo: 'cimentacion' });
      if (casa.cim.tipo === 'muretes') {
        const nb = cuenta(p => p.murete);
        add({ id: 'TC3', nombre: `Muretes PLAEX (${nb} piezas, ${casa.cim.nC} hiladas)`, dur: nb * (mo.rend === 'automontaje' ? 95 : 55) / 3600 / 2, pre: ['TC2'], rec: { personas: 2 }, fase: -1, grupo: 'cimentacion' });
        add({ id: 'TC4', nombre: 'Varillas, relleno de núcleos y rejillas', dur: 2 + nb * 0.01, pre: ['TC3'], rec: { personas: 2 }, fase: -0.5, grupo: 'cimentacion' });
        preMatriz = ['TC4'];
      } else {
        const nd = cuenta(p => p.tipo === 'CM'), ne = cuenta(p => p.tipo === 'ENA');
        add({ id: 'TC3', nombre: `Placas CM (${nd}) con grúa`, dur: 1 + nd * 0.25, pre: ['TC2'], rec: { personas: 2, grua: 1 }, fase: -1.5, grupo: 'cimentacion', profesional: true });
        add({ id: 'TC4', nombre: `Enanos metálicos (${ne}), tacos M12 y nivelación`, dur: ne * 0.5, pre: ['TC3'], rec: { personas: 2 }, fase: -1, grupo: 'cimentacion', profesional: true });
        preMatriz = ['TC4'];
      }
    }
    // matriz: rendimiento i-Slab (10 min + 0,4 min/m² por izado, 4 min por perno)
    const nPernos = cuenta(p => p.tipo === 'PERNO' && p.nivel === 0);
    const rend = CC.islab ? CC.islab.rendimiento(nPlacas, casa.area, nPernos) : { h: 2 + nPlacas * 0.6 };
    add({ id: 'T01', nombre: `Placas iSLAB (${nPlacas}) con grúa y cosido (${nPernos} pernos M24)`, dur: 1 + rend.h, pre: preMatriz, rec: { personas: 2, grua: 1 }, fase: 0, grupo: 'matriz', profesional: true });
    if (casa.sistema === 'acero') return MT.dcon(casa, MT.tareasAcero(casa, mo, R, T, add, cuenta), add);
    // muros por nivel, tramo y tongada de 8 hiladas
    const muros = casa.muros, tong = 8 * (casa.hB > 0.15 ? 0.5 : 1);
    const tongadas = Math.ceil(casa.nH / tong);
    casa.niveles.forEach(nv => {
      const preNivel = nv === 0 ? ['T01'] : [`F${nv}`];
      muros.filter(m => m.nivel === nv).forEach(m => {
        const piezasM = casa.piezas.filter(p => p.muro === m.id);
        const carr = piezasM.filter(p => p.tipo === 'J-01' || p.tipo === 'R-01').length;
        add({ id: `C-${m.id}`, nombre: `Junta y carril ${m.id}`, dur: carr * (mo.rend === 'automontaje' ? 4 : 2.5) / 60, pre: preNivel, rec: { personas: 1 }, fase: 1, grupo: 'carril', muro: m.id });
        for (let k = 0; k < tongadas; k++) {
          const c0 = k * tong, c1 = Math.min(casa.nH, (k + 1) * tong);
          const blq = piezasM.filter(p => p.fam === 'plaex' && p.tipo !== 'VAR' && p.hilada >= c0 && p.hilada < c1).length;
          if (!blq) continue;
          const pre = [k === 0 ? `C-${m.id}` : `B-${m.id}-${k - 1}`];
          // traba de esquinas: la tongada k exige la k-1 de los muros que comparten esquina (aproximación: mismos niveles)
          if (k > 0) muros.filter(o => o.nivel === nv && o.id !== m.id && !o.interior && !m.interior).forEach(o => { if (esquina(m, o)) pre.push(`B-${o.id}-${k - 1}`); });
          let dur, rec;
          if (mo.rend === 'robot' && nRob > 0) { dur = blq * cicloRobot / 3600; rec = { robot: 1, personas: 0.5 }; }
          else { dur = blq * R.bloqueS / 3600 / 2; rec = { personas: 2 }; }
          add({ id: `B-${m.id}-${k}`, nombre: `Hiladas ${c0 + 1}–${c1} · ${m.id}`, dur, pre, rec, fase: 2, grupo: 'muro', muro: m.id, bloques: blq, hiladas: [c0, c1] });
        }
        add({ id: `V-${m.id}`, nombre: `Varillas y tapa ${m.id}`, dur: (piezasM.filter(p => p.tipo === 'VAR').length * 0.25 + piezasM.filter(p => p.tipo === 'S-01').length * 0.03), pre: [`B-${m.id}-${tongadas - 1}`], rec: { personas: 2 }, fase: 3, grupo: 'muro', muro: m.id });
      });
      const finMuros = muros.filter(m => m.nivel === nv).map(m => `V-${m.id}`);
      if (nv < casa.niveles.length - 1) {
        const nF = casa.piezas.filter(p => p.nivel === nv + 1 && (p.tipo === 'F-01' || p.forjado)).length;
        add({ id: `F${nv + 1}`, nombre: `Forjado nivel ${nv + 1} (${nF} piezas)`, dur: 2 + nF * 0.35, pre: finMuros, rec: { personas: 3, grua: 1 }, fase: 3.5, grupo: 'forjado', profesional: true });
      }
    });
    const finTodos = muros.map(m => `V-${m.id}`);
    const nCub = casa.piezas.filter(p => p.fase === 7).length;
    add({ id: 'T07', nombre: `Cubierta (${nCub} casetes) con grúa`, dur: 1.5 + nCub / R.cubiertaUdH * 0 + nCub * 0.25, pre: finTodos, rec: { personas: 3, grua: 1 }, fase: 7, grupo: 'cubierta' });
    add({ id: 'T08', nombre: 'Membrana, remate de coronación y albardilla', dur: casa.areaCub * R.membranaM2H + casa.perimetro * 0.15, pre: ['T07'], rec: { personas: 2 }, fase: 7.5, grupo: 'cubierta' });
    const nCarp = casa.huecos.length;
    add({ id: 'T09', nombre: `Carpinterías (${nCarp})`, dur: nCarp * R.carpUdH / 2, pre: finTodos, rec: { personas: 2 }, fase: 5, grupo: 'envolvente' });
    add({ id: 'T10', nombre: `Recercados y vierteaguas (${nCarp} huecos)`, dur: nCarp * 0.6, pre: ['T09'], rec: { personas: 2 }, fase: 6.7, grupo: 'envolvente' });
    muros.filter(m => !m.interior).forEach(m => {
      const area = (m.Lext || m.L) * casa.Hmuro;
      add({ id: `A-${m.id}`, nombre: `Aislamiento ${m.id}`, dur: area * R.aislM2H / 2, pre: [`V-${m.id}`], rec: { personas: 2 }, fase: 6, grupo: 'envolvente', muro: m.id });
      add({ id: `R-${m.id}`, nombre: `Rastreles ${m.id}`, dur: area * 0.12 / 2, pre: [`A-${m.id}`], rec: { personas: 2 }, fase: 6.3, grupo: 'envolvente', muro: m.id });
      add({ id: `P-${m.id}`, nombre: `Perfil de arranque y piel Plastic Board ${m.id}`, dur: area * R.pielM2H / 2 + (m.Lext || m.L) * 0.05, pre: [`R-${m.id}`, 'T10'], rec: { personas: 2 }, fase: 6.6, grupo: 'envolvente', muro: m.id });
    });
    add({ id: 'T13', nombre: 'Instalaciones por canal y registros', dur: casa.areaUtil * R.instalM2H / 2, pre: finTodos, rec: { personas: 2 }, fase: 8, grupo: 'interior', profesional: true });
    add({ id: 'T14', nombre: 'Suelo técnico, tabiques y trasdosado', dur: (casa.mTabique * R.tabiqueMH + casa.area * casa.niveles.length * 0.25 + casa.areaTras * 0.2) / 2, pre: ['T08', 'T13'], rec: { personas: 2 }, fase: 8, grupo: 'interior' });
    add({ id: 'T15', nombre: 'Ronda de certificación y acta del gemelo', dur: 2, pre: ['T14', ...muros.filter(m => !m.interior).map(m => `P-${m.id}`)], rec: { personas: 1 }, fase: 9, grupo: 'cierre' });
    return MT.dcon(casa, T, add);
    function esquina(a, b) { // comparten extremo de eje
      if (a.eje === b.eje) return false;
      const pa = [[a.a, a.linea], [a.b, a.linea]].map(([s, l]) => a.eje === 'x' ? [s, l] : [l, s]);
      const pb = [[b.a, b.linea], [b.b, b.linea]].map(([s, l]) => b.eje === 'x' ? [s, l] : [l, s]);
      return pa.some(p => pb.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.05));
    }
  };
  /* D-constructiOn: pórtico de volado (antes del forjado), escaleras y barandillas, y exteriores (dados, tarimas, porches,
     pérgolas y celosías) al final; todo manual con operarios en turno (◇ rendimientos estimados). */
  MT.dcon = function (casa, T, add) {
    const n = (f) => casa.piezas.filter(f).length, id = (x) => T.find(t => t.id === x);
    const fin = id('T15'), forj = T.filter(t => /^F\d/.test(t.id));
    const nPor = n(p => p.portico), nDap = n(p => p.tipo === 'DAP');
    const nCi = n(p => p.cubIncl);
    if (nCi) { add({ id: 'TCI', nombre: `Cubierta ${(casa.cubInclinada && casa.cubInclinada.rects.length > 1) ? 'inclinada (' + casa.cubInclinada.rects.length + ' faldones)' : 'inclinada'}: ${casa.cubInclinada ? casa.cubInclinada.pares : 0} pares y ${casa.cubInclinada ? casa.cubInclinada.faldonM2.toFixed(0) : 0} m² de faldón CPA ◇`, dur: 3 + nCi * 0.12, pre: ['T08'], rec: { personas: 3, grua: 1 }, fase: 7.7, grupo: 'cubierta' }); if (fin) fin.pre.push('TCI'); }
    if (nDap) add({ id: 'TD1', nombre: `Dados de poste con árido RCD (${nDap}) ◇`, dur: 1 + nDap * 0.35, pre: ['T00'], rec: { personas: 2 }, fase: -1.2, grupo: 'cimentacion' });
    if (nPor) { add({ id: 'TPO', nombre: `Pórtico de volado: ${casa.portico.postes} postes y ${casa.portico.vigas} jácenas (${(casa.matExt || {}).nombre || ''})`, dur: 2 + nPor * 0.5, pre: nDap ? ['TD1', 'T01'] : ['T01'], rec: { personas: 3, grua: 1 }, fase: 3.2, grupo: 'estructura', profesional: true });
      forj.forEach(t => t.pre.push('TPO')); }
    const nEsc = n(p => p.fam === 'escalera'), escs = casa.escaleras || [];
    if (nEsc) add({ id: 'TES', nombre: `Escalera${escs.length > 1 ? 's' : ''} ${escs.map(e => e.tipo === 'caracol' ? 'de caracol' : 'de tramo recto').join(' y ')} (${n(p => p.tipo === 'ESP')} peldaños)`, dur: 3 + nEsc * 0.12, pre: forj.length ? forj.map(t => t.id) : ['T07'], rec: { personas: 2 }, fase: 8.3, grupo: 'interior' });
    const nBar = n(p => p.tipo === 'BAR');
    if (nBar) add({ id: 'TBA', nombre: `Barandillas (${((casa.barandillaHueco || 0) + ((casa.terrazas || {}).barandillaM || 0)).toFixed(1)} m)`, dur: 1 + nBar * 0.4, pre: nEsc ? ['TES', 'T08'] : ['T08'], rec: { personas: 2 }, fase: 8.4, grupo: 'interior' });
    const ex = casa.exteriores || {}, nTar = n(p => ['TAR', 'RAT', 'PLT'].includes(p.tipo)), nPer = n(p => (['POS', 'VPR', 'CUB', 'LAM'].includes(p.tipo)) && !p.portico && !p.celosia && !p.riel), nCel = n(p => p.celosia || p.riel);
    if (nTar) add({ id: 'TX1', nombre: `Tarimas PLASTICPeople (${(ex.tarimaM2 || 0).toFixed(0)} m²) sobre plots y rastreles reciclados`, dur: 1 + (ex.tarimaM2 || 0) * 0.35 / 2, pre: ['T08'], rec: { personas: 2 }, fase: 9.15, grupo: 'exterior' });
    if (nCel) add({ id: 'TX3', nombre: `Celosías de lamas de plástico reciclado (${ex.celosiaLamas || 0} lamas, ${(ex.celosiaM2 || 0).toFixed(0)} m²)`, dur: 1 + nCel * 0.05, pre: nTar ? ['TX1'] : ['T08'], rec: { personas: 2 }, fase: 9.4, grupo: 'exterior' });
    if (nPer) add({ id: 'TX2', nombre: `Porches y pérgolas (${((ex.porcheM2 || 0) + (ex.pergolaM2 || 0)).toFixed(0)} m²) · ${(casa.matExt || {}).nombre || ''}`, dur: 2 + nPer * 0.1, pre: nCel ? ['TX3'] : nTar ? ['TX1'] : ['T08'], rec: { personas: 2 }, fase: 9.3, grupo: 'exterior' });
    if (fin) ['TES', 'TBA', 'TX1', 'TX2', 'TX3'].forEach(x => { if (id(x)) fin.pre.push(x); });
    return T;
  };

  /* Sistema ligero: pórtico HEB → placas sobre vigas → paneles de entramado prefabricados (grúa o R-GRU) → acabados */
  MT.tareasAcero = function (casa, mo, R, T, add, cuenta) {
    const niveles = casa.niveles, ultimo = niveles.length - 1, nP = casa.acero.nPilares, nV = casa.acero.geo.vigas.length;
    const muros = casa.muros.filter(m => !m.interior), panelesDe = (nv) => muros.filter(m => m.nivel === nv).reduce((a, m) => a + (m.paneles || 1), 0);
    niveles.forEach(nv => {
      const pre = nv === 0 ? ['T01'] : [`F${nv}`];
      add({ id: `S${nv}P`, nombre: `Pilares ${casa.acero.pilar} nivel ${nv} (${nP}) con placa base y aplomado`, dur: 0.5 + nP * 0.4, pre, rec: { personas: 2, grua: 1 }, fase: 0.5 + nv * 3.4, grupo: 'estructura', profesional: true });
      add({ id: `S${nv}V`, nombre: `Vigas ${casa.acero.viga} nivel ${nv} (${nV}) atornilladas`, dur: 0.5 + nV * 0.5, pre: [`S${nv}P`], rec: { personas: 2, grua: 1 }, fase: 0.6 + nv * 3.4, grupo: 'estructura', profesional: true });
      const nPl = casa.teselado.placas.length, tipo = nv === ultimo ? casa.cubT : casa.forT;
      add({ id: nv === ultimo ? 'T07' : `F${nv + 1}`, nombre: `${nv === ultimo ? 'Cubierta' : 'Forjado'}: ${nPl} placas i-Slab ${tipo === 'JM' ? 'metálicas' : 'de hormigón'} sobre vigas`, dur: 1 + nPl * (tipo === 'JM' ? 0.4 : 0.6), pre: [`S${nv}V`], rec: { personas: 2, grua: 1 }, fase: nv === ultimo ? 7 : 3.5, grupo: nv === ultimo ? 'cubierta' : 'forjado', profesional: true });
      muros.filter(m => m.nivel === nv).forEach(m => add({ id: `W-${m.id}`, nombre: `Paneles steel frame ${m.id} (${m.paneles || 1}) y perfil de arranque`, dur: (m.paneles || 1) * 0.45 + 0.3, pre: [`S${nv}V`], rec: { personas: 2, grua: 1 }, fase: 2, grupo: 'muro', muro: m.id }));
    });
    const finPaneles = muros.map(m => `W-${m.id}`);
    add({ id: 'T08', nombre: 'Membrana, remate de coronación y albardilla', dur: casa.areaCub * R.membranaM2H + casa.perimetro * 0.15, pre: ['T07'], rec: { personas: 2 }, fase: 7.5, grupo: 'cubierta' });
    const nCarp = casa.huecos.length;
    add({ id: 'T09', nombre: `Carpinterías (${nCarp})`, dur: nCarp * R.carpUdH / 2, pre: finPaneles, rec: { personas: 2 }, fase: 5, grupo: 'envolvente' });
    add({ id: 'T10', nombre: `Recercados y vierteaguas (${nCarp} huecos)`, dur: nCarp * 0.6, pre: ['T09'], rec: { personas: 2 }, fase: 6.7, grupo: 'envolvente' });
    add({ id: 'T13', nombre: 'Instalaciones por el canto del entramado', dur: casa.areaUtil * R.instalM2H / 2, pre: ['T08', ...finPaneles], rec: { personas: 2 }, fase: 8, grupo: 'interior', profesional: true });
    const aPBI = casa.piezas.filter(p => p.tipo === 'PBI').reduce((a, p) => a + p.sx * p.sy, 0);
    add({ id: 'T14', nombre: `Tablero interior (${aPBI.toFixed(0)} m²), tabiques steel frame y suelo técnico`, dur: (aPBI * 0.3 + casa.mTabique * R.tabiqueMH * 1.2 + (casa.sueloT ? casa.area * niveles.length * 0.25 : 0)) / 2, pre: ['T13'], rec: { personas: 2 }, fase: 8.2, grupo: 'interior' });
    add({ id: 'T15', nombre: 'Ronda de certificación y acta del gemelo', dur: 2, pre: ['T14', 'T10'], rec: { personas: 1 }, fase: 9, grupo: 'cierre' });
    return T;
  };

  MT.planificar = function (an, modo, opc = {}) {
    const mo = MT.MODOS[modo], T = MT.tareas(an, modo, opc);
    const cap = { personas: opc.personas ?? mo.personas, grua: 1, robot: opc.robots ?? mo.robots ?? 0 };
    if (!cap.robot) T.forEach(t => { if (t.rec.robot) { delete t.rec.robot; t.rec.personas = 2; } });
    // la programación usa pasos de 0,25 h
    const Q = 4, Tq = T.map(t => ({ ...t, dur: Math.max(1, Math.ceil(t.dur * Q)), rec: Object.fromEntries(Object.entries(t.rec).map(([k, v]) => [k, Math.min(Math.ceil(v), cap[k] ?? Infinity)]).filter(([, v]) => v > 0)) }));
    const s = M.sgs(Tq, cap);
    const plan = s.plan.map(p => ({ ...p, inicio: p.inicio / Q, fin: p.fin / Q, dur: p.dur / Q }));
    const horas = s.duracion / Q, jornada = 8;
    const hp = M.sum(plan, p => p.dur * (p.rec.personas || 0));
    const hRob = M.sum(plan, p => p.dur * (p.rec.robot || 0));
    const hGrua = M.sum(plan.filter(p => p.rec.grua), p => p.dur);
    const crit = new Set(s.cpm.critica);
    plan.forEach(p => p.critica = crit.has(p.id));
    const eurMO = hp * mo.eurHora + (modo === 'automontaje' ? M.sum(plan.filter(p => p.profesional), p => p.dur * 2 * 38) : 0);
    const eurEq = hGrua * 95 + hRob * D.ROBOTS['R-COL'].eurHora;
    const kwh = hRob * D.ROBOTS['R-COL'].energiaKW;
    return { modo, nombre: mo.nombre, plan, horas, dias: horas / jornada, horasPersona: hp, horasRobot: hRob, horasGrua: hGrua, eurMO, eurEq, kwh, cap, cpm: s.cpm };
  };

  MT.comparar = function (an, opc = {}) {
    return Object.keys(MT.MODOS).map(k => MT.planificar(an, k, opc));
  };

  /* ---------- Automontaje: pasos, ergonomía y kit ---------- */
  MT.ERGO = {
    A1: { H: 0.35, V: 0.9, D: 0.6, A: 45, agarre: 'bueno', frec: 2 }, A2: { H: 0.35, V: 0.9, D: 0.6, A: 45, agarre: 'bueno', frec: 1 },
    C1: { H: 0.3, V: 0.9, D: 0.6, A: 30, agarre: 'bueno', frec: 1 }, DIN: { H: 0.45, V: 1.6, D: 0.8, A: 0, agarre: 'regular', frec: 0.2 },
    PB12: { H: 0.5, V: 1.0, D: 0.5, A: 0, agarre: 'malo', frec: 0.2 }, PB20: { H: 0.5, V: 0.8, D: 0.3, A: 0, agarre: 'malo', frec: 0.2 }, PB6: { H: 0.5, V: 1.0, D: 0.5, A: 0, agarre: 'malo', frec: 0.2 },
    'B-01': { H: 0.5, V: 2.6, D: 1.5, A: 0, agarre: 'regular', frec: 0.2 }, VEN: { H: 0.45, V: 1.2, D: 0.4, A: 0, agarre: 'regular', frec: 0.2 }, PUE: { H: 0.45, V: 1.1, D: 0.4, A: 0, agarre: 'regular', frec: 0.2 },
    AIS: { H: 0.3, V: 1.2, D: 0.5, A: 0, agarre: 'regular', frec: 2 }, RAS: { H: 0.3, V: 1.2, D: 0.5, A: 0, agarre: 'bueno', frec: 1 }
  };
  // Ergonomía: índice NIOSH (1991) para el levantamiento individual repetitivo y, para piezas pesadas,
  // peso de referencia de 25 kg (Guía técnica INSST, RD 487/1997) con capacidad de equipo de 2/3 (2 personas) y 1/2 (3-4 personas) de la suma.
  MT.FPOST = { DIN: 0.6, 'B-01': 0.6, VEN: 0.85, PUE: 0.85 };
  MT.ergonomia = function (id, masa) {
    const e = MT.ERGO[id] || { H: 0.4, V: 0.9, D: 0.5, A: 0, agarre: 'regular', frec: 1 };
    const r1 = F.niosh({ ...e, masa, durHoras: 2, personas: 1 });
    const fp = MT.FPOST[id] ?? (/^J\d|RESTO/.test(id) ? 0 : 1);
    const cap = (p) => 25 * fp * (p === 1 ? 1 : p === 2 ? 2 * 2 / 3 : p * 0.5);
    let personas = 1, medida = 'Manipulación individual', mecanico = false;
    if (masa > cap(1)) {
      personas = [2, 3, 4].find(p => masa <= cap(p));
      if (!personas) { mecanico = true; personas = 2; medida = 'Medio mecánico obligatorio (grúa, manipulador, ventosas o carro) + 2 personas de guiado'; }
      else medida = `Levantamiento en equipo de ${personas} personas (capacidad ${cap(personas).toFixed(0)} kg)`;
    } else if (r1.LI > 1) {
      const fs = [4, 2, 1, 0.5, 0.2]; let fOk = null; for (const f of fs) if (F.niosh({ ...e, masa, frec: f, durHoras: 2 }).LI <= 1) { fOk = f; break; }
      const sinGiro = F.niosh({ ...e, masa, A: 0, H: 0.25, durHoras: 2 });
      medida = sinGiro.LI <= 1 ? 'Una persona con acopio frontal pegado al muro (sin giro, carga cerca del cuerpo)' : fOk ? `Una persona a ≤ ${fOk} levantamientos/min con rotación` : 'Acopio elevado en bandeja y rotación de tareas';
    }
    return { personas, mecanico, medida, LI1: r1.LI, RWL: r1.RWL, e };
  };
  MT.pasosAutomontaje = function (an) {
    const casa = an.casa, d = casa.d, bom = casa.bom, pasos = [];
    const paso = (o) => { const p = { n: pasos.length + 1, ...o }; p.piezas = (p.piezas || []).filter(x => x.n > 0).map(x => { const c = D.comp(x.id); const masa = x.masa ?? (c ? c.masa : 0); return { ...x, nombre: c ? c.nombre : x.id, masa, ergo: MT.ergonomia(x.id, masa) }; });
      p.personas = Math.max(p.minPersonas || 1, ...p.piezas.map(x => x.ergo.personas)); p.mecanico = p.piezas.some(x => x.ergo.mecanico); pasos.push(p); };
    paso({ titulo: 'Recepción del kit y lectura de lotes', fase: -1, piezas: [], herramientas: ['Lector UHF (neurona Vector)', 'App del gemelo'], horas: 3, apto: true,
      texto: 'Cada palé llega con su etiqueta. El lector da de alta las piezas en el gemelo (ARCO_ENTRADA_OBRA → EN_OBRA). Separar por familia y lote; no mezclar lotes en un mismo paño.',
      riesgos: ['Palés de hasta 1.000 kg: solo con transpaleta'], comprobar: ['Lotes coinciden con el pedido', 'Sin piezas dañadas (collarín, cola de milano)'] });
    paso({ titulo: 'Colocación de la matriz iSLAB', fase: 0, piezas: casa.teselado.placas.map(p => ({ id: p.id, n: 1 })).reduce(agr, []), herramientas: ['Grúa autopropulsada (empresa)', 'Eslingas certificadas'], horas: 2 + casa.teselado.placas.length * 0.6, apto: false, profesional: 'Gruista y responsable de estructura',
      texto: 'Las placas J (0,7–8,7 t) NO son de automontaje. La familia solo replantea ejes y comprueba la cota cero.', riesgos: ['Carga suspendida: nadie bajo la placa'], comprobar: ['Planeidad ±3 mm (◇ umbral didáctico)', 'Ejes de 750 marcados'] });
    paso({ titulo: 'Junta de asiento y carril de transición', fase: 1, piezas: [{ id: 'J-01', n: bom['J-01'] }, { id: 'R-01', n: bom['R-01'] }, { id: 'E-01', n: casa.muros.filter(m => !m.interior).length }], herramientas: ['Cinta métrica', 'Nivel láser', 'Mazo de goma'], horas: (bom['R-01'] || 0) * 4 / 60, apto: true,
      texto: `El carril concilia la trama 750 con el paso 203,2: deja reservas de hasta ${Math.round(Math.max(...casa.reservas.map(r => r.extremo)) * 1000)} mm por extremo que cubre el retorno E-01. No rellenar con bloques cortados.`, riesgos: ['Rodillas: usar rodilleras'], comprobar: ['Carril continuo y alineado al eje', 'Junta sin pliegues'] });
    const blq = d.bloque, nBl = bom[blq] || 0, nMed = (bom.C1 || 0) + (bom.C2 || 0);
    const muroPorPaso = Math.ceil(casa.nH / 3);
    for (let k = 0; k < 3; k++) paso({ titulo: `Muros PLAEX: hiladas ${k * muroPorPaso + 1}–${Math.min(casa.nH, (k + 1) * muroPorPaso)}`, fase: 2, faseHasta: (k + 1) / 3, piezas: [{ id: blq, n: Math.round(nBl / 3) }, { id: d.bloque === 'A1' ? 'C1' : 'C2', n: Math.round(nMed / 3) }, k === 2 ? { id: 'DIN', n: bom.DIN || 0 } : { id: 'x', n: 0 }],
      herramientas: ['Mazo de goma', 'Nivel', 'Plantilla de hueco'], horas: nBl / 3 * D.RENDIMIENTOS.automontaje.bloqueS / 3600 / 1.5, apto: true,
      texto: 'Aparejo a matajunta: las esquinas cambian de dueño en cada hilada (muros en x en hiladas pares). La cola de milano guía; el collarín se asienta con un golpe seco. Subir en tongadas y nunca más de 24" (6 hiladas A1) por encima del tramo vecino más bajo (regla de la plataforma PLAEX).',
      riesgos: ['Posturas repetitivas: alternar tareas cada 30 min', k > 0 ? 'Trabajo a más de 1,2 m: andamio de borriqueta con barandilla' : 'Espalda: bloque a la altura de la cadera'], comprobar: ['Plomo y nivel cada 4 hiladas', 'Holgura de junta superior 4–18 mm (U02, banda ◇)'] });
    paso({ titulo: 'Varillas de atado y tapa de coronación', fase: 3, piezas: [{ id: 'VAR', n: bom.VAR }, { id: 'S-01', n: bom['S-01'] }], herramientas: ['Llave dinamométrica', 'Tensor'], horas: (bom.VAR || 0) * 0.3, apto: true,
      texto: 'Atar el paño antes de la cubierta: un paño libre de 2,5 m no resiste el viento de cálculo por su peso (ver Ingeniería). Tensar en cruz.', riesgos: ['Viento > 40 km/h: no trabajar en coronación'], comprobar: ['Par de apriete registrado en el gemelo'] });
    if (casa.niveles.length > 1) paso({ titulo: 'Forjado del nivel 1', fase: 3.5, piezas: [{ id: d.forjado === 'J' ? 'J8' : 'F-01', n: casa.piezas.filter(p => p.nivel === 1 && (p.tipo === 'F-01' || p.forjado)).length }], herramientas: ['Grúa (empresa)'], horas: 4, apto: false, profesional: 'Gruista y estructura', texto: 'Crecimiento arriba (V01): arriostramiento, fuego y vibración por validar.', riesgos: ['Caída en altura'], comprobar: ['Apoyo ≥ 75 mm'] });
    paso({ titulo: 'Cubierta de casetes', fase: 7, piezas: [{ id: d.cubierta === 'J' ? 'J2' : 'B-01', n: casa.piezas.filter(p => p.fase === 7).length }, { id: 'MEM', n: 0 }], herramientas: ['Manipulador telescópico o grúa ligera', 'Arnés y línea de vida'], horas: casa.piezas.filter(p => p.fase === 7).length * 0.4, apto: d.cubierta !== 'J', minPersonas: 3, profesional: d.cubierta === 'J' ? 'Gruista' : null,
      texto: `Casete de ${Math.round(D.comp('B-01').masa)} kg ◇: manipulación mecánica para subirlo; tres personas para posicionar. Luz máxima ${an.casa.limiteLuz} m.`, riesgos: ['Trabajo en cubierta: línea de vida obligatoria'], comprobar: ['Membrana con solapes de 100 mm'] });
    paso({ titulo: 'Carpinterías', fase: 5, piezas: [{ id: 'VEN', n: bom.VEN }, { id: 'PUE', n: bom.PUE }], herramientas: ['Atornillador', 'Cinta de estanqueidad', 'Cuñas'], horas: casa.huecos.length * 2, apto: true, texto: 'Premarco de HDPE atornillado a los núcleos; sellado con cinta, nunca con espuma.', riesgos: ['Vidrio: guantes anticorte'], comprobar: ['Escuadra y apertura'] });
    paso({ titulo: 'Aislamiento PET y rastreles', fase: 6.3, piezas: [{ id: 'AIS', n: Math.ceil(casa.areaMuroNeta / 0.72), masa: D.MAT[d.aislMat].rho * 0.72 * casa.eA }, { id: 'RAS', n: casa.corte.rastreles }], herramientas: ['Cúter de aislamiento', 'Atornillador'], horas: casa.areaMuroNeta * 0.4 / 1.5, apto: true,
      texto: `Rastreles verticales cada ${Math.round(casa.sRastrel * 1000)} mm (separación máxima por viento calculada). La cámara de 27 mm debe quedar abierta arriba y abajo: sin ella, la piel de plástico condensa (ver Glaser).`, riesgos: ['Fibras: mascarilla FFP2'], comprobar: ['Cámara ventilada continua', 'Rejilla antiinsectos en zócalo'] });
    paso({ titulo: 'Piel Plastic Board', fase: 6.6, piezas: [{ id: d.piel, n: casa.corte.tableros }, { id: 'K-01', n: casa.corte.clips }], herramientas: ['Sierra circular con guía (kerf 3 mm)', 'Atornillador', 'Plantilla de colisa'], horas: casa.areaMuroNeta * 0.9 / 1.5, apto: true,
      texto: `Un punto fijo por tablero en el centro y colisas de ±${Math.round(an.piel.colisa * 1000)} mm en el resto: el tablero de ${an.piel.Lmax} m se mueve ${(an.piel.dil * 1000).toFixed(1)} mm con ${an.o.dTcal} K.`, riesgos: [`Tablero de ${D.comp(d.piel).masa} kg con agarre malo: dos personas`, 'Viento: el tablero hace vela'], comprobar: ['Junta mínima entre tableros', 'Lote leído en el canto'] });
    paso({ titulo: 'Instalaciones', fase: 8, piezas: [{ id: 'INS', n: Math.round(casa.areaUtil) }], herramientas: ['Instalador autorizado'], horas: casa.areaUtil * 1.2, apto: false, profesional: 'Instalador eléctrico (REBT) y de fontanería', texto: 'Conducciones por el canal A2D y registros T-01, sin perforar la matriz.', riesgos: ['Riesgo eléctrico'], comprobar: ['Boletín de instalación'] });
    paso({ titulo: 'Interior: suelo técnico, tabiques y trasdosado', fase: 8, piezas: [{ id: 'PB20', n: Math.ceil(casa.area * casa.niveles.length / 2.88 * 1.05) }, { id: 'TAB', n: Math.round(casa.mTabique), masa: 8 }, { id: 'PB6', n: d.trasdosado ? Math.ceil(casa.areaTras / 2.88 * 1.08) : 0 }], herramientas: ['Atornillador', 'Sierra'], horas: casa.area * 0.6, apto: true, texto: 'Todo atornillado y registrable: cada tablero conserva su identidad para un segundo uso.', riesgos: ['Cortes'], comprobar: ['Registros accesibles'] });
    paso({ titulo: 'Acta final y pasaporte de la vivienda', fase: 9, piezas: [], herramientas: ['Neurona Titán Go Visión (dron)', 'App del gemelo'], horas: 2, apto: true, texto: 'Ronda de certificación: el dron y las lecturas cierran la cadena de actas SHA-256. Se emite el pasaporte JSON-LD de cada pieza.', riesgos: [], comprobar: ['Cadena íntegra', 'Ninguna pieza sin prueba de instalación'] });
    return pasos.sort((a, b) => a.fase - b.fase).map((p, i) => ({ ...p, n: i + 1 }));
    function agr(acc, x) { const f = acc.find(y => y.id === x.id); if (f) f.n += x.n; else acc.push({ ...x }); return acc; }
  };

  MT.logistica = function (an) {
    const casa = an.casa, bom = casa.bom, filas = [];
    const pal = (id, n, porPale, kgU) => { if (!n) return; const pales = Math.ceil(n / porPale); filas.push({ id, n, porPale, pales, kg: n * kgU, kgPale: Math.min(n, porPale) * kgU }); };
    pal(casa.d.bloque, bom[casa.d.bloque], casa.d.bloque === 'A1' ? 72 : 36, D.comp(casa.d.bloque).masa);
    pal('C1/C2', (bom.C1 || 0) + (bom.C2 || 0), 144, 5.7);
    pal('J-01 + R-01 + S-01', (bom['J-01'] || 0) + (bom['R-01'] || 0) + (bom['S-01'] || 0), 120, 2.0);
    pal(casa.d.piel, casa.corte.tableros, 30, D.comp(casa.d.piel).masa);
    pal('B-01', casa.piezas.filter(p => p.tipo === 'B-01').length, 8, 58);
    pal('Aislamiento PET', Math.ceil(casa.areaMuroNeta / 0.72), 60, 1.6);
    pal('Carpinterías', casa.huecos.length, 6, 48);
    pal('Rastreles + clips + varillas', 1, 1, 400);
    const pales = M.sum(filas, f => f.pales), kg = M.sum(filas, f => f.kg);
    const camiones = Math.max(Math.ceil(pales / 18), Math.ceil(kg / 24000));
    const placas = casa.teselado.placas.length, gondolas = Math.ceil(placas / 3);
    return { filas, pales, kg, camiones, gondolas, nota: 'Palé PLAEX de 36 bloques A2 (≈ 72 A1) y camión de 18 palés (plataforma PLAEX); góndola de 13,6 m con 3 placas ≤ 27 t (gemelo Menorca).' };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
