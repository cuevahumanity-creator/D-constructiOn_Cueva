/* Física de la edificación y circularidad. Métodos de referencia (no certifican nada):
   - Transmitancia ISO 6946 (capas homogéneas + método combinado de caminos paralelos para el bloque con núcleos)
   - Condensaciones intersticiales método Glaser (mes de enero, criterio tipo CTE DA DB-HE/2)
   - Dilatación térmica lineal, flecha y tensión de piel a viento (viga biapoyada), pandeo de muro con módulo diferido
   - Ley de masa acústica, carga de fuego, índice de levantamiento NIOSH, MCI (Ellen MacArthur Foundation)
   - Ciclo de vida por módulos EN 15978 / EN 15804 (A1-A3, A4, A5, B4, B6, C1-C4, D) */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const F = CC.fisica = {};
  const M = CC.mat;

  /* ---------- Psicrometría ---------- */
  F.psat = (T) => T >= 0 ? 610.5 * Math.exp(17.269 * T / (237.3 + T)) : 610.5 * Math.exp(21.875 * T / (265.5 + T)); // Pa

  /* ---------- Transmitancia ----------
     capas: [{nombre, d (m), lambda (W/mK) | R (m²K/W), mu, ventilada?:bool, fuera?:bool}]
     Una capa 'ventilada' (cámara muy ventilada) anula las capas exteriores a ella y sustituye Rse por Rsi (ISO 6946 §6.9). */
  F.transmitancia = function (capas, tipo = 'muro') {
    const Rsi = tipo === 'cubierta' ? 0.10 : tipo === 'suelo' ? 0.17 : 0.13;
    let Rse = 0.04; const usadas = [];
    for (const c of capas) {
      if (c.ventilada) { Rse = Rsi; break; }
      const R = c.R != null ? c.R : c.d / c.lambda;
      usadas.push({ ...c, Rcapa: R });
    }
    const Rt = Rsi + M.sum(usadas, c => c.Rcapa) + Rse;
    return { U: 1 / Rt, Rt, Rsi, Rse, capas: usadas };
  };
  // Bloque con núcleos: caminos paralelos (cota superior) y planos isotérmicos (cota inferior), media ISO 6946 §6.7
  F.bloqueNucleos = function ({ espesor, fraccionMacizo, lambdaMacizo, lambdaRelleno, Rcamara = 0.18 }) {
    const Rm = espesor / lambdaMacizo;
    const Rn = lambdaRelleno ? espesor / lambdaRelleno : Rcamara + 0.02 / lambdaMacizo * 2; // núcleo vacío: cámara + 2 paredes finas
    const Rsup = 1 / (fraccionMacizo / Rm + (1 - fraccionMacizo) / Rn);                    // caminos paralelos
    const lEq = fraccionMacizo * lambdaMacizo + (1 - fraccionMacizo) * (espesor / Rn);      // planos isotérmicos (capa única)
    const Rinf = espesor / lEq;
    return { R: (Rsup + Rinf) / 2, Rsup, Rinf, error: (Rsup - Rinf) / (2 * ((Rsup + Rinf) / 2)) };
  };

  /* ---------- Glaser ----------
     capas desde el interior. Devuelve perfil de T, presión de vapor real y de saturación en cada interfaz y zonas de condensación. */
  F.glaser = function (capas, Ti, HRi, Te, HRe, tipo = 'muro') {
    const t = F.transmitancia(capas, tipo), q = (Ti - Te) / t.Rt;
    const pi = HRi * F.psat(Ti), pe = HRe * F.psat(Te);
    const cs = t.capas.map(c => ({ ...c, sd: c.sd != null ? c.sd : (c.mu || 1) * c.d }));
    const sdT = M.sum(cs, c => c.sd) || 1e-9;
    const puntos = []; let T = Ti - q * t.Rsi, sd = 0, x = 0;
    puntos.push({ x, T, nombre: 'cara interior', sd });
    cs.forEach(c => { T -= q * c.Rcapa; sd += c.sd; x += c.d; puntos.push({ x, T, sd, nombre: c.nombre }); });
    puntos.forEach(p => { p.p = pi - (pi - pe) * p.sd / sdT; p.ps = F.psat(p.T); p.cond = p.p > p.ps + 1; });
    const Tsi = Ti - q * t.Rsi, fRsi = (Tsi - Te) / (Ti - Te);
    // condensación superficial: factor de temperatura mínimo para evitar moho (HR superficie ≤ 80 %)
    const Tsmin = (() => { const pv = pi / 0.8; // T tal que psat(T)=pv
      let lo = -30, hi = 40; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (F.psat(m) < pv) lo = m; else hi = m; } return (lo + hi) / 2; })();
    const fRsiMin = (Tsmin - Te) / (Ti - Te);
    return { U: t.U, q, puntos, pi, pe, sdTotal: sdT, condensa: puntos.some(p => p.cond), fRsi, fRsiMin, superficialOk: fRsi >= fRsiMin };
  };

  /* ---------- Mecánica sencilla ---------- */
  F.dilatacion = (alfa, L, dT) => alfa * L * dT; // mismas unidades que L
  // Piel a viento como franja de 1 m biapoyada entre rastreles: flecha, tensión, separación máxima
  F.pielViento = function ({ q, t, E, s, limite = 200, fy }) { // q N/m², t m, E Pa, s m
    const I = t ** 3 / 12, W = t ** 2 / 6;
    const delta = 5 * q * s ** 4 / (384 * E * I), sigma = q * s * s / 8 / W;
    const sMaxFlecha = Math.cbrt(384 * E * I / (5 * q * limite));
    const sMaxTension = fy ? Math.sqrt(8 * W * fy / q) : Infinity;
    return { delta, sigma, sMax: Math.min(sMaxFlecha, sMaxTension), sMaxFlecha, sMaxTension, ok: delta <= s / limite && (!fy || sigma <= fy) };
  };
  // Muro: tensión de compresión neta y pandeo de Euler con módulo diferido (franja de 1 m, extremos articulados)
  F.muro = function ({ N, espesor, fraccionMacizo, E, h, fk, gammaM = 2.5, beta = 1 }) { // N en N/m
    const A = espesor * fraccionMacizo; // m²/m
    const I = (espesor ** 3 / 12) * (0.4 + 0.6 * fraccionMacizo); // inercia neta aprox. (almas + caras)
    const sigma = N / A, Ncr = Math.PI ** 2 * E * I / (beta * h) ** 2;
    const fd = fk / gammaM, amplif = 1 / Math.max(1e-6, 1 - N / Ncr);
    return { sigma, fd, Ncr, amplif, util: sigma * amplif / fd, esbeltez: beta * h / Math.sqrt(I / A) };
  };

  /* ---------- Acústica y fuego ---------- */
  F.leyMasa = (m) => m >= 150 ? 37.5 * Math.log10(m) - 42 : 16.6 * Math.log10(m) + 5; // R_A (dBA), CTE DB-HR opción simplificada / ajuste ligero
  F.cargaFuego = (items, area) => M.sum(items, i => i.masa * (i.Hc || 0)) / Math.max(area, 1e-6); // MJ/m²

  /* ---------- Ergonomía: ecuación NIOSH revisada (1991) ---------- */
  F.niosh = function ({ masa, H = 0.4, V = 0.75, D = 0.5, A = 0, frec = 1, durHoras = 2, agarre = 'regular', personas = 1 }) {
    const LC = 23, HM = Math.min(1, 0.25 / Math.max(H, 0.25)), VM = Math.max(0, 1 - 0.003 * Math.abs(V * 100 - 75));
    const DM = Math.min(1, 0.82 + 4.5 / Math.max(D * 100, 25)), AM = Math.max(0, 1 - 0.0032 * A);
    const FMt = durHoras <= 1 ? [[0.2, 1], [1, 0.94], [4, 0.84], [6, 0.75], [10, 0.45]] : durHoras <= 2 ? [[0.2, 0.95], [1, 0.88], [4, 0.72], [6, 0.5], [10, 0.26]] : [[0.2, 0.85], [1, 0.75], [4, 0.45], [6, 0.27], [10, 0.13]];
    let FM = FMt[FMt.length - 1][1]; for (const [f, v] of FMt) if (frec <= f) { FM = v; break; }
    const CM = agarre === 'bueno' ? 1 : agarre === 'malo' ? 0.9 : 0.95;
    const RWL = LC * HM * VM * DM * AM * FM * CM;
    const efectivo = personas > 1 ? RWL * personas * 0.67 : RWL; // levantamiento en equipo: −33 % de capacidad combinada
    return { RWL, LI: masa / efectivo, capacidad: efectivo, factores: { HM, VM, DM, AM, FM, CM } };
  };
  F.personasNecesarias = (masa, opc = {}) => { for (let p = 1; p <= 8; p++) if (F.niosh({ ...opc, masa, personas: p }).LI <= 1) return p; return Infinity; };

  /* ---------- Circularidad: Material Circularity Indicator (EMF 2019) ----------
     M masa; Fr fracción reciclada de entrada; Fu reutilizada; Cr reciclada al final; Cu reutilizada al final;
     Ec eficiencia del reciclado al final, Ef eficiencia en producción del reciclado de entrada; X utilidad */
  F.mci = function ({ M: m, Fr, Fu = 0, Cr, Cu = 0, Ec = 0.85, Ef = 0.85, X = 1 }) {
    const V = m * (1 - Fr - Fu);
    const Wo = m * (1 - Cr - Cu);
    const Wc = m * (1 - Ec) * Cr;
    const Wf = Ef > 0 ? m * (1 - Ef) * Fr / Ef : 0;
    const W = Wo + (Wf + Wc) / 2;
    const LFI = (V + W) / (2 * m + (Wf - Wc) / 2);
    const FX = 0.9 / Math.max(X, 1e-6);
    return { MCI: Math.max(0, 1 - LFI * FX), LFI, V, W, FX };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
