(function () {
  'use strict';
  const CC = window.CC, A = CC.app, D = CC.datos, M = CC.mat, f = A.f, G = CC.graf, AN = CC.analisis, UB = CC.ubic;
  const MOD = [['A1A3', 'A1–A3 producto', '#56DCE6'], ['A4', 'A4 transporte', '#2F7F8C'], ['A5', 'A5 obra', '#00D4AA'], ['B4', 'B4 reposición', '#A38BFF'], ['C1', 'C1 desmontaje', '#8FB3BA'], ['C2', 'C2 transporte', '#5d7f88'], ['C3', 'C3 tratamiento', '#29BC29'], ['C4', 'C4 eliminación', '#FF6B4A'], ['D', 'D más allá', '#E8894A']];
  let filtro = null, b6 = false, eqSel = 'botella', ubicTxt = '';

  function tornado(an) {
    const base = an.acv.incorporado, casos = [];
    const prueba = (nombre, aplicar, deshacer, lo, hi) => { const r = []; [lo, hi].forEach(v => { aplicar(v); const a = AN.acv(an.casa, an.masas, an.energia, an.o); r.push(a.incorporado); deshacer(); }); casos.push({ nombre, lo: r[0] - base, hi: r[1] - base }); };
    const P = D.MAT.PXC, PB = D.MAT.PB, HA = D.MAT.HA, ACL = D.MAT.ACL;
    if (an.masas.mPXC) { const e1 = P.ef; prueba('Emisión PLAEX-crete (0,15–0,8 kg/kg)', v => P.ef = v, () => P.ef = e1, 0.15, 0.8); }
    const e2 = PB.ef; prueba('Emisión Plastic Board (0,3–0,9 kg/kg)', v => PB.ef = v, () => PB.ef = e2, 0.3, 0.9);
    if (an.masas.mHA) { const e3 = HA.ef; prueba('Hormigón i-Slab (0,08–0,17 kg/kg)', v => HA.ef = v, () => HA.ef = e3, 0.08, 0.17); }
    if (an.masas.porMat.ACL) { const e4 = ACL.ef; prueba('Acero galvanizado (EAF 0,9 – BOF 3,0)', v => ACL.ef = v, () => ACL.ef = e4, 0.9, 3.0); }
    const r0 = an.o.recPB; prueba('Reciclado de los tableros (100 %–50 %)', v => an.o.recPB = v, () => an.o.recPB = r0, 1, 0.5);
    const v0 = an.o.vida; prueba('Vida útil (60–30 años, reposiciones)', v => an.o.vida = v, () => an.o.vida = v0, 60, 30);
    const o0 = an.o.origenIslab; prueba('Planta i-Slab (más cercana – la más lejana)', v => an.o.origenIslab = v, () => an.o.origenIslab = o0, 'auto', lejana(an));
    casos.sort((a, b) => Math.max(Math.abs(b.lo), Math.abs(b.hi)) - Math.max(Math.abs(a.lo), Math.abs(a.hi)));
    const W = 620, fila = 30, ml = 250, mx = Math.max(...casos.flatMap(c => [Math.abs(c.lo), Math.abs(c.hi)])) || 1, c0 = ml + (W - ml - 20) / 2, k = (W - ml - 30) / 2 / mx;
    let s = `<svg class="graf" viewBox="0 0 ${W} ${casos.length * fila + 30}"><line x1="${c0}" x2="${c0}" y1="6" y2="${casos.length * fila + 12}" class="eje"/>`;
    casos.forEach((c, i) => { const y = 10 + i * fila; [c.lo, c.hi].forEach((v) => { const x = v < 0 ? c0 + v * k : c0; s += `<rect x="${x}" y="${y}" width="${Math.abs(v) * k}" height="${fila - 10}" fill="${v < 0 ? 'var(--ok)' : 'var(--alert)'}" opacity=".8"/>`; }); s += `<text x="${ml - 8}" y="${y + 14}" text-anchor="end">${A.esc(c.nombre)}</text>`; });
    return s + `<text x="${c0}" y="${casos.length * fila + 26}" text-anchor="middle">base ${f(base / 1000, 1)} tCO₂e incorporadas</text></svg>`;
  }
  const lejana = (an) => { const s = an.acv.suministro; return s ? UB.ORIGEN_ISLAB.slice().sort((a, b) => s.rutas[b].total - s.rutas[a].total)[0] : 'auto'; };

  // esquema de situación (no es cartografía): península, Baleares y recuadro de Canarias
  const PEN = [[-9.3, 43.2], [-8, 43.75], [-6, 43.6], [-3.8, 43.45], [-1.8, 43.35], [-1.4, 43.1], [0.7, 42.85], [3.2, 42.45], [3.15, 41.85], [2.2, 41.4], [0.9, 41.0], [0.2, 40.2], [-0.3, 39.5], [0.2, 38.75], [-0.5, 38.3], [-0.8, 37.6], [-1.6, 37.4], [-2.1, 36.7], [-4.4, 36.7], [-5.6, 36.0], [-6.3, 36.5], [-7.4, 37.2], [-7.5, 38], [-7, 38.9], [-7.5, 39.6], [-7, 40.2], [-6.9, 41], [-6.2, 41.6], [-8.1, 41.9], [-8.9, 42.1]];
  const ISLAS = [[[2.35, 39.55], [3.0, 39.92], [3.45, 39.72], [3.1, 39.27], [2.6, 39.35]], [[3.8, 40.02], [4.3, 39.92], [4.2, 39.82], [3.85, 39.92]], [[1.2, 38.97], [1.6, 39.1], [1.55, 38.85], [1.3, 38.85]]];
  function mapa(acv) {
    const W = 600, H = 380, X = (lon) => (lon + 10) * 39, Y = (lat) => (44.2 - lat) * 48;
    const enCan = (p) => p.lat < 30, XC = (lon) => 10 + (lon + 18.3) * 24, YC = (lat) => H - 70 + (29.6 - lat) * 24;
    const pt = (p) => enCan(p) ? [XC(p.lon), YC(p.lat)] : [X(p.lon), Y(p.lat)];
    const sitio = acv.sitio, sum = acv.suministro;
    let s = `<svg class="graf mapa" viewBox="0 0 ${W} ${H}"><polygon points="${PEN.map(([a, b]) => X(a) + ',' + Y(b)).join(' ')}" class="tierra"/>${ISLAS.map(i => `<polygon points="${i.map(([a, b]) => X(a) + ',' + Y(b)).join(' ')}" class="tierra"/>`).join('')}
      <rect x="4" y="${H - 84}" width="200" height="80" class="recuadro"/><text x="10" y="${H - 70}" class="pq">Canarias</text>`;
    if (sitio && sum) {
      const [sx, sy] = pt(sitio);
      Object.entries(UB.ORIGENES).forEach(([k, o]) => { const [ox, oy] = pt(o), elegido = k === sum.islab, r = sum.rutas[k];
        s += `<line x1="${ox}" y1="${oy}" x2="${sx}" y2="${sy}" class="ruta ${k === 'PP' ? 'pp' : ''} ${elegido ? 'on' : ''} ${r.mar ? 'mar' : ''}"/>`;
        s += `<circle cx="${ox}" cy="${oy}" r="6" class="orig ${k}"/><text x="${ox + 8}" y="${oy - 6}" class="et">${k === 'PP' ? 'PLASTICPeople' : k === 'PLA' ? 'i-Slab Plasencia' : 'i-Slab Menorca'}${elegido ? ' ✓' : ''}</text>`; });
      s += `<circle cx="${sx}" cy="${sy}" r="8" class="sitio"/><circle cx="${sx}" cy="${sy}" r="${Math.max(9, Math.min(40, (sitio.precision || 700) / 2000))}" class="halo"/><text x="${sx + 10}" y="${sy + 16}" class="et sitio-t">obra</text>`;
    }
    return s + `<text x="${W - 6}" y="${H - 6}" text-anchor="end" class="pq">esquema de situación, no cartográfico</text></svg>`;
  }

  A.secciones.huella = {
    mostrar(el) { this.actualizar(el); },
    actualizar(el) {
      const an = A.estado.an, a = an.acv, o = an.o, cx = an.circ, area = a.area, d = A.estado.d;
      const grupos = Object.keys(a.porGrupo).filter(g => a.porGrupo[g].incorporado || a.porGrupo[g].masa);
      if (!filtro) filtro = new Set(grupos); grupos.forEach(g => { if (!filtro.has(g) && !filtro._vistos?.has(g)) filtro.add(g); }); filtro._vistos = new Set(grupos);
      const sel = grupos.filter(g => filtro.has(g)), t = AN.acvGrupos(a, sel), tot = t.incorporado + (b6 ? a.mod.B6 : 0);
      const islabH = (a.porGrupo.islab || {}).incorporado || 0, islabM = (a.porGrupo.islabM || {}).incorporado || 0;
      const det = a.detalle.slice().sort((x, y) => y.a13 - x.a13), sum = a.suministro, eq = CC.equiv.calcular(an);
      const barrasG = grupos.slice().sort((x, y) => a.porGrupo[y].incorporado - a.porGrupo[x].incorporado);
      const mxG = Math.max(...barrasG.map(g => a.porGrupo[g].incorporado), 1);
      el.innerHTML = `<div class="cabsec"><div><div class="ceja"><span class="n">06</span>Ciclo de vida EN 15978 · ${o.vida} años · ${f(area, 1)} m² útiles · ${A.esc(an.casa.sistema === 'acero' ? 'steel frame + HEB' : 'PLAEX + piel ventilada')}</div><h1>Huella de carbono y circularidad</h1><p class="lead">Elige qué entra en la cuenta: la matriz i-Slab de hormigón, la alternativa metálica y el resto de la vivienda se separan. El transporte sale de la ubicación de la parcela: todo desde PLASTICPeople y el hormigón i-Slab desde la planta más cercana.</p></div></div>
      <div class="pad">
        <div class="caja"><div class="fila sb"><h3 style="margin:0">Qué entra en la cuenta</h3><div class="fila" style="gap:6px"><button class="btn peq" data-pre="todo">Todo</button><button class="btn peq" data-pre="sinIslab">Sin i-Slab de hormigón</button><button class="btn peq" data-pre="islab">Solo i-Slab</button><label class="chk" style="margin:0 0 0 8px"><input type="checkbox" id="chkB6" ${b6 ? 'checked' : ''}> + energía B6</label></div></div>
          <div class="mt">${barrasG.map(g => { const q = a.porGrupo[g], on = filtro.has(g); return `<label class="gbar ${on ? 'on' : ''}"><input type="checkbox" data-g="${g}" ${on ? 'checked' : ''}><span class="gn"><i style="background:${AN.GRUPO_COLOR[g]}"></i>${A.esc(AN.GRUPOS[g] || g)}</span><span class="gb"><b style="width:${(q.incorporado / mxG * 100).toFixed(1)}%;background:${AN.GRUPO_COLOR[g]}"></b></span><span class="num">${f(q.incorporado / 1000, 2)} t</span><span class="num faint">${f((q.masa || 0) / 1000, 1)} t masa</span></label>`; }).join('')}</div></div>
        <div class="kpis mt">
          ${A.kpi(f(tot / 1000, 2), 't CO₂e', `seleccionado (${sel.length}/${grupos.length} grupos${b6 ? ' + B6' : ''})`, 'sim', A.ev('sim'))}
          ${A.kpi(f(tot / area, 0), 'kg/m²', 'por m² útil (selección)', 'sim')}
          ${A.kpi(f(islabH / 1000, 2), 't CO₂e', 'i-Slab de hormigón (placas, enlaces)', islabH ? '' : 'ok')}
          ${islabM ? A.kpi(f(islabM / 1000, 2), 't CO₂e', 'i-Slab de entramado metálico ◇', 'sim') : ''}
          ${A.kpi(f((a.incorporado - islabH) / 1000, 2), 't CO₂e', 'resto de la vivienda (sin i-Slab de hormigón)')}
          ${A.kpi(f(t.A4 / 1000, 2), 't CO₂e', 'transporte A4 de la selección', 'real')}
          ${A.kpi(f(a.mod.D / 1000, 2), 't CO₂e', 'módulo D (fuera del sistema)', 'ok')}
          ${a.biogenico ? A.kpi(f(a.biogenico / 1000, 1), 't CO₂', `carbono biogénico almacenado en ${f(an.masas.mMadera / 1000, 1)} t de madera (informado aparte, no restado)`, 'ok', A.ev('ref', 'EN 16485')) : ''}
          ${A.kpi(f(cx.MCI, 2), '', 'circularidad MCI', 'real')}
        </div>
        <div class="g2 mt2">
          <div class="caja"><h3>Parcela y suministro <span class="ceja">referencia catastral sin conexión</span></h3>
            <div class="fila" style="gap:6px"><input id="inpUbic" placeholder="RC (14/20), «lat, lon» o «huso E N»" value="${A.esc(ubicTxt || (d.parcela && d.parcela.rc) || '')}" style="flex:1"><button class="btn pri peq" id="btnUbic">Localizar</button>${d.parcela ? '<button class="btn peq" id="btnUbicX">Quitar</button>' : ''}</div>
            <div id="msgUbic" class="faint" style="font-size:12px;margin-top:6px">${d.parcela ? `${A.esc(d.parcela.tipo)} · ${A.esc(d.parcela.metodo)} · ${f(d.parcela.lat, 4)}, ${f(d.parcela.lon, 4)} · precisión ±${f((d.parcela.precision || 0) / 1000, 1)} km ${A.ev('sim')}` : `Sin parcela: se usa la ciudad del clima de cálculo (${A.esc(D.CLIMAS[d.clima].nombre)}).`}</div>
            ${mapa(a)}
            ${sum ? `<table class="t"><thead><tr><th>Origen</th><th>Ruta</th><th class="r">km</th><th>Suministra</th></tr></thead><tbody>${Object.entries(UB.ORIGENES).map(([k, q]) => { const r = sum.rutas[k], usa = k === 'PP' ? 'todo salvo hormigón i-Slab' : (k === (o.origenIslab !== 'auto' ? o.origenIslab : sum.islab) ? 'hormigón i-Slab' : ''); return `<tr class="${usa ? '' : 'faint'}"><td>${A.esc(q.nombre)} ${A.ev('sim', 'ubic.')}</td><td style="font-size:11.5px">${r.tramos.map(A.esc).join(' → ')}</td><td class="r num">${f(r.total, 0)}</td><td>${usa}</td></tr>`; }).join('')}</tbody></table>
              <div class="ctl mt"><div class="lab">Planta del hormigón i-Slab</div>${A.seg('origen', [['auto', 'Más cercana'], ['PP', 'PLASTICPeople'], ['PLA', 'Plasencia'], ['MEN', 'Menorca']], o.origenIslab || 'auto')}</div>` : ''}
            <p class="faint" style="font-size:11.5px">RC urbana: la hoja (posiciones 8–14) es la cuadrícula UTM de 1 km de la manzana (regla deducida de las propuestas del generador Nanca). RC rústica: solo provincia. Carretera = ortodrómica × ${UB.TORTUOSIDAD}; ferry RoPax ${f(D.LCA.ropax, 2)} y camión articulado ${f(D.LCA.articulado, 3)} kgCO₂e/t·km ${A.ev('ref')}. Hormigón in situ desde una central a ${D.LCA.obraHormigon} km ◇. ${d.parcela && UB.climaCercano(d.parcela).k !== d.clima ? `<button class="btn peq" id="btnClima">Usar clima de ${A.esc(D.CLIMAS[UB.climaCercano(d.parcela).k].nombre)}</button>` : ''}</p></div>
          <div class="caja eqcaja"><h3>Esta casa es igual a… <span class="ceja">${f(eq.kg / 1000, 2)} t de polímero reciclado incorporado ${A.ev('sim', 'equivalencia en masa')}</span></h3>
            <div class="eq-tabs">${eq.unidades.map(u => `<button class="eq-b ${u.id === eqSel ? 'on' : ''}" data-eq="${u.id}"><b>${f(u.n, 0)}</b><span>${A.esc(u.nombre)}</span></button>`).join('')}</div>
            <div class="eq-esc" id="eqEsc"><div class="eq-cont"><b id="eqNum">0</b><span>${A.esc((eq.unidades.find(u => u.id === eqSel) || {}).nombre || '')}</span><i id="eqUni"></i></div><button class="btn peq eq-rep" id="eqRep">↻ Repetir</button></div>
            <p class="faint" style="font-size:11.5px">Si todo el plástico reciclado de la casa viniera solo de ese objeto (masas de referencia ◇: botella 25 g, brik 28 g, vaso 3,5 g, pajita 0,5 g, tapón 2 g, bolsa 6 g). Por declaración de PLASTICPeople, sus ${f(eq.tabM2, 0)} m² equivalentes de tablero absorberían ~${f(eq.briksDecl, 0)} briks (TPP, 1.200/m²) o ~${f(eq.envasesSPA, 0)} envases (SPA, 4.000/m²). El aislamiento PET equivale a ${f(eq.pet * 1000 / 25, 0)} botellas.${eq.pxc ? ` Aparte, ${f(eq.pxc / 1000, 1)} t de PLAEX-crete reciclado (su fracción plástica no está publicada: no se convierte en envases).` : ''}</p></div>
        </div>
        <div class="g2 mt2">
          <div class="caja"><h3>Por módulo de ciclo de vida <span class="ceja">selección · kg CO₂e</span></h3>${G.barras({ cats: MOD.map(m => m[0].replace('A1A3', 'A1–3')), series: [{ nombre: 'emisiones (D negativo)', color: 'var(--real)', v: MOD.map(m => t[m[0]] || 0) }], W: 600, H: 250 })}</div>
          <div class="caja"><h3>Comparativa A1–A3 por m² <span class="ceja">órdenes de magnitud ${A.ev('ref')}</span></h3>${G.barras({ cats: ['Selección', 'Ladrillo + hormigón', 'Hormigón', 'Entramado de madera'], series: [{ nombre: 'kg CO₂e/m² (A1–A3)', color: 'var(--real)', v: [t.A1A3 / area, a.base.convencional, a.base.hormigon, a.base.madera] }], W: 600, H: 250 })}
            <p class="faint" style="font-size:12px">Rangos de literatura para vivienda unifamiliar, no EPD. El factor del hormigón i-Slab (0,11 kg/kg, passport.js) es bajo para un prefabricado armado: con 0,15–0,17 la matriz pesa más; sustituir por la EPD de la planta.</p></div>
          <div class="caja"><h3>Producto A1–A3 por material</h3><table class="t"><thead><tr><th>Material</th><th class="r">Masa kg</th><th class="r">kgCO₂e/kg</th><th class="r">A1–A3 kg</th><th class="r">A4 kg</th></tr></thead><tbody>${det.map(x => `<tr><td>${A.esc(x.nombre)}</td><td class="r num">${f(x.m, 0)}</td><td class="r num">${f(x.ef, 2)}</td><td class="r num">${f(x.a13, 0)}</td><td class="r num">${f(x.a4, 0)}</td></tr>`).join('')}</tbody></table></div>
          <div class="caja"><h3>Sensibilidad del carbono incorporado <span class="ceja">qué hipótesis pesan más</span></h3>${tornado(an)}</div>
          <div class="caja"><h3>Escenario</h3>
            <div class="ctl"><label>Vida útil de referencia <span class="v">${o.vida} años</span></label><input type="range" data-o="vida" min="30" max="100" step="5" value="${o.vida}"></div>
            <div class="ctl"><label>Factor de red eléctrica <span class="v">${f(o.redKg, 3)} kg/kWh</span></label><input type="range" data-o="redKg" min="0.02" max="0.4" step="0.01" value="${o.redKg}"></div>
            <div class="ctl"><label>Descarbonización anual de la red <span class="v">${f(o.redDescarbon * 100, 1)} %</span></label><input type="range" data-o="redDescarbon" min="0" max="0.08" step="0.005" value="${o.redDescarbon}"></div>
            <div class="ctl"><label>Contenido reciclado de los tableros <span class="v">${f(o.recPB * 100)} %</span></label><input type="range" data-o="recPB" min="0" max="1" step="0.05" value="${o.recPB}"></div>
            <label class="chk"><input type="checkbox" data-ob="importarPXC" ${o.importarPXC ? 'checked' : ''}> Bloque PLAEX importado por barco (+6.000 km)</label>
            <div class="ctl mt"><div class="lab">Fin de vida del plástico</div>${A.seg('fin', [['reciclado', 'Reciclado'], ['incineracion', 'Incineración'], ['vertedero', 'Vertedero']], o.finPlastico)}</div></div>
          <div class="caja"><h3>Circularidad por material <span class="ceja">MCI · Ellen MacArthur Foundation</span></h3><div class="g2"><div>${G.anillo({ v: cx.MCI, txt: f(cx.MCI, 2), sub: 'MCI vivienda', W: 170 })}</div><div><table class="t"><thead><tr><th>Material</th><th class="r">kg</th><th class="r">MCI</th></tr></thead><tbody>${cx.filas.sort((x, y) => y.m - x.m).map(r => `<tr><td>${A.esc(D.MAT[r.k].nombre)}</td><td class="r num">${f(r.m, 0)}</td><td class="r num">${f(r.mci, 2)}</td></tr>`).join('')}</tbody></table></div></div>
            <p class="faint" style="font-size:12px">${A.esc(cx.nota)}</p></div>
        </div>
      </div>`;
      const vuelve = () => this.actualizar(el);
      el.querySelectorAll('[data-g]').forEach(c => c.onchange = () => { if (c.checked) filtro.add(c.dataset.g); else filtro.delete(c.dataset.g); vuelve(); });
      el.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { const p = b.dataset.pre; filtro = new Set(p === 'todo' ? grupos : p === 'islab' ? grupos.filter(g => g === 'islab' || g === 'islabM') : grupos.filter(g => g !== 'islab')); filtro._vistos = new Set(grupos); vuelve(); });
      el.querySelector('#chkB6').onchange = (e) => { b6 = e.target.checked; vuelve(); };
      el.querySelectorAll('input[data-o]').forEach(r => { r.onchange = () => { A.estado.o[r.dataset.o] = +r.value; A.cambio(); }; r.oninput = () => { r.previousElementSibling.querySelector('.v').textContent = r.value; }; });
      el.querySelectorAll('input[data-ob]').forEach(r => r.onchange = () => { A.estado.o[r.dataset.ob] = r.checked; A.cambio(); });
      A.onSeg(el, (k, v) => { if (k === 'fin') { A.estado.o.finPlastico = v; A.cambio(); } if (k === 'origen') { A.estado.o.origenIslab = v; A.cambio(); } });
      const ubicar = () => { const txt = el.querySelector('#inpUbic').value; ubicTxt = txt; const r = UB.leer(txt); if (!r.ok) { el.querySelector('#msgUbic').innerHTML = `<span class="alerta">${A.esc(r.error)}</span>`; return; } d.parcela = r; A.cambio(); };
      el.querySelector('#btnUbic').onclick = ubicar; el.querySelector('#inpUbic').onkeydown = (e) => { if (e.key === 'Enter') ubicar(); };
      const bx = el.querySelector('#btnUbicX'); if (bx) bx.onclick = () => { d.parcela = null; ubicTxt = ''; A.cambio(); };
      const bc = el.querySelector('#btnClima'); if (bc) bc.onclick = () => { d.clima = UB.climaCercano(d.parcela).k; A.cambio(); };
      CC.equiv.montar(el.querySelector('#eqEsc'), eq, eqSel); CC.equiv.visor.contador = el.querySelector('#eqNum'); CC.equiv.visor.unidad = el.querySelector('#eqUni'); el.querySelector('#eqRep').onclick = () => CC.equiv.elegir(eqSel);
      el.querySelectorAll('[data-eq]').forEach(b => b.onclick = () => { eqSel = b.dataset.eq; el.querySelectorAll('[data-eq]').forEach(x => x.classList.toggle('on', x === b)); el.querySelector('.eq-cont span').textContent = (eq.unidades.find(u => u.id === eqSel) || {}).nombre; CC.equiv.elegir(eqSel); });
    }
  };
})();
