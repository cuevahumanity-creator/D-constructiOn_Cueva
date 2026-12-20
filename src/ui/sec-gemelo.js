(function () {
  'use strict';
  const CC = window.CC, A = CC.app, D = CC.datos, M = CC.mat, Gm = CC.gemelo, f = A.f, G = CC.graf;
  let sub = 'piezas', filtroT = 'todas', busca = '', selId = null, manipulado = null, op = { ventilacion: null, ocupantes: 3 };

  function asegurarGemelo() {
    if (A.estado.tw && A.estado.twVer === A.estado.version) return A.estado.tw;
    const an = A.estado.an, cal = { ...A.estado.cal };
    const sim = A.estado.sim && A.estado.sim.ver === A.estado.version ? A.estado.sim : null;
    const off = (A.estado.plan.plan.find(p => p.id === 'T01') || { fin: 0 }).fin * 3600;
    if (sim) sim.eventos.forEach(e => { cal[e.n] = off + e.t1; });
    const tw = Gm.crear(an.casa, cal);
    if (sim) sim.eventos.forEach(e => { const p = tw.porN.get(e.n); if (p) { p.robot = e.robot; p.intentos = e.tries; } });
    tw.res = Gm.cicloCompleto(tw);
    A.estado.tw = tw; A.estado.twVer = A.estado.version; manipulado = null;
    return tw;
  }

  // IFC4 simplificado (geometría de referencia por pieza, sin valor reglamentario)
  A.ifc = function () {
    const an = A.estado.an, tw = asegurarGemelo();
    let id = 0; const L = []; const e = (s) => { id++; L.push(`#${id}=${s};`); return '#' + id; };
    const g = () => { const c = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$'; let s = ''; for (let i = 0; i < 22; i++) s += c[Math.floor(Math.random() * 64)]; return `'${s}'`; };
    const q = (s) => `'${String(s).replace(/'/g, '')}'`, n = (v) => (+v).toFixed(4).replace(/\.?0+$/, '') + (Number.isInteger(+(+v).toFixed(4)) ? '.' : '');
    const persona = e("IFCPERSON($,'Casa Circular',$,$,$,$,$,$)"), org = e("IFCORGANIZATION($,'CUEVA',$,$,$)");
    const pyo = e(`IFCPERSONANDORGANIZATION(${persona},${org},$)`), app = e(`IFCAPPLICATION(${org},'3.0','Casa Circular iSLAB','CCI')`);
    const owner = e(`IFCOWNERHISTORY(${pyo},${app},$,.ADDED.,$,$,$,0)`);
    const origen = e('IFCCARTESIANPOINT((0.,0.,0.))'), dz = e('IFCDIRECTION((0.,0.,1.))'), dx = e('IFCDIRECTION((1.,0.,0.))');
    const eje = e(`IFCAXIS2PLACEMENT3D(${origen},${dz},${dx})`);
    const ctx = e(`IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,1.E-05,${eje},$)`);
    const unidades = e(`IFCUNITASSIGNMENT((${e('IFCSIUNIT(*,.LENGTHUNIT.,$,.METRE.)')},${e('IFCSIUNIT(*,.AREAUNIT.,$,.SQUARE_METRE.)')},${e('IFCSIUNIT(*,.VOLUMEUNIT.,$,.CUBIC_METRE.)')}))`);
    const proyecto = e(`IFCPROJECT(${g()},${owner},'Casa Circular iSLAB','Ensayo virtual. Sin aprobacion para obra.',$,$,$,(${ctx}),${unidades})`);
    const plSite = e(`IFCLOCALPLACEMENT($,${eje})`), site = e(`IFCSITE(${g()},${owner},'Parcela',$,$,${plSite},$,$,.ELEMENT.,$,$,$,$,$)`);
    const plB = e(`IFCLOCALPLACEMENT(${plSite},${eje})`), edif = e(`IFCBUILDING(${g()},${owner},'Vivienda',$,$,${plB},$,$,.ELEMENT.,$,$,$)`);
    const plantas = an.casa.niveles.map(nv => { const pl = e(`IFCLOCALPLACEMENT(${plB},${eje})`); return { nv, pl, st: e(`IFCBUILDINGSTOREY(${g()},${owner},'Nivel ${nv}',$,$,${pl},$,$,.ELEMENT.,${n(nv * an.casa.pitchNivel)})`) }; });
    e(`IFCRELAGGREGATES(${g()},${owner},$,$,${proyecto},(${site}))`); e(`IFCRELAGGREGATES(${g()},${owner},$,$,${site},(${edif}))`); e(`IFCRELAGGREGATES(${g()},${owner},$,$,${edif},(${plantas.map(p => p.st).join(',')}))`);
    const porPlanta = new Map(plantas.map(p => [p.nv, []]));
    an.casa.piezas.filter(p => !p.oculto && p.sx > 0.002).forEach(p => {
      const tp = tw.porN.get(p.n); const pl = plantas.find(x => x.nv === Math.min(p.nivel, an.casa.niveles.length - 1)) || plantas[0];
      const r = p.rot || 0, loc = e(`IFCCARTESIANPOINT((${n(p.x)},${n(-p.z)},${n(p.y - p.sy / 2)}))`), ref = e(`IFCDIRECTION((${n(Math.cos(r))},${n(-Math.sin(r))},0.))`);
      const plc = e(`IFCLOCALPLACEMENT(${pl.pl},${e(`IFCAXIS2PLACEMENT3D(${loc},${dz},${ref})`)})`);
      const perfil = e(`IFCRECTANGLEPROFILEDEF(.AREA.,$,${e(`IFCAXIS2PLACEMENT2D(${e('IFCCARTESIANPOINT((0.,0.))')},$)`)},${n(p.sx)},${n(p.sz)})`);
      const solido = e(`IFCEXTRUDEDAREASOLID(${perfil},${e(`IFCAXIS2PLACEMENT3D(${origen},$,$)`)},${dz},${n(p.sy)})`);
      const rep = e(`IFCPRODUCTDEFINITIONSHAPE($,$,(${e(`IFCSHAPEREPRESENTATION(${ctx},'Body','SweptSolid',(${solido}))`)}))`);
      const el = e(`IFCBUILDINGELEMENTPROXY(${g()},${owner},${q(tp ? tp.id : p.tipo)},${q((D.comp(p.tipo) || {}).nombre || p.tipo)},${q(p.tipo)},${plc},${rep},${q(tp ? tp.epc : '')},$)`);
      if (tp) { const props = [['EPC', tp.epc], ['Lote', tp.lote], ['Estado', tp.estado], ['Familia', p.fam], ['IfcPropuesto', (D.comp(p.tipo) || {}).ifc || '']].map(([k, v]) => e(`IFCPROPERTYSINGLEVALUE('${k}',$,IFCLABEL(${q(v)}),$)`)); const ps = e(`IFCPROPERTYSET(${g()},${owner},'CUEVA_Pieza',$,(${props.join(',')}))`); e(`IFCRELDEFINESBYPROPERTIES(${g()},${owner},$,$,(${el}),${ps})`); }
      porPlanta.get(pl.nv).push(el);
    });
    plantas.forEach(p => { const els = porPlanta.get(p.nv); if (els.length) e(`IFCRELCONTAINEDINSPATIALSTRUCTURE(${g()},${owner},$,$,(${els.join(',')}),${p.st})`); });
    const ahora = new Date().toISOString().slice(0, 19);
    return `ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('ViewDefinition [ReferenceView]','Casa Circular iSLAB - geometria de referencia, no reglamentaria'),'2;1');\nFILE_NAME('casa-circular.ifc','${ahora}',('Casa Circular'),('CUEVA'),'CC 3.0','Casa Circular iSLAB','');\nFILE_SCHEMA(('IFC4'));\nENDSEC;\nDATA;\n${L.join('\n')}\nENDSEC;\nEND-ISO-10303-21;\n`;
  };

  function piezas(el, tw) {
    const tipos = [...new Set(tw.piezas.map(p => p.tipo))];
    let ps = tw.piezas.filter(p => (filtroT === 'todas' || p.tipo === filtroT) && (!busca || (p.id + p.epc + p.lote).toLowerCase().includes(busca)));
    const total = ps.length; ps = ps.slice(0, 300);
    if (!selId) selId = tw.piezas.find(p => p.tipo === 'A1')?.id || tw.piezas[0].id;
    const p = tw.piezas.find(x => x.id === selId);
    el.innerHTML = `<div class="split" style="min-height:auto"><div class="pad">
        <div class="fila mb"><select id="filT" style="width:auto">${['todas', ...tipos].map(t => `<option ${t === filtroT ? 'selected' : ''}>${t}</option>`).join('')}</select><input type="text" id="busT" placeholder="Buscar id, EPC o lote…" value="${A.esc(busca)}" style="max-width:300px"><span class="faint">${f(total)} piezas${total > 300 ? ' · se muestran 300' : ''}</span></div>
        <div class="scroll" style="max-height:560px"><table class="t"><thead><tr><th>Identidad</th><th>EPC CUEVA-96</th><th>Lote</th><th>Posición</th><th>Estado</th></tr></thead><tbody>${ps.map(x => `<tr class="${x.id === selId ? 'sel' : ''}" data-id="${x.id}" style="cursor:pointer"><td class="mono">${x.id}</td><td class="mono faint" style="font-size:11px">${x.epc}</td><td class="mono">${x.lote}</td><td class="faint">${x.muro || '—'}${x.hilada != null ? ' · h' + (x.hilada + 1) : ''}</td><td><span class="ev ${x.etapa >= 6 ? 'ok' : x.etapa >= 4 ? '' : 'sim'}">${x.estado}</span></td></tr>`).join('')}</tbody></table></div></div>
      <div class="lado"><div class="blq"><div class="ceja">Pasaporte digital · JSON-LD</div><h2 style="margin:4px 0">${A.esc(p.id)}</h2><div class="faint mono">${p.epc}</div>
        <div class="fila mt">${D.ETAPAS.map((s, i) => `<span class="ev ${i <= p.etapa ? 'ok' : 'sim'}" title="${s}">${i} ${s}</span>`).join('')}</div></div>
        <div class="blq"><pre class="json">${A.esc(JSON.stringify(Gm.pasaporte(tw, p), null, 2))}</pre><div class="fila mt"><button class="btn" id="dlPas">Descargar pasaporte</button><button class="btn bot" id="tardia">Lectura tardía en arco de obra</button></div></div></div></div>`;
    el.querySelector('#filT').onchange = (e) => { filtroT = e.target.value; piezas(el, tw); };
    el.querySelector('#busT').oninput = (e) => { busca = e.target.value.toLowerCase(); clearTimeout(el._t); el._t = setTimeout(() => piezas(el, tw), 200); };
    el.querySelectorAll('tr[data-id]').forEach(tr => tr.onclick = () => { selId = tr.dataset.id; piezas(el, tw); });
    el.querySelector('#dlPas').onclick = () => A.descargar(`pasaporte-${p.id}.jsonld`, JSON.stringify(Gm.pasaporte(tw, p), null, 2), 'application/ld+json');
    el.querySelector('#tardia').onclick = () => { const ev = Gm.leer(tw, p, 'ARCO_ENTRADA_OBRA', new Date().toISOString()); piezas(el, tw); alert(`Lectura regresiva sellada como «${ev.tipo}» (n.º ${ev.n}). La pieza mantiene el estado ${p.estado}.`); };
  }

  function cadena(el, tw) {
    const v = Gm.verificar(tw), ult = tw.diario.slice(-160).reverse();
    const porEtapa = D.ETAPAS.map((s, i) => tw.piezas.filter(p => p.etapa === i).length);
    el.innerHTML = `<div class="pad"><div class="kpis">${A.kpi(f(tw.diario.length), '', 'actas selladas')}${A.kpi(v.integra ? 'íntegra' : 'rota en ' + v.roto, '', 'verificación de la cadena', v.integra ? 'ok' : 'alert')}${A.kpi(f(tw.rechazos), '', 'lecturas rechazadas (regresivas)', 'sim')}${A.kpi(tw.res.certificado ? 'sí' : 'no', '', 'vivienda certificada (sin POI pendiente)', tw.res.certificado ? 'ok' : 'alert')}${A.kpi(Object.keys(tw.lotes).length, '', 'lotes DEMO')}</div>
      <div class="g2 mt2"><div class="caja"><h3>Diario sellado · SHA-256 encadenado <span class="ceja">génesis = 64 ceros</span></h3>
        <div class="fila mb"><button class="btn" id="verif">Verificar cadena</button><button class="btn bot" id="manip">Manipular un acta</button><button class="btn" id="rest" ${manipulado ? '' : 'disabled'}>Restaurar</button><button class="btn" id="dlDiario">CSV</button></div>
        <div class="diario">${ult.map(e => `<div class="${e.tipo === 'rechazo' ? 'rech' : ''} ${!v.integra && e.n >= v.roto ? 'roto' : ''}"><span>#${e.n}</span><span>${A.esc(e.neurona)}</span><span>${A.esc(e.pieza)} · ${A.esc(e.de)} → ${A.esc(e.a)}</span><span title="${e.hash}">${e.hash.slice(0, 14)}…</span></div>`).join('')}</div>
        <p class="faint mt" style="font-size:12px">Cada acta = SHA-256(JSON canónico con claves ordenadas, incluido el hash anterior). Alterar un solo campo invalida esa acta y todas las siguientes.</p></div>
        <div class="caja"><h3>Piezas por etapa</h3>${G.barras({ cats: D.ETAPAS, series: [{ nombre: 'piezas', color: 'var(--real)', v: porEtapa }], W: 560, H: 220 })}
          <h3 class="mt">Lotes</h3><div class="scroll" style="max-height:260px"><table class="t"><thead><tr><th>Lote</th><th>Tipo</th><th class="r">Piezas</th><th class="r">Desv. ensayo mm ◇</th></tr></thead><tbody>${Object.values(tw.lotes).map(l => `<tr><td class="mono">${l.cod}</td><td>${l.tipo}</td><td class="r num">${l.n}</td><td class="r num ${Math.abs(l.ensayo.desv) > 0.25 ? 'sim' : ''}">${f(l.ensayo.desv, 2)}</td></tr>`).join('')}</tbody></table></div></div></div></div>`;
    el.querySelector('#verif').onclick = () => cadena(el, tw);
    el.querySelector('#manip').onclick = () => { if (manipulado) return; const i = Math.floor(tw.diario.length * 0.6); manipulado = { i, val: tw.diario[i].a }; tw.diario[i].a = 'CERTIFICADA'; cadena(el, tw); };
    el.querySelector('#rest').onclick = () => { if (!manipulado) return; tw.diario[manipulado.i].a = manipulado.val; manipulado = null; cadena(el, tw); };
    el.querySelector('#dlDiario').onclick = () => A.descargar('diario-gemelo.csv', ['n;ts;tipo;neurona;pieza;epc;de;a;prev;hash', ...tw.diario.map(e => [e.n, e.ts, e.tipo, e.neurona, e.pieza, e.epc, e.de, e.a, e.prev, e.hash].join(';'))].join('\n'), 'text/csv');
  }

  function operacion(el) {
    const an = A.estado.an, r = Gm.operacion(an, op);
    const s = r.serie, h = x => x.t / 3600;
    el.innerHTML = `<div class="pad"><div class="kpis">${A.kpi(f(r.kwhCal, 1), 'kWh', `calefacción en ${r.dias} días de enero`, 'sim')}${A.kpi(f(Math.max(...s.map(x => x.co2)), 0), 'ppm', 'CO₂ máximo', Math.max(...s.map(x => x.co2)) > 1300 ? 'alert' : 'ok')}${A.kpi(f(Math.min(...s.map(x => x.Ti)), 1) + '–' + f(Math.max(...s.map(x => x.Ti)), 1), '°C', 'temperatura interior')}${A.kpi(r.alertas.length, '', 'alertas por reglas del Hub', r.alertas.length ? 'alert' : 'ok')}</div>
      <div class="g2 mt2"><div class="caja"><h3>Temperaturas <span class="ceja">modelo RC de un nodo · H = ${f(an.energia.H, 1)} W/K ${A.ev('sim')}</span></h3>${G.lineas({ series: [{ nombre: 'interior', color: 'var(--real)', pts: s.map(x => [h(x), x.Ti]) }, { nombre: 'exterior', color: 'var(--muted)', pts: s.map(x => [h(x), x.Te]) }], xlab: 'horas', W: 600, H: 230, fmty: v => f(v, 0) })}</div>
        <div class="caja"><h3>CO₂ interior <span class="ceja">regla Hub: &gt; 1.300 ppm durante 20 min</span></h3>${G.lineas({ series: [{ nombre: 'CO₂ ppm', color: 'var(--sim)', pts: s.map(x => [h(x), x.co2]), area: true }], marcas: [{ y: 1300, color: 'var(--alert)', nombre: '1.300 ppm' }], xlab: 'horas', W: 600, H: 230 })}</div>
        <div class="caja"><h3>Humedad relativa <span class="ceja">regla Hub: &gt; 78 % durante 90 min</span></h3>${G.lineas({ series: [{ nombre: 'HR %', color: 'var(--real2)', pts: s.map(x => [h(x), x.rh]) }], marcas: [{ y: 78, color: 'var(--alert)', nombre: '78 %' }], xlab: 'horas', W: 600, H: 220, ymin: 0, ymax: 100 })}</div>
        <div class="caja"><h3>Alertas y ajustes</h3>${r.alertas.length ? r.alertas.slice(0, 10).map(a => `<div class="aviso ${a.sev === 'seria' || a.sev === 'crítica' ? '' : 'm'}">Día ${Math.floor(a.t / 86400) + 1}, ${String(Math.floor(a.t % 86400 / 3600)).padStart(2, '0')}:${String(Math.floor(a.t % 3600 / 60)).padStart(2, '0')} · <b>${A.esc(a.regla)}</b> · ${f(a.valor, 0)}</div>`).join('') : '<div class="aviso ok">Sin alertas con estos ajustes.</div>'}
          <div class="ctl mt"><label>Renovaciones fijas de aire <span class="v">${op.ventilacion == null ? 'día 0,5 / noche 0,3' : f(op.ventilacion, 2) + ' 1/h'}</span></label><input type="range" id="rVent" min="0.2" max="1.5" step="0.05" value="${op.ventilacion ?? 0.4}"></div>
          <div class="ctl"><label>Ocupantes <span class="v">${op.ocupantes}</span></label><input type="range" id="rOcu" min="1" max="6" step="1" value="${op.ocupantes}"></div>
          <p class="faint" style="font-size:12px">Gemelo operativo de concepto: un nodo térmico con la inercia de una construcción ligera-media, ganancias internas y solares y bomba de calor con consigna de 20 °C. Las reglas son las del Cueva Hub (rules.js).</p></div></div></div>`;
    el.querySelector('#rVent').onchange = (e) => { op.ventilacion = +e.target.value; operacion(el); };
    el.querySelector('#rOcu').onchange = (e) => { op.ocupantes = +e.target.value; operacion(el); };
  }

  A.secciones.gemelo = {
    mostrar(el) { this.actualizar(el); },
    actualizar(el) {
      const tw = asegurarGemelo();
      el.innerHTML = `<div class="cabsec"><div><div class="ceja"><span class="n">11</span>Gemelo digital · identidad, trazabilidad y operación</div><h1>Cada pieza con su pasaporte</h1><p class="lead">Identidad EPC CUEVA-96 por pieza y lote, lecturas de neuronas que solo avanzan el estado de forma monótona, diario sellado en cadena SHA-256, pasaporte JSON-LD, exportación IFC4 de referencia y gemelo operativo de la vivienda.</p></div>
        <div class="fila">${A.seg('sub', [['piezas', 'Piezas y pasaportes'], ['cadena', 'Cadena de actas'], ['op', 'Gemelo operativo']], sub)}<button class="btn" id="dlIfc">Exportar IFC4</button><button class="btn" id="dlTodo">Pasaportes JSON</button></div></div><div id="gemCuerpo"></div>`;
      A.onSeg(el.querySelector('.cabsec'), (k, v) => { sub = v; this.actualizar(el); });
      el.querySelector('#dlIfc').onclick = () => A.descargar('casa-circular.ifc', A.ifc(), 'application/x-step');
      el.querySelector('#dlTodo').onclick = () => A.descargar('pasaportes.json', JSON.stringify(tw.piezas.map(p => Gm.pasaporte(tw, p))), 'application/json');
      const c = el.querySelector('#gemCuerpo');
      if (sub === 'piezas') piezas(c, tw); else if (sub === 'cadena') cadena(c, tw); else operacion(c);
    }
  };
})();
