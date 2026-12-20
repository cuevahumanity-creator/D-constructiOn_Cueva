/* Hallazgos del diseño activo (los usa la portada, src/ui/portada.js). */
(function () {
  'use strict';
  const CC = window.CC, A = CC.app, D = CC.datos, M = CC.mat, f = A.f;

  A.hallazgos = function (an) {
    const h = [], E = an.energia, P = an.piel, G = an.glaser, S = an.est, Fu = an.fuego;
    h.push({ sec: 'huella', sev: 'doc', t: 'El CO₂ de PLAEX es «desviado», no incorporado', d: `Los 18 kg (A1) y 36 kg (A2) de la plataforma PLAEX son CO₂ desviado. Aquí se separan: ${f(an.acv.desviadoPLAEX / 1000, 1)} t desviadas frente a una emisión A1–A3 de muro que queda como hipótesis ◇ hasta tener EPD.` });
    h.push({ sec: 'ingenieria', sev: P.ok ? 'ok' : 'alta', t: `La piel se mueve ${f(P.dil * 1000, 1)} mm por tablero`, d: `α ≈ ${f(P.alfa * 1e6, 0)}·10⁻⁶ K⁻¹ × ${f(P.Lmax, 1)} m × ${an.o.dTcal} K. La junta de 6 mm no basta: punto fijo central y colisas de ±${f(P.colisa * 1000, 1)} mm (el hormigón se mueve ${f(P.hormigon * 1000, 1)} mm).` });
    h.push({ sec: 'ingenieria', sev: P.viento.astra.ok ? 'ok' : 'alta', t: `Rastreles cada ${f(an.casa.sRastrel * 1000)} mm, no clips a 1.150`, d: `Con ${f(P.viento.q, 0)} Pa de succión, el PB ${D.comp(an.casa.d.piel).dims[2]} mm entre clips a 1.150 mm (Astra-02) flectaría ${f(P.viento.astra.delta * 1000, 0)} mm. Separación máxima calculada: ${f(P.viento.sMax * 1000)} mm (L/150).` });
    h.push({ sec: 'ingenieria', sev: G.sinCamara.condensa && !G.proyecto.condensa ? 'm' : G.proyecto.condensa ? 'alta' : 'ok', t: 'Una piel plástica estanca exige cámara ventilada', d: `El tablero tiene sd ≈ ${f(D.MAT.PB.mu * D.comp(an.casa.d.piel).dims[2] / 1000, 0)} m: sin cámara, Glaser predice condensación ${G.sinCamara.condensa ? 'SÍ' : 'no'} en enero (${D.CLIMAS[an.casa.d.clima].nombre}); con cámara de 27 mm, ${G.proyecto.condensa ? 'SÍ' : 'no'}.` });
    h.push({ sec: 'ingenieria', sev: S.montajeLibre.ok ? 'ok' : 'm', t: 'El paño libre necesita atado antes de la cubierta', d: `Momento de vuelco por viento ${f(S.montajeLibre.Mvuelco, 2)} kNm/m frente a ${f(S.montajeLibre.Mest, 2)} kNm/m estabilizador del peso propio: varillas tensadas o puntales provisionales.` });
    h.push({ sec: 'ingenieria', sev: Fu.pielOk ? 'ok' : 'alta', t: `Fuego: piel ${Fu.pielEuro} frente a ${Fu.reqPiel} exigible`, d: `Carga de fuego interior ≈ ${f(Fu.qf, 0)} MJ/m². Requiere grado ignifugado ensayado y barreras en cámara (≈ CTE DB-SI 2, comprobar).` });
    const res = Math.max(...an.casa.reservas.map(r => r.extremo)) * 1000;
    h.push({ sec: 'disenar', sev: 'm', t: `Dos tramas que coinciden cada ${f(CC.casa.mcmTramas(), 0)} m`, d: `750 (iSLAB) y 203,2 (PLAEX) solo comparten múltiplo a ${f(CC.casa.mcmTramas(), 0)} m. En este diseño la reserva máxima por extremo es ${f(res, 1)} mm: la absorben carril R-01 y retorno E-01, sin cortar bloques.` });
    h.push({ sec: 'gemelo', sev: 'm', t: 'El gemelo operativo detecta CO₂ nocturno alto', d: 'Con 0,3 renovaciones/h de noche y tres ocupantes, el modelo RC supera 1.300 ppm (regla del Cueva Hub): ventilación mecánica con recuperador obligada.' });
    return h;
  };

  // la sección «inicio» (portada) está en src/ui/portada.js
})();
