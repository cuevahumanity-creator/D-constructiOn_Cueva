(function () {
  'use strict';
  const CC = window.CC, A = CC.app, D = CC.datos, M = CC.mat, f = A.f;

  // Autocomprobaciones ejecutables en el propio navegador
  A.autocomprobar = function () {
    const R = CC.robotica, out = [];
    const ok = (n, c, d) => out.push({ n, ok: !!c, d });
    ok('SHA-256 · vector FIPS «abc»', M.sha256('abc') === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'ba7816bf…15ad');
    ok('U01 · pinza doble sobre apoyo cerrado = −218,4 mm', Math.abs(R.u01({ pinza: 'doble' }).distancia + 218.4) < 1e-9, 'Astra-02: 218,4');
    ok('U01 · lateral recta = −120 mm', Math.abs(R.u01({ pinza: 'recta' }).distancia + 120) < 1e-9, '');
    ok('U01 · lateral elevada = +15 mm', Math.abs(R.u01({ pinza: 'elevada' }).distancia - 15) < 1e-9, '');
    ok('U01 · techo 300 y barrera 240 = −126,6 mm', Math.abs(R.u01({ pinza: 'elevada', obstaculo: 240, techo: 300 }).distancia + 126.6) < 1e-9, '');
    ok('U01 · corredor exterior exigido = 1.391,6 mm', Math.abs(R.u01({ pinza: 'elevada' }).corredor.requerido - 1391.6) < 1e-6, '');
    const mod = CC.casa.modulacion(6.0); ok('Modulación · 14 A1 en 6 m dejan 155,2 mm por extremo', Math.abs(mod[1].extremo * 1000 - 155.2) < 1e-6 && mod[1].N === 14, '');
    ok('Modulación · 15 A1 exceden 96 mm', Math.abs(mod[2].saldo * 1000 + 96) < 1e-6, '');
    const pz = R.tasaPinza('embocador', 3000, 7).rate; ok('Pinza con embocador ≈ 99,7 % (PLAEX)', pz > 0.99, f(pz * 100, 1) + ' %');
    const ast = M.astar((() => { const g = M.rejilla(30, 20, 0.1); for (let j = 0; j < 15; j++) g.occ[j * 30 + 15] = 1; return g; })(), [2, 2], [28, 2], 1);
    ok('A* rodea un muro sin cruzarlo', ast && ast.path.every(([i, j]) => !(i === 15 && j < 15)), ast ? ast.path.length + ' celdas' : 'sin ruta');
    const cp = M.cpm([{ id: 'a', dur: 2 }, { id: 'b', dur: 3, pre: ['a'] }, { id: 'c', dur: 1, pre: ['a'] }, { id: 'd', dur: 2, pre: ['b', 'c'] }]);
    ok('CPM · camino crítico a-b-d de 7', cp.duracion === 7 && cp.critica.join('') === 'abd', '');
    const ik = M.ikBrazo({ h0: 0.5, L1: 1.2, L2: 1, L3: 0.3 }, { x: 1.2, y: 0.4, z: 0.5 }), fk = M.fkBrazo({ h0: 0.5, L1: 1.2, L2: 1, L3: 0.3 }, ik)[3];
    ok('Cinemática inversa ↔ directa (error < 1 µm)', Math.hypot(fk.x - 1.2, fk.y - 0.4, fk.z - 0.5) < 1e-6, '');
    const g = CC.fisica.transmitancia([{ d: 0.1, lambda: 0.04 }]); ok('ISO 6946 · 100 mm λ 0,04 → U = 0,375', Math.abs(g.U - 1 / 2.67) < 1e-9, f(g.U, 3));
    ok('Psat(20 °C) ≈ 2.337 Pa', Math.abs(CC.fisica.psat(20) - 2337) < 5, f(CC.fisica.psat(20), 0) + ' Pa');
    const an = A.estado.an;
    ok('Placas J sin solape y huella cubierta', an.casa.teselado.restos.length === 0, an.casa.teselado.placas.map(p => p.id).join(' + '));
    { const vis = an.casa.piezas.filter(x => !x.oculto && x.tipo !== 'VAR' && x.tipo !== 'MEM'), B = vis.map(CC.casa.caja); let n = 0; for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) if (CC.casa.solape(B[i], B[j], 0.003) && !CC.casa.contactoPrevisto(vis[i], vis[j])) n++;
      ok('Ninguna pieza del diseño actual ocupa el volumen de otra', n === 0, f(vis.length) + ' piezas · ' + n + ' solapes'); }
    ok('i-Slab · fracción de macizo A-180 = 0,7012 (catálogo 2026.1)', Math.abs(CC.islab.fraccion('A', 180) - 0.7012) < 1e-3, f(CC.islab.fraccion('A', 180), 4));
    const sim = A.estado.sim && A.estado.sim.ver === A.estado.version ? A.estado.sim : null;
    if (sim) { ok('Robótica · ninguna ruta cruza un muro', sim.verif.cruzanMuro === 0, f(sim.verif.muestras) + ' muestras'); ok('Robótica · ninguna bajada atraviesa lo colocado y nada antes que su apoyo', sim.verif.barridos === 0 && sim.verif.ordenApoyo === 0, 'barridos ' + sim.verif.barridos + ' · orden ' + sim.verif.ordenApoyo); ok('Robótica · todas las piezas colocadas', sim.sinHacer === 0, sim.n + ' piezas'); }
    const tw = A.estado.tw; if (tw) ok('Gemelo · cadena de actas íntegra', CC.gemelo.verificar(tw).integra, f(tw.diario.length) + ' actas');
    const mci = CC.fisica.mci({ M: 1, Fr: 1, Cr: 1, Ec: 1, Ef: 1 }); ok('MCI de un flujo totalmente circular = 1', Math.abs(mci.MCI - 1) < 1e-9, '');
    return out;
  };

  A.secciones.fuentes = {
    mostrar(el) {
      const chk = A.autocomprobar(), pas = chk.filter(c => c.ok).length;
      el.innerHTML = `<div class="cabsec"><div><div class="ceja"><span class="n">12</span>Validación, fuentes y límites</div><h1>Qué está documentado y qué no</h1><p class="lead">La plataforma conserva la regla de la casa de CUEVA × PLAEX y el criterio de Astra-02: separar resultado medido, regla simulada y dato ausente. Nada de lo calculado aquí acredita aptitud, conformidad ni comercialización.</p></div></div>
      <div class="pad"><div class="g2">
        <div class="caja"><h3>Leyenda de evidencia</h3><table class="t">
          <tr><td>${A.ev('doc')}</td><td>Documentado en una fuente local del proyecto (ruta citada)</td></tr><tr><td>${A.ev('val')}</td><td>Transcrito o interpretado; validar con el fabricante</td></tr>
          <tr><td>${A.ev('ref')}</td><td>Referencia genérica de literatura o normativa (ICE, CTE, EN); sustituir por EPD o ficha</td></tr><tr><td>${A.ev('sim')}</td><td>Hipótesis del laboratorio o resultado de simulación</td></tr></table>
          <h3 class="mt">Autocomprobaciones <span class="ceja">${pas}/${chk.length} superadas en este navegador</span></h3><table class="t">${chk.map(c => `<tr><td>${c.ok ? '<span class="ev ok">ok</span>' : '<span class="ev alert">falla</span>'}</td><td>${A.esc(c.n)}</td><td class="faint num">${A.esc(c.d)}</td></tr>`).join('')}</table>
          <p class="faint" style="font-size:12px">Las de robótica y gemelo aparecen tras abrir esas secciones. Las pruebas completas en Node están en pruebas/nucleo.test.cjs.</p></div>
        <div class="caja"><h3>Fuentes locales utilizadas</h3><table class="t"><thead><tr><th>Clave</th><th>Fuente</th><th>Estado</th></tr></thead><tbody>${Object.entries(D.FUENTES).map(([k, s]) => `<tr><td class="mono">${k}</td><td>${A.esc(s.nombre)}<div class="faint mono" style="font-size:11px">${A.esc(s.ruta)}</div></td><td>${A.esc(s.estado)}</td></tr>`).join('')}</tbody></table>
          <h3 class="mt">Faltantes (heredados del manifiesto de Astra-02)</h3><ul style="margin:0;padding-left:18px;color:var(--muted)"><li>Marciano · web, catálogo primario y GLB de i-Slab</li><li>PlasticPeople · ficha AIJU 0089659-1 OCT24</li><li>PlasticPeople · catálogo Projects FEB26</li><li>Originales remotos de CUEVA_SUITE y sitio-pp.json (se usan copias locales)</li><li>Fichas vigentes, composición, tolerancias, EPD y lotes certificados de PLAEX y PlasticPeople</li></ul></div>
        <div class="caja"><h3>Reglas de honestidad aplicadas</h3><ol style="margin:0;padding-left:18px;color:var(--muted);font-size:13px">
          <li>El canto de 180 mm de la serie J es de estudio; taladros, insertos y armado no están prescritos. J.10 de fábrica 7.480 × 2.250 × 300 frente a 7.500 nominal: se conservan ambas cifras.</li>
          <li>Las piezas CC (J-01, R-01, S-01, K-01, E-01, T-01, B-01, F-01, RAS, TAB) son desarrollo propio; sus masas son estimaciones ◇ por volumen y densidad.</li>
          <li>El carril R-01 no equivale a la varilla roscada ni al PLAEX Anchor.</li>
          <li>Los 18/36 kg de CO₂ de los bloques PLAEX son CO₂ <b>desviado</b>; la emisión incorporada del PLAEX-crete es hipótesis hasta tener EPD.</li>
          <li>La referencia comercial PLAEX no demuestra una solución íntegramente plástica; la composición del PLAEX-crete está pendiente.</li>
          <li>Tolerancias ±3 mm, margen 5 mm y banda 4–18 mm son didácticas, no límites de recepción.</li>
          <li>Lotes DEMO ficticios; el pasaporte no acredita conformidad; el IFC exportado es geometría de referencia, no reglamentaria.</li>
          <li>La robótica es simulación: una animación completa no prueba ausencia de colisiones ni capacidad del equipo real; no se controla ninguna máquina.</li>
          <li>Las redes neuronales se entrenan con ruido simulado; su rendimiento no se traslada a obra sin datos reales.</li></ol></div>
        <div class="caja"><h3>De Astra-02 a esta plataforma</h3><table class="t"><thead><tr><th>Aspecto</th><th>Evolución Astra-02</th><th>Plataforma integral CC 3.0</th></tr></thead><tbody>
          <tr><td>Alcance</td><td>Dos placas y el frente (300 piezas)</td><td>Vivienda completa editable: ${f(an_n())} piezas, muros, piel, cubierta, interior</td></tr>
          <tr><td>Diseño</td><td>Parámetros del frente</td><td>Huella libre sobre trama 750, huecos, tabiques, V00/V01/V02, teselado J</td></tr>
          <tr><td>Ingeniería</td><td>Reservas geométricas U01/U02</td><td>ISO 6946, Glaser, bajada de cargas, viento en piel, dilatación, fuego, acústica</td></tr>
          <tr><td>Huella</td><td>—</td><td>ACV EN 15978 A1–D, sensibilidad, MCI, plástico desviado</td></tr>
          <tr><td>Montaje</td><td>8 fases de una unión</td><td>CPM + SGS, 4D, tres modos, automontaje con NIOSH/INSST, logística</td></tr>
          <tr><td>Robótica</td><td>Barrido de la pinza en U01</td><td>Obra multi-robot con A*, fases de cierre, palés, transpaletas, verificación; U01 conservado</td></tr>
          <tr><td>IA</td><td>—</td><td>Redes A y B por neuroevolución, entrenables en la obra diseñada</td></tr>
          <tr><td>Gemelo</td><td>Pasaporte por tipo, JSON</td><td>EPC por pieza, neuronas, cadena SHA-256, JSON-LD, IFC4, gemelo operativo</td></tr></tbody></table>
          <p class="faint mt" style="font-size:12px">El prototipo y la evolución Astra-02 se conservan intactos en sus carpetas.</p></div>
      </div></div>`;
      function an_n() { return A.estado.an.casa.piezas.length; }
    }
  };
})();
