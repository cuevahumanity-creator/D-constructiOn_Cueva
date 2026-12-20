(function () {
  'use strict';
  const CC = window.CC, A = CC.app, D = CC.datos, M = CC.mat, R = CC.robotica, f = A.f, G = CC.graf;
  const RASGOS = ['hilada', 'dist. brazo', 'esquina', 'apoyos', 'dependientes', 'otro robot', 'vecinos', 'dintel', 'pend. capa', 'sesgo'];
  const SAL_B = ['ganancia x', 'ganancia y', 'ganancia giro', 'bajar ya', 'residuo x', 'residuo y'];
  const est = { A: null, B: null, corriendoA: false, corriendoB: false, maxGenA: 25, maxGenB: 80, hiladasA: 8, episodio: null };

  function pasoA(el) {
    const E = est.A; if (!E || !est.corriendoA) return;
    const t0 = performance.now();
    E.ga.paso();
    est.tiempoA = performance.now() - t0;
    pintarA(el);
    if (E.ga.gen < est.maxGenA && est.corriendoA) setTimeout(() => pasoA(el), 15); else { est.corriendoA = false; pintarA(el); }
  }
  function pasoB(el) {
    const E = est.B; if (!E || !est.corriendoB) return;
    for (let k = 0; k < 4 && E.ga.gen < est.maxGenB; k++) E.ga.paso();
    E.prueba = R.evaluarB(new M.MLP(R.CAPAS_B, E.ga.mejor.g), 400, 999);
    pintarB(el);
    if (E.ga.gen < est.maxGenB && est.corriendoB) setTimeout(() => pasoB(el), 10); else { est.corriendoB = false; pintarB(el); }
  }

  function pintarA(el) {
    const E = est.A, c = el.querySelector('#panelA'); if (!c) return;
    if (!E) { c.innerHTML = '<p class="muted">Pulsa «Entrenar» para evolucionar la red con la obra actual.</p>'; return; }
    const h = E.ga.historia, mejor = E.ga.mejor;
    const red = new M.MLP(R.CAPAS_A, mejor.g), ej = red.forward([0.3, 0.6, 1, 1, 0.5, 0.8, 0.5, 0, 0.6, 1], true);
    const refs = Object.entries(E.ref);
    c.innerHTML = `<div class="kpis">${A.kpi(E.ga.gen, '/' + est.maxGenA, 'generaciones')}${A.kpi(f(-mejor.f / 60, 1), 'min', 'mejor aptitud (makespan + penalizaciones)', 'real')}${A.kpi(f(E.ref.hiladas / 60, 1), 'min', 'heurística por hiladas')}${A.kpi(f((E.ref.hiladas + mejor.f) / E.ref.hiladas * 100, 1), '%', 'mejora frente a hiladas', -mejor.f < E.ref.hiladas ? 'ok' : 'sim')}</div>
      ${G.lineas({ series: [{ nombre: 'mejor', color: 'var(--real)', pts: h.map(x => [x.gen, -x.mejor / 60]) }, { nombre: 'media', color: 'var(--muted)', pts: h.map(x => [x.gen, -x.media / 60]), dash: '4 3' }], marcas: refs.map(([k, v], i) => ({ y: v / 60, color: ['var(--sim)', '#A38BFF', 'var(--alert)'][i], nombre: k })), xlab: 'generación', ylab: 'min', W: 600, H: 220, fmty: v => f(v, 1), ymin: Math.min(...h.map(x => -x.mejor / 60), ...refs.map(([, v]) => v / 60)) * 0.985, ymax: Math.max(...h.map(x => -x.media / 60), ...refs.map(([, v]) => v / 60)) * 1.01 })}
      <div class="ceja mt">Red ${R.CAPAS_A.join('–')} · ${M.MLP.nPesos(R.CAPAS_A)} pesos · tanh · activaciones con una pieza de ejemplo</div>${G.red({ capas: R.CAPAS_A, pesos: mejor.g, act: ej.act, etiquetasIn: RASGOS, etiquetasOut: ['puntuación'], W: 600, H: 250 })}
      <div class="fila mt"><button class="btn pri" id="usarA" ${E.ga.gen ? '' : 'disabled'}>Usar en el simulador de Robótica</button>${est.tiempoA ? `<span class="faint num">${f(est.tiempoA, 0)} ms/generación · ${E.ga.poblacion.length} individuos × ${E.semillas.length} semillas</span>` : ''}</div>`;
    c.querySelector('#usarA').onclick = () => { A.estado.redA = Array.from(mejor.g); c.querySelector('#usarA').textContent = 'Red cargada ✓ · elige «Red A» en Robótica'; };
  }
  function pintarB(el) {
    const E = est.B, c = el.querySelector('#panelB'); if (!c) return;
    if (!E) { c.innerHTML = '<p class="muted">Pulsa «Entrenar» para evolucionar la política de inserción.</p>'; return; }
    const h = E.ga.historia, red = new M.MLP(R.CAPAS_B, E.ga.mejor.g);
    const rnd = M.rng(31 + (est.episodio || 0)), eps = Array.from({ length: 12 }, () => R.episodio(red, rnd, true)), epsLA = Array.from({ length: 12 }, () => R.episodio(null, rnd, true));
    const W = 300, k = W / 2 / 6, cx = W / 2;
    const tray = (lista, col) => lista.map(e => `<polyline points="${e.pts.map(p => `${cx + M.clamp(p[0], -6, 6) * k},${cx - M.clamp(p[1], -6, 6) * k}`).join(' ')}" fill="none" stroke="${col}" stroke-opacity=".7"/><circle cx="${cx + M.clamp(e.pts[e.pts.length - 1][0], -6, 6) * k}" cy="${cx - M.clamp(e.pts[e.pts.length - 1][1], -6, 6) * k}" r="3" fill="${e.ok ? col : 'none'}" stroke="${col}"/>`).join('');
    const caja = `<rect x="${cx - k}" y="${cx - k}" width="${2 * k}" height="${2 * k}" fill="none" stroke="var(--ok)" stroke-dasharray="4 3"/>`;
    c.innerHTML = `<div class="kpis">${A.kpi(E.ga.gen, '/' + est.maxGenB, 'generaciones')}${A.kpi(f(E.lazoAbierto.rate * 100, 1), '%', 'éxito en lazo abierto (resta la observación)')}${A.kpi(f((E.prueba ? E.prueba.rate : 0) * 100, 1), '%', 'éxito de la red (300 episodios de prueba)', 'real')}${A.kpi(f(E.prueba ? E.prueba.toques : 0, 1), '', 'toques medios por inserción')}</div>
      ${G.lineas({ series: [{ nombre: 'mejor aptitud', color: 'var(--real)', pts: h.map(x => [x.gen, x.mejor]) }, { nombre: 'media', color: 'var(--muted)', pts: h.map(x => [x.gen, x.media]), dash: '4 3' }], xlab: 'generación', W: 600, H: 190, fmty: v => f(v, 2) })}
      <div class="g2 mt"><div><div class="ceja">Trayectorias de error x/y · red (cian) y lazo abierto (ámbar)</div><svg class="graf" viewBox="0 0 ${W} ${W}">${caja}${tray(epsLA, 'var(--sim)')}${tray(eps, 'var(--real)')}<text x="${W - 4}" y="${cx - 4}" text-anchor="end">±6 mm</text></svg></div>
      <div><div class="ceja">Red ${R.CAPAS_B.join('–')} · ${M.MLP.nPesos(R.CAPAS_B)} pesos</div>${G.red({ capas: R.CAPAS_B, pesos: E.ga.mejor.g, etiquetasIn: ['err x', 'err y', 'giro', 'fuerza x', 'fuerza y', 'paso', 'sesgo'], etiquetasOut: SAL_B, W: 320, H: 250 })}</div></div>
      <div class="fila mt"><button class="btn" id="otroEp">Otros episodios</button><button class="btn pri" id="usarB" ${E.prueba ? '' : 'disabled'}>Aplicar a la pinza del simulador</button></div>`;
    c.querySelector('#otroEp').onclick = () => { est.episodio = (est.episodio || 0) + 1; pintarB(el); };
    c.querySelector('#usarB').onclick = () => { const rate = E.prueba.rate; D.PINZAS.red = { nombre: `Doble + red B (${f(rate * 100, 0)} %)`, sigAct: 0.15, sigRot: 0, embocador: false, referenciador: false, clamp: 1.5, tasaFija: rate }; c.querySelector('#usarB').textContent = 'Aplicada ✓ · pinza «Doble + red B» en Robótica'; };
  }

  A.secciones.neuronas = {
    mostrar(el) {
      el.innerHTML = `<div class="cabsec"><div><div class="ceja"><span class="n">10</span>Neuronas IA · neuroevolución local, sin servicios externos</div><h1>Dos redes que aprenden a montar</h1><p class="lead">Herencia directa de la sección «Evolución IA» de la plataforma PLAEX, corregida: la red A se evalúa con varias semillas por generación para no sobreajustar, y ambas se entrenan sobre la obra que has diseñado. Un algoritmo genético (élite, torneo, cruce uniforme y mutación gaussiana decreciente) ajusta los pesos de perceptrones multicapa.</p></div></div>
      <div class="pad"><div class="g2">
        <div class="caja"><h3>Red A · secuenciación multi-robot <span class="ceja">qué pieza coloca cada robot</span></h3>
          <p class="muted" style="font-size:13px">Cada candidato se describe con 10 rasgos (cota, distancia del brazo, esquina, apoyos completos, piezas que libera, cercanía de otro robot…). La red puntúa y el robot elige el máximo. Aptitud: simulación completa de las primeras hiladas = makespan + 4·reintentos + 600·sin colocar + 30·rutas fallidas.</p>
          <div class="fila mb"><button class="btn bot" id="entA">Entrenar</button><button class="btn" id="pausaA">Pausar</button><label class="faint">Hiladas de entrenamiento <select id="hilA" style="width:auto;min-height:28px">${[6, 8, 12].map(n => `<option ${n === est.hiladasA ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
          <div id="panelA"></div></div>
        <div class="caja"><h3>Red B · inserción de la cola de milano <span class="ceja">control en lazo cerrado</span></h3>
          <p class="muted" style="font-size:13px">Episodios de hasta 6 toques: la red recibe el error observado por visión y la fuerza de contacto y decide ganancias de corrección, residuo y cuándo bajar. Holgura ±1 mm y 0,6°. Aptitud: éxito con premio parcial por acercarse, menos coste por toque.</p>
          <div class="fila mb"><button class="btn bot" id="entB">Entrenar</button><button class="btn" id="pausaB">Pausar</button></div>
          <div id="panelB"></div></div>
        <div class="caja"><h3>Neuronas CUEVA en la obra <span class="ceja">del sensor al gemelo</span></h3>
          <p class="muted" style="font-size:13px">En el ecosistema CUEVA «neurona» es también un punto de control físico: cada lectura de una neurona activa provoca la transición de estado de la pieza. Esta casa usa:</p>
          <table class="t"><thead><tr><th>Dónde</th><th>Neurona</th><th>Hardware</th><th>Qué decide</th></tr></thead><tbody>
            <tr><td>Arco de obra</td><td class="mono">ARCO_ENTRADA_OBRA</td><td>Órbita ES-B + UR4</td><td>EN_OBRA; rechaza lotes no esperados</td></tr>
            <tr><td>Plato de pinza</td><td class="mono">ROBOT_PINZA</td><td>Lector UHF integrado</td><td>EN_MONTAJE; identidad antes de bajar</td></tr>
            <tr><td>Grúa / robot</td><td class="mono">GRUA_OBRA</td><td>Órbita Move Mini</td><td>MONTADA con prueba de instalación (POI)</td></tr>
            <tr><td>Dron</td><td class="mono">CERTIFICADORA</td><td>Titán Go Visión</td><td>CERTIFICADA si no falta ningún POI</td></tr>
            <tr><td>Sala de obra</td><td class="mono">—</td><td>Atlas / Titán</td><td>Entrena las redes A y B con los registros reales</td></tr></tbody></table></div>
        <div class="caja"><h3>Cómo se conectan <span class="ceja">bucle de aprendizaje propuesto</span></h3>
          <ol style="margin:0;padding-left:18px;color:var(--muted);font-size:13px"><li>La red A propone el orden de colocación al inicio de cada tongada.</li><li>ROBOT_PINZA confirma identidad y lote; la red B guía la inserción con visión y fuerza.</li><li>GRUA_OBRA sella la pose medida (POI) en la cadena SHA-256 del gemelo.</li><li>Los POI reales sustituyen el ruido simulado y reentrenan ambas redes en la neurona Atlas.</li><li>Ninguna red controla equipo en esta plataforma: todo es simulación ${A.ev('sim')}.</li></ol></div>
      </div></div>`;
      el.querySelector('#hilA').onchange = (e) => { est.hiladasA = +e.target.value; est.A = null; pintarA(el); };
      el.querySelector('#entA').onclick = () => { if (!est.A || est.A.ver !== A.estado.version) { const E = R.entrenadorA(A.estado.an.casa, { maxHiladas: est.hiladasA, pob: 12 }); E.ver = A.estado.version; est.A = E; } est.corriendoA = true; pasoA(el); };
      el.querySelector('#pausaA').onclick = () => { est.corriendoA = false; };
      el.querySelector('#entB').onclick = () => { if (!est.B) { est.B = R.entrenadorB({ pob: 30 }); } est.corriendoB = true; pasoB(el); };
      el.querySelector('#pausaB').onclick = () => { est.corriendoB = false; };
      pintarA(el); pintarB(el);
    }
  };
})();
