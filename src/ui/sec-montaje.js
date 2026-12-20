(function () {
  'use strict';
  const CC = window.CC, A = CC.app, D = CC.datos, M = CC.mat, f = A.f, G = CC.graf;
  const COL = { cimentacion: '#7d838d', previos: '#8FB3BA', matriz: '#9aa0ab', carril: '#d65b2b', muro: '#29BC29', forjado: '#c9a227', cubierta: '#e9e2cc', envolvente: '#E8894A', interior: '#A38BFF', cierre: '#56DCE6' };
  let tAct = null, reproduciendo = false, pasoSel = 1;

  A.secciones.montaje = {
    mostrar(el) { tAct = null; this.actualizar(el); },
    actualizar(el) {
      if (A.estado.planVer !== A.estado.version) A.replanificar();
      const planes = A.estado.planes, plan = A.estado.plan, log = CC.montaje.logistica(A.estado.an);
      const kgBloques = M.sum(A.estado.an.masas.lineas.filter(l => ['A1', 'A2', 'C1', 'C2', 'DIN'].includes(l.id)), l => l.masa);
      const fin = plan.horas;
      el.innerHTML = `<div class="cabsec"><div><div class="ceja"><span class="n">07</span>Montaje 4D · camino crítico y recursos limitados</div><h1>Secuencia de montaje</h1><p class="lead">Las tareas salen del modelo (placas, carriles, tongadas de 8 hiladas por muro con traba de esquinas, envolvente, cubierta e interior). Se calcula el camino crítico (CPM) y se programa con recursos limitados (SGS en serie) para tres modos.</p></div>${A.seg('modo', Object.entries(CC.montaje.MODOS).map(([k, m]) => [k, m.nombre]), A.estado.modo)}</div>
        <div class="pad"><table class="t"><thead><tr><th>Modo</th><th class="r">Plazo</th><th class="r">Horas</th><th class="r">Horas·persona</th><th class="r">Horas robot</th><th class="r">Grúa h</th><th class="r">Mano de obra + equipos ◇</th><th class="r">Energía robots</th><th class="r">kg levantados a mano</th><th>Camino crítico</th></tr></thead><tbody>
          ${planes.map(p => `<tr class="${p.modo === A.estado.modo ? 'sel' : ''}"><td><b>${A.esc(p.nombre)}</b></td><td class="r num">${f(p.dias, 1)} días</td><td class="r num">${f(p.horas, 1)}</td><td class="r num">${f(p.horasPersona, 0)}</td><td class="r num">${f(p.horasRobot, 1)}</td><td class="r num">${f(p.horasGrua, 1)}</td><td class="r num">${f(p.eurMO + p.eurEq, 0)} €</td><td class="r num">${f(p.kwh, 1)} kWh</td><td class="r num">${f((A.estado.an.masas.total - A.estado.an.masas.mHA - (p.modo === 'robotizado' ? kgBloques : 0)) / 1000, 1)} t</td><td class="num">${p.cpm.critica.length} tareas</td></tr>`).join('')}
        </tbody></table>
        <p class="faint" style="font-size:12px">Ciclo por bloque y robot: ${f(A.estado.cicloRobot || 42, 1)} s, tomado de la simulación de obra de esta casa (la plataforma PLAEX obtenía 255,6 bloques/h con 3 R-COL en su caseta). El valor de los robots está en los ${f(kgBloques / 1000, 1)} t de bloques que nadie levanta a mano y en la prueba de instalación por pieza, más que en el plazo. Jornada de 8 h. Rendimientos manuales ${A.ev('sim')}.</p></div>
        <div class="g2" style="border-top:1px solid var(--line)">
          <div class="esc" id="escMon" style="height:min(58vh,560px)"><div class="hud"><div class="vidrio"><div class="ceja">Instante</div><b class="num" id="tMon" style="font-size:22px">—</b><div class="muted" id="tareasMon" style="font-size:12px;max-width:320px"></div></div></div>
            <div class="hud-b"><div class="vidrio fila" style="flex:1"><button class="btn peq" id="playMon">▶ Reproducir</button><input type="range" id="rngMon" min="0" max="${fin}" step="0.05" value="${tAct ?? fin}" style="flex:1"><span class="num muted">${f(fin, 1)} h</span></div></div></div>
          <div class="caja" style="border-top:0"><h3>Logística del kit <span class="ceja">${log.pales} palés · ${log.camiones} camiones + ${log.gondolas} góndola</span></h3><table class="t"><thead><tr><th>Partida</th><th class="r">Uds</th><th class="r">Por palé</th><th class="r">Palés</th><th class="r">kg/palé</th></tr></thead><tbody>${log.filas.map(r => `<tr><td>${A.esc(r.id)}</td><td class="r num">${f(r.n)}</td><td class="r num">${r.porPale}</td><td class="r num">${r.pales}</td><td class="r num">${f(r.kgPale)}</td></tr>`).join('')}</tbody></table><p class="faint mt" style="font-size:12px">${A.esc(log.nota)}</p>
            <div class="kpis mt">${A.kpi(f(log.kg / 1000, 1), 't', 'kit seco (sin matriz)')}${A.kpi(f(A.estado.an.acv.mod.A4 / 1000, 2), 't CO₂e', 'transporte A4', 'sim')}</div></div>
        </div>
        <div class="caja" style="border-left:0;border-right:0"><h3>Diagrama de Gantt · ${A.esc(plan.nombre)} <span class="ceja">rojo = camino crítico · líneas = jornadas de 8 h</span></h3><div id="ganttMon" class="scroll"></div></div>`;
      A.onSeg(el.querySelector('.cabsec'), (k, v) => { A.estado.modo = v; A.cambio(); });
      const gantt = () => { el.querySelector('#ganttMon').innerHTML = G.gantt({ plan: plan.plan.slice().sort((a, b) => a.inicio - b.inicio), colores: COL, marcaT: tAct }); };
      gantt();
      const v = A.sin3D ? null : A.visorCasa(el.querySelector('#escMon'));
      if (v) { v.setCorte(null); v.setRayosX(false); v.setDespiece(0); v.setCapas(null); v.controls.autoRotate = false; v.animar = null; }
      const fijar = (t) => {
        tAct = t; el.querySelector('#tMon').textContent = `${f(t, 1)} h · día ${Math.floor(t / 8) + 1}`;
        const act = plan.plan.filter(p => p.inicio <= t && p.fin > t);
        el.querySelector('#tareasMon').innerHTML = act.length ? act.map(p => `<div>${p.critica ? '<b class="alerta">●</b> ' : '○ '}${A.esc(p.nombre)}</div>`).join('') : (t >= fin ? 'Obra terminada' : '');
        if (v) v.setTiempo(t * 3600);
      };
      const rng = el.querySelector('#rngMon');
      rng.oninput = () => { reproduciendo = false; fijar(+rng.value); };
      rng.onchange = gantt;
      el.querySelector('#playMon').onclick = (e) => {
        reproduciendo = !reproduciendo; e.target.textContent = reproduciendo ? '❚❚ Pausa' : '▶ Reproducir';
        if (reproduciendo && v) { if ((tAct ?? fin) >= fin) tAct = 0; let t0 = performance.now(), base = tAct; v.animar = (t) => { if (!reproduciendo) { v.animar = null; gantt(); return; } const nt = base + (t - t0) / 1000 * fin / 20; if (nt >= fin) { reproduciendo = false; fijar(fin); rng.value = fin; e.target.textContent = '▶ Reproducir'; gantt(); return; } fijar(nt); rng.value = nt; }; }
      };
      fijar(tAct ?? fin);
    }
  };

  A.secciones.automontaje = {
    mostrar(el) { this.actualizar(el); },
    actualizar(el) {
      const an = A.estado.an, pasos = CC.montaje.pasosAutomontaje(an), auto = A.estado.planes.find(p => p.modo === 'automontaje');
      if (pasoSel > pasos.length) pasoSel = 1;
      const horas = M.sum(pasos.filter(p => p.apto), p => p.horas), pro = pasos.filter(p => !p.apto);
      el.innerHTML = `<div class="cabsec"><div><div class="ceja"><span class="n">08</span>Automontaje asistido · manual generado del modelo</div><h1>Móntala tú, con ayuda donde hace falta</h1><p class="lead">Cada paso indica piezas, personas, herramientas, riesgos y comprobaciones. La ergonomía se evalúa por pieza con la ecuación NIOSH (1991) y el peso de referencia de 25 kg de la guía INSST. Lo que no es de automontaje se marca y se asigna a un profesional.</p></div>
        <div class="fila"><button class="btn" id="btnImprimir">Imprimir manual</button></div></div>
        <div class="pad"><div class="kpis">${A.kpi(pasos.length, '', 'pasos')}${A.kpi(f(horas, 0), 'h', 'trabajo de automontaje (3 personas)', 'sim', A.ev('sim'))}${A.kpi(f(auto.dias, 1), 'días', 'plazo planificado (SGS)', 'sim')}${A.kpi(pro.length, '', 'pasos con profesional', 'alert')}${A.kpi(f(Math.max(...pasos.map(p => p.personas))), '', 'personas máximas a la vez')}${A.kpi(f(auto.eurMO + auto.eurEq, 0), '€', 'grúa e instaladores ◇', 'sim')}</div></div>
        <div class="split" style="min-height:auto;border-top:1px solid var(--line)">
          <div><div class="esc" id="escAuto" style="height:min(56vh,540px)"><div class="hud"><div class="vidrio"><div class="ceja">Paso</div><b id="tituloPaso" style="font:650 18px var(--display)"></b></div></div></div>
            <div class="pad pasos" id="listaPasos">${pasos.map(p => `<div class="paso ${p.n === pasoSel ? 'on' : ''} ${p.apto ? '' : 'pro'}" data-n="${p.n}"><div class="n">${String(p.n).padStart(2, '0')}</div><div><div class="t">${A.esc(p.titulo)}</div><div class="muted" style="font-size:12.5px">${p.piezas.map(x => `${f(x.n)} × ${A.esc(x.id)}`).join(' · ') || A.esc(p.herramientas.join(', '))}</div></div><div class="num" style="text-align:right">${f(p.horas, 1)} h<br><span class="faint">${p.personas} pers.</span>${p.apto ? '' : '<br><span class="ev sim">profesional</span>'}</div></div>`).join('')}</div></div>
          <div class="lado" id="detPaso"></div></div>`;
      el.querySelector('#btnImprimir').onclick = () => { el.classList.add('imprimir'); window.print(); el.classList.remove('imprimir'); };
      const v = A.sin3D ? null : A.visorCasa(el.querySelector('#escAuto'));
      if (v) { v.setCorte(null); v.setRayosX(false); v.setDespiece(0); v.setCapas(null); v.animar = null; v.controls.autoRotate = false; }
      const mostrarPaso = (n) => {
        pasoSel = n; const p = pasos.find(x => x.n === n);
        el.querySelectorAll('.paso').forEach(x => x.classList.toggle('on', +x.dataset.n === n));
        el.querySelector('#tituloPaso').textContent = `${String(n).padStart(2, '0')} · ${p.titulo}`;
        if (v) { const cal = A.estado.cal, ps = an.casa.piezas.filter(q => (q.fase ?? 0) <= (p.fase + 0.01) && cal[q.n] != null); let T = Math.max(0, ...ps.map(q => cal[q.n])); if (p.faseHasta) { const bl = an.casa.piezas.filter(q => q.fase === 2).map(q => cal[q.n]).sort((a, b) => a - b); T = bl[Math.max(0, Math.round(bl.length * p.faseHasta) - 1)] || T; } if (p.fase < 0) T = -1; v.setTiempo(T); }
        el.querySelector('#detPaso').innerHTML = `<div class="blq"><div class="ceja">Paso ${String(n).padStart(2, '0')} · fase ${p.fase}</div><h2 style="margin:4px 0 8px">${A.esc(p.titulo)}</h2>
            ${p.apto ? '<span class="ev ok">apto para automontaje</span>' : `<span class="ev alert">requiere profesional</span> <span class="muted">${A.esc(p.profesional || '')}</span>`} ${p.mecanico ? '<span class="ev sim">medio mecánico</span>' : ''}
            <p class="muted mt">${A.esc(p.texto)}</p>
            <div class="kpis">${A.kpi(f(p.horas, 1), 'h', 'duración estimada', 'sim')}${A.kpi(p.personas, '', 'personas')}</div></div>
          ${p.piezas.length ? `<div class="blq"><h3>Piezas y ergonomía</h3><table class="t"><thead><tr><th>Pieza</th><th class="r">Uds</th><th class="r">kg</th><th class="r">LI</th></tr></thead><tbody>${p.piezas.map(x => `<tr><td>${A.esc(x.id)} <span class="faint">${A.esc(x.nombre)}</span><div class="faint" style="font-size:11.5px">${A.esc(x.ergo.medida)}</div></td><td class="r num">${f(x.n)}</td><td class="r num">${f(x.masa, x.masa < 1 ? 3 : 1)}</td><td class="r num ${x.ergo.LI1 > 1 ? 'alerta' : 'okc'}">${f(x.ergo.LI1, 2)}</td></tr>`).join('')}</tbody></table><p class="faint" style="font-size:11.5px">LI = índice de levantamiento NIOSH para una persona en las condiciones típicas del paso (LI ≤ 1 aceptable).</p></div>` : ''}
          <div class="blq"><h3>Herramientas</h3><ul style="margin:0;padding-left:18px">${p.herramientas.map(h => `<li>${A.esc(h)}</li>`).join('')}</ul></div>
          ${p.riesgos.length ? `<div class="blq"><h3>Riesgos</h3>${p.riesgos.map(r => `<div class="aviso m">${A.esc(r)}</div>`).join('')}</div>` : ''}
          <div class="blq"><h3>Comprobar antes de seguir</h3>${p.comprobar.map(c => `<label class="chk"><input type="checkbox"> ${A.esc(c)}</label>`).join('')}</div>
          <div class="blq fila"><button class="btn" id="pasoAnt" ${n <= 1 ? 'disabled' : ''}>← Anterior</button><button class="btn pri" id="pasoSig" ${n >= pasos.length ? 'disabled' : ''}>Siguiente →</button></div>`;
        el.querySelector('#pasoAnt').onclick = () => mostrarPaso(n - 1); el.querySelector('#pasoSig').onclick = () => mostrarPaso(n + 1);
      };
      el.querySelectorAll('.paso').forEach(x => x.onclick = () => mostrarPaso(+x.dataset.n));
      mostrarPaso(pasoSel);
    }
  };
})();
