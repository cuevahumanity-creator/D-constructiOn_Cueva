/* D-constructiOn · corrientes de residuo, procesos y balance de material desviado por vivienda.
   Rama de CUEVA para procesos y arquitectura con materiales y componentes de RCD (residuos de construcción y demolición),
   residuo plástico y palas de aerogenerador. Evidencia: cian = dato documentado; ámbar ◇ = hipótesis de proyecto que
   necesita ensayo, certificación o acuerdo con el gestor. Nada de esto afirma aptitud estructural ni conformidad. */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const X = CC.dcon = {};

  X.CORRIENTES = {
    plastico: { nombre: 'Residuo plástico', color: '#56DCE6', icono: '◍', fuente: 'PLASTICPeople (tableros, Poles) y PLAEX (bloque y PLAEX-crete)', evidencia: 'doc',
      desc: 'Envases, briks, tapones, films y plástico mixto de difícil reciclaje, triturados y prensados en tablero o extruidos en bloque.' },
    rcd: { nombre: 'RCD · residuos de construcción y demolición', color: '#E8894A', icono: '▦', fuente: 'Planta de reciclaje de RCD autorizada (árido reciclado de hormigón)', evidencia: 'hip',
      desc: 'Hormigón y fábrica de demoliciones, machacados, cribados y lavados como árido reciclado para el hormigón de las placas i-Slab y los dados.' },
    pala: { nombre: 'Palas de aerogenerador', color: '#B79CF2', icono: '⟋', fuente: 'Repotenciación de parques eólicos (palas de GFRP: fibra de vidrio + resina, núcleo de balsa o espuma)', evidencia: 'hip',
      desc: 'Segmentos cortados de pala reutilizados como perfil estructural exterior, y pala triturada como fibra o árido ligero en hormigón y bloque.' }
  };
  // procesos de la cadena (evidencia: ◇ salvo indicación)
  X.PROCESOS = [
    { id: 'recogida', nombre: 'Recogida y clasificación', corrientes: ['plastico', 'rcd', 'pala'], desc: 'Separación en origen o en planta; trazabilidad por lote (pasaporte de material).' },
    { id: 'corte', nombre: 'Corte de pala en segmentos', corrientes: ['pala'], desc: 'Sierra de disco diamantado con agua en el parque o en planta; segmentos de raíz y tramo medio para perfiles ◇.' },
    { id: 'trituracion', nombre: 'Trituración y molienda', corrientes: ['plastico', 'rcd', 'pala'], desc: 'Molinos de cuchillas (plástico), machacadora de mandíbulas e impacto (RCD), triturador de dos ejes y molino de martillos (GFRP).' },
    { id: 'cribado', nombre: 'Cribado, lavado y separación', corrientes: ['plastico', 'rcd', 'pala'], desc: 'Granulometrías, eliminación de finos, metales y contaminantes; separación de fibra y matriz por densidad ◇.' },
    { id: 'prensado', nombre: 'Prensado en caliente', corrientes: ['plastico'], desc: 'Tablero PLASTICPeople (prensado de escamas) y lamas Poles extruidas.' },
    { id: 'extrusion', nombre: 'Extrusión y moldeo', corrientes: ['plastico', 'pala'], desc: 'Bloque PLAEX y PLAEX-crete; la fibra de pala como carga se plantea en fracción baja ◇.' },
    { id: 'hormigonado', nombre: 'Hormigonado de placa i-Slab', corrientes: ['rcd', 'pala'], desc: 'Árido reciclado en sustitución parcial del árido grueso; fibra de pala en fracción baja ◇.' },
    { id: 'robot', nombre: 'Montaje robótico 24/7', corrientes: ['plastico', 'rcd', 'pala'], desc: 'R-COL, R-GRU y grúa: muro hilada a hilada, placas y forjados; operarios en turno para acabados.' },
    { id: 'desmontaje', nombre: 'Desmontaje y nuevo ciclo', corrientes: ['plastico', 'rcd', 'pala'], desc: 'Uniones en seco: las piezas vuelven a catálogo o a la cadena de reciclaje (D-construcción).' }
  ];
  // datos de material (◇ salvo cita)
  X.MAT = {
    GFR: { nombre: 'GFRP de pala recuperada (segmento)', rho: 1900, macizo: 0.32, ef: 0.12, evidencia: 'hip', nota: 'Densidad del laminado 1.800–2.000 kg/m³ (orden de magnitud de laminados de vidrio-epoxi); fracción maciza de la sección hueca 0,32 ◇; EF solo de corte y acondicionamiento ◇.' },
    GFT: { nombre: 'GFRP triturado (fibra y polvo)', rho: 1350, ef: 0.25, evidencia: 'hip', nota: 'Trituración mecánica: 0,1–0,4 kgCO₂e/kg según la literatura ◇.' },
    RCA: { nombre: 'Árido reciclado de hormigón (RCD)', rho: 2350, ef: 0.004, evidencia: 'hip', nota: 'La normativa española de hormigón estructural limita el árido grueso reciclado al 20 % en sustitución sin estudios específicos (EHE-08 Anejo 15, continuado en el Código Estructural) ◇: comprobar con la norma vigente.' }
  };
  X.FRACCION_ARIDO_GRUESO = 0.42; // kg de árido grueso por kg de hormigón ◇
  X.DEFECTO = { estructuraExt: 'madera', aridoRCD: 0, palaHA: 0, palaPXC: 0 };
  X.opciones = (d) => Object.assign({}, X.DEFECTO, d && d.dcon || {});

  /* Balance de material desviado de vertedero por vivienda (kg). Usa las masas de analisis.masas(casa). */
  X.balance = function (casa, m) {
    const o = X.opciones(casa.d), out = { plastico: 0, rcd: 0, pala: 0, lineas: [] };
    const lin = (corr, kg, desc, ev) => { if (kg > 0.5) { out[corr] += kg; out.lineas.push({ corr, kg, desc, ev }); } };
    const pm = m.porMat || {};
    // plástico: todo el polímero reciclado de PLASTICPeople y PLAEX (PXC = PLAEX-crete; el plástico desviado es su fracción polimérica)
    const polim = ['PB', 'HDPE', 'PP', 'LDPE', 'PET', 'TPE', 'CEL'].reduce((a, k) => a + (pm[k] || 0), 0);
    lin('plastico', polim, 'Tableros PLASTICPeople, perfiles, rastreles, aislamiento PET y casetes', 'doc');
    lin('plastico', (pm.PXC || 0) * (1 - o.palaPXC), 'Bloque PLAEX (masa del bloque)', 'doc');
    // RCD: árido reciclado en el hormigón i-Slab, CM y dados
    const ha = pm.HA || 0;
    lin('rcd', ha * X.FRACCION_ARIDO_GRUESO * o.aridoRCD, `Árido grueso reciclado ${Math.round(o.aridoRCD * 100)} % en placas i-Slab, dados y zapatas ◇`, 'hip');
    // pala: triturada en hormigón y en PLAEX; segmentos en estructura exterior
    lin('pala', ha * X.FRACCION_ARIDO_GRUESO * o.palaHA, `GFRP triturado ${Math.round(o.palaHA * 100)} % del árido del hormigón ◇`, 'hip');
    lin('pala', (pm.PXC || 0) * o.palaPXC, `Carga de GFRP ${Math.round(o.palaPXC * 100)} % en el bloque PLAEX ◇`, 'hip');
    lin('pala', pm.GFR || 0, 'Postes, jácenas y viguetas exteriores de pala recuperada ◇', 'hip');
    out.total = out.plastico + out.rcd + out.pala;
    out.porM2 = out.total / Math.max(1, casa.areaUtil);
    // equivalencias de escala (◇ órdenes de magnitud): pala de 40–60 m ≈ 6–10 t de GFRP
    out.palasEquiv = out.pala / 8000;
    return out;
  };

  /* Flujo para el diagrama de Sankey: corriente → proceso → grupo constructivo */
  X.flujos = function (casa, m) {
    const b = X.balance(casa, m), links = [];
    const add = (a, z, v, corr) => { if (v > 1) links.push({ a, z, v, corr }); };
    b.lineas.forEach(l => {
      const proc = l.corr === 'plastico' ? (/PLAEX/.test(l.desc) ? 'Extrusión y moldeo' : 'Prensado en caliente') : l.corr === 'rcd' ? 'Hormigonado de placa i-Slab' : /Postes/.test(l.desc) ? 'Corte de pala en segmentos' : /hormigón/.test(l.desc) ? 'Hormigonado de placa i-Slab' : 'Extrusión y moldeo';
      const dest = l.corr === 'plastico' ? (/PLAEX/.test(l.desc) ? 'Muros PLAEX' : 'Envolvente, interior y exteriores') : /Postes/.test(l.desc) ? 'Porches y pérgolas' : /PLAEX/.test(l.desc) ? 'Muros PLAEX' : 'Matriz i-Slab y cimentación';
      add(X.CORRIENTES[l.corr].nombre, proc, l.kg, l.corr); add(proc, dest, l.kg, l.corr);
    });
    return { balance: b, links };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
