/* Sistema mixto plástico–madera: placa i-Slab de madera contralaminada (CLT), pilares y vigas de madera laminada GL24h y
   montantes de madera C24 para el entramado. Propuesta de este estudio (◇): la placa CLT no figura en el catálogo i-Slab
   2026.1; mantiene formatos J y trama de enlace (placas UH) para no romper la modulación. Clases resistentes EN 14080 (GL24h)
   y EN 338 (C24) como referencia; comprobaciones EN 1995-1-1 simplificadas (kmod 0,8, γM 1,25, kdef 0,6): predimensionado. */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const MD = CC.madera = {};
  MD.GL24h = { fmk: 24, fc0k: 24, E0mean: 11500, E005: 9600, rho: 420 }; // MPa, kg/m³
  MD.C24 = { fmk: 24, fc0k: 21, E0mean: 11000, E005: 7400, rho: 420 };
  MD.KMOD = 0.8; MD.GM = 1.25; MD.KDEF = 0.6;
  MD.CLT = { rho: 470, capas: { 120: 3, 140: 5, 160: 5, 200: 5, 240: 7 } };
  // luz orientativa en una dirección para vivienda (2 kN/m² + 1,5 de acabados), gobernada por flecha y vibración ◇
  MD.LUZ_CLT = { 120: 3.4, 140: 3.9, 160: 4.4, 200: 5.4, 240: 6.3 };
  MD.CANTOS = [120, 140, 160, 200, 240];
  MD.placaCLT = function (Lmm, Wmm, canto = 160) {
    const area = Lmm * Wmm / 1e6, h = canto / 1000, kg = area * h * MD.CLT.rho;
    return { canto, capas: MD.CLT.capas[canto] || 5, kg, kgM2: kg / area, area, luz: MD.LUZ_CLT[canto] || 4.4, biogenico: kg * MD.BIOGENICO };
  };
  MD.BIOGENICO = 1.6; // kgCO₂ almacenado por kg de madera al 12 % (≈ 50 % de carbono en masa seca), EN 16449 ◇
  // secciones cuadradas de pilar y vigas GL24h (b × h, mm)
  MD.PILARES = [[120, 120], [140, 140], [160, 160], [200, 200], [240, 240]];
  MD.VIGAS = [[120, 240], [140, 280], [160, 320], [200, 360], [200, 400], [240, 440]];
  const fd = (fk) => MD.KMOD * fk / MD.GM;
  MD.compruebaPilar = function (b, h, N, L) { // N kN, L m; pandeo eje débil (b ≤ h)
    const g = MD.GL24h, A = b * h, i = Math.min(b, h) / Math.sqrt(12), lam = L * 1000 / i, lrel = lam / Math.PI * Math.sqrt(g.fc0k / g.E005);
    const k = 0.5 * (1 + 0.1 * (lrel - 0.3) + lrel ** 2), kc = Math.min(1, 1 / (k + Math.sqrt(k ** 2 - lrel ** 2))), sigma = N * 1000 / A;
    return { perfil: `GL24h ${b}×${h}`, b: b / 1000, h: h / 1000, N, kc, lrel, sigma, fcd: fd(g.fc0k), util: sigma / (kc * fd(g.fc0k)), ok: sigma <= kc * fd(g.fc0k), kg: A / 1e6 * g.rho };
  };
  MD.compruebaViga = function (b, h, L, q, qs, gs) { // q ELU kN/m, qs servicio, gs parte permanente
    const g = MD.GL24h, W = b * h * h / 6, I = b * h ** 3 / 12, M = q * L ** 2 / 8, sigma = M * 1e6 / W;
    const fl = (x) => 5 * x * (L * 1000) ** 4 / (384 * g.E0mean * I);
    const fin = fl(gs) * (1 + MD.KDEF) + fl(Math.max(0, qs - gs)) * (1 + 0.3 * MD.KDEF);
    return { perfil: `GL24h ${b}×${h}`, b: b / 1000, h: h / 1000, MEd: M, sigma, fmd: fd(g.fmk), util: sigma / fd(g.fmk), flecha: fin, lim: L * 1000 / 300, ok: sigma <= fd(g.fmk) && fin <= L * 1000 / 300, kg: b * h / 1e6 * g.rho };
  };
  MD.elegirPilar = (N, L) => { for (const [b, h] of MD.PILARES) { const r = MD.compruebaPilar(b, h, N, L); if (r.ok) return r; } return MD.compruebaPilar(240, 240, N, L); };
  MD.elegirViga = (L, q, qs, gs) => { for (const [b, h] of MD.VIGAS) { const r = MD.compruebaViga(b, h, L, q, qs, gs); if (r.ok) return r; } const [b, h] = MD.VIGAS[MD.VIGAS.length - 1]; return MD.compruebaViga(b, h, L, q, qs, gs); };
  MD.carbonizacion = (minutos) => 0.65 * minutos; // mm, velocidad de carbonización unidimensional del CLT/GL (EN 1995-1-2, β0 0,65) ◇

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
