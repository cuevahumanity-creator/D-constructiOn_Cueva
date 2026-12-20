/* Gemelo digital de la vivienda: identidad por pieza (EPC CUEVA-96), lotes, neuronas lectoras que provocan
   transiciones monótonas de estado, diario sellado en cadena SHA-256, pasaporte JSON-LD por pieza y gemelo
   operativo (modelo térmico RC de un nodo, CO₂ y humedad) con las reglas del Cueva Hub.
   Todos los lotes, lecturas y sensores son ◇ simulados: no acreditan procedencia ni conformidad. */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const G = CC.gemelo = {};
  const M = CC.mat, D = CC.datos;

  G.TIPO_COD = { A1: 0x11, A2: 0x12, A2D: 0x13, C1: 0x21, C2: 0x22, RC1: 0x31, DIN: 0x41, VAR: 0x51, 'J-01': 0x61, 'R-01': 0x62, 'S-01': 0x63, PB6: 0x71, PB12: 0x72, PB20: 0x73, PB3x1: 0x74, 'B-01': 0x81, 'F-01': 0x82, VEN: 0x91, PUE: 0x92, AIS: 0xA1, RAS: 0xA2, TAB: 0xA3 };
  G.FABRICA = { islab: 0x0D10, plaex: 0x0CA1, pboard: 0x0B12, lab: 0x0C0C, envolvente: 0x0E01, carpinteria: 0x0E02 };
  G.epc = (tipo, fam, lote, serie) => {
    const h = (v, n) => (v >>> 0).toString(16).padStart(n, '0').slice(-n);
    const tc = G.TIPO_COD[tipo] || (/^J/.test(tipo) ? 0x01 : 0xFF);
    return ('C5' + h(tc, 2) + h(G.FABRICA[fam] || 0xFFFF, 4) + h(lote, 6) + h(Math.floor(serie / 65536), 4) + h(serie % 65536, 6)).toUpperCase();
  };
  G.canon = function canon(v) {
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
    return JSON.stringify(v);
  };

  // Crea el gemelo a partir de la casa y de un calendario (segundos desde el inicio de obra por pieza n)
  G.crear = function (casa, calendario = {}, opc = {}) {
    const inicio = Date.parse(opc.inicio || '2027-03-01T07:00:00Z');
    const piezas = casa.piezas.filter(p => !p.oculto && p.tipo !== 'RESTO');
    const lotes = {}, porTipo = {};
    const out = piezas.map(p => {
      porTipo[p.tipo] = (porTipo[p.tipo] || 0) + 1;
      const serie = porTipo[p.tipo];
      const tam = p.fam === 'plaex' ? 72 : p.fam === 'islab' ? 1 : 30;
      const nLote = Math.ceil(serie / tam);
      const codLote = `DEMO-${p.tipo}-${String(nLote).padStart(2, '0')}`;
      lotes[codLote] = lotes[codLote] || { cod: codLote, tipo: p.tipo, fam: p.fam, n: 0, num: nLote, ensayo: { desv: +(0.3 * Math.sin(nLote * 1.7)).toFixed(2), estado: 'demostración' } };
      lotes[codLote].n++;
      const id = `N${p.nivel}-${p.tipo}-${String(serie).padStart(4, '0')}`;
      return { id, n: p.n, tipo: p.tipo, fam: p.fam, nivel: p.nivel, muro: p.muro, hilada: p.hilada, pos_mm: [Math.round(p.x * 1000), Math.round(p.y * 1000), Math.round(p.z * 1000)], lote: codLote,
        epc: G.epc(p.tipo, p.fam, nLote, serie), etapa: 0, estado: 'NO_ASIGNADA', tMontaje: calendario[p.n] };
    });
    return { casa, piezas: out, porN: new Map(out.map(x => [x.n, x])), lotes, diario: [], inicio, rechazos: 0 };
  };

  // Sella un evento en la cadena (génesis = 64 ceros)
  G.sellar = function (tw, e) {
    const prev = tw.diario.length ? tw.diario[tw.diario.length - 1].hash : '0'.repeat(64);
    const ev = { n: tw.diario.length + 1, ...e, prev };
    ev.hash = M.sha256(G.canon(ev));
    tw.diario.push(ev); return ev;
  };
  G.verificar = function (tw) {
    let prev = '0'.repeat(64);
    for (let i = 0; i < tw.diario.length; i++) {
      const ev = tw.diario[i]; const { hash, ...resto } = ev;
      if (ev.prev !== prev || M.sha256(G.canon(resto)) !== hash) return { integra: false, roto: i + 1, n: tw.diario.length };
      prev = hash;
    }
    return { integra: true, roto: null, n: tw.diario.length };
  };
  // Lectura de una neurona: solo avanza si la transición es monótona (lecturas regresivas se sellan como rechazo)
  G.leer = function (tw, pieza, neurona, ts, extra = {}) {
    const def = D.NEURONA_TIPOS.find(x => x.tipo === neurona);
    if (!def) return null;
    if (def.etapa < pieza.etapa || def.estado === pieza.estado) {
      tw.rechazos++;
      return G.sellar(tw, { ts, tipo: 'rechazo', neurona, hw: def.hw, pieza: pieza.id, epc: pieza.epc, de: pieza.estado, a: def.estado, motivo: 'transición regresiva o repetida' });
    }
    const de = pieza.estado; pieza.etapa = def.etapa; pieza.estado = def.estado;
    return G.sellar(tw, { ts, tipo: 'transicion', neurona, hw: def.hw, pieza: pieza.id, epc: pieza.epc, lote: pieza.lote, de, a: def.estado, ...extra });
  };

  // Genera el ciclo completo de lecturas: fábrica → transporte → obra → montaje → certificación
  G.cicloCompleto = function (tw, opc = {}) {
    const ini = tw.inicio, dia = 86400000;
    const fin = Math.max(0, ...tw.piezas.map(p => p.tMontaje || 0));
    const iso = (ms) => new Date(ms).toISOString();
    tw.piezas.forEach((p, i) => {
      const fab = ini - (p.fam === 'islab' ? 21 : 10) * dia + (i % 50) * 60000;
      G.leer(tw, p, 'ALTA_RFID', iso(fab - 3600000));
      G.leer(tw, p, 'MOLDE_FIN', iso(fab));
      G.leer(tw, p, 'ALMACEN', iso(fab + 2 * dia));
      G.leer(tw, p, 'ARCO_SALIDA_FABRICA', iso(ini - dia + (i % 30) * 60000));
      G.leer(tw, p, 'ARCO_ENTRADA_OBRA', iso(ini - 0.5 * dia + (i % 30) * 60000));
    });
    tw.piezas.slice().sort((a, b) => (a.tMontaje ?? 1e12) - (b.tMontaje ?? 1e12)).forEach(p => {
      if (p.tMontaje == null) return;
      const t = ini + p.tMontaje * 1000;
      if (p.fam === 'plaex' && p.tipo !== 'VAR') G.leer(tw, p, 'ROBOT_PINZA', iso(t - 25000), { robot: p.robot || 'R-COL', intentos: p.intentos || 1 });
      G.leer(tw, p, 'GRUA_OBRA', iso(t), { poi_mm: +(Math.abs(Math.sin(p.n * 12.9898) * 0.6) + 0.15).toFixed(2) });
    });
    const sinPOI = tw.piezas.filter(p => p.etapa < 5);
    if (!sinPOI.length) tw.piezas.forEach(p => G.leer(tw, p, 'CERTIFICADORA', iso(ini + fin * 1000 + 3600000)));
    return { certificado: !sinPOI.length, sinPOI: sinPOI.length };
  };

  G.pasaporte = function (tw, pieza) {
    const c = D.comp(pieza.tipo) || {}, mat = D.MAT[c.mat] || {};
    const hist = tw.diario.filter(e => e.pieza === pieza.id);
    return {
      '@context': { '@vocab': 'urn:cueva:dpp:' }, '@id': `urn:cueva:identidad:${pieza.epc}`, '@type': 'Pasaporte',
      codigo: `CUEVA-CC-${pieza.id}`, aviso: 'Ensayo virtual. Sin aprobación para obra. Lote DEMO sin trazabilidad certificada.',
      producto: { tipo: pieza.tipo, nombre: c.nombre, familia: c.familia, marca: c.marca, revision: c.rev, dims_mm: c.dims, masa_kg: c.masa, evidenciaMasa: c.ev && c.ev.masa, material: mat.nombre, contenidoReciclado: mat.rec, ifc: c.ifc },
      origen: { lote: pieza.lote, fabrica: '0x' + (G.FABRICA[pieza.fam] || 0).toString(16).toUpperCase(), epc: pieza.epc },
      posicion: { nivel: pieza.nivel, muro: pieza.muro, hilada: pieza.hilada, centro_mm: pieza.pos_mm },
      estado: { etapa: pieza.etapa, nombre: D.ETAPAS[pieza.etapa], estado: pieza.estado },
      PruebaDeInstalacion: hist.filter(e => e.neurona === 'GRUA_OBRA').map(e => ({ ts: e.ts, poi_mm: e.poi_mm, hash: e.hash })),
      FinDeVida: { desmontaje: c.reparacion, reciclable: mat.fin, ruta: c.familia === 'islab' ? 'Reutilización de placa o machaqueo' : 'Retorno a fabricante · regranulado' },
      historia: hist.map(e => ({ n: e.n, ts: e.ts, neurona: e.neurona, de: e.de, a: e.a, hash: e.hash })),
      integridad: { algoritmo: 'SHA-256', cadena: G.verificar(tw).integra }
    };
  };

  /* ---------- Gemelo operativo: modelo RC de un nodo + CO₂ + humedad ---------- */
  G.operacion = function (an, opc = {}) {
    const casa = an.casa, e = an.energia, cl = D.CLIMAS[casa.d.clima];
    const dias = opc.dias || 7, dt = 300, n = dias * 86400 / dt;
    const V = e.V, H = e.H, Cm = casa.areaUtil * (opc.inercia || 110) * 1000; // J/K: inercia ligera-media (◇ kJ/m²K)
    const ocup = opc.ocupantes || 3, Tset = 20, Tmax = 26, Pmax = Math.max(3000, H * 25);
    const rnd = M.rng(opc.seed || 9), serie = [], alertas = [];
    let Ti = 19, co2 = 600, w = 0.0075, kwh = 0;
    const ventilacion = (h) => opc.ventilacion ?? (h >= 23 || h < 7 ? 0.3 : 0.5); // renovaciones/h
    const estado = {};
    for (let k = 0; k <= n; k++) {
      const t = k * dt, h = (t / 3600) % 24, dia = Math.floor(t / 86400);
      const Te = cl.Tene + 4.5 * Math.sin((h - 9) / 24 * 2 * Math.PI) + rnd.normal(0, 0.3) + (dia % 3 === 1 ? -2 : 0);
      const sol = Math.max(0, Math.sin((h - 7) / 10 * Math.PI)) * casa.areaHuecos * 0.5 * 220 * (dia % 4 === 2 ? 0.3 : 1);
      const enCasa = h < 8.5 || h > 17.5 || dia % 7 >= 5 ? ocup : (dia % 2 ? 1 : 0);
      const Qint = 80 * enCasa + 3 * casa.areaUtil;
      const Hv = 0.34 * ventilacion(h) * V * (1 - 0.75);
      let Qh = 0; if (Ti < Tset) Qh = Math.min(Pmax, (Tset - Ti) * (H + Cm / dt));
      const dT = (-(H - e.HV + Hv) * (Ti - Te) + Qh + sol + Qint) * dt / Cm;
      Ti += dT; if (Ti > Tmax) Ti = Tmax; kwh += Qh * dt / 3.6e6;
      // CO₂: generación 0,005 L/s·persona (≈ 18 L/h) y dilución por renovación
      const nAch = ventilacion(h), gen = enCasa * 18 / 1000; // m³/h
      co2 += ((gen * 1e6 / V) - nAch * (co2 - 420)) * dt / 3600;
      // humedad: producción 0,05 kg/h·persona + cocina
      const prod = enCasa * 0.05 + ((h > 13 && h < 14) || (h > 20 && h < 21) ? 0.4 : 0);
      const we = 0.622 * cl.HRene * CC.fisica.psat(Te) / (101325 - cl.HRene * CC.fisica.psat(Te));
      w += (prod / (1.2 * V) - nAch * (w - we)) * dt / 3600;
      const pv = w * 101325 / (0.622 + w), rh = Math.min(1, pv / CC.fisica.psat(Ti));
      if (k % 3 === 0) serie.push({ t, h, Te, Ti, co2, rh: rh * 100, Qh, enCasa });
      // reglas del Hub con duración mínima
      [['co2', co2 > 1300, 20], ['rh', rh * 100 > 78, 90], ['tmin', Ti < 17, 0], ['tmax', Ti > 29, 0]].forEach(([kk, cond, min]) => {
        const s = estado[kk] = estado[kk] || { desde: null, activa: false };
        if (cond) { if (s.desde == null) s.desde = t; if (!s.activa && (t - s.desde) >= min * 60) { s.activa = true; const r = D.REGLAS_SENSOR.find(x => x.k === kk); alertas.push({ t, regla: r.etiqueta, sev: r.sev, valor: kk === 'co2' ? co2 : kk === 'rh' ? rh * 100 : Ti }); } }
        else { s.desde = null; s.activa = false; }
      });
    }
    return { serie, alertas, kwhCal: kwh, kwhCalAnualEst: kwh / dias * 150, dias };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
