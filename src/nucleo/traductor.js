/* Traductor Nanca → D-constructiOn (CC 3.4).
   Convierte un modelo del generador Nanca (estancias rectangulares por planta en la trama de 0,75 m) en un diseño de la
   plataforma: estancias interiores con tipos CC, exteriores aparte (tarima, porche, pérgola, celosía, piscina), escalera
   y doble altura como huecos del forjado, huecos de fachada por estancia y una puerta por cuerpo, acabados PLASTICPeople
   equivalentes y el modo D-constructiOn (árido RCD, pala triturada, estructura exterior de pala recuperada).
   Todo lo que no tiene equivalente directo queda anotado en `notas` (cian = traducción directa, ámbar ◇ = adaptación). */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const T = CC.traductor = {};
  const U = 0.75, r3 = (v) => Math.round(v * 1000) / 1000;

  // tipo Nanca → tipo CC (catalogo.mjs de Nanca ↔ interior.js de CC)
  T.MAPA = {
    salon: 'salon', comedor: 'comedor', cocina: 'cocina', dormitorio: 'dormitorio', dormitorio_principal: 'dormitorio', despacho: 'estudio',
    vestidor: 'vestidor', bano: 'bano', aseo: 'aseo', lavadero: 'lavadero', despensa: 'almacen', instalaciones: 'almacen', trastero: 'almacen',
    garaje: 'garaje', recibidor: 'recibidor', pasillo: 'paso', distribuidor: 'paso', escalera: 'escalera', ascensor: 'almacen', doble_altura: 'vacio'
  };
  T.EXTERIOR = { porche: 'porche', terraza: 'terraza', patio: 'patio', piscina: 'piscina', chillout: 'terraza', quincho: 'porche', fogonero: 'terraza' };
  // acabado de fachada Nanca → tablero PLASTICPeople (aspecto más próximo del catálogo documentado)
  T.FACHADA = { mineral: 'STN-ON', hormigon_blanco: 'STN-MA', estuco_rosado: 'FIR-CR', piedra: 'STN-GR', madera: 'PAF', ladrillo: 'SPA-RD', encalado: 'FIR-CR', chapa_clara: 'TPA-SV', chapa: 'TPA-GY', hormigon_gris: 'SPA-GY' };
  T.DCON = { estructuraExt: 'pala', aridoRCD: 0.20, palaHA: 0.03, palaPXC: 0.05 };
  T.CONVENCIONAL = { estructuraExt: 'madera', aridoRCD: 0, palaHA: 0, palaPXC: 0 };

  T.traducir = function (m, opc = {}) {
    const C = CC.casa, IT = CC.interior, notas = [], equivalencias = [];
    const nota = (txt, tipo = 'adapta') => notas.push({ tipo, txt });
    // desplazamiento a coordenadas positivas en múltiplos de la trama
    let minX = Infinity, minY = Infinity; m.plantas.forEach(p => p.forEach(e => { minX = Math.min(minX, e.x); minY = Math.min(minY, e.y); }));
    const dx = minX < 0 ? -Math.floor(minX / U) * U : 0, dy = minY < 0 ? -Math.floor(minY / U) * U : 0;
    const estancias = [], exteriores = []; let id = 1;
    const plantas = Math.min(2, m.plantas.length);
    if (m.plantas.length > 2) nota(`El modelo tiene ${m.plantas.length} plantas; la plataforma construye dos (las superiores quedan fuera).`);
    m.plantas.slice(0, 2).forEach((pl, nivel) => pl.forEach(e => {
      const x = r3(e.x + dx), z = r3(e.y + dy), w = r3(e.w), h = r3(e.h), nombre = e.n || null;
      if (T.EXTERIOR[e.t]) {
        exteriores.push({ tipo: T.EXTERIOR[e.t], nombre: nombre || e.t, x, z, w, h, nivel, pergola: !!e.pergola, celosia: e.celosia || null, origen: e.t });
        equivalencias.push({ nanca: e.t, nombre: nombre || e.t, cc: T.EXTERIOR[e.t] === 'piscina' ? 'piscina (fuera de alcance)' : nivel ? 'tarima sobre forjado' : e.t === 'porche' ? 'tarima + porche cubierto' : e.pergola ? 'tarima + pérgola' : 'tarima', nivel, exterior: true });
        return;
      }
      const t = T.MAPA[e.t] || 'paso';
      if (!T.MAPA[e.t]) nota(`Tipo «${e.t}» sin equivalente: se trata como paso.`);
      const est = { id: 'E' + id++, tipo: t, nombre: nombre || (IT.TIPOS[t] || {}).nombre || t, x, z, w, h, nivel };
      if (e.entrada) est.entrada = true; if (e.sube) est.sube = e.sube; if (e.suite) est.suite = true;
      estancias.push(est);
      equivalencias.push({ nanca: e.t, nombre: est.nombre, cc: t, nivel });
    }));
    // escalera solo en planta alta: se repite abajo (el hueco necesita las dos)
    estancias.filter(e => e.tipo === 'escalera' && e.nivel === 1 && !estancias.some(q => q.tipo === 'escalera' && q.nivel === 0 && Math.abs(q.x - e.x) < 1e-6 && Math.abs(q.z - e.z) < 1e-6))
      .forEach(e => nota(`${e.nombre}: solo está en planta alta; revisa la planta baja.`));
    const d = C.disenoInicial('vivienda');
    Object.assign(d, { preset: null, nanca: m.id, nombre: m.nombre, estancias, exteriores, plantas, aberturas: {}, puertas: null, muebles: null, tabiques: [], amueblar: true });
    d.dcon = Object.assign({}, opc.convencional ? T.CONVENCIONAL : T.DCON);
    // cubierta: la plataforma construye cubierta plana i-Slab o casete; inclinadas → plana con nota
    if (m.cubierta && m.cubierta.tipo && m.cubierta.tipo !== 'plana') {
      const tc = m.cubierta.tipo === 'dos aguas' ? 'dos' : m.cubierta.tipo, nom = ({ una: 'a un agua', dos: 'a dos aguas', tres: 'a tres aguas', cuatro: 'a cuatro aguas' })[tc] || tc;
      if (tc === 'una' || tc === 'dos') { d.cubiertaIncl = { tipo: tc, pendiente: +m.cubierta.pendiente || (tc === 'una' ? 15 : 35), material: m.cubierta.material || 'chapa' }; nota(`Cubierta ${nom} de ${m.cubierta.material || 'chapa'} (${d.cubiertaIncl.pendiente}°) → cubierta ligera ventilada sobre la placa i-Slab: pares de ${d.dcon.estructuraExt === 'pala' ? 'pala recuperada ◇' : 'GL24h'}, faldones de tablero CPA de PLASTICPeople con aislamiento PET y piñones de tablero ◇.`); }
      else { d.cubiertaIncl = { tipo: 'dos', pendiente: +m.cubierta.pendiente || 30, material: m.cubierta.material || 'chapa' }; nota(`Cubierta ${nom} → se traduce a dos aguas con la misma pendiente (los faldones de limatesa no están modelados) ◇.`); }
    }
    if (m.medianeras && m.medianeras.length) nota(`Medianeras ${m.medianeras.join(', ')}: la plataforma las construye como fachada; sin huecos en esos lados.`);
    // acabados
    if (m.acabados && T.FACHADA[m.acabados.fachada] && CC.pp && CC.pp.tablero(T.FACHADA[m.acabados.fachada])) { d.aspecto.fachada = T.FACHADA[m.acabados.fachada]; nota(`Acabado de fachada «${m.acabados.fachada}» → tablero PLASTICPeople ${CC.pp.tablero(d.aspecto.fachada).nombre}.`, 'directa'); }
    else if (m.familia === 'natura') d.aspecto.fachada = 'SPA-RD';
    // interior cálido como en Nanca (paredes y tabiques crema, suelo claro de mármol reciclado)
    Object.assign(d.aspecto, { interior: 'FIR-CR', tabiques: 'FIR-CR', suelo: 'TRZ-MI' });
    // ajuste a la serie de placas i-Slab (largos pares de 750) y huecos de fachada y puertas
    T.ajustarSerie(d, notas);
    T.aberturas(d, m, notas);
    // exteriores sin equivalencia completa
    exteriores.filter(e => e.tipo === 'piscina').forEach(e => nota(`${e.nombre}: se dibuja como lámina de agua; no forma parte del sistema constructivo (fuera de alcance).`));
    exteriores.filter(e => e.celosia).forEach(e => nota(`${e.nombre}: celosía de lamas ${e.celosia.material || ''} → lamas Poles 23 × 53 de PLASTICPeople en ${e.celosia.lados.join(', ')} (altura ${e.celosia.altura}) ◇.`));
    exteriores.filter(e => e.tipo === 'porche').forEach(e => nota(`${e.nombre}: porche cubierto → tarima PLASTICPeople sobre rastreles reciclados, postes y jácenas de ${d.dcon.estructuraExt === 'pala' ? 'pala de aerogenerador recuperada ◇' : 'madera GL24h'} y tablero de cubierta.`));
    if (estancias.some(e => e.tipo === 'vacio')) nota('Doble altura → hueco en el forjado i-Slab con barandilla en el borde del altillo.', 'directa');
    if (estancias.some(e => e.tipo === 'escalera')) nota('Escalera → hueco en el forjado; tramo recto si la huella llega a 0,22 m, si no, escalera de caracol ◇.', 'directa');
    return { d, notas, equivalencias, modelo: m, desplazamiento: [dx, dy] };
  };

  /* Ajuste a la serie i-Slab: las placas J tienen largos de 4, 6, 8, 10 y 12 pasos de 750 (pares) y anchos de 2, 3 o 4; un
     cuerpo con lados impares en las dos direcciones deja «restos» in situ. Se prueba a mover una fachada completa del cuerpo
     ±0,75 m (estancias de las dos plantas y exteriores que la tocan se mueven con ella) y se elige el cambio que deja cero
     restos con la menor variación de superficie, priorizando crecer hacia exteriores y no tocar baños ni escaleras. */
  T.ajustarSerie = function (d, notas) {
    const C = CC.casa, IT = CC.interior, eps = 1e-6;
    const restos = (dd) => { const der = IT.derivar(dd, 0), cu = C.cuerpos(der.celdas); return C.componentes(cu.celdas).map(comp => ({ comp, r: C.mejorTeselado(comp).restos.length })); };
    for (let iter = 0; iter < 3; iter++) {
      const est = restos(d), malo = est.filter(e => e.r > 0).sort((a, b) => b.r - a.r)[0]; if (!malo) return;
      const cs = malo.comp.map(k => k.split(',').map(Number)), b = [Math.min(...cs.map(c => c[0])) * U, Math.min(...cs.map(c => c[1])) * U, (Math.max(...cs.map(c => c[0])) + 1) * U, (Math.max(...cs.map(c => c[1])) + 1) * U];
      const dentro = (e) => e.x < b[2] - eps && e.x + e.w > b[0] + eps && e.z < b[3] - eps && e.z + e.h > b[1] + eps;
      let mejor = null;
      ['E', 'O', 'S', 'N'].forEach(lado => [0.75, -0.75].forEach(dl => {
        const dd = JSON.parse(JSON.stringify(d)), L = lado === 'E' ? b[2] : lado === 'O' ? b[0] : lado === 'S' ? b[3] : b[1], sgn = (lado === 'E' || lado === 'S') ? 1 : -1, mov = sgn * dl;
        const ejeX = lado === 'E' || lado === 'O', rango = ejeX ? [b[1], b[3]] : [b[0], b[2]];
        const enRango = (e) => ejeX ? (e.z < rango[1] - eps && e.z + e.h > rango[0] + eps) : (e.x < rango[1] - eps && e.x + e.w > rango[0] + eps);
        let tocadas = [], malo2 = false;
        dd.estancias.concat(dd.exteriores).forEach(e => { if (!enRango(e)) return; const interior = !T.EXTERIOR[e.tipo] && !['terraza', 'porche', 'patio', 'piscina'].includes(e.tipo);
          // borde de la estancia sobre la línea de fachada, del lado del cuerpo (interior) o del exterior (enfrente)
          const lo = ejeX ? e.x : e.z, hi = ejeX ? e.x + e.w : e.z + e.h;
          const ladoAlto = sgn > 0; // E o S: la fachada es el borde alto de las interiores
          const comoInterior = interior || (e.nivel || 0) === 1;
          if (Math.abs((ladoAlto ? hi : lo) - L) < eps && comoInterior && (dentro(e) || (e.nivel || 0) === 1)) { if (ladoAlto) { if (ejeX) e.w = r3(e.w + mov); else e.h = r3(e.h + mov); } else { if (ejeX) { e.x = r3(e.x - mov); e.w = r3(e.w + mov); } else { e.z = r3(e.z - mov); e.h = r3(e.h + mov); } } tocadas.push(e); }
          else if (Math.abs((ladoAlto ? lo : hi) - L) < eps && !comoInterior) { if (ladoAlto) { if (ejeX) { e.x = r3(e.x + mov); e.w = r3(e.w - mov); } else { e.z = r3(e.z + mov); e.h = r3(e.h - mov); } } else { if (ejeX) e.w = r3(e.w - mov); else e.h = r3(e.h - mov); } }
          if (e.w < 0.749 || e.h < 0.749) malo2 = true; });
        if (malo2 || !tocadas.filter(e => !T.EXTERIOR[e.tipo]).length || tocadas.some(e => ['escalera', 'vacio'].includes(e.tipo))) return;
        const val = IT.derivar(dd, 0).val.filter(v => v.cod === 'SOLAPE'); if (val.length) return;
        const r = restos(dd), tot = r.reduce((a, q) => a + q.r, 0), antes = est.reduce((a, q) => a + q.r, 0); if (tot >= antes) return;
        const castigo = tocadas.filter(e => ['bano', 'aseo', 'almacen', 'vestidor'].includes(e.tipo)).length * 0.6 + (dl < 0 ? 0.4 : 0) + Math.abs(dl) * Math.abs(rango[1] - rango[0]) * 0.05;
        const sc = tot * 10 + castigo;
        if (!mejor || sc < mejor.sc) mejor = { sc, dd, lado, dl, tocadas: tocadas.map(e => e.nombre), tot };
      }));
      if (!mejor) { notas.push({ tipo: 'adapta', txt: `Un cuerpo de ${malo.comp.length} celdas no encaja en la serie de placas J (${malo.r} restos in situ ◇).` }); return; }
      Object.assign(d, { estancias: mejor.dd.estancias, exteriores: mejor.dd.exteriores });
      notas.push({ tipo: 'adapta', txt: `Ajuste a la serie i-Slab: la fachada ${({ E: 'este', O: 'oeste', S: 'sur', N: 'norte' })[mejor.lado]} ${mejor.dl > 0 ? 'crece' : 'retrocede'} 0,75 m (${[...new Set(mejor.tocadas)].join(', ')}) para que las placas J encajen sin restos in situ${mejor.tot ? ` (quedan ${mejor.tot})` : ''}.` });
    }
  };

  // huecos: ventana en cada estancia vividera por fachada, puerta de entrada en el lado del acceso y una puerta por cuerpo
  T.aberturas = function (d, m, notas) {
    const C = CC.casa, IT = CC.interior, ab = d.aberturas = {};
    const niveles = d.plantas > 1 ? [0, 1] : [0];
    const elegidas = []; // { k, tp, nivel, run }
    niveles.forEach(nv => {
      const der = IT.derivar(d, nv), cel = nv === 0 ? der.celdas : der.huella, S = new Set(cel);
      const base = nv === 0 ? null : new Set(IT.derivar(d, 0).celdas);
      const quien = (i, j) => { const ids = []; for (let a = 2 * i; a < 2 * i + 2; a++) for (let b = 2 * j; b < 2 * j + 2; b++) { const id = der.sub.get(a + ',' + b); if (id) ids.push(id); } return der.porId.get(ids.sort((p, q) => ids.filter(v => v === q).length - ids.filter(v => v === p).length)[0]); };
      const ar = C.aristas(cel).map(a => ({ ...a, est: quien(...C.celdaInterior(a)) })).filter(a => a.est);
      // en planta alta solo las aristas que no son fachada de la baja (las coincidentes heredan la de abajo)
      const clavesBase = base ? new Set(C.aristas([...base]).map(b => b.k)) : null;
      const propias = nv === 0 ? ar : ar.filter(a => { const [i, j] = C.celdaExterior(a); return base.has(i + ',' + j) || !clavesBase.has(a.k); });
      const grupos = {};
      propias.forEach(a => { const key = `${a.eje}|${a.eje === 'x' ? a.j : a.i}|${a.eje === 'x' ? a.n[1] : a.n[0]}|${a.est.id}`; (grupos[key] = grupos[key] || []).push(a); });
      Object.values(grupos).forEach(g => {
        g.sort((p, q) => (p.eje === 'x' ? p.i - q.i : p.j - q.j));
        // tramos contiguos
        const runs = []; let cur = null; g.forEach(a => { const s = a.eje === 'x' ? a.i : a.j; if (cur && s === cur.b) { cur.b++; cur.ar.push(a); } else { cur = { a: s, b: s + 1, ar: [a] }; runs.push(cur); } });
        runs.forEach(run => {
          const e = run.ar[0].est, t = IT.TIPOS[e.tipo] || {}, n = run.ar.length, lado = ladoDe(run.ar[0]);
          if (m.medianeras && m.medianeras.includes(lado)) return;
          let nVent = 0;
          if (['salon', 'comedor'].includes(e.tipo)) nVent = n >= 6 ? 4 : n >= 4 ? n - 2 : n >= 3 ? 2 : 1;
          else if (['dormitorio', 'estudio', 'cocina'].includes(e.tipo)) nVent = n >= 4 ? 2 : 1;
          else if (['bano', 'aseo', 'lavadero', 'escalera', 'recibidor'].includes(e.tipo)) nVent = n >= 2 ? 1 : 0;
          else if (e.tipo === 'paso' && n >= 4) nVent = 2;
          if (!nVent) return;
          const i0 = Math.floor((n - nVent) / 2);
          for (let q = i0; q < i0 + nVent; q++) elegidas.push({ k: run.ar[q].k, tp: 'V', nivel: nv, est: e, lado, a: run.ar[q] });
        });
      });
      // puertas: entrada en el lado del acceso; salida a terraza en planta alta
      if (nv === 0) {
        const comps = C.componentes(cel);
        comps.forEach((comp, ci) => {
          const set = new Set(comp), mias = ar.filter(a => set.has(C.celdaInterior(a).join(',')));
          const pref = (a) => (a.est.entrada ? 40 : 0) + (a.est.tipo === 'recibidor' ? 30 : a.est.tipo === 'salon' ? 20 : a.est.tipo === 'paso' ? 12 : ['comedor', 'cocina'].includes(a.est.tipo) ? 8 : 0) + (ladoDe(a) === (m.acceso || 'N') ? 25 : 0) + (frenteExterior(a) ? (ci ? 18 : 6) : 0) - (m.medianeras && m.medianeras.includes(ladoDe(a)) ? 100 : 0);
          const cand = mias.filter(a => !['bano', 'aseo', 'almacen', 'vestidor', 'escalera', 'garaje'].includes(a.est.tipo)).sort((p, q) => pref(q) - pref(p));
          if (!cand.length) return;
          // dos aristas para una puerta de 1,02 m con margen: la elegida y su vecina del mismo tramo
          const a = cand[0], vecina = mias.find(b => b.eje === a.eje && b.n[0] === a.n[0] && b.n[1] === a.n[1] && (b.eje === 'x' ? b.j === a.j && b.i === a.i + 1 : b.i === a.i && b.j === a.j + 1) && b.est === a.est);
          [a, vecina].filter(Boolean).forEach(b => { const prev = elegidas.findIndex(q => q.k === b.k); if (prev >= 0) elegidas.splice(prev, 1); elegidas.push({ k: b.k, tp: 'P', nivel: 0, est: b.est, lado: ladoDe(b), a: b }); });
        });
        // salida al jardín desde el salón si da a un exterior y no tiene ya la puerta
        ar.filter(a => a.est.tipo === 'salon' && frenteExterior(a)).slice(0, 1).forEach(a => { if (elegidas.some(q => q.tp === 'P' && q.est === a.est)) return; const prev = elegidas.findIndex(q => q.k === a.k); if (prev >= 0) elegidas.splice(prev, 1); elegidas.push({ k: a.k, tp: 'P', nivel: 0, est: a.est, lado: ladoDe(a), a }); });
      } else {
        const terr = new Set(); (d.exteriores || []).filter(e => e.nivel === 1).forEach(e => { for (let i = Math.floor(e.x / U + 1e-6); i < Math.ceil((e.x + e.w) / U - 1e-6); i++) for (let j = Math.floor(e.z / U + 1e-6); j < Math.ceil((e.z + e.h) / U - 1e-6); j++) terr.add(i + ',' + j); });
        const salidas = ar.filter(a => terr.has(C.celdaExterior(a).join(',')) && !['bano', 'aseo', 'almacen', 'escalera'].includes(a.est.tipo));
        const porEst = {}; salidas.forEach(a => { (porEst[a.est.id] = porEst[a.est.id] || []).push(a); });
        Object.values(porEst).slice(0, 2).forEach(lst => { const a = lst[Math.floor(lst.length / 2)]; const prev = elegidas.findIndex(q => q.k === a.k); if (prev >= 0) elegidas.splice(prev, 1); elegidas.push({ k: a.k, tp: 'P', nivel: 1, est: a.est, lado: ladoDe(a), a }); });
      }
    });
    // separación: en una misma línea de fachada, dos huecos distintos dejan al menos una arista ciega entre ellos
    const linea = {}; elegidas.forEach(q => { const a = q.a, key = `${a.eje}|${a.eje === 'x' ? a.j : a.i}|${a.eje === 'x' ? a.n[1] : a.n[0]}`; (linea[key] = linea[key] || []).push(q); });
    Object.values(linea).forEach(lst => { lst.sort((p, q) => (p.a.eje === 'x' ? p.a.i - q.a.i : p.a.j - q.a.j));
      const fuera = new Set();
      for (let k = 1; k < lst.length; k++) { const p = lst[k - 1], q = lst[k], sp = p.a.eje === 'x' ? p.a.i : p.a.j, sq = q.a.eje === 'x' ? q.a.i : q.a.j;
        if (sq - sp === 1 && (p.est !== q.est || p.tp !== q.tp)) fuera.add(q.tp === 'P' && p.tp !== 'P' ? p : q); }
      lst.forEach(q => { if (!fuera.has(q)) ab[q.k] = q.tp; }); });
    return ab;
    function ladoDe(a) { return a.eje === 'x' ? (a.n[1] === -1 ? 'N' : 'S') : (a.n[0] === -1 ? 'O' : 'E'); }
    function frenteExterior(a) { const [i, j] = C.celdaExterior(a); return (d.exteriores || []).some(e => (e.nivel || 0) === 0 && e.tipo !== 'piscina' && (i + 0.5) * U > e.x && (i + 0.5) * U < e.x + e.w && (j + 0.5) * U > e.z && (j + 0.5) * U < e.z + e.h); }
  };

  // resumen de un modelo traducido: superficies, piezas, masa, huella, montaje y validación
  T.resumen = function (casa, opc) {
    const A = CC.analisis, o = Object.assign(A.opcionesDefecto(), opc || {});
    const m = A.masas(casa), acv = A.acv ? A.acv(casa, o) : null;
    const graves = casa.avisos.filter(a => a.sev === 'alta');
    const util = casa.areaUtil;
    return {
      areaHuella: casa.area, areaUtil: util, plantas: casa.niveles.length, piezas: casa.piezas.length, muebles: casa.mobiliario.muebles.length,
      placas: casa.piezas.filter(p => p.fam === 'islab' && p.placa).length, bloques: casa.piezas.filter(p => ['A1', 'A2', 'C1', 'C2'].includes(p.tipo)).length,
      masa: m.total, masaM2: m.total / Math.max(1, util), plastico: m.mPlast + m.mPXC, madera: m.mMadera,
      co2: acv ? acv.total : null, co2M2: acv ? acv.total / Math.max(1, util) : null, graves: graves.length, avisos: casa.avisos.length,
      escaleras: casa.escaleras || [], exteriores: casa.exteriores || null, cuerpos: casa.nCuerpos || 1, dcon: CC.dcon ? CC.dcon.balance(casa, m) : null
    };
  };

  // alternativas de sistema para un modelo traducido (diseño base de D-constructiOn y variantes)
  T.ALTERNATIVAS = [
    { id: 'dcon', nombre: 'D-constructiOn', desc: 'PLAEX + i-Slab con 20 % de árido RCD y 3 % de pala triturada ◇; exteriores con perfiles de pala recuperada ◇', aplicar: (d) => { d.dcon = { ...T.DCON }; } },
    { id: 'plaex', nombre: 'CC PLAEX convencional', desc: 'Muro PLAEX, i-Slab de hormigón, exteriores de madera GL24h', aplicar: (d) => { d.dcon = { ...T.CONVENCIONAL }; } },
    { id: 'acero', nombre: 'Entramado + pórtico de acero', desc: 'Steel frame con tablero PLASTICPeople a dos caras, pilares y vigas HEB, i-Slab metálica en cubierta', aplicar: (d) => { d.sistema = 'acero'; d.cubierta = 'JM'; d.forjado = 'JM'; d.dcon = { ...T.DCON }; } },
    { id: 'madera', nombre: 'Mix plástico–madera', desc: 'Entramado C24, pórtico GL24h, i-Slab CLT en suelo, forjado y cubierta, ventana KLIMA-PUR', aplicar: (d) => { d.sistema = 'acero'; d.acero = { ...d.acero, portico: 'madera', entramado: 'madera' }; d.losa = { ...d.losa, mat: 'clt' }; d.cubierta = 'JC'; d.forjado = 'JC'; d.cimentacion = 'dados'; d.ventana = 'klima'; d.dcon = { ...T.CONVENCIONAL }; } }
  ];
  T.variante = function (d0, altId) { const d = JSON.parse(JSON.stringify(d0)); const a = T.ALTERNATIVAS.find(q => q.id === altId); if (a) a.aplicar(d); return d; };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
