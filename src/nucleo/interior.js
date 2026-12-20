/* Interior: estancias, tabiques, puertas interiores y amueblado sin interferencias.
   Modelo por estancias (como el generador Nanca de CUEVA): cada estancia es un rectángulo en la trama de edición de 375 mm
   (media placa iSLAB de 750). La huella de la casa son las celdas de 750 que tocan alguna estancia; los tabiques salen de la
   adyacencia entre estancias distintas (salvo pares abiertos día–día o día–paso) y las puertas de una conexión mínima de todas
   las estancias con la entrada (Kruskal por prioridad de par). Coordenadas de diseño: metros desde la esquina de la celda 0,0;
   x hacia el este, z hacia el sur.
   Amueblado: búsqueda en rejilla de 100 mm con 4 orientaciones; cada mueble debe caer dentro de su estancia, no solapar ninguna
   pieza construida ni otro mueble, dejar libre su frente de uso y no invadir el barrido de las puertas. */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const IT = CC.interior = {};
  const T = IT.T = 0.375, U = 0.75;

  // mínimos de superficie y de lado (generador Nanca, catalogo.mjs) · grupo para pares abiertos · programa de mobiliario
  IT.TIPOS = {
    salon: { nombre: 'Salón-cocina', color: '#E8894A', minA: 11.25, minL: 3.0, grupo: 'dia', programa: 'salon', luz: true },
    cocina: { nombre: 'Cocina', color: '#F2B84B', minA: 5.06, minL: 1.8, grupo: 'dia', programa: 'cocina', luz: true },
    comedor: { nombre: 'Comedor', color: '#E3A05C', minA: 6.75, minL: 2.25, grupo: 'dia', programa: 'comedor', luz: true },
    dormitorio: { nombre: 'Dormitorio', color: '#56DCE6', minA: 8.44, minL: 2.25, programa: 'dormitorio', luz: true },
    bano: { nombre: 'Baño', color: '#7FA7FF', minA: 3.375, minL: 1.5, programa: 'bano' },
    aseo: { nombre: 'Aseo', color: '#9DB8FF', minA: 1.69, minL: 1.125, programa: 'bano' },
    estudio: { nombre: 'Estudio', color: '#B79CF2', minA: 4.5, minL: 1.5, programa: 'estudio', luz: true },
    paso: { nombre: 'Paso', color: '#7d8796', minA: 1.125, minL: 0.75, grupo: 'circ', programa: null },
    recibidor: { nombre: 'Recibidor', color: '#9aa4b2', minA: 1.69, minL: 1.125, grupo: 'circ', programa: 'recibidor' },
    lavadero: { nombre: 'Lavadero', color: '#88B9A8', minA: 2.25, minL: 1.125, programa: null },
    diafano: { nombre: 'Planta diáfana', color: '#C9CDD2', minA: 0, minL: 0, grupo: 'dia', programa: null },
    // D-constructiOn · tipos para traducir los modelos Nanca (catalogo.mjs de CUEVA)
    vestidor: { nombre: 'Vestidor', color: '#C7B4E8', minA: 2.25, minL: 1.5, programa: 'vestidor' },
    almacen: { nombre: 'Almacén · instalaciones', color: '#A9B3A0', minA: 1.125, minL: 0.75, programa: null },
    garaje: { nombre: 'Garaje', color: '#8E949C', minA: 15.75, minL: 3.0, programa: null },
    escalera: { nombre: 'Escalera', color: '#D9C27A', minA: 2.25, minL: 1.5, grupo: 'circ', programa: null, escalera: true },
    vacio: { nombre: 'Doble altura', color: '#EDE8DA', minA: 2.25, minL: 1.5, grupo: 'vacio', programa: null, vacio: true }
  };
  // espacios exteriores: no forman huella ni llevan placa; se construyen aparte (tarima, pórtico, pérgola, celosía)
  IT.EXTERIORES = { terraza: 'Terraza', porche: 'Porche', patio: 'Patio', piscina: 'Piscina', chillout: 'Chill out', quincho: 'Quincho', fogonero: 'Fogonero', balcon: 'Balcón' };
  IT.esExterior = (t) => !!IT.EXTERIORES[t];
  IT.PROGRAMA_EXTRA = { comedor: ['CC-MESA', 'CC-SILLA', 'CC-SILLA', 'CC-SILLA', 'CC-SILLA'], estudio: ['CC-MESA', 'CC-SILLA', 'LIBRO'], recibidor: ['LUU-CUBO'], vestidor: ['CC-ARMARIO', 'CC-ARMARIO', 'LUU-CUBO'] };
  IT.abierto = (a, b) => (IT.TIPOS[a.tipo] || {}).vacio || (IT.TIPOS[b.tipo] || {}).vacio || (a.grupo && a.grupo === b.grupo) || (() => { const ga = (IT.TIPOS[a.tipo] || {}).grupo, gb = (IT.TIPOS[b.tipo] || {}).grupo; return !!ga && !!gb && (ga === gb || (ga === 'dia' && gb === 'circ') || (ga === 'circ' && gb === 'dia')); })();
  // prioridad de conexión por puerta (menor = antes): circulación y día reparten; baño–dormitorio solo si no queda otra
  const prio = (a, b) => { const g = (t) => (IT.TIPOS[t] || {}).grupo; const s = [a.tipo, b.tipo].sort().join('|');
    if (g(a.tipo) === 'circ' || g(b.tipo) === 'circ') return 0; if (g(a.tipo) === 'dia' || g(b.tipo) === 'dia') return 1; if (/bano|aseo/.test(s) && /dormitorio/.test(s)) return 3; return 2; };

  const r3 = (v) => Math.round(v * 1000) / 1000;
  IT.snap = (v, p = T) => r3(Math.round(v / p) * p);

  /* Derivación del modelo por estancias para un nivel: huella, subceldas, tabiques, puertas y validación */
  IT.derivar = function (d, nivel = 0) {
    const todas = (d.estancias || []).filter(e => !IT.esExterior(e.tipo)).map((e, k) => ({ ...e, id: e.id || 'E' + (k + 1), nivel: e.nivel || 0 }));
    const base = todas.filter(e => e.nivel === 0);
    // huella común: celdas de 750 tocadas por alguna estancia de planta baja
    const celdas = new Set();
    base.forEach(e => { for (let i = Math.floor(e.x / U + 1e-6); i < Math.ceil((e.x + e.w) / U - 1e-6); i++) for (let j = Math.floor(e.z / U + 1e-6); j < Math.ceil((e.z + e.h) / U - 1e-6); j++) celdas.add(i + ',' + j); });
    let est = todas.filter(e => e.nivel === nivel);
    if (!est.length && nivel > 0) { // planta alta sin estancias: diáfana sobre la huella
      const cs = [...celdas].map(k => k.split(',').map(Number)), i0 = Math.min(...cs.map(c => c[0])), i1 = Math.max(...cs.map(c => c[0])) + 1, j0 = Math.min(...cs.map(c => c[1])), j1 = Math.max(...cs.map(c => c[1])) + 1;
      est = [{ id: 'N' + nivel + '-1', tipo: 'diafano', nombre: 'Planta ' + nivel + ' diáfana', x: i0 * U, z: j0 * U, w: (i1 - i0) * U, h: (j1 - j0) * U, nivel, auto: true }];
    }
    // huella del nivel: en planta alta con estancias propias, las celdas que tocan (planta alta parcial, volados sobre porche)
    const huella = nivel === 0 ? celdas : (() => { const h = new Set(); est.filter(e => !e.auto).forEach(e => { for (let i = Math.floor(e.x / U + 1e-6); i < Math.ceil((e.x + e.w) / U - 1e-6); i++) for (let j = Math.floor(e.z / U + 1e-6); j < Math.ceil((e.z + e.h) / U - 1e-6); j++) h.add(i + ',' + j); }); return h.size ? h : celdas; })();
    // subceldas de 375 mm
    const sub = new Map(), solapes = [];
    est.forEach(e => { for (let a = Math.round(e.x / T); a < Math.round((e.x + e.w) / T); a++) for (let b = Math.round(e.z / T); b < Math.round((e.z + e.h) / T); b++) { const k = a + ',' + b; if (sub.has(k)) { if (sub.get(k) !== e.id) solapes.push([sub.get(k), e.id]); } else sub.set(k, e.id); } });
    const enHuella = (a, b) => celdas.has(Math.floor(a / 2) + ',' + Math.floor(b / 2));
    // subceldas libres dentro de la huella: distribuidores automáticos (una estancia por componente)
    const libres = new Set(); huella.forEach(k => { const [i, j] = k.split(',').map(Number); for (let a = 2 * i; a < 2 * i + 2; a++) for (let b = 2 * j; b < 2 * j + 2; b++) if (!sub.has(a + ',' + b)) libres.add(a + ',' + b); });
    let nL = 0;
    while (libres.size) {
      const k0 = libres.values().next().value, pila = [k0], comp = []; libres.delete(k0);
      while (pila.length) { const k = pila.pop(); comp.push(k); const [a, b] = k.split(',').map(Number); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([u, v]) => { const n = (a + u) + ',' + (b + v); if (libres.has(n)) { libres.delete(n); pila.push(n); } }); }
      const id = 'L' + nivel + '-' + (++nL), as = comp.map(k => k.split(',').map(Number));
      const x0 = Math.min(...as.map(c => c[0])) * T, z0 = Math.min(...as.map(c => c[1])) * T, x1 = (Math.max(...as.map(c => c[0])) + 1) * T, z1 = (Math.max(...as.map(c => c[1])) + 1) * T;
      comp.forEach(k => sub.set(k, id));
      est.push({ id, tipo: 'paso', nombre: 'Distribuidor ' + nL, x: x0, z: z0, w: x1 - x0, h: z1 - z0, nivel, auto: true, area: comp.length * T * T, subs: comp.length });
    }
    const porId = new Map(est.map(e => [e.id, e]));
    est.forEach(e => { e.area = e.subs ? e.subs * T * T : e.w * e.h; e.rects = [[e.x, e.z, e.x + e.w, e.z + e.h]]; if (!e.nombre) e.nombre = (IT.TIPOS[e.tipo] || {}).nombre || e.tipo; });
    // aristas de subcelda entre estancias distintas → tabiques (se fusionan los tramos colineales del mismo par)
    const ar = [];
    sub.forEach((id, k) => {
      const [a, b] = k.split(',').map(Number);
      [[1, 0, 'z'], [0, 1, 'x']].forEach(([u, v, o]) => {
        const k2 = (a + u) + ',' + (b + v); if (!sub.has(k2)) return; const id2 = sub.get(k2); if (id2 === id) return;
        const ea = porId.get(id), eb = porId.get(id2); if (IT.abierto(ea, eb)) return;
        // o = 'z': tabique en la línea x = (a+1)·T, tramo [b, b+1]·T · o = 'x': línea z = (b+1)·T, tramo [a, a+1]·T
        ar.push(o === 'z' ? { o, linea: (a + 1) * T, s: b * T, par: [id, id2].sort().join('|') } : { o, linea: (b + 1) * T, s: a * T, par: [id, id2].sort().join('|') });
      });
    });
    const grupos = {}; ar.forEach(q => { const key = q.o + '#' + r3(q.linea) + '#' + q.par; (grupos[key] = grupos[key] || []).push(q.s); });
    const tabiques = [];
    Object.entries(grupos).forEach(([key, ss]) => { const [o, linea, par] = key.split('#');
      ss.sort((p, q) => p - q); let s0 = ss[0], prev = ss[0];
      for (let n = 1; n <= ss.length; n++) { if (n < ss.length && Math.abs(ss[n] - prev - T) < 1e-6) { prev = ss[n]; continue; } tabiques.push({ o, linea: +linea, a: r3(s0), b: r3(prev + T), entre: par.split('|') }); if (n < ss.length) { s0 = ss[n]; prev = ss[n]; } } });
    // puertas: manuales del nivel o conexión mínima por prioridad
    const ancho = 0.825, puertas = [];
    const manual = (d.puertas || null);
    if (manual) manual.filter(p => (p.nivel || 0) === nivel).forEach(p => { const t = tabiques.find(q => q.o === p.o && Math.abs(q.linea - p.linea) < 1e-3 && p.c - (p.ancho || ancho) / 2 >= q.a - 1e-6 && p.c + (p.ancho || ancho) / 2 <= q.b + 1e-6); puertas.push({ ...p, ancho: p.ancho || ancho, entre: t ? t.entre : null, manual: true, valida: !!t }); });
    else {
      const padre = new Map(est.map(e => [e.id, e.id])), raiz = (k) => { while (padre.get(k) !== k) k = padre.get(k); return k; };
      const cand = tabiques.filter(t => t.b - t.a >= ancho + 0.15 - 1e-6).map(t => ({ t, p: prio(porId.get(t.entre[0]), porId.get(t.entre[1])) })).sort((x, y) => x.p - y.p || (y.t.b - y.t.a) - (x.t.b - x.t.a));
      cand.forEach(({ t }) => { const [ea, eb] = t.entre; if (raiz(ea) === raiz(eb)) return; padre.set(raiz(ea), raiz(eb));
        const c = IT.snap(t.a + 0.1 + ancho / 2, 0.075); puertas.push({ o: t.o, linea: t.linea, c: Math.min(c, t.b - 0.1 - ancho / 2), ancho, entre: t.entre, nivel }); });
    }
    // validación (códigos del generador Nanca adaptados)
    const val = [];
    const nombre = (id) => (porId.get(id) || {}).nombre || id;
    [...new Set(solapes.map(s => s.sort().join('|')))].forEach(s => val.push({ cod: 'SOLAPE', sev: 'alta', txt: `${s.split('|').map(nombre).join(' y ')} se solapan.` }));
    est.filter(e => !e.auto).forEach(e => { const t = IT.TIPOS[e.tipo]; if (!t) return;
      if (e.area < t.minA - 1e-6) val.push({ cod: 'MINIMOS', sev: 'media', txt: `${e.nombre}: ${e.area.toFixed(2)} m² < ${t.minA} m² mínimos de ${t.nombre.toLowerCase()}.` });
      if (Math.min(e.w, e.h) < t.minL - 1e-6) val.push({ cod: 'MINIMOS', sev: 'media', txt: `${e.nombre}: lado ${Math.min(e.w, e.h).toFixed(3)} m < ${t.minL} m.` });
      if (nivel === 0 && [e.x, e.z, e.x + e.w, e.z + e.h].some((v, q) => Math.abs(v / U - Math.round(v / U)) > 1e-6 && esBorde(e, q)))
        val.push({ cod: 'TRAMA', sev: 'baja', txt: `${e.nombre}: su fachada no cae en la trama de 750 de i-Slab; la placa se completa hasta la trama (pieza especial o distribuidor).` }); });
    est.filter(e => e.auto && e.tipo === 'paso' && nivel === 0).forEach(e => val.push({ cod: 'LIBRE', sev: 'baja', txt: `${e.nombre} (${e.area.toFixed(2)} m²): zona de huella sin estancia, se trata como paso.` }));
    // acceso: todas conectadas con la entrada (o entre sí) por puertas o pares abiertos
    const padre2 = new Map(est.map(e => [e.id, e.id])), raiz2 = (k) => { while (padre2.get(k) !== k) k = padre2.get(k); return k; }, unir = (a, b) => padre2.set(raiz2(a), raiz2(b));
    sub.forEach((id, k) => { const [a, b] = k.split(',').map(Number); [[1, 0], [0, 1]].forEach(([u, v]) => { const id2 = sub.get((a + u) + ',' + (b + v)); if (id2 && id2 !== id && IT.abierto(porId.get(id), porId.get(id2))) unir(id, id2); }); });
    puertas.filter(p => p.entre).forEach(p => unir(p.entre[0], p.entre[1]));
    // un componente con puerta a fachada (abertura 'P') tiene acceso propio: casas de varios cuerpos unidas por el porche
    const conPuerta = new Set();
    if (nivel === 0) Object.entries(d.aberturas || {}).forEach(([k, v]) => { if (v !== 'P') return; const [eje, r] = k.split(':'), [i, j] = r.split(',').map(Number);
      const cs2 = eje === 'x' ? [[i, j - 1], [i, j]] : [[i - 1, j], [i, j]];
      cs2.forEach(([ci, cj]) => { if (!celdas.has(ci + ',' + cj)) return; for (let a = 2 * ci; a < 2 * ci + 2; a++) for (let b = 2 * cj; b < 2 * cj + 2; b++) { const id = sub.get(a + ',' + b); if (id) conPuerta.add(raiz2(id)); } }); });
    const ref = est.find(x => x.entrada) || est.find(x => x.tipo === 'salon') || est.find(x => x.tipo === 'escalera') || est[0];
    const okR = new Set([raiz2(ref.id), ...conPuerta]), sueltas = est.filter(e => !(IT.TIPOS[e.tipo] || {}).vacio && !okR.has(raiz2(e.id)));
    if (sueltas.length) sueltas.forEach(e => val.push({ cod: 'ACCESO', sev: 'alta', txt: `${e.nombre} no tiene acceso: falta una puerta (tabique demasiado corto o puertas manuales).` }));
    else if (conPuerta.size > 1 && new Set(est.map(e => raiz2(e.id))).size > 1) val.push({ cod: 'CUERPOS', sev: 'baja', txt: `La vivienda tiene ${new Set(est.map(e => raiz2(e.id))).size} cuerpos que se comunican por el exterior (porche o terraza), cada uno con su puerta.` });
    manual && puertas.filter(p => !p.valida).forEach(() => val.push({ cod: 'PUERTA', sev: 'media', txt: 'Una puerta manual ya no cae sobre un tabique: se ignora.' }));
    return { celdas: [...celdas], huella: [...huella], est, sub, tabiques, puertas: puertas.filter(p => p.valida !== false), val, porId };
    function esBorde(e, q) { // ¿el lado q (0 oeste, 1 norte, 2 este, 3 sur) de la estancia es fachada?
      const S = (x, z) => base.some(o => x > o.x + 1e-6 && x < o.x + o.w - 1e-6 && z > o.z + 1e-6 && z < o.z + o.h - 1e-6);
      const cx = e.x + e.w / 2, cz = e.z + e.h / 2, dd = 0.05;
      return q === 0 ? !S(e.x - dd, cz) : q === 1 ? !S(cx, e.z - dd) : q === 2 ? !S(e.x + e.w + dd, cz) : !S(cx, e.z + e.h + dd);
    }
  };

  /* Conversión de un diseño antiguo (celdas + tabiques en aristas de 750) a estancias rectangulares (rectángulos máximos codiciosos) */
  IT.desdeCeldas = function (celdas, tabiques) {
    const E = IT.estancias(celdas, tabiques), out = [];
    E.est.forEach((e, n) => {
      const libre = new Set(e.celdas), grupo = 'G' + (n + 1);
      while (libre.size) {
        const cs = [...libre].map(k => k.split(',').map(Number)).sort((p, q) => p[1] - q[1] || p[0] - q[0]); const [i, j] = cs[0];
        let w = 1; while (libre.has((i + w) + ',' + j)) w++;
        let h = 1; while ([...Array(w).keys()].every(q => libre.has((i + q) + ',' + (j + h)))) h++;
        for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) libre.delete((i + a) + ',' + (j + b));
        out.push({ id: 'E' + (out.length + 1), tipo: e.tipo, nombre: e.nombre, x: i * U, z: j * U, w: w * U, h: h * U, nivel: 0, grupo });
      }
    });
    return out;
  };

  // estancias por celdas (modo antiguo): componentes separados por aristas de tabique
  IT.estancias = function (celdas, separadores) {
    const S = new Set(celdas), sep = new Set(separadores), padre = new Map(celdas.map(k => [k, k]));
    const raiz = (k) => { while (padre.get(k) !== k) { padre.set(k, padre.get(padre.get(k))); k = padre.get(k); } return k; };
    const unir = (a, b) => { const ra = raiz(a), rb = raiz(b); if (ra !== rb) padre.set(ra, rb); };
    celdas.forEach(k => { const [i, j] = k.split(',').map(Number);
      if (S.has((i + 1) + ',' + j) && !sep.has(`z:${i + 1},${j}`)) unir(k, (i + 1) + ',' + j);
      if (S.has(i + ',' + (j + 1)) && !sep.has(`x:${i},${j + 1}`)) unir(k, i + ',' + (j + 1)); });
    const grupos = new Map(); celdas.forEach(k => { const r = raiz(k); (grupos.get(r) || grupos.set(r, []).get(r)).push(k); });
    const est = [...grupos.values()].map((cs, n) => ({ id: 'E' + (n + 1), celdas: cs, area: cs.length * 0.5625 })).sort((a, b) => b.area - a.area);
    est.forEach((e, n) => { e.tipo = n === 0 ? 'salon' : e.area < 5 ? 'bano' : 'dormitorio'; e.nombre = { salon: 'Salón-cocina', bano: 'Baño', dormitorio: 'Dormitorio' }[e.tipo] + (e.tipo === 'dormitorio' ? ' ' + n : ''); });
    const de = new Map(); est.forEach(e => e.celdas.forEach(c => de.set(c, e.id)));
    const pares = new Map();
    separadores.forEach(k => { const [eje, r] = k.split(':'), [i, j] = r.split(',').map(Number);
      const a = eje === 'x' ? i + ',' + (j - 1) : (i - 1) + ',' + j, b = i + ',' + j; if (!de.has(a) || !de.has(b) || de.get(a) === de.get(b)) return;
      const key = [de.get(a), de.get(b)].sort().join('|'); (pares.get(key) || pares.set(key, []).get(key)).push(k); });
    const puertas = [];
    pares.forEach((ks, key) => { ks.sort(); puertas.push({ entre: key.split('|'), arista: ks[Math.floor(ks.length / 2)] }); });
    return { est, de, puertas };
  };

  IT.cajaMueble = function (m, x, z, rot, y0) { // m.dims = [ancho, alto, fondo] en mm; rot en múltiplos de 90°
    const w = m.dims[0] / 1000, h = m.dims[1] / 1000, d = m.dims[2] / 1000, giro = Math.round(rot / (Math.PI / 2)) % 2 !== 0;
    const hx = (giro ? d : w) / 2, hz = (giro ? w : d) / 2;
    return [x - hx, y0, z - hz, x + hx, y0 + h, z + hz];
  };
  IT.programa = (tipo, conCocina) => { const P = CC.pp; if (!P) return [];
    if (tipo === 'salon') return P.PROGRAMA.cocina.slice(0, conCocina ? 0 : 1).concat(P.PROGRAMA.salon);
    const t = IT.TIPOS[tipo]; if (!t || !t.programa) return [];
    return P.PROGRAMA[t.programa] || IT.PROGRAMA_EXTRA[t.programa] || []; };

  /* Amueblado. est: [{id, tipo, nombre, rects:[[x0,z0,x1,z1] en mundo]}]. manual: [{mueble, x, z, rot, est}] en mundo (o null) */
  IT.amueblar = function (casa, opc) {
    const P = CC.pp, C = CC.casa; if (!P) return { muebles: [], fallidos: [], choques: [] };
    const { ySuelo, est, puertasZonas, nivel, manual } = opc;
    const obst = casa.piezas.filter(p => !p.oculto && p.tipo !== 'SUE' && p.tipo !== 'VAR' && p.tipo !== 'MEM' && p.nivel === nivel && p.tipo !== 'MUE').map(C.caja);
    const H = new Map(), cel = 0.5, claves = (b) => { const o = []; for (let i = Math.floor(b[0] / cel); i <= Math.floor(b[3] / cel); i++) for (let j = Math.floor(b[2] / cel); j <= Math.floor(b[5] / cel); j++) o.push(i + ',' + j); return o; };
    const meter = (b) => claves(b).forEach(k => (H.get(k) || H.set(k, []).get(k)).push(b));
    obst.forEach(meter); const zonas = []; puertasZonas.forEach(z => { if (z[1] <= ySuelo + 2 && z[4] >= ySuelo) { meter(z); zonas.push(z); } });
    const choca = (b) => claves(b).some(k => (H.get(k) || []).some(o => C.solape(b, o, 0.001)));
    const muebles = [], fallidos = [], choques = [];
    const dentro = (e, x, z) => e.rects.some(r => x >= r[0] - 1e-6 && x <= r[2] + 1e-6 && z >= r[1] - 1e-6 && z <= r[3] + 1e-6);
    const pieza = (id, e, x, z, r, extra = {}) => { const m = P.mueble(id); return { tipo: 'MUE', mueble: id, fam: 'mobiliario', fase: 9, nivel, estancia: e ? e.id : null, x, y: ySuelo + m.dims[1] / 2000, z, rot: r, sx: m.dims[0] / 1000, sy: m.dims[1] / 1000, sz: m.dims[2] / 1000, ...extra }; };
    if (manual) { // colocación del usuario: se respeta y se comprueba
      manual.filter(q => (q.nivel || 0) === nivel).forEach((q, k) => { const m = P.mueble(q.mueble); if (!m) return;
        const b = IT.cajaMueble(m, q.x, q.z, q.rot || 0, ySuelo), e = est.find(s => dentro(s, q.x, q.z));
        const fuera = !e || ![[b[0], b[2]], [b[3], b[2]], [b[0], b[5]], [b[3], b[5]]].every(([px, pz]) => dentro(e, px, pz));
        const ch = choca(b); if (ch || fuera) choques.push({ mueble: m.nombre, idx: q.idx ?? k, motivo: ch ? 'choca con una pieza, otro mueble o el barrido de una puerta' : 'sale de su estancia' });
        meter(b); muebles.push(pieza(q.mueble, e, q.x, q.z, q.rot || 0, { manual: true, idx: q.idx ?? k, choca: ch || fuera }));
      });
      return { muebles, fallidos, choques };
    }
    const rots = [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2];
    const hayCocina = est.some(e => e.tipo === 'cocina');
    est.forEach(e => {
      const prog = IT.programa(e.tipo, hayCocina || e.area < 9);
      const x0 = Math.min(...e.rects.map(r => r[0])), x1 = Math.max(...e.rects.map(r => r[2])), z0 = Math.min(...e.rects.map(r => r[1])), z1 = Math.max(...e.rects.map(r => r[3]));
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      const colocar = (id) => {
        const m = P.mueble(id); if (!m) return false;
        const central = /MESA|CUBO|CATA|CARRO|TAB$/.test(id) && !/COCINA/.test(id);
        let mejor = null;
        for (let x = x0 + 0.05; x <= x1 - 0.05; x += 0.1) for (let z = z0 + 0.05; z <= z1 - 0.05; z += 0.1) for (const r of rots) {
          const b = IT.cajaMueble(m, x, z, r, ySuelo);
          if (![[b[0], b[2]], [b[3], b[2]], [b[0], b[5]], [b[3], b[5]], [x, z]].every(([px, pz]) => dentro(e, px, pz))) continue;
          if (choca(b)) continue;
          const f = /SILLA|TAB/.test(id) ? 0.45 : 0.6, dir = [-Math.sin(r), Math.cos(r)]; // frente del mueble = +z local girado
          const fx = x + dir[0] * ((Math.abs(dir[0]) ? (b[3] - b[0]) : (b[5] - b[2])) / 2 + f / 2), fz = z + dir[1] * ((Math.abs(dir[1]) ? (b[5] - b[2]) : (b[3] - b[0])) / 2 + f / 2);
          const frente = Math.abs(dir[0]) ? [fx - f / 2, ySuelo + 0.05, b[2], fx + f / 2, ySuelo + 0.5, b[5]] : [b[0], ySuelo + 0.05, fz - f / 2, b[3], ySuelo + 0.5, fz + f / 2];
          if (choca(frente) || !dentro(e, (frente[0] + frente[3]) / 2, (frente[2] + frente[5]) / 2)) continue;
          const bx = x - dir[0] * ((Math.abs(dir[0]) ? (b[3] - b[0]) : (b[5] - b[2])) / 2 + 0.04), bz = z - dir[1] * ((Math.abs(dir[1]) ? (b[5] - b[2]) : (b[3] - b[0])) / 2 + 0.04);
          const tras = Math.abs(dir[0]) ? [bx - 0.04, ySuelo + 0.1, b[2], bx + 0.04, ySuelo + 0.4, b[5]] : [b[0], ySuelo + 0.1, bz - 0.04, b[3], ySuelo + 0.4, bz + 0.04];
          const pegado = choca(tras) || !dentro(e, (tras[0] + tras[3]) / 2, (tras[2] + tras[5]) / 2);
          const dc = Math.hypot(x - cx, z - cz);
          const score = central ? -dc : (pegado ? 10 : 0) - dc * 0.15;
          if (!mejor || score > mejor.score) mejor = { x, z, r, b, score };
        }
        if (!mejor) return false;
        meter(mejor.b); muebles.push(pieza(id, e, r3(mejor.x), r3(mejor.z), mejor.r));
        return true;
      };
      prog.forEach(id => {
        if (colocar(id)) return;
        const m = P.mueble(id), alt = m && m.alternativa;
        if (alt && colocar(alt)) return;
        fallidos.push({ estancia: e.nombre, mueble: m ? m.nombre : id });
      });
    });
    return { muebles, fallidos, choques };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
