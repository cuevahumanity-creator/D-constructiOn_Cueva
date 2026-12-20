/* Modelos D-constructiOn: los cuatro modelos Nanca 2026 (Basic, Line, Natura, My Way) y diez de las demás colecciones,
   traducidos a los componentes de la plataforma. Por modelo: visor 3D con montaje animado, traducción (equivalencias y
   notas cian/ámbar), piezas y masas, plan de montaje robotizado, alternativas de sistema, mobiliario y balance de materia
   (plástico, RCD y palas). Todo se calcula en local con el mismo núcleo que el diseñador. */
(function () {
  'use strict';
  const CC = window.CC, A = CC.app, f = A.f, N = CC.nanca, TR = CC.traductor, M = CC.mat;
  let sel = 'nanca-basic', alt = 'dcon', pest = 'resumen', col = 'todas', visor = null, anim = null, ver = 0;
  const cache = new Map(), MINI = new Map(); let vm = null, miniEnCurso = false, vistaAct = 'aerea';
  const COLOR = { salon: '#E9DCC3', comedor: '#EADFCB', cocina: '#E3D2B5', dormitorio: '#D7E2D9', dormitorio_principal: '#CFDCD2', despacho: '#D5DDE3', vestidor: '#DDE3DA', bano: '#C9DDE6', aseo: '#D2E3EA', lavadero: '#D9E0E3', despensa: '#E2DDD2', instalaciones: '#DAD9D4', trastero: '#DEDBD3', garaje: '#D4D3CE', recibidor: '#EFE9DC', pasillo: '#F0EBDF', distribuidor: '#EFEADF', escalera: '#E6D9A8', porche: '#C9D8B0', terraza: '#D8E4C4', patio: '#BFD6B5', piscina: '#9CCFE0', doble_altura: '#F4F1E8' };
  const CCCOLOR = (t) => (CC.interior.TIPOS[t] || {}).color || '#888';

  // ---------- cálculo (con caché por modelo y alternativa) ----------
  function calcular(id, a) {
    const k = id + '|' + a; if (cache.has(k)) return cache.get(k);
    const t0 = performance.now(), m = N.modelo(id), tr = TR.traducir(m), d = TR.variante(tr.d, a);
    const an = CC.analisis.todo(d, CC.analisis.opcionesDefecto());
    const plan = CC.montaje.planificar(an, 'robotizado');
    const cal = A.calendario(an.casa, plan), bal = CC.dcon.balance(an.casa, an.masas);
    const r = { m, tr, d, an, plan, cal, bal, ms: performance.now() - t0 };
    cache.set(k, r); return r;
  }
  const areaNanca = (m, nv) => m.plantas.slice(0, nv == null ? 9 : nv + 1).slice(nv == null ? 0 : nv).flat().filter(e => !TR.EXTERIOR[e.t] && e.t !== 'doble_altura').reduce((s, e) => s + e.w * e.h, 0);

  // ---------- planos SVG ----------
  function planoNanca(m, alto = 150, etiquetas = false) {
    const pls = m.plantas.slice(0, 2), xs = [], ys = []; pls.flat().forEach(e => { xs.push(e.x, e.x + e.w); ys.push(e.y, e.y + e.h); });
    const x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(...xs) - x0, H = Math.max(...ys) - y0, gap = 1.5, tot = W * pls.length + gap * (pls.length - 1);
    const sc = alto / Math.max(H, tot * 0.5);
    let svg = `<svg viewBox="${-0.3} ${-0.3} ${tot + 0.6} ${H + 0.6}" style="width:100%;height:${alto}px" preserveAspectRatio="xMidYMid meet">`;
    pls.forEach((pl, k) => { const dx = k * (W + gap) - x0;
      pl.forEach(e => { const ext = !!TR.EXTERIOR[e.t];
        svg += `<rect x="${e.x + dx}" y="${e.y - y0}" width="${e.w}" height="${e.h}" fill="${COLOR[e.t] || '#ddd'}" fill-opacity="${ext ? 0.55 : 0.95}" stroke="#1b2a30" stroke-width="${ext ? 0.03 : 0.06}" ${ext ? 'stroke-dasharray="0.2 0.12"' : ''}/>`;
        if (etiquetas && e.w > 1.4 && e.h > 1.0) svg += `<text x="${e.x + dx + e.w / 2}" y="${e.y - y0 + e.h / 2 + 0.15}" font-size="0.42" text-anchor="middle" fill="#1b2a30">${A.esc((e.n || e.t).split(' · ')[0].slice(0, 16))}</text>`; });
      if (pls.length > 1) svg += `<text x="${dx + x0 + 0.1}" y="${H + 0.25}" font-size="0.5" fill="currentColor" opacity=".7">${k ? 'Planta alta' : 'Planta baja'}</text>`; });
    return svg + '</svg>';
  }
  function planoCC(r, alto = 220) {
    const c = r.an.casa, d = r.d, U = CC.casa.U, niveles = c.niveles.length, xs = [], ys = [];
    d.estancias.concat(d.exteriores || []).forEach(e => { xs.push(e.x, e.x + e.w); ys.push(e.z, e.z + e.h); });
    const x0 = Math.min(...xs) - 0.5, y0 = Math.min(...ys) - 0.5, W = Math.max(...xs) - x0 + 0.5, H = Math.max(...ys) - y0 + 0.5, gap = 1.0, tot = W * niveles + gap * (niveles - 1);
    let svg = `<svg viewBox="0 0 ${tot} ${H + 0.6}" style="width:100%;height:${alto}px" preserveAspectRatio="xMidYMid meet">`;
    for (let nv = 0; nv < niveles; nv++) { const dx = nv * (W + gap) - x0, der = c.ders[nv]; if (!der) continue;
      const cel = nv === 0 ? c.d.celdas : c.celdas1; (cel || []).forEach(k => { const [i, j] = k.split(',').map(Number); svg += `<rect x="${i * U + dx}" y="${j * U - y0}" width="${U}" height="${U}" fill="none" stroke="#56DCE6" stroke-opacity=".18" stroke-width="0.02"/>`; });
      (c.huecosF || []).forEach(k => { if (!nv) return; const [i, j] = k.split(',').map(Number); svg += `<rect x="${i * U + dx}" y="${j * U - y0}" width="${U}" height="${U}" fill="#F59E0B" fill-opacity=".18"/>`; });
      (d.exteriores || []).filter(e => (e.nivel || 0) === nv).forEach(e => svg += `<rect x="${e.x + dx}" y="${e.z - y0}" width="${e.w}" height="${e.h}" fill="${e.tipo === 'piscina' ? '#5fb6cf' : '#9bc48a'}" fill-opacity=".35" stroke="#9bc48a" stroke-width="0.04" stroke-dasharray="0.2 0.12"/>`);
      der.est.forEach(e => { svg += `<rect x="${e.x + dx}" y="${e.z - y0}" width="${e.w}" height="${e.h}" fill="${CCCOLOR(e.tipo)}" fill-opacity="${e.auto ? 0.25 : 0.55}" stroke="none"/>`;
        if (e.w > 1.3 && e.h > 0.9 && !e.auto) svg += `<text x="${e.x + dx + e.w / 2}" y="${e.z - y0 + e.h / 2 + 0.14}" font-size="0.36" text-anchor="middle" fill="currentColor">${A.esc(e.nombre.split(' · ')[0].slice(0, 15))}</text>`; });
      der.tabiques.forEach(t => svg += t.o === 'x' ? `<line x1="${t.a + dx}" y1="${t.linea - y0}" x2="${t.b + dx}" y2="${t.linea - y0}" stroke="currentColor" stroke-width="0.09"/>` : `<line x1="${t.linea + dx}" y1="${t.a - y0}" x2="${t.linea + dx}" y2="${t.b - y0}" stroke="currentColor" stroke-width="0.09"/>`);
      der.puertas.forEach(p => svg += p.o === 'x' ? `<line x1="${p.c - p.ancho / 2 + dx}" y1="${p.linea - y0}" x2="${p.c + p.ancho / 2 + dx}" y2="${p.linea - y0}" stroke="var(--bg)" stroke-width="0.12"/>` : `<line x1="${p.linea + dx}" y1="${p.c - p.ancho / 2 - y0}" x2="${p.linea + dx}" y2="${p.c + p.ancho / 2 - y0}" stroke="var(--bg)" stroke-width="0.12"/>`);
      const segs = nv === 0 ? c.segs : CC.casa.segmentos(c.celdas1 && c.celdas1.length ? c.celdas1 : c.d.celdas);
      segs.forEach(sg => { const a = sg.a * U, b = sg.b * U, l = sg.linea * U; svg += sg.eje === 'x' ? `<line x1="${a + dx}" y1="${l - y0}" x2="${b + dx}" y2="${l - y0}" stroke="#E8894A" stroke-width="0.28"/>` : `<line x1="${l + dx}" y1="${a - y0}" x2="${l + dx}" y2="${b - y0}" stroke="#E8894A" stroke-width="0.28"/>`; });
      c.huecos.filter(h => h.nivel === nv).length;
      svg += `<text x="${dx + x0 + 0.1}" y="${H + 0.4}" font-size="0.45" fill="currentColor" opacity=".7">${nv ? 'Planta alta · huecos de forjado en ámbar' : 'Planta baja · muro PLAEX en naranja'}</text>`; }
    return svg + '</svg>';
  }

  // ---------- Sankey de materia ----------
  function sankey(r) {
    const fl = CC.dcon.flujos(r.an.casa, r.an.masas), L = fl.links; if (!L.length) return '<p class="muted">Sin flujos.</p>';
    const cols = [[], [], []], val = new Map(), colDe = new Map();
    L.forEach(l => { [l.a, l.z].forEach(n => { if (!colDe.has(n)) colDe.set(n, Object.values(CC.dcon.CORRIENTES).some(c => c.nombre === n) ? 0 : CC.dcon.PROCESOS.some(p => p.nombre === n) ? 1 : 2); }); });
    L.forEach(l => { if (colDe.get(l.a) === 0) val.set(l.a, (val.get(l.a) || 0) + l.v); if (colDe.get(l.z) === 2) val.set(l.z, (val.get(l.z) || 0) + l.v); if (colDe.get(l.a) === 1) val.set(l.a, (val.get(l.a) || 0) + l.v); });
    colDe.forEach((c, n) => cols[c].push(n));
    const W = 860, H = 300, nw = 14, tot = Math.max(...cols.map(cl => cl.reduce((s, n) => s + (val.get(n) || 0), 0))), k = (H - 60) / tot, pos = new Map();
    cols.forEach((cl, ci) => { let y = 10; cl.sort((a, b) => (val.get(b) || 0) - (val.get(a) || 0)).forEach(n => { const h = Math.max(3, (val.get(n) || 0) * k); pos.set(n, { x: 20 + ci * (W - 300) / 2, y, h, oa: 0, oz: 0 }); y += h + 18; }); });
    const colC = (c) => CC.dcon.CORRIENTES[c].color;
    let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:${H}px">`;
    L.forEach(l => { const a = pos.get(l.a), z = pos.get(l.z), h = l.v * k, ya = a.y + a.oa + h / 2, yz = z.y + z.oz + h / 2; a.oa += h; z.oz += h;
      const x1 = a.x + nw, x2 = z.x, mx = (x1 + x2) / 2;
      s += `<path d="M${x1},${ya} C${mx},${ya} ${mx},${yz} ${x2},${yz}" stroke="${colC(l.corr)}" stroke-opacity=".42" stroke-width="${Math.max(1, h)}" fill="none"><title>${A.esc(l.a)} → ${A.esc(l.z)}: ${f(l.v / 1000, 1)} t</title></path>`; });
    pos.forEach((p, n) => { s += `<rect x="${p.x}" y="${p.y}" width="${nw}" height="${p.h}" fill="var(--ink)" opacity=".85"/><text x="${p.x + nw + 6}" y="${p.y + p.h / 2 + 4}" font-size="11.5" fill="currentColor">${A.esc(n)} · ${f((val.get(n) || 0) / 1000, 1)} t</text>`; });
    return s + '</svg>';
  }

  // ---------- pestañas ----------
  const ev = (k) => A.ev(k === 'directa' || k === 'doc' ? 'doc' : 'sim', k === 'directa' || k === 'doc' ? 'directa' : 'adapta ◇');
  function resumen(r) {
    const c = r.an.casa, m = r.m, fam = N.FAMILIAS[m.familia] || {}, aN = areaNanca(m), co2 = r.an.acv.total / c.areaUtil;
    return `<div class="mod-band" style="--fb:${fam.bg || '#1b2a30'};--ff:${fam.fg || '#fff'}"><div><b>${A.esc(fam.code || '')} · ${A.esc(fam.n || m.familia)}</b><span>${A.esc(fam.statement || '')}</span></div><em>${A.esc(fam.line || '')}</em></div>
      <p class="lead" style="margin:10px 0">${A.esc(m.desc)}</p>
      <div class="kpis">${A.kpi(f(aN, 0), 'm²', 'útil en Nanca', '', A.ev('doc', 'Nanca'))}${A.kpi(f(c.areaUtil, 0), 'm²', 'útil construida en CC (trama i-Slab)', '', A.ev('sim'))}${A.kpi(c.niveles.length + (c.nCuerpos > 1 ? ` · ${c.nCuerpos} cuerpos` : ''), '', 'plantas')}${A.kpi(f(c.piezas.length), '', 'piezas modeladas')}
      ${A.kpi(f(r.an.masas.total / 1000, 1), 't', `masa · ${f(r.an.masas.total / c.areaUtil, 0)} kg/m²`)}${A.kpi(f(co2, 0), 'kgCO₂e/m²', 'huella A1–A5 + B + C', '', A.ev('sim'))}${A.kpi(f(r.bal.total / 1000, 1), 't', 'residuo desviado (plástico, RCD, pala)', 'ok', A.ev('sim'))}${A.kpi(f(r.plan.dias, 1), 'días', `montaje robotizado · ${f(r.plan.horas, 0)} h`)}</div>
      <div class="fila" style="margin-top:12px;gap:10px;flex-wrap:wrap"><button class="btn pri" id="modAbrir">Abrir en el diseñador</button><a class="btn" href="trailer.html" target="_blank">Ver tráiler D-constructiOn</a>
      <span class="muted">Perfiles: ${A.esc((m.perfiles || []).join(', '))} · acceso ${A.esc(m.acceso || 'N')} · colección ${A.esc(N.COLECCIONES[m.coleccion] || m.coleccion)}</span></div>
      <div class="split2" style="margin-top:14px"><div><h4>Plano Nanca (original)</h4>${planoNanca(m, 190, true)}</div><div><h4>Traducción a la plataforma</h4>${planoCC(r, 190)}</div></div>`;
  }
  function traduccion(r) {
    const c = r.an.casa, av = c.avisos.filter(a => a.sev !== 'baja' || /caracol|Pórtico|cuerpos|serie/.test(a.txt));
    return `<h4>Notas de traducción</h4><ul class="mod-notas">${r.tr.notas.map(n => `<li>${ev(n.tipo)} ${A.esc(n.txt)}</li>`).join('')}</ul>
      <h4>Equivalencias Nanca → D-constructiOn</h4><div class="scroll" style="max-height:300px"><table class="t"><thead><tr><th>Planta</th><th>Nanca</th><th>Nombre</th><th>Componente CC</th></tr></thead><tbody>
      ${r.tr.equivalencias.map(q => `<tr><td>${q.nivel ? 'alta' : 'baja'}</td><td class="mono">${A.esc(q.nanca)}</td><td>${A.esc(q.nombre)}</td><td>${q.exterior ? '<span class="sim">' + A.esc(q.cc) + '</span>' : A.esc((CC.interior.TIPOS[q.cc] || {}).nombre || q.cc)}</td></tr>`).join('')}</tbody></table></div>
      <h4>Escaleras, huecos y exteriores</h4><p class="muted">${(c.escaleras || []).map(e => `${A.esc(e.nombre)}: ${e.tipo === 'caracol' ? `caracol Ø ${f(2 * e.radio, 2)} m` : `tramo recto, ancho ${f(e.ancho, 2)} m`}, ${e.n} tabicas de ${f(e.r * 1000, 0)} mm, huella ${f(e.huella * 1000, 0)} mm ◇`).join(' · ') || 'Una planta: sin escalera.'}
      ${c.huecosF && c.huecosF.length ? ` · ${c.huecosF.length} celdas de hueco en el forjado` : ''}${c.terrazas && c.terrazas.celdas ? ` · ${f(c.terrazas.m2, 1)} m² de cubierta como terraza (${f(c.terrazas.barandillaM, 1)} m de barandilla)` : ''}${c.portico && c.portico.postes ? ` · pórtico de volado con ${c.portico.postes} postes` : ''}
      · tarimas ${f((c.exteriores || {}).tarimaM2 || 0, 0)} m², porches ${f((c.exteriores || {}).porcheM2 || 0, 0)} m², pérgolas ${f((c.exteriores || {}).pergolaM2 || 0, 0)} m², ${(c.exteriores || {}).celosiaLamas || 0} lamas de celosía.</p>
      <h4>Avisos de la plataforma (${av.length})</h4><ul class="mod-notas">${av.map(a => `<li><span class="${a.sev === 'alta' ? 'alerta' : a.sev === 'media' ? 'sim' : 'muted'}">●</span> ${A.esc(a.txt)}</li>`).join('')}</ul>`;
  }
  function piezas(r) {
    const an = r.an, G = CC.analisis.GRUPOS, porG = {};
    an.masas.lineas.forEach(l => { (porG[l.grupo] = porG[l.grupo] || []).push(l); });
    const tot = an.masas.total, bom = an.casa.bom, D = CC.datos;
    const top = Object.entries(bom).sort((a, b) => b[1] - a[1]).slice(0, 18);
    return `<div class="split2"><div><h4>Masa por grupo constructivo</h4>${Object.entries(porG).sort((a, b) => b[1].reduce((s, l) => s + l.masa, 0) - a[1].reduce((s, l) => s + l.masa, 0)).map(([g, ls]) => { const m = ls.reduce((s, l) => s + l.masa, 0);
        return `<div class="mod-barra"><span>${A.esc(G[g] || g)}</span><i style="width:${(m / tot * 100).toFixed(1)}%;background:${CC.analisis.GRUPO_COLOR[g] || '#8FB3BA'}"></i><b class="num">${f(m / 1000, 2)} t</b></div>`; }).join('')}</div>
      <div><h4>Piezas por tipo (las 18 más numerosas)</h4><table class="t"><tbody>${top.map(([t, n]) => `<tr><td class="mono">${A.esc(t)}</td><td>${A.esc((D.comp(t) || {}).nombre || t)}</td><td class="num">${f(n)}</td></tr>`).join('')}</tbody></table></div></div>
      <h4>Lista de materiales</h4><div class="scroll" style="max-height:320px"><table class="t"><thead><tr><th>Partida</th><th>Cantidad</th><th>Masa</th><th>Material</th><th>Grupo</th><th>Origen</th></tr></thead><tbody>
      ${an.masas.lineas.map(l => `<tr><td>${A.esc(String(l.id))}<div class="muted" style="font-size:11.5px">${A.esc(l.nota || '')}</div></td><td class="num">${f(l.n, l.unidad === 'ud' ? 0 : 2)} ${A.esc(l.unidad)}</td><td class="num">${f(l.masa, 0)} kg</td><td>${A.esc((CC.datos.MAT[l.mat] || {}).nombre || l.mat)}</td><td>${A.esc(G[l.grupo] || l.grupo)}</td><td class="mono">${A.esc(l.origen || '')}</td></tr>`).join('')}</tbody></table></div>
      <button class="btn" id="modCSV" style="margin-top:8px">Descargar lista (CSV)</button>`;
  }
  function montaje(r) {
    const p = r.plan, tmax = Math.max(...p.plan.map(t => t.fin)), G = { previos: '#8FB3BA', cimentacion: '#7d8796', matriz: '#9aa0ab', carril: '#d65b2b', muro: '#29BC29', forjado: '#d8cfb4', cubierta: '#e1d7bc', envolvente: '#E8894A', interior: '#56dce6', exterior: '#9bc48a', estructura: '#b9c2cc', cierre: '#F59E0B' };
    const filas = p.plan.slice().sort((a, b) => a.inicio - b.inicio), hF = 13, H = filas.length * hF + 30, W = 860;
    let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">`;
    for (let d = 0; d <= tmax / 24; d++) s += `<line x1="${250 + d * 24 / tmax * (W - 260)}" y1="0" x2="${250 + d * 24 / tmax * (W - 260)}" y2="${H}" stroke="currentColor" stroke-opacity=".08"/>`;
    filas.forEach((t, i) => { const x = 250 + t.inicio / tmax * (W - 260), w = Math.max(1.5, (t.fin - t.inicio) / tmax * (W - 260));
      s += `<text x="4" y="${i * hF + 10}" font-size="9.5" fill="currentColor" opacity=".8">${A.esc(t.nombre.slice(0, 44))}</text><rect x="${x}" y="${i * hF + 2}" width="${w}" height="${hF - 4}" fill="${G[t.grupo] || '#8FB3BA'}"><title>${A.esc(t.nombre)} · ${f(t.inicio, 1)}–${f(t.fin, 1)} h</title></rect>`; });
    s += '</svg>';
    return `<div class="kpis">${A.kpi(f(p.horas, 0), 'h', 'duración (camino crítico)')}${A.kpi(f(p.dias, 1), 'días', 'jornadas de 8 h')}${A.kpi(f(p.horasPersona, 0), 'h·persona', 'operarios en turno')}${A.kpi(f(p.horasRobot || 0, 0), 'h·robot', 'R-COL 24/7')}${A.kpi(f(p.horasGrua || 0, 1), 'h', 'grúa')}</div>
      <p class="muted">${A.esc(p.nombre)} · ${p.plan.length} tareas. Pulsa ▶ en el visor para ver el montaje en 4D. La simulación multiagente completa (robots, turnos, barridos) está en «Robótica» al abrir el modelo en el diseñador.</p>
      <div class="scroll" style="max-height:540px">${s}</div>`;
  }
  function alternativas(r, el) {
    const filas = TR.ALTERNATIVAS.map(a => { const k = sel + '|' + a.id; return { a, r: cache.get(k) }; });
    const pend = filas.filter(x => !x.r);
    if (pend.length) setTimeout(() => { calcular(sel, pend[0].a.id); if (pest === 'alternativas') ficha(el); }, 30);
    return `<p class="muted">Mismo modelo con cuatro soluciones constructivas. ${pend.length ? `<span class="sim">Calculando ${pend.length} variante(s)…</span>` : ''}</p>
      <table class="t"><thead><tr><th>Variante</th><th>Masa</th><th>kgCO₂e/m²</th><th>Desviado</th><th>Plástico</th><th>RCD</th><th>Pala</th><th>Biogénico</th><th>Montaje</th><th>Avisos altos</th><th></th></tr></thead><tbody>
      ${filas.map(({ a, r: q }) => q ? `<tr class="${a.id === alt ? 'on' : ''}"><td><b>${A.esc(a.nombre)}</b><div class="muted" style="font-size:11.5px">${A.esc(a.desc)}</div></td><td class="num">${f(q.an.masas.total / 1000, 1)} t</td><td class="num">${f(q.an.acv.total / q.an.casa.areaUtil, 0)}</td><td class="num">${f(q.bal.total / 1000, 1)} t</td><td class="num">${f(q.bal.plastico / 1000, 1)}</td><td class="num">${f(q.bal.rcd / 1000, 1)}</td><td class="num">${f(q.bal.pala / 1000, 2)}</td><td class="num">${f((q.an.acv.biogenico || 0) / 1000, 1)} t</td><td class="num">${f(q.plan.dias, 1)} d</td><td class="num">${q.an.casa.avisos.filter(v => v.sev === 'alta').length}</td><td><button class="btn" data-alt="${a.id}">Ver</button></td></tr>`
        : `<tr><td><b>${A.esc(a.nombre)}</b></td><td colspan="10" class="muted">calculando…</td></tr>`).join('')}</tbody></table>
      <p class="muted" style="margin-top:8px">◇ El árido RCD y la pala triturada no cambian el factor de emisión del hormigón en este modelo (se informa la masa desviada, no un ahorro de CO₂). Carbono biogénico de la madera aparte, sin restar.</p>`;
  }
  function mobiliario(r) {
    const c = r.an.casa, nom = (m) => { const der = c.ders[m.nivel || 0]; const e = der && der.porId.get(m.estancia); return e ? e.nombre : 'Estancia'; };
    const porE = {}; c.mobiliario.muebles.forEach(m => { const k = (m.nivel ? 'Alta · ' : 'Baja · ') + nom(m); (porE[k] = porE[k] || []).push(m); });
    const pp = CC.pp, kg = c.mobiliario.muebles.reduce((s, m) => s + (pp.consumo(pp.mueble(m.mueble)).kg || 0), 0);
    return `<div class="kpis">${A.kpi(c.mobiliario.muebles.length, '', 'muebles colocados sin interferencias')}${A.kpi(f(kg, 0), 'kg', 'tablero PLASTICPeople en muebles', '', A.ev('sim'))}${A.kpi(c.mobiliario.fallidos.length, '', 'no caben', c.mobiliario.fallidos.length ? 'aviso' : '')}</div>
      <div class="mod-mue">${Object.entries(porE).map(([e, ms]) => `<div><b>${A.esc(e)}</b>${ms.map(m => { const q = pp.mueble(m.mueble) || {}; return `<span>${A.esc(q.nombre || m.mueble)} <em>${A.esc(q.colaborador || '')}</em></span>`; }).join('')}</div>`).join('')}</div>
      ${c.mobiliario.fallidos.length ? `<p class="sim" style="margin-top:10px">No caben: ${A.esc([...new Set(c.mobiliario.fallidos.map(x => x.estancia + ' — ' + x.mueble))].join(' · '))}. El muro PLAEX con aislamiento y piel ocupa ≈ 0,45 m de la crujía de fachada: las bandas de servicio de 1,50 m del plano Nanca quedan con ≈ 1,0 m libre ◇.</p>` : ''}`;
  }
  function materia(r) {
    const b = r.bal, o = CC.dcon.opciones(r.d);
    return `<div class="kpis">${A.kpi(f(b.plastico / 1000, 1), 't', 'plástico desviado', '', A.ev('doc'))}${A.kpi(f(b.rcd / 1000, 1), 't', 'RCD como árido reciclado', '', A.ev('sim'))}${A.kpi(f(b.pala / 1000, 2), 't', 'pala de aerogenerador', '', A.ev('sim'))}${A.kpi(f(b.porM2, 0), 'kg/m²', 'desviado por m² útil', 'ok')}${A.kpi(f(b.palasEquiv, 2), '', 'palas de 40–60 m equivalentes ◇')}</div>
      ${sankey(r)}
      <table class="t" style="margin-top:8px"><tbody>${b.lineas.map(l => `<tr><td><span style="color:${CC.dcon.CORRIENTES[l.corr].color}">${CC.dcon.CORRIENTES[l.corr].icono}</span> ${A.esc(l.desc)}</td><td class="num">${f(l.kg, 0)} kg</td><td>${A.ev(l.ev === 'doc' ? 'doc' : 'sim')}</td></tr>`).join('')}</tbody></table>
      <p class="muted">Parámetros de esta variante: árido RCD ${f(o.aridoRCD * 100, 0)} % · pala triturada en hormigón ${f(o.palaHA * 100, 0)} % · carga de pala en PLAEX ${f(o.palaPXC * 100, 0)} % · estructura exterior: ${A.esc((CC.casa.MAT_EXT[o.estructuraExt] || {}).nombre || o.estructuraExt)}. ${A.esc(CC.dcon.MAT.RCA.nota)}</p>`;
  }

  // ---------- visor y montaje animado ----------
  function pintarVisor(el, r) {
    const cont = el.querySelector('#modVisor'); if (!cont || A.sin3D) return;
    if (!visor) visor = new CC.visor.VisorPro(cont, {}); else visor.mover(cont);
    visor.mostrar(r.an.casa, { calendario: r.cal, aspecto: r.d.aspecto, acceso: r.m.acceso || 'N' });
    visor.setTiempo(1e12); parar();
    barraVistas(el, r); visor.vista(vistaAct === 'estancia' || /^planta/.test(vistaAct) ? 'aerea' : vistaAct, { animar: false }); marcarVista(el, vistaAct === 'estancia' || /^planta/.test(vistaAct) ? 'aerea' : vistaAct);
    const tmax = Math.max(...Object.values(r.cal)), sl = el.querySelector('#modT'); sl.max = tmax; sl.value = tmax;
    el.querySelector('#modReloj').textContent = 'casa completa';
  }
  function parar() { if (visor) visor.animar = null; anim = null; const b = document.querySelector('#modPlay'); if (b) b.textContent = '▶ Montaje'; }
  function reproducir(el, r) {
    if (anim) return parar();
    const tmax = Math.max(...Object.values(r.cal)), sl = el.querySelector('#modT'), reloj = el.querySelector('#modReloj'), dur = 22000; let t0 = null;
    el.querySelector('#modPlay').textContent = '❚❚ Pausa';
    anim = visor.animar = (now) => { if (t0 == null) t0 = now - (+sl.value < tmax ? +sl.value / tmax * dur : 0); const k = Math.min(1, (now - t0) / dur), t = k * k * (3 - 2 * k) * tmax;
      visor.setTiempo(t); sl.value = t; const tarea = r.plan.plan.filter(q => q.inicio * 3600 <= t).sort((a, b) => b.inicio - a.inicio)[0];
      reloj.textContent = `día ${Math.floor(t / 3600 / 8) + 1} · ${tarea ? tarea.nombre.slice(0, 60) : ''}`; if (k >= 1) parar(); };
  }


  // ---------- barra de vistas, sol y mundo (visor al modo Nanca) ----------
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  function marcarVista(el, v) { vistaAct = v; el.querySelectorAll('#modVis [data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v)); }
  function barraVistas(el, r) {
    const bar = el.querySelector('#modVis'); if (!bar || !visor) return;
    const nv = r.an.casa.niveles.length, est = visor.estancias();
    const solTxt = () => `${MESES[visor.mes]} · ${String(Math.floor(visor.hora)).padStart(2, '0')}:${String(Math.round((visor.hora % 1) * 60)).padStart(2, '0')}`;
    bar.innerHTML = `<div class="grp">${[['aerea', 'Aérea'], ['acceso', 'Acceso'], ['jardin', 'Jardín'], ['cenital', 'Cenital']].map(([k, t]) => `<button data-v="${k}">${t}</button>`).join('')}
        ${[...Array(nv)].map((_, i) => `<button data-v="planta${i}" title="Corte a 1,60 m">${i ? 'Planta alta' : 'Planta baja'}</button>`).join('')}</div>
      <div class="grp"><select id="modEst" title="Interior a la altura de los ojos"><option value="">Interior…</option>${est.map(e => `<option value="${A.esc(e.id)}|${e.nivel}">${e.nivel ? 'Alta · ' : ''}${A.esc(e.nombre)}</option>`).join('')}</select></div>
      <div class="grp">${[['paisaje', 'Paisaje'], ['estudio', 'Estudio'], ['maqueta', 'Maqueta']].map(([k, t]) => `<button data-m="${k}" class="${visor.mundoModo === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div class="grp"><label>☀ <select id="modMes">${MESES.map((m, i) => `<option value="${i}" ${i === visor.mes ? 'selected' : ''}>${m}</option>`).join('')}</select><input type="range" id="modHora" min="5" max="22" step="0.25" value="${visor.hora}"><span class="sol" id="modSolTxt">${solTxt()}</span></label></div>
      <div class="grp"><button id="modFull" title="Pantalla completa">⛶</button><button id="modFoto" title="Guardar imagen">⤓ imagen</button></div>`;
    bar.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v; if (/^planta/.test(v)) visor.vista('planta', { nivel: +v.slice(6) }); else visor.vista(v); marcarVista(el, v); bar.querySelector('#modEst').value = ''; });
    bar.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { visor.setMundo(b.dataset.m); bar.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b)); });
    bar.querySelector('#modEst').onchange = (e) => { const [id, n] = e.target.value.split('|'); if (!id) return; visor.vista('estancia', { id, nivel: +n }); marcarVista(el, 'estancia'); };
    const sol = () => { visor.setSol(+bar.querySelector('#modMes').value, +bar.querySelector('#modHora').value); bar.querySelector('#modSolTxt').textContent = solTxt(); };
    bar.querySelector('#modMes').onchange = sol; bar.querySelector('#modHora').oninput = sol;
    bar.querySelector('#modFull').onclick = () => { const c = el.querySelector('#modVisor'); if (document.fullscreenElement) document.exitFullscreen(); else if (c.requestFullscreen) c.requestFullscreen(); };
    bar.querySelector('#modFoto').onclick = () => { const a = document.createElement('a'); a.href = visor.captura('image/jpeg', 0.92); a.download = `${sel}-${vistaAct}.jpg`; a.click(); };
  }
  // miniaturas renderizadas de cada modelo (vista aérea con el mismo visor), en segundo plano
  function miniaturas(el) {
    if (miniEnCurso || A.sin3D || !CC.visor.VisorPro || CC.visor.renderLigero) return; miniEnCurso = true;
    let caja = document.getElementById('modMiniVisor');
    if (!caja) { caja = document.createElement('div'); caja.id = 'modMiniVisor'; caja.style.cssText = 'position:fixed;left:-2000px;top:0;width:360px;height:220px;pointer-events:none'; document.body.appendChild(caja); }
    if (!vm) { try { vm = new CC.visor.VisorPro(caja, {}); vm.renderer.setPixelRatio(1); vm.redimensionar(); } catch (e) { miniEnCurso = false; return; } }
    const cola = N.MODELOS.filter(m => !MINI.has(m.id));
    const paso = () => {
      const m = cola.shift(); if (!m) { miniEnCurso = false; return; }
      try {
        const r = cache.get(m.id + '|dcon'), casa = r ? r.an.casa : CC.casa.generar(TR.traducir(m).d);
        vm.mostrar(casa, { aspecto: (r ? r.d : casa.d).aspecto, acceso: m.acceso || 'N' }); vm.vista('aerea', { animar: false });
        const url = vm.captura('image/jpeg', 0.8, false); MINI.set(m.id, url);
        document.querySelectorAll(`[data-mini="${m.id}"]`).forEach(t => { t.innerHTML = `<img src="${url}" alt="">`; });
      } catch (e) { console.warn('miniatura', m.id, e); MINI.set(m.id, ''); }
      setTimeout(paso, 80);
    };
    paso();
  }

  // ---------- composición ----------
  function lista(el) {
    const L = N.MODELOS.filter(m => col === 'todas' || m.coleccion === col);
    el.querySelector('#modLista').innerHTML = L.map(m => { const fam = N.FAMILIAS[m.familia] || {}, a = areaNanca(m);
      return `<button class="mod-card ${m.id === sel ? 'on' : ''}" data-id="${m.id}"><div class="mod-thumb" data-mini="${m.id}">${MINI.get(m.id) ? `<img src="${MINI.get(m.id)}" alt="">` : planoNanca(m, 64)}</div><div><b>${A.esc(m.nombre)}</b><span>${A.esc(N.COLECCIONES[m.coleccion] || m.coleccion)} · <i style="color:${({ basic: 'var(--ink)', line: '#d39a7a', natura: '#9bc48a', myway: '#b7a8ff' })[m.familia] || 'var(--muted)'}">${A.esc(fam.n || m.familia)}</i></span><span class="num">${f(a, 0)} m² · ${m.plantas.length} pl.</span></div></button>`; }).join('');
  }
  function ficha(el) {
    const r = calcular(sel, alt), cuerpo = el.querySelector('#modFicha');
    const html = pest === 'resumen' ? resumen(r) : pest === 'traduccion' ? traduccion(r) : pest === 'piezas' ? piezas(r) : pest === 'montaje' ? montaje(r) : pest === 'alternativas' ? alternativas(r, el) : pest === 'mobiliario' ? mobiliario(r) : materia(r);
    cuerpo.innerHTML = html;
    const ab = cuerpo.querySelector('#modAbrir'); if (ab) ab.onclick = () => { A.estado.d = JSON.parse(JSON.stringify(r.d)); A.cambio(); A.ir('disenar'); window.scrollTo(0, 0); };
    const csv = cuerpo.querySelector('#modCSV'); if (csv) csv.onclick = () => A.descargar(`${sel}-${alt}-lista.csv`, [['partida', 'cantidad', 'unidad', 'masa_kg', 'material', 'grupo', 'origen']].concat(r.an.masas.lineas.map(l => [l.id, +l.n.toFixed(3), l.unidad, +l.masa.toFixed(1), l.mat, l.grupo, l.origen || ''])).map(x => x.join(';')).join('\n'), 'text/csv');
    cuerpo.querySelectorAll('[data-alt]').forEach(b => b.onclick = () => { alt = b.dataset.alt; montar(el, true); });
  }
  function montar(el, soloModelo) {
    const r0 = cache.get(sel + '|' + alt);
    el.querySelector('#modEstado').innerHTML = r0 ? '' : '<span class="sim">Traduciendo y generando el modelo…</span>';
    el.querySelectorAll('#modAlt button').forEach(b => b.classList.toggle('on', b.dataset.v === alt));
    const tk = ++ver;
    setTimeout(() => { if (tk !== ver) return; const r = calcular(sel, alt); el.querySelector('#modEstado').innerHTML = `<span class="muted">${A.esc(r.m.nombre)} · ${A.esc(TR.ALTERNATIVAS.find(a => a.id === alt).nombre)} · ${f(r.an.casa.piezas.length)} piezas · calculado en ${f(r.ms, 0)} ms</span>`; pintarVisor(el, r); ficha(el); if (!soloModelo) lista(el); }, r0 ? 0 : 30);
  }

  A.secciones.modelos = {
    mostrar(el) {
      el.innerHTML = `<div class="cabsec"><div><div class="ceja"><span class="n">★</span>D-constructiOn · ${N.MODELOS.length} modelos Nanca traducidos a componentes de la plataforma</div><h1>Basic, Line, Natura, My Way y diez más</h1>
        <p class="lead">Cada modelo del generador Nanca se traduce a matriz i-Slab, muro PLAEX, piel PLASTICPeople, escaleras, porches, tarimas y celosías; se monta en 4D, se compara en cuatro sistemas constructivos y se mide el residuo que desvía: plástico, RCD y palas de aerogenerador.</p></div>
        <a class="btn pri" href="trailer.html" target="_blank">▶ Tráiler D-constructiOn</a></div>
        <div class="mod-grid"><aside><div class="pad">${A.seg('col', [['todas', 'Todos'], ['nanca', 'NANCA 2026'], ['tipologias', 'Tipologías'], ['familias', 'Familias'], ['tendencias', 'Tendencias'], ['culturas', 'Culturas']], col)}</div><div id="modLista" class="mod-lista"></div></aside>
        <div class="mod-main"><div class="mod-visor pro" id="modVisor"><div class="mod-vis" id="modVis"></div><div class="mod-ctl"><button class="btn" id="modPlay">▶ Montaje</button><input type="range" id="modT" min="0" max="1" step="1" value="1"><span id="modReloj" class="mono"></span>
          <label class="chk"><input type="checkbox" id="modDesp"> despiece</label><label class="chk"><input type="checkbox" id="modExt" checked> exteriores</label></div></div>
          <div class="fila" style="gap:10px;flex-wrap:wrap;margin:10px 0"><div id="modAlt">${A.seg('alt', TR.ALTERNATIVAS.map(a => [a.id, a.nombre]), alt)}</div><div id="modEstado"></div></div>
          ${A.seg('pest', [['resumen', 'Resumen'], ['traduccion', 'Traducción'], ['piezas', 'Piezas'], ['montaje', 'Montaje'], ['alternativas', 'Alternativas'], ['mobiliario', 'Mobiliario'], ['materia', 'Materia D-con']], pest)}
          <div id="modFicha" class="pad"></div></div></div>`;
      A.onSeg(el, (k, v) => { if (k === 'col') { col = v; lista(el); } if (k === 'alt') { alt = v; montar(el, true); } if (k === 'pest') { pest = v; ficha(el); } });
      el.querySelector('#modLista').addEventListener('click', e => { const b = e.target.closest('.mod-card'); if (!b) return; sel = b.dataset.id; el.querySelectorAll('.mod-card').forEach(x => x.classList.toggle('on', x === b)); montar(el, true); });
      el.querySelector('#modPlay').onclick = () => { const r = cache.get(sel + '|' + alt); if (r && visor) reproducir(el, r); };
      el.querySelector('#modT').oninput = (e) => { parar(); if (visor) visor.setTiempo(+e.target.value); };
      el.querySelector('#modDesp').onchange = (e) => { if (visor) visor.setDespiece(e.target.checked ? 1 : 0); };
      el.querySelector('#modExt').onchange = (e) => { if (visor) visor.setCapas({ exterior: e.target.checked }); };
      lista(el); montar(el); setTimeout(() => miniaturas(el), 1500);
    },
    actualizar() {},
    calcular, _cache: cache, _visor: () => visor, _sel: (id) => { const b = document.querySelector(`.mod-card[data-id="${id}"]`); if (b) b.click(); }
  };
})();
