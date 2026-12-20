(function () {
  'use strict';
  const CC = window.CC, A = CC.app, D = CC.datos, M = CC.mat, F = CC.fisica, f = A.f, G = CC.graf;
  let sub = 'termica';
  const SUB = [['termica', 'Térmica y energía'], ['glaser', 'Higrotermia · Glaser'], ['estructura', 'Estructura y crecimiento'], ['piel', 'Piel: viento y dilatación'], ['fuego', 'Fuego y acústica'], ['ensayos', 'Plan de ensayos']];

  const slider = (id, lab, v, min, max, st, u, dec = 1) => `<div class="ctl"><label>${lab} <span class="v" id="v_${id}">${f(v, dec)} ${u}</span></label><input type="range" data-o="${id}" min="${min}" max="${max}" step="${st}" value="${v}"></div>`;

  function termica(an) {
    const e = an.energia, d = an.casa.d, lim = e.lim;
    const capas = F.transmitancia(e.capasMuro, 'muro');
    const climas = Object.entries(D.CLIMAS).map(([k, c]) => { const prev = d.clima; d.clima = k; const ee = CC.analisis.energia(an.casa, an.o); d.clima = prev; return { k, c, Q: ee.Qcal / an.casa.areaUtil, lim: D.ULIM[c.zona[0]].muro }; });
    const fila = (n, U, L) => `<tr><td>${n}</td><td class="r num">${f(U, 3)}</td><td class="r num">${f(L, 2)}</td><td>${U <= L ? '<span class="ev ok">cumple</span>' : '<span class="ev alert">no cumple</span>'}</td><td style="width:35%"><div class="barra ${U <= L ? '' : 'sim'}"><i style="width:${Math.min(100, U / L * 100)}%"></i></div></td></tr>`;
    return `<div class="g2">
      <div class="caja"><h3>Transmitancias frente al límite CTE <span class="ceja">zona ${e.zona} · ${A.esc(D.CLIMAS[d.clima].nombre)} ${A.ev('ref', 'CTE')}</span></h3>
        <table class="t"><thead><tr><th>Elemento</th><th class="r">U W/m²K</th><th class="r">Ulim</th><th></th><th>U / Ulim</th></tr></thead><tbody>${fila(an.casa.sistema === 'acero' ? `Steel frame C${(d.acero || CC.acero.DEF).montante} + PET + tablero a dos caras` : 'Muro PLAEX + aislamiento + piel ventilada', e.Um, lim.muro)}${fila('Cubierta', e.Uc, lim.cubierta)}${fila('Suelo sobre matriz', e.Us, lim.suelo)}${fila('Huecos (Uw)', e.Uw, lim.hueco)}</tbody></table>
        <p class="faint mt" style="font-size:12px">${an.casa.sistema === 'acero' ? `ISO 6946 con el PET entre montantes de acero reducido por el puente térmico (R efectiva = ${CC.analisis.FACTOR_MONTANTE} × nominal ◇, orden de magnitud de ASHRAE 90.1 A9.2B). Sin aislamiento continuo por fuera, el montante manda: C200 o un aislamiento exterior para cumplir en zonas D y E.` : ''} ISO 6946. Con cámara muy ventilada, Rse = Rsi y la piel no cuenta. Bloque con núcleos por caminos paralelos y planos isotérmicos (R = ${f(e.blq.R, 3)} m²K/W). Valores Ulim: CTE DB-HE 2019 Tabla 3.1.1.a, comprobar la versión vigente.</p></div>
      <div class="caja"><h3>Capas del muro <span class="ceja">de dentro a fuera</span></h3><table class="t"><thead><tr><th>Capa</th><th class="r">e mm</th><th class="r">R m²K/W</th></tr></thead><tbody>
        <tr><td class="faint">Resistencia superficial interior</td><td></td><td class="r num">${f(capas.Rsi, 2)}</td></tr>
        ${e.capasMuro.map(c => { const u = capas.capas.find(x => x.nombre === c.nombre); return `<tr><td>${A.esc(c.nombre)}${c.ventilada ? ' <span class="ev ok">corta el cálculo</span>' : ''}</td><td class="r num">${f(c.d * 1000, c.d < 0.01 ? 1 : 0)}</td><td class="r num">${u ? f(u.Rcapa, 3) : '—'}</td></tr>`; }).join('')}
        <tr><td class="faint">Resistencia superficial exterior</td><td></td><td class="r num">${f(capas.Rse, 2)}</td></tr><tr><td><b>Total</b></td><td></td><td class="r num"><b>${f(capas.Rt, 2)}</b></td></tr></tbody></table></div>
      <div class="caja"><h3>Balance anual de calefacción <span class="ceja">método de grados-día ${A.ev('sim')}</span></h3>
        <div class="kpis">${A.kpi(f(e.HT, 1), 'W/K', 'transmisión H_T (con puentes ' + f(e.psi, 1) + ')')}${A.kpi(f(e.HV, 1), 'W/K', 'ventilación con recuperador ' + f(an.o.recuperador * 100) + ' %')}${A.kpi(f(e.Qcal, 0), 'kWh/a', 'demanda neta de calefacción', 'real')}${A.kpi(f(e.kwhM2, 1), 'kWh/m²a', 'por m² útil', e.kwhM2 < 30 ? 'ok' : 'sim')}${A.kpi(f(e.elec, 0), 'kWh/a', 'electricidad total (bomba de calor, ACS, usos)')}${A.kpi(f(e.solar, 0), 'kWh/a', 'ganancia solar útil estimada')}</div>
        <div class="mt">${slider('recuperador', 'Eficiencia del recuperador', an.o.recuperador, 0, 0.9, 0.05, '', 2)}${slider('ventRen', 'Renovaciones de aire', an.o.ventRen, 0.2, 1.2, 0.05, '1/h', 2)}</div></div>
      <div class="caja"><h3>La misma casa en 8 climas <span class="ceja">kWh/m²·a de calefacción</span></h3>${G.barras({ cats: climas.map(c => c.c.nombre.split(' ')[0]), series: [{ nombre: 'demanda de calefacción', color: 'var(--real)', v: climas.map(c => c.Q) }], W: 560, H: 230, fmt: v => f(v, 0) })}
        <p class="faint" style="font-size:12px">U del muro ${f(e.Um, 2)}: cumple el límite del muro en ${climas.filter(c => e.Um <= c.lim).length} de 8 climas.</p></div>
    </div>`;
  }

  function glaser(an) {
    const g1 = an.glaser.proyecto, g2 = an.glaser.sinCamara, cl = D.CLIMAS[an.casa.d.clima];
    const tarjeta = (g, t, sub2) => `<div class="caja"><h3>${t} <span class="ceja">${g.condensa ? '<span class="ev alert">condensa</span>' : '<span class="ev ok">sin condensación</span>'}</span></h3><p class="muted" style="font-size:12.5px">${sub2}</p>${G.glaser({ g })}
      <table class="t mt"><thead><tr><th>Interfaz</th><th class="r">T °C</th><th class="r">p Pa</th><th class="r">psat Pa</th></tr></thead><tbody>${g.puntos.map(p => `<tr class="${p.cond ? 'sel' : ''}"><td>${A.esc(p.nombre)}</td><td class="r num">${f(p.T, 1)}</td><td class="r num ${p.cond ? 'alerta' : ''}">${f(p.p, 0)}</td><td class="r num">${f(p.ps, 0)}</td></tr>`).join('')}</tbody></table></div>`;
    return `<div class="aviso m">Interior 20 °C y 55 % HR; exterior media de enero en ${A.esc(cl.nombre)}: ${cl.Tene} °C y ${f(cl.HRene * 100)} % HR ${A.ev('ref')}. Un tablero de plástico de 12 mm tiene un espesor de aire equivalente sd ≈ ${f(D.MAT.PB.mu * 0.012, 0)} m: es una barrera de vapor por fuera.</div>
      ${an.casa.sistema === 'acero' ? `<div class="g2">${tarjeta(g1, 'Panel sándwich: tablero plástico a las dos caras', 'Los dos tableros son barreras de vapor (sd ≈ ' + f(D.MAT.PB.mu * 0.012, 0) + ' m cada uno): casi no hay flujo de vapor, pero la humedad que entre en obra o por una junta queda encerrada en el PET. Recomendación ◇: cara exterior con cámara ventilada o juntas abiertas drenadas, y montaje en seco protegido de la lluvia.')}<div class="caja"><h3>Riesgo de humedad atrapada</h3><p class="muted">Glaser no detecta la humedad de obra ni las fugas de aire por juntas, que son el riesgo real de un sándwich cerrado por ambas caras. El panel prefabricado en taller y cerrado en seco lo reduce; el gemelo vigila la humedad relativa (regla del Hub: HR > 78 % durante 90 min).</p></div></div>` : `<div class="g2">${tarjeta(g1, 'Proyecto: piel ventilada con cámara de 27 mm', 'La cámara desacopla la piel: el vapor sale por la ventilación y la piel no interviene en el cálculo.')}${tarjeta(g2, 'Contraste: piel adherida sin cámara', 'La misma piel pegada al aislamiento actúa como barrera fría: el vapor queda atrapado en la cara fría.')}</div>`}
      <div class="caja"><h3>Condensación superficial y moho</h3><p>Factor de temperatura superficial f<sub>Rsi</sub> = ${f(g1.fRsi, 3)} frente al mínimo ${f(g1.fRsiMin, 3)} (HR superficial ≤ 80 %): ${g1.superficialOk ? '<span class="ev ok">cumple</span>' : '<span class="ev alert">riesgo</span>'}. En puentes térmicos (encuentro muro–matriz, dinteles) el valor real será menor: falta su modelización 2D.</p></div>`;
  }

  function estructuraAcero(an) {
    const s = an.est, c = an.casa, E = c.acero;
    const vig = E.checksV.slice().sort((a, b) => Math.max(b.util, b.flecha / b.lim) - Math.max(a.util, a.flecha / a.lim)).slice(0, 8);
    return `<div class="g2">
      <div class="caja"><h3>Pórtico ligero: vigas y pilares HEB <span class="ceja">predimensionado EN 1993-1-1 ${A.ev('sim')}</span></h3>
        <div class="kpis">${A.kpi(E.pilar, '', `${E.nPilares} pilares · aprov. ${f(E.chkP.util * 100, 0)} %`, E.chkP.ok ? 'ok' : 'alert')}${A.kpi(E.viga, '', `${E.geo.vigas.length} vigas · aprov. ${f(s.utilV * 100, 0)} %`, s.utilV <= 1 ? 'ok' : 'alert')}${A.kpi(f(E.Nmax, 0), 'kN', 'axil de cálculo del pilar más cargado')}${A.kpi(f(E.chkP.chi, 2), 'χ', `pandeo (λ̄ ${f(E.chkP.lam, 2)}, curva c)`)}</div>
        <table class="t mt"><thead><tr><th>Vano</th><th>Carga</th><th class="r">L m</th><th class="r">Trib. m</th><th class="r">qEd kN/m</th><th class="r">MEd/MRd</th><th class="r">Flecha/L300</th></tr></thead><tbody>${vig.map((v, i) => `<tr><td>${i + 1}</td><td>${v.carga}</td><td class="r num">${f(v.L, 2)}</td><td class="r num">${f(v.trib, 2)}</td><td class="r num">${f(v.qd, 1)}</td><td class="r num ${v.util > 1 ? 'alerta' : ''}">${f(v.util, 2)}</td><td class="r num ${v.flecha > v.lim ? 'alerta' : ''}">${f(v.flecha / v.lim, 2)}</td></tr>`).join('')}</tbody></table>
        <p class="faint" style="font-size:12px">Las placas apoyan en vigas bajo sus bordes largos y salvan su ancho (≤ 3 m); pilares en los extremos y cada ≤ ${f((c.d.acero || CC.acero.DEF).luzViga, 1)} m en junta de placa, nunca dentro de un hueco. Cargas: ${E.cargas.map(q => `${q.nombre} g ${f(q.g, 2)} + q ${f(q.q, 2)} kN/m²`).join(' · ')}. Sin viento, sismo ni uniones: no es un cálculo firmado.</p></div>
      <div class="caja"><h3>Placa i-Slab de entramado metálico ${A.ev('sim', 'propuesta')}</h3>
        <table class="t"><tr><td>Vigueta C${CC.acero.CANTOS_JM[Math.round(c.cantoJM * 1000)] || 200} a 600 sobre ${f(c.luzMax, 2)} m</td><td class="r num">σ/fyd ${f(E.vigueta.util, 2)}</td><td>${E.vigueta.ok ? '<span class="ev ok">cumple</span>' : '<span class="ev alert">no cumple</span>'}</td></tr>
        <tr><td>Flecha de la vigueta</td><td class="r num">${f(E.vigueta.flecha, 1)} / ${f(E.vigueta.lim, 1)} mm</td><td></td></tr>
        <tr><td>Masa por m²</td><td class="r num">${f(CC.acero.placaMetalica(6000, 3000, Math.round(c.cantoJM * 1000)).kgM2, 1)} kg/m²</td><td>frente a ${f(CC.islab.autopeso((c.d.losa || {}).tip || 'A', (c.d.losa || {}).h || 180) * 1000 / 9.81, 0)} kg/m² de hormigón</td></tr></table>
        <div class="aviso m mt">Paneles de entramado atornillados a pilar y canal: no hay paño libre de bloques que pueda volcar en montaje; los pilares necesitan arriostramiento provisional hasta colocar vigas y placas. Fuego: el acero sin proteger pierde la mitad de su resistencia hacia 550 °C; la protección (tablero ignífugo o pintura intumescente) está sin resolver.</div></div>
    </div>`;
  }
  function estructura(an) {
    const s = an.est, c = an.casa;
    if (c.sistema === 'acero') return estructuraAcero(an);
    return `<div class="g2">
      <div class="caja"><h3>Curva de crecimiento en altura <span class="ceja">bajada de cargas por metro ${A.ev('sim')}</span></h3>
        ${G.lineas({ series: [{ nombre: 'N de cálculo (ELU)', color: 'var(--real)', pts: s.curva.map(p => [p.n, p.N]), puntos: true }], marcas: [{ y: s.NRd, color: 'var(--ok)', nombre: 'NRd compresión ' + f(s.NRd, 0) }, { y: s.Nb, color: 'var(--sim)', nombre: 'Nb pandeo diferido ' + f(s.Nb, 0) }, { x: c.niveles.length, color: 'var(--alert)', nombre: 'este diseño' }], xlab: 'plantas', ylab: 'kN/m', W: 580, H: 270, fmtx: v => f(v, 0) })}
        <p class="faint" style="font-size:12px">NRd = fc·A<sub>net</sub>/γM·k<sub>temp</sub>·k<sub>fluencia</sub> con fc = ${an.o.fkPXC} MPa ${A.ev('doc')}, A<sub>net</sub> 0,19 m²/m, γM ${an.o.gammaM}, k ${an.o.kTemp}·${an.o.kCreep} (criterio de la plataforma PLAEX). Nb: Euler con E·k<sub>fluencia</sub>. Sin viento, sismo ni temperatura: no es un cálculo firmado.</p></div>
      <div class="caja"><h3>Este diseño</h3><div class="kpis">${A.kpi(f(s.Nact, 1), 'kN/m', 'axil de cálculo en la base')}${A.kpi(f(s.util * 100, 1), '%', 'aprovechamiento', s.ok ? 'ok' : 'alert')}${A.kpi(s.maxPlantas, '', 'plantas máximas por compresión/pandeo', 'sim', A.ev('sim'))}${A.kpi(f(s.zapata, 3), 'm', 'ancho de apoyo con 150 kPa')}</div>
        <table class="t mt"><tr><td>Peso del paño PLAEX</td><td class="r num">${f(s.gMuro, 2)} kN/m²</td><td>${A.ev('doc')} A1 11,3 kg</td></tr><tr><td>Cubierta (${c.d.cubierta})</td><td class="r num">${f(s.gCub, 2)} kN/m²</td><td>${A.ev('sim')}</td></tr><tr><td>Forjado (${c.d.forjado})</td><td class="r num">${f(s.gFor, 2)} kN/m²</td><td>${A.ev('sim')}</td></tr><tr><td>Nieve sk ${A.esc(D.CLIMAS[c.d.clima].nombre)}</td><td class="r num">${f(s.qNieve, 2)} kN/m²</td><td>${A.ev('ref', 'CTE')}</td></tr><tr><td>Franja tributaria</td><td class="r num">${f(s.trib, 2)} m</td><td></td></tr><tr><td>Luz máxima de cubierta</td><td class="r num">${f(c.luzMax, 2)} m</td><td>${c.luzOk ? '<span class="ev ok">≤ ' + c.limiteLuz + '</span>' : '<span class="ev alert">> ' + c.limiteLuz + '</span>'}</td></tr></table>
        <div class="aviso ${s.montajeLibre.ok ? 'ok' : 'm'} mt"><b>Paño libre en montaje:</b> vuelco por viento ${f(s.montajeLibre.Mvuelco, 2)} kNm/m frente a ${f(s.montajeLibre.Mest, 2)} kNm/m estabilizador. ${A.esc(s.montajeLibre.nota)}</div>
        ${slider('fkPXC', 'Resistencia del bloque fc', an.o.fkPXC, 6, 30, 0.1, 'MPa', 1)}${slider('kCreep', 'Factor de fluencia (largo plazo)', an.o.kCreep, 0.2, 1, 0.05, '', 2)}</div>
    </div>`;
  }

  function piel(an) {
    const p = an.piel, v = p.viento, m = D.MAT.PB, t = v.t;
    const curva = []; for (let s = 0.15; s <= 1.2; s += 0.05) { const r = F.pielViento({ q: v.q, t, E: m.E * 1e9, s, limite: 150 }); curva.push([s * 1000, r.delta * 1000]); }
    const lim = curva.map(([s]) => [s, s / 150]);
    const dil = []; for (let dT = 0; dT <= 70; dT += 5) dil.push([dT, F.dilatacion(m.alfa, p.Lmax, dT) * 1000]);
    const dilH = dil.map(([dT]) => [dT, F.dilatacion(10e-6, p.Lmax, dT) * 1000]);
    return `<div class="g2">
      <div class="caja"><h3>Viento sobre la piel <span class="ceja">franja biapoyada entre rastreles</span></h3>
        ${G.lineas({ series: [{ nombre: 'flecha ' + an.casa.d.piel, color: 'var(--pboard)', pts: curva }, { nombre: 'límite L/150', color: 'var(--muted)', pts: lim, dash: '5 4' }], marcas: [{ x: an.casa.sRastrel * 1000, color: 'var(--ok)', nombre: 'proyecto ' + f(an.casa.sRastrel * 1000) }, { x: 1150, color: 'var(--alert)', nombre: 'clips Astra-02' }], xlab: 'separación mm', ylab: 'flecha mm', W: 580, H: 260, ymax: 60 })}
        <div class="kpis">${A.kpi(f(v.q, 0), 'Pa', 'succión de cálculo qb·ce·cp')}${A.kpi(f(v.sMax * 1000), 'mm', 'separación máxima de rastreles', 'real')}${A.kpi(f(v.delta * 1000, 1), 'mm', 'flecha en proyecto')}${A.kpi(f(v.astra.delta * 1000, 0), 'mm', 'flecha con clips a 1.150', 'alert')}</div>
        ${slider('ce', 'Coeficiente de exposición ce', an.o.ce, 1.2, 3.2, 0.1, '', 1)}${slider('cpPiel', 'Coeficiente de presión cp (succión)', an.o.cpPiel, 0.6, 2.2, 0.1, '', 1)}</div>
      <div class="caja"><h3>Dilatación térmica del tablero <span class="ceja">α ${f(m.alfa * 1e6)}·10⁻⁶ K⁻¹ ${A.ev('ref')}</span></h3>
        ${G.lineas({ series: [{ nombre: 'Plastic Board ' + f(p.Lmax, 1) + ' m', color: 'var(--pboard)', pts: dil }, { nombre: 'hormigón', color: 'var(--islab)', pts: dilH }], marcas: [{ y: 6, color: 'var(--alert)', nombre: 'junta de 6 mm' }], xlab: 'ΔT K', ylab: 'ΔL mm', W: 580, H: 260 })}
        <div class="kpis">${A.kpi(f(p.dil * 1000, 1), 'mm', `alargamiento con +${an.o.dTcal} K`, 'alert')}${A.kpi(f(p.con * 1000, 1), 'mm', `acortamiento con −${an.o.dTfrio} K`)}${A.kpi('±' + f(p.colisa * 1000, 1), 'mm', 'colisa de clip con punto fijo central', 'real')}${A.kpi(f(p.juntaNecesaria * 1000, 1), 'mm', 'junta mínima entre tableros')}</div>
        ${slider('dTcal', 'Salto térmico en calor (piel al sol)', an.o.dTcal, 20, 70, 1, 'K', 0)}${slider('dTfrio', 'Salto térmico en frío', an.o.dTfrio, 10, 40, 1, 'K', 0)}
        <p class="faint" style="font-size:12px">Un solo punto fijo por tablero y el resto deslizante (K-01 con colisa). Tableros más cortos reducen el movimiento proporcionalmente; un color claro baja la temperatura superficial.</p></div>
    </div>`;
  }

  function fuego(an) {
    const fu = an.fuego, ac = an.acus;
    return `<div class="g2">
      <div class="caja"><h3>Reacción al fuego de fachada <span class="ceja">≈ CTE DB-SI 2 · comprobar ${A.ev('ref', 'CTE')}</span></h3>
        <table class="t"><thead><tr><th>Elemento</th><th>Esperable</th><th>Exigible</th><th></th></tr></thead><tbody>
          <tr><td>Piel Plastic Board (altura ${f(fu.altura, 1)} m)</td><td>${A.esc(fu.pielEuro)} ${A.ev('sim')}</td><td class="mono">${fu.reqPiel}</td><td>${fu.pielOk ? '<span class="ev ok">ok</span>' : '<span class="ev alert">no</span>'}</td></tr>
          <tr><td>Aislamiento en cámara ventilada</td><td>${A.esc(fu.aisEuro)}</td><td class="mono">${fu.reqCamara}</td><td>${fu.camaraOk ? '<span class="ev ok">ok</span>' : '<span class="ev alert">no</span>'}</td></tr></tbody></table>
        <div class="kpis mt">${A.kpi(f(fu.qf, 0), 'MJ/m²', 'carga de fuego interior por plásticos', fu.qf > 800 ? 'alert' : 'sim', A.ev('sim'))}${A.kpi('≈ 780', 'MJ/m²', 'referencia vivienda (EN 1991-1-2, 80 %)', '', A.ev('ref'))}</div>
        <h3 class="mt">Medidas propuestas</h3><ol style="margin:0;padding-left:18px;color:var(--muted)">${fu.mitigacion.map(x => `<li>${A.esc(x)}</li>`).join('')}</ol></div>
      <div class="caja"><h3>Aislamiento acústico a ruido exterior <span class="ceja">ley de masa ${A.ev('ref')}</span></h3>
        <div class="kpis">${A.kpi(f(ac.m, 0), 'kg/m²', 'masa superficial del muro')}${A.kpi(f(ac.Rm, 1), 'dBA', 'R<sub>A</sub> parte ciega')}${A.kpi(ac.Rv, 'dBA', 'R<sub>A</sub> ventana ◇')}${A.kpi(f(ac.D2m, 1), 'dBA', 'D<sub>2m,nT,Atr</sub> estimado', ac.ok ? 'ok' : 'alert')}</div>
        <p class="muted mt">Exigencia orientativa ≥ ${ac.req} dBA con L<sub>d</sub> ≤ 60 dBA (CTE DB-HR). La parte ciega de bloque PLAEX es pesada (${f(ac.m, 0)} kg/m²); el eslabón débil son las carpinterías. Falta ensayo con flancos y juntas.</p></div>
    </div>`;
  }

  function ensayos(an) {
    const g = [
      ['01', 'Replanteo y lotes', 'Medir el paso encajado de A1/A2 por lote sobre ejes J6 y J8; validar la reserva por extremo calculada', 'Metrología'],
      ['02', 'Junta inferior y carril', 'Deslizamiento y asiento residual con cargas sostenidas y cíclicas; retención del carril R-01 a la matriz', 'Uniones'],
      ['03', 'Junta superior móvil U02', 'Flecha de losa, carrera y retención de la tapa S-01 (banda 4–18 mm hipotética)', 'Fachadas y estructuras'],
      ['04', 'Estructura y estabilidad', `Paño instrumentado con presión, succión y deriva; arriostramiento provisional (vuelco ${f(an.est.montajeLibre.Mvuelco, 2)} kNm/m)`, 'Estructural'],
      ['05', 'Dilatación y clips', `Ciclos térmicos con punto fijo y colisa de ±${f(an.piel.colisa * 1000, 1)} mm; fatiga en la raíz del clip; arrancamiento`, 'Materiales'],
      ['06', 'Agua y aire', 'Lluvia con presión diferencial; fugas antes y después de sustituir un tablero', 'Laboratorio de fachadas'],
      ['07', 'Aislamiento y condensación', 'Térmico, higrotérmico (Glaser y dinámico) y acústico con flancos; puentes en encuentro muro–matriz', 'Física de la edificación'],
      ['08', 'Fuego y cámara', 'Reacción, humo, gotas y propagación por cámara con barreras; ensayo de sistema a escala', 'Incendios'],
      ['09', 'Robot y agarre', 'Volumen barrido, pérdida de agarre, lote erróneo, interferencia U01 (218,4 mm con pinza CAD)', 'Integración robótica'],
      ['10', 'Normativa y expediente', 'Matriz de requisitos (CTE, marcado, DPP europeo); no se afirma conformidad', 'Dirección de proyecto'],
      ['11', 'Fluencia del muro', `Módulo diferido de PLAEX-crete (k fluencia ${an.o.kCreep}) y de Plastic Board (k 0,33) a 50 años`, 'Materiales'],
      ['12', 'Automontaje', 'Ergonomía real (NIOSH/INSST) con usuarios no profesionales; tiempos y errores de montaje', 'Prevención']
    ];
    return `<div class="caja"><h3>Grupos de ensayo previos a obra <span class="ceja">todos pendientes · 10 de Astra-02 + 2 nuevos</span></h3><table class="t"><thead><tr><th>#</th><th>Grupo</th><th>Alcance</th><th>Responsable</th><th>Estado</th></tr></thead><tbody>${g.map(r => `<tr><td class="mono">${r[0]}</td><td><b>${r[1]}</b></td><td>${A.esc(r[2])}</td><td>${r[3]}</td><td><span class="ev sim">pendiente</span></td></tr>`).join('')}</tbody></table>
      <div class="banda-sim mt">Decisión actual: pendiente de validación. No se han hecho ensayos físicos. Los resultados de esta plataforma solo responden a las hipótesis introducidas.</div></div>`;
  }

  A.secciones.ingenieria = {
    mostrar(el) {
      el.innerHTML = `<div class="cabsec"><div><div class="ceja"><span class="n">05</span>Ingeniería de concepto · se recalcula con el diseño</div><h1>Física de una casa de plástico</h1><p class="lead">Transmitancia, condensaciones, cargas, viento sobre la piel, dilatación, fuego y acústica con métodos de referencia. Cada cifra separa dato documentado, referencia genérica e hipótesis.</p></div>${A.seg('sub', SUB, sub)}</div><div class="pad" id="ingCuerpo"></div>`;
      A.onSeg(el.querySelector('.cabsec'), (k, v) => { sub = v; this.actualizar(el); });
      this.actualizar(el);
    },
    actualizar(el) {
      const an = A.estado.an, c = el.querySelector('#ingCuerpo');
      c.innerHTML = { termica, glaser, estructura, piel, fuego, ensayos }[sub](an);
      c.querySelectorAll('input[data-o]').forEach(r => {
        r.oninput = () => { const s = c.querySelector('#v_' + r.dataset.o); if (s) s.textContent = f(+r.value, r.step < 0.1 ? 2 : r.step < 1 ? 1 : 0) + s.textContent.replace(/^[\d.,−-]+/, ''); };
        r.onchange = () => { A.estado.o[r.dataset.o] = +r.value; A.cambio(); };
      });
    }
  };
})();
