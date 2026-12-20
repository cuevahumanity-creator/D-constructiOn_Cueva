(function () {
  'use strict';
  const CC = window.CC, A = CC.app, P = CC.pp, M = CC.mat, f = A.f;
  let zonaSel = 'fachada', filtroAsp = 'todos';

  A.superficiesAspecto = function (an) {
    const c = an.casa, H = c.Hmuro;
    const zoc = c.piezas.filter(p => p.zona === 'zocalo').reduce((s, p) => s + (p.area || 0), 0);
    const mue = c.piezas.filter(p => p.tipo === 'MUE').map(p => P.consumo(P.mueble(p.mueble)));
    return {
      fachada: c.corte.netoM2 - zoc, zocalo: zoc, interior: c.areaTras || 0, tabiques: c.mTabique * (H - 0.1) * 2,
      suelo: c.piezas.filter(p => p.tipo === 'SUE').reduce((s, p) => s + p.sx * p.sz, 0), mobiliario: M.sum(mue, x => x.area)
    };
  };

  function swatch(t, sel) {
    const v = P.validar(zonaSel, t.id).filter(x => x.sev !== 'baja');
    return `<div class="tarjeta ${sel ? 'sel' : ''}" data-pp="${t.id}" style="min-height:0">
      <div class="mini" style="height:84px;background:url(${CC.visor.texURL(t.id)}) center/cover"></div>
      <div class="cuerpo" style="padding:7px 9px"><span class="fam pboard">${A.esc(t.familia)}</span><b style="font-size:13px">${A.esc(t.nombre)}</b>
      <span class="faint num" style="font-size:11px">${t.espesores.join(' / ')} mm · ${t.aspecto}${t.precio ? ' · ' + t.precio : ''}</span>
      ${v.length ? `<span class="ev ${v[0].sev === 'alta' ? 'alert' : 'sim'}">${v[0].sev === 'alta' ? 'no apto' : 'recubrir'}</span>` : ''}</div></div>`;
  }

  A.secciones.aspecto = {
    mostrar(el) {
      el.innerHTML = `<div class="split"><div>
          <div class="esc" id="escAsp" style="height:min(60vh,600px)"><div class="hud"><div class="vidrio"><div class="ceja">Aspecto · PLASTICPeople</div><div id="resAsp" class="muted" style="font-size:12px;max-width:340px"></div></div></div>
            <div class="hud-b"><div class="vidrio fila"><div class="seg" data-seg="vistaAsp" style="border:0">${[['ext', 'Exterior'], ['int', 'Interior'], ['planta', 'Planta amueblada']].map(([v, t]) => `<button data-v="${v}" class="${v === 'ext' ? 'on' : ''}">${t}</button>`).join('')}</div></div></div></div>
          <div class="pad"><div class="fila sb mb"><div class="ceja">Tableros PLASTICPeople · zona «${A.esc(P.ZONAS.find(z => z.id === zonaSel).nombre)}»</div>${A.seg('aspF', [['todos', 'Todos'], ['mono', 'Monocolor'], ['moteado', 'Moteado'], ['terrazo', 'Terrazo'], ['marmolado', 'Marmolado'], ['vitreo', 'Vítreo'], ['piedra', 'Piedra']], filtroAsp)}</div>
            <div class="cat-grid" id="gridPP" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))"></div>
            <p class="faint mt" style="font-size:12px">Texturas procedurales generadas con los tonos dominantes medidos en las muestras públicas del fabricante (aproximados, no verificados). Formatos en España 2.400 × 1.200 y 1.000 × 1.000 mm; en Vietnam 2.440 × 1.220 y 1.200 × 600. Sin Euroclase ni densidad publicadas.</p></div>
        </div><div class="lado" id="panelAsp"></div></div>`;
      this.actualizar(el, true);
    },
    actualizar(el, primera) {
      const an = A.estado.an, d = A.estado.d, asp = d.aspecto || (d.aspecto = P.aspectoDefecto()), sup = A.superficiesAspecto(an), c = an.casa;
      const grid = el.querySelector('#gridPP');
      const lista = P.TABLEROS.filter(t => filtroAsp === 'todos' || t.aspecto === filtroAsp);
      grid.innerHTML = lista.map(t => swatch(t, asp[zonaSel] === t.id)).join('');
      grid.querySelectorAll('[data-pp]').forEach(x => x.onclick = () => { asp[zonaSel] = x.dataset.pp; A._visorVer = null; A.cambio(); });
      const avisos = P.ZONAS.flatMap(z => P.validar(z.id, asp[z.id]).filter(v => v.sev !== 'baja').map(v => ({ ...v, zona: z.nombre })));
      const muebles = c.piezas.filter(p => p.tipo === 'MUE');
      const porEst = {}; muebles.forEach(m => (porEst[m.estancia] = porEst[m.estancia] || []).push(m));
      const kgMue = M.sum(muebles, m => P.consumo(P.mueble(m.mueble)).kg), tabMue = M.sum(muebles, m => P.consumo(P.mueble(m.mueble)).tableros);
      el.querySelector('#panelAsp').innerHTML = `
        <div class="blq"><div class="ceja"><span class="n">03</span>Aspecto e interiorismo</div><h2 style="margin:6px 0">Tu casa, tablero a tablero</h2><p class="muted" style="font-size:13px">Elige el tablero de cada zona. La plataforma comprueba su aptitud declarada (exterior, UV, suelo), cuantifica superficies y amuebla las estancias con piezas de colaboradores de PLASTICPeople sin interferencias.</p></div>
        <div class="blq">${P.ZONAS.map(z => { const t = P.tablero(asp[z.id]); return `<div class="paso ${z.id === zonaSel ? 'on' : ''}" data-zona="${z.id}" style="grid-template-columns:46px 1fr auto;padding:8px 10px"><div style="width:42px;height:42px;background:url(${CC.visor.texURL(t.id)}) center/cover;border:1px solid var(--line2)"></div><div><div class="t" style="font-size:13px">${A.esc(z.nombre)}</div><div class="muted" style="font-size:12px">${A.esc(t.nombre)} · ${f(sup[z.id] || 0, 1)} m²</div></div><div>${P.validar(z.id, t.id).filter(v => v.sev !== 'baja').length ? '<span class="ev sim">revisar</span>' : '<span class="ev ok">ok</span>'}</div></div>`; }).join('')}</div>
        <div class="blq"><div class="ceja mb">Avisos de aptitud</div>${avisos.length ? avisos.map(a => `<div class="aviso ${a.sev === 'alta' ? '' : 'm'}"><b>${A.esc(a.zona)}:</b> ${A.esc(a.txt)}</div>`).join('') : '<div class="aviso ok">Todos los tableros elegidos son aptos para su zona según la matriz del fabricante.</div>'}
          <div class="aviso m">Fachada: sin Euroclase publicada. CPA y Cream se declaran retardantes o autoextinguibles; exigir ensayo EN 13501-1 antes de obra.</div></div>
        <div class="blq"><div class="ceja mb">Tablero de la zona · ${A.esc(P.tablero(asp[zonaSel]).nombre)}</div>${(() => { const t = P.tablero(asp[zonaSel]); return `<table class="t"><tr><td>Familia</td><td>${A.esc(t.familia)} · aspecto ${t.aspecto}${t.translucido ? ' · translúcido' : ''}</td></tr><tr><td>Espesores</td><td class="num">${t.espesores.join(' / ')} mm</td></tr><tr><td>Formatos</td><td class="num">${t.formatos.map(x => x.join(' × ')).join(' · ')} mm</td></tr><tr><td>Exterior / UV / suelo</td><td>${t.ext} · ${t.uv ? 'resistente' : 'decolora sin recubrimiento'} · ${t.suelo}</td></tr><tr><td>Residuo de origen</td><td>${A.esc(t.residuo)}</td></tr><tr><td>Precio relativo (Material Bank)</td><td>${t.precio || 'sin dato'}</td></tr><tr><td>Fuente</td><td class="faint mono" style="font-size:11px">${t.fuente.split(' ').map(k => A.esc(P.FUENTES[k] ? k : k)).join(' · ')}</td></tr></table>${t.nota ? `<p class="faint mt" style="font-size:12px">${A.esc(t.nota)}</p>` : ''}`; })()}</div>
        <div class="blq"><div class="fila sb mb"><div class="ceja">Estancias y mobiliario</div><label class="chk" style="margin:0"><input type="checkbox" id="chkAmu" ${d.amueblar !== false ? 'checked' : ''}> Amueblar</label></div>
          ${(c.estancias || []).map(e => `<div style="margin-bottom:8px"><b style="font-size:13px">${A.esc(e.nombre)}</b> <span class="faint num">${f(e.area, 1)} m²</span><div class="muted" style="font-size:12px">${(porEst[e.id] || []).map(m => A.esc(P.mueble(m.mueble).nombre)).join(' · ') || '—'}</div></div>`).join('')}
          ${c.mobiliario && c.mobiliario.fallidos.length ? `<div class="aviso m">No caben sin interferir: ${c.mobiliario.fallidos.map(x => A.esc(x.mueble) + ' (' + A.esc(x.estancia) + ')').join(', ')}.</div>` : ''}
          <div class="kpis mt">${A.kpi(muebles.length, '', 'muebles colocados sin colisión')}${A.kpi(f(kgMue, 0), 'kg', 'plástico reciclado en mobiliario ◇', 'sim')}${A.kpi(f(tabMue, 1), '', 'tableros 2.400 × 1.200 equivalentes ◇', 'sim')}</div></div>
        <div class="blq"><div class="ceja mb">Colaboradores</div><table class="t">${[...new Set(P.MUEBLES.filter(m => m.fuente !== 'LAB').map(m => m.colaborador))].map(cn => `<tr><td>${A.esc(cn)}</td><td class="faint" style="font-size:11.5px">${A.esc(P.MUEBLES.find(m => m.colaborador === cn).verificado)}</td></tr>`).join('')}</table>
          <div class="aviso m mt">«${P.SIN_IDENTIFICAR.join('», «')}»: no aparecen en ninguna fuente pública ni vinculados a PLASTICPeople (dominios inexistentes a 17-12-2026). Con el enlace o la cuenta exacta se incorporan sus productos.</div></div>`;
      el.querySelectorAll('[data-zona]').forEach(x => x.onclick = () => { zonaSel = x.dataset.zona; this.actualizar(el); });
      el.querySelector('#chkAmu').onchange = (e) => { d.amueblar = e.target.checked; A.cambio(); };
      if (primera) A.onSeg(el.querySelector('.pad'), (k, v) => { if (k === 'aspF') { filtroAsp = v; this.actualizar(el); } });
      el.querySelector('#resAsp').innerHTML = `${f(sup.fachada + sup.zocalo, 1)} m² de piel · ${f(sup.suelo, 1)} m² de suelo · ${muebles.length} muebles`;
      if (A.sin3D) return;
      const v = A.visorCasa(el.querySelector('#escAsp')); v.animar = null; v.setTiempo(Infinity); v.setRayosX(false); v.setDespiece(0); v.controls.autoRotate = false;
      const vista = (k) => { v.setCapas(null); v.setCorte(null); if (k === 'int') v.setCorte('y', 1.6); if (k === 'planta') { v.setCorte('y', 1.25); v.encuadrar(v.caja, [0.001, 1, 0.12], 0.9); } };
      if (primera) { A.onSeg(el.querySelector('.hud-b'), (k, val) => vista(val)); vista('ext'); }
    }
  };
})();
