/* Núcleo de la interfaz: estado, enrutado, cálculo, utilidades y exportación. */
(function (root) {
  'use strict';
  const CC = root.CC;
  const M = CC.mat, D = CC.datos;
  const A = CC.app = { secciones: {}, estado: {} };
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  A.$ = $; A.$$ = $$;
  A.f = (x, d = 0) => M.fmt(x, d);
  A.esc = CC.graf.esc;

  A.TABS = [
    { id: 'inicio', n: '01', t: 'Portada', i: '<path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/>' },
    { id: 'modelos', n: '★', t: 'Modelos D-constructiOn', i: '<path d="M3 10 12 3l9 7"/><path d="M5 9v11h14V9"/><path d="M9 20v-5h6v5"/><path d="M14 6l3-3"/>' },
    { id: 'disenar', n: '02', t: 'Diseñador', i: '<path d="M3 3h18v18H3z"/><path d="M3 9h18M9 3v18"/>' },
    { id: 'aspecto', n: '03', t: 'Aspecto e interiorismo', i: '<path d="M4 20V4h16v16z"/><path d="M4 14h16M10 14v6M14 4v10"/>' },
    { id: 'catalogo', n: '04', t: 'Catálogo', i: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>' },
    { id: 'ingenieria', n: '05', t: 'Ingeniería', i: '<path d="M4 20 20 4M6 4h4v4M14 16h4v4M4 14l6 6"/>' },
    { id: 'huella', n: '06', t: 'Huella y circularidad', i: '<path d="M12 21c-5-3-8-7-8-11a8 8 0 0 1 16 0c0 4-3 8-8 11z"/><path d="M12 7v8M8 11h8"/>' },
    { id: 'montaje', n: '07', t: 'Montaje 4D', i: '<path d="M4 20h16M6 20V10h4v10M14 20V6h4v14"/>' },
    { id: 'automontaje', n: '08', t: 'Automontaje', i: '<circle cx="12" cy="6" r="2.5"/><path d="M12 9v6M8 21l4-6 4 6M7 12h10"/>' },
    { id: 'robotica', n: '09', t: 'Robótica y montaje automatizado', i: '<path d="M5 20h6M8 20v-4l4-6 5 2M17 12l2 3M12 10l-1-4h3"/><circle cx="12" cy="10" r="1.2"/>' },
    { id: 'neuronas', n: '10', t: 'Neuronas IA', i: '<circle cx="5" cy="7" r="2"/><circle cx="5" cy="17" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="7" r="2"/><circle cx="19" cy="17" r="2"/><path d="M7 7.5 10 11M7 16.5l3-3.5M14 11l3-3M14 13l3 3"/>' },
    { id: 'gemelo', n: '11', t: 'Gemelo y pasaporte', i: '<path d="M4 6h7v12H4zM13 6h7v12h-7z"/><path d="M11 12h2"/>' },
    { id: 'fuentes', n: '12', t: 'Validación y fuentes', i: '<path d="M5 4h10l4 4v12H5z"/><path d="M9 12l2 2 4-4"/>' }
  ];

  A.ev = (k, txt) => `<span class="ev ${k === 'doc' ? '' : k}" title="${A.esc(D.EV[k] || k)}">${A.esc(txt || (k === 'doc' ? 'doc' : k === 'val' ? 'validar' : k === 'ref' ? 'ref' : k === 'sim' ? 'hipótesis' : k))}</span>`;
  A.kpi = (v, u, t, cls = '', ev = '') => `<div class="kpi ${cls}">${ev}<b>${v}${u ? `<small>${u}</small>` : ''}</b><span>${t}</span></div>`;
  A.seg = (id, ops, val) => `<div class="seg" data-seg="${id}">${ops.map(([v, t]) => `<button data-v="${v}" class="${String(v) === String(val) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  A.onSeg = (el, fn) => $$('.seg', el).forEach(s => s.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', s).forEach(x => x.classList.toggle('on', x === b)); fn(s.dataset.seg, b.dataset.v); }));
  A.descargar = (nombre, contenido, tipo = 'application/json') => { const b = new Blob([contenido], { type: tipo }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  A.familiaColor = { islab: '#9aa0ab', plaex: '#29BC29', pboard: '#E8894A', lab: '#A38BFF', envolvente: '#f2e6a8', carpinteria: '#9fd3e6', instalacion: '#4a8fd4', util: '#F59E0B' };
  A.matColor = (k) => (D.MAT[k] && D.MAT[k].color) || '#8FB3BA';

  /* ---------- Estado y cálculo ---------- */
  A.estado.d = CC.casa.disenoInicial('base');
  A.estado.o = CC.analisis.opcionesDefecto();
  A.estado.modo = 'robotizado';
  A.recalcular = function () {
    const t0 = performance.now();
    const an = A.estado.an = CC.analisis.todo(A.estado.d, A.estado.o);
    A.estado.planes = CC.montaje.comparar(an, { cicloRobot: A.estado.cicloRobot });
    A.estado.plan = A.estado.planes.find(p => p.modo === A.estado.modo) || A.estado.planes[0];
    const pr = A.estado.plan; an.o.horasGrua = pr.horasGrua; an.o.kwhRobots = pr.kwh;
    an.acv = CC.analisis.acv(an.casa, an.masas, an.energia, an.o);
    A.estado.cal = A.calendario(an.casa, A.estado.plan);
    A.estado.version = (A.estado.version || 0) + 1;
    A.estado.ms = performance.now() - t0;
    A.pie();
    return an;
  };
  // tiempo (s) en que cada pieza queda colocada según el plan del modo activo
  A.calendario = function (casa, plan) {
    const cal = {}, porId = new Map(plan.plan.map(p => [p.id, p]));
    const tong = 8 * (casa.hB > 0.15 ? 0.5 : 1);
    const grupos = new Map();
    const acero = casa.sistema === 'acero';
    const tarea = (p) => {
      if (p.cubIncl) return 'TCI'; if (p.tipo === 'DAP') return 'TD1'; if (p.portico) return 'TPO'; if (p.fam === 'escalera') return 'TES'; if (p.tipo === 'BAR') return 'TBA';
      if (p.celosia || p.riel) return 'TX3'; if (['TAR', 'RAT', 'PLT', 'PIS'].includes(p.tipo)) return 'TX1'; if (p.extId != null) return 'TX2';
      if (acero) {
        if (p.tipo === 'PLB') return 'S0P'; if (p.tipo === 'HEB') return `S${p.nivel}P`; if (p.tipo === 'VIG') return `S${p.nivel}V`;
        if (p.kit || p.tipo === 'ARR') return `W-${p.muro}`; if (p.fase === 3.5) return `F${p.nivel}`; if (p.fase === 7 || (p.placa && p.cubiertaPlaca)) return 'T07';
      }
      if (p.tipo === 'REC' || p.tipo === 'VIE') return 'T10'; if (p.tipo === 'REM' || p.tipo === 'ALB') return 'T08'; if (p.tipo === 'ARR') return `P-${p.muro}`; if (p.tipo === 'TRA' || p.tipo === 'PBI') return 'T14';
      if (p.fase === -2) return 'TC1'; if (p.fase === -1.5) return 'TC3'; if (p.fase === -1) return porId.has('TC4') && p.tipo === 'ENA' ? 'TC4' : 'TC3'; if (p.fase === -0.5) return 'TC4';
      if (p.fase === 0 || p.fase === 0.2 || p.fase === 0.25) return 'T01'; if (p.fase === 1) return `C-${p.muro}`; if (p.fase === 7.8) return 'T14';
      if (p.fase === 2) return `B-${p.muro}-${Math.floor((p.hilada || 0) / tong)}`;
      if (p.fase === 2.5 || p.fase === 3) return `V-${p.muro}`; if (p.fase === 3.5) return `F${p.nivel}`;
      if (p.fase === 5) return 'T09'; if (p.fase === 6) return `A-${p.muro}`; if (p.fase === 6.3) return `R-${p.muro}`; if (p.fase === 6.6) return `P-${p.muro}`;
      if (p.fase === 7) return 'T07'; if (p.fase === 7.5) return 'T08'; return 'T14';
    };
    casa.piezas.forEach(p => { const id = tarea(p); (grupos.get(id) || grupos.set(id, []).get(id)).push(p); });
    grupos.forEach((ps, id) => {
      const t = porId.get(id) || porId.get('T14');
      if (!t) return;
      ps.sort((a, b) => (a.hilada ?? 0) - (b.hilada ?? 0) || (a.y - a.sy / 2) - (b.y - b.sy / 2) || a.x - b.x || a.z - b.z);
      ps.forEach((p, i) => cal[p.n] = (t.inicio + (t.fin - t.inicio) * (i + 1) / ps.length) * 3600);
    });
    return cal;
  };

  // Simulación robótica por defecto de la versión actual (3 R-COL, hiladas, pinza completa); da el ciclo real al plan
  A.asegurarSim = function () {
    if (A.estado.sim && A.estado.sim.ver === A.estado.version) return A.estado.sim;
    const R = CC.robotica, an = A.estado.an;
    if (!A.estado.obra || A.estado.obraVer !== A.estado.version) { A.estado.obra = R.prepararObra(an.casa); A.estado.obraVer = A.estado.version; }
    const sim = R.simular(an.casa, { rcol: 3, rgru: 0, politica: 'hiladas', pinza: 'completa', obra: A.estado.obra, soloMuros: true });
    sim.verif = R.verificar(sim); sim.ver = A.estado.version; A.estado.sim = sim;
    return sim;
  };
  A.replanificar = function () {
    const sim = A.asegurarSim(), an = A.estado.an;
    if (!A.estado.cicloFijado && isFinite(sim.cicloPorRobot) && sim.cicloPorRobot > 0) A.estado.cicloRobot = sim.cicloPorRobot;
    A.estado.planes = CC.montaje.comparar(an, { cicloRobot: A.estado.cicloRobot });
    A.estado.plan = A.estado.planes.find(p => p.modo === A.estado.modo) || A.estado.planes[0];
    an.o.horasGrua = A.estado.plan.horasGrua; an.o.kwhRobots = A.estado.plan.kwh;
    an.acv = CC.analisis.acv(an.casa, an.masas, an.energia, an.o);
    A.estado.cal = A.calendario(an.casa, A.estado.plan);
    A.estado.planVer = A.estado.version; A._visorVer = null;
  };

  /* ---------- Visor compartido de la casa ---------- */
  A.visorCasa = function (cont) {
    if (!A._visor) {
      A._visor = new CC.visor.Visor(cont, { captura: true });
      A._visor.onPick = (h) => { if (A._onPickCasa) A._onPickCasa(h); };
    } else A._visor.mover(cont);
    if (A._visorVer !== A.estado.version) {
      const box = A._visor.construirCasa(A.estado.an.casa, { calendario: A.estado.cal, aspecto: A.estado.d.aspecto });
      if (!A._visorVer) A._visor.encuadrar(box);
      A._visorVer = A.estado.version;
    }
    A._visor.visible = true;
    return A._visor;
  };

  /* ---------- Enrutado ---------- */
  A.ir = function (id) {
    if (!A.TABS.some(t => t.id === id)) id = 'inicio';
    $$('nav.tabs a').forEach(a => a.classList.toggle('on', a.dataset.id === id));
    $$('section.sec').forEach(s => s.classList.toggle('on', s.id === id));
    A.actual = id;
    const sec = A.secciones[id];
    if (sec) { try { sec.mostrar($('#' + id)); } catch (e) { console.error(e); $('#' + id).insertAdjacentHTML('afterbegin', `<div class="aviso">Error al mostrar la sección: ${A.esc(e.message)}</div>`); } }
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
  };
  A.cambio = function () { A.recalcular(); const s = A.secciones[A.actual]; if (s && s.actualizar) s.actualizar($('#' + A.actual)); };

  A.pie = function () {
    const an = A.estado.an; if (!an) return;
    const el = $('#pieEstado'); if (!el) return;
    el.innerHTML = `<span>● LOCAL · sin red · ${A.f(an.casa.piezas.length)} piezas · recalculado en ${A.f(A.estado.ms, 0)} ms</span><span>Estudio conceptual · sin aptitud para obra acreditada · cian = documentado · ámbar ◇ = simulado</span><span class="pie-marca"><b class="dc-marca">D-constructi<img class="dc-o" src="recursos/marcas/cueva-o.svg" alt="O">n</b> · CC 3.7 · ${A.esc(D.CLIMAS[A.estado.d.clima].nombre)} · ${A.esc(A.estado.plan.nombre)}</span>`;
  };

  /* ---------- Sesión: exportar / importar ---------- */
  A.exportar = function () {
    const an = A.estado.an;
    const datos = { formato: 'casa-circular-islab/3', fecha: new Date().toISOString(), aviso: 'Ensayo virtual. Sin aprobación para obra.', diseno: { ...A.estado.d, _sRastrel: undefined }, opciones: A.estado.o,
      resumen: { area: an.casa.area, piezas: an.casa.piezas.length, bom: an.casa.bom, masaKg: an.masas.total, acv: an.acv.mod, mci: an.circ.MCI, U: { muro: an.energia.Um, cubierta: an.energia.Uc, suelo: an.energia.Us } } };
    A.descargar('casa-circular-sesion.json', JSON.stringify(datos, null, 2));
  };
  A.importar = function (file) {
    const r = new FileReader();
    r.onload = () => { try { const j = JSON.parse(r.result); if (!j.diseno || !Array.isArray(j.diseno.celdas)) throw new Error('Formato no reconocido'); A.estado.d = Object.assign(CC.casa.disenoInicial('base'), j.diseno); A.estado.o = Object.assign(CC.analisis.opcionesDefecto(), j.opciones || {}); A.cambio(); A.ir(A.actual); } catch (e) { alert('No se pudo importar: ' + e.message); } };
    r.readAsText(file);
  };
  A.csvBOM = function () {
    const an = A.estado.an, filas = [['id', 'nombre', 'familia', 'cantidad', 'unidad', 'masa_unit_kg', 'masa_total_kg', 'material', 'evidencia_masa']];
    an.masas.lineas.forEach(l => { const c = D.comp(String(l.id).split(' ')[0]) || {}; filas.push([l.id, c.nombre || l.id, c.familia || '', +l.n.toFixed(3), l.unidad, +l.masaU.toFixed(3), +l.masa.toFixed(2), l.mat, (c.ev && c.ev.masa) || 'sim']); });
    A.descargar('casa-circular-lista-piezas.csv', filas.map(f => f.join(';')).join('\n'), 'text/csv');
  };

  /* ---------- Tema: claro por defecto, oscuro opcional (CC 3.7) ----------
     :root.claro activa las variables claras de estilo.css; data-tema="claro|oscuro" queda para hojas nuevas.
     La elección se guarda en localStorage (dcon-tema). El script del <head> la aplica antes del primer pintado. */
  A.temaActual = () => (document.documentElement.dataset.tema === 'oscuro' ? 'oscuro' : 'claro');
  A.tema = function (t) {
    const r = document.documentElement, oscuro = t === 'oscuro';
    r.classList.toggle('claro', !oscuro); r.dataset.tema = oscuro ? 'oscuro' : 'claro';
    try { localStorage.setItem('dcon-tema', r.dataset.tema); } catch (e) { /* file:// sin almacenamiento */ }
    const b = $('#btnTema'); if (b) { b.setAttribute('aria-pressed', String(oscuro)); b.title = oscuro ? 'Cambiar a modo claro (tecla L)' : 'Cambiar a modo oscuro (tecla L)'; const s = b.querySelector('span'); if (s) s.textContent = oscuro ? 'Oscuro' : 'Claro'; }
    document.dispatchEvent(new CustomEvent('dcon-tema', { detail: r.dataset.tema }));
  };

  /* ---------- Arranque ---------- */
  A.iniciar = function () {
    const nav = $('nav.tabs');
    nav.innerHTML = A.TABS.map(t => `<a href="#${t.id}" data-id="${t.id}"><svg viewBox="0 0 24 24">${t.i}</svg><span class="n">${t.n}</span>${t.t}</a>`).join('');
    $('main').innerHTML = A.TABS.map(t => `<section class="sec" id="${t.id}"></section>`).join('');
    nav.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); A.ir(a.dataset.id); window.scrollTo(0, 0); });
    $('#btnTema').addEventListener('click', () => A.tema(A.temaActual() === 'claro' ? 'oscuro' : 'claro'));
    A.tema(A.temaActual());
    $('#btnExportar').addEventListener('click', A.exportar);
    $('#btnImportar').addEventListener('click', () => $('#archivo').click());
    $('#archivo').addEventListener('change', e => e.target.files[0] && A.importar(e.target.files[0]));
    document.addEventListener('keydown', e => { if (e.key === 'l' && !/input|select|textarea/i.test(e.target.tagName)) A.tema(A.temaActual() === 'claro' ? 'oscuro' : 'claro'); });
    window.addEventListener('hashchange', () => A.ir(location.hash.slice(1)));
    if (!root.THREE || !(function () { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })()) {
      document.body.insertAdjacentHTML('afterbegin', '<div class="aviso" style="margin:0">WebGL no disponible: las vistas 3D no se mostrarán. El cálculo, los planos y los gráficos siguen operativos.</div>');
      A.sin3D = true;
    }
    A.recalcular();
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    A.ir(location.hash.slice(1) || 'inicio');
    window.scrollTo(0, 0); requestAnimationFrame(() => window.scrollTo(0, 0));
  };
})(window);
