/* Sistema ligero en acero: pilares HEB, vigas HEB, entramado steel frame y placa i-Slab de entramado metálico.
   Perfiles laminados HEB: valores de tabla EN 10365 (ref). Perfiles conformados en frío (C y U galvanizados S280GD):
   masa calculada con el desarrollo de la sección (ref). La placa i-Slab metálica es una propuesta de este estudio (◇):
   no figura en el catálogo i-Slab 2026.1. Todas las comprobaciones son de predimensionado, no de proyecto. */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const AC = CC.acero = {};

  // h, b, tw, tf mm · kg/m · A cm² · Iy, Iz cm⁴ · Wpl,y cm³ · iz cm (EN 10365)
  AC.HEB = {
    HEB100: { h: 100, b: 100, tw: 6, tf: 10, kg: 20.4, A: 26.0, Iy: 450, Iz: 167, Wpl: 104, iz: 2.53 },
    HEB120: { h: 120, b: 120, tw: 6.5, tf: 11, kg: 26.7, A: 34.0, Iy: 864, Iz: 318, Wpl: 165, iz: 3.06 },
    HEB140: { h: 140, b: 140, tw: 7, tf: 12, kg: 33.7, A: 43.0, Iy: 1509, Iz: 550, Wpl: 245, iz: 3.58 },
    HEB160: { h: 160, b: 160, tw: 8, tf: 13, kg: 42.6, A: 54.3, Iy: 2492, Iz: 889, Wpl: 354, iz: 4.05 },
    HEB180: { h: 180, b: 180, tw: 8.5, tf: 14, kg: 51.2, A: 65.3, Iy: 3831, Iz: 1363, Wpl: 481, iz: 4.57 },
    HEB200: { h: 200, b: 200, tw: 9, tf: 15, kg: 61.3, A: 78.1, Iy: 5696, Iz: 2003, Wpl: 643, iz: 5.07 }
  };
  AC.FY = 275; AC.E = 210000; AC.GM = 1.05;

  // perfiles conformados en frío: canto h, ala b, labio c, espesor t (mm) · masa = desarrollo × t × 7,85
  const C_ = (h, b, c, t) => ({ h, b, c, t, kg: +((h + 2 * b + 2 * c) * t * 7.85e-3).toFixed(2), I: +((t * h ** 3 / 12 + 2 * b * t * (h / 2) ** 2 + 2 * c * t * (h / 2 - c / 2) ** 2) / 1e4).toFixed(1) });
  AC.MONTANTES = { 70: C_(70, 40, 10, 0.8), 90: C_(90, 40, 12, 1.0), 140: C_(140, 50, 12, 1.2), 200: C_(200, 50, 15, 1.5), 250: C_(250, 60, 20, 2.0) };
  AC.CANAL = (h) => { const m = AC.MONTANTES[h] || AC.MONTANTES[140]; return { h: m.h + 2 * m.t, kg: +((m.h + 2 * 40) * m.t * 7.85e-3).toFixed(2) }; };
  AC.DEF = { montante: 200, paso: 0.6, tablero: 12, alto: 2.5, pilar: 'auto', viga: 'auto', luzViga: 4.5, tabiqueMontante: 70 };

  /* Placa i-Slab de entramado metálico (◇ propuesta): marco perimetral y viguetas C a 600 mm en la dirección corta,
     tablero PLASTICPeople de 20 mm arriba (pisable), de 12 mm abajo, fibra de PET en todo el canto. Mismos formatos
     J1…J12 de 750 mm y misma trama de enlace (placas UH en esquinas) para no romper la modulación ni el montaje. */
  AC.CANTOS_JM = { 180: 140, 220: 200, 260: 250 }; // canto total → canto de vigueta
  AC.placaMetalica = function (Lmm, Wmm, canto = 220, uso = 'forjado') {
    const hv = AC.CANTOS_JM[canto] || 200, v = AC.MONTANTES[hv], L = Lmm / 1000, W = Wmm / 1000;
    const nVig = Math.max(2, Math.ceil(L / 0.6) + 1), mVig = nVig * W * v.kg, mMarco = 2 * L * v.kg * 1.15;
    const tSup = uso === 'cubierta' ? 0.012 : 0.020, tInf = 0.012, rhoPB = 950, area = L * W;
    const mSup = area * tSup * rhoPB, mInf = area * tInf * rhoPB, mPET = area * (hv / 1000) * 20, mTorn = area * 0.35;
    const acero = mVig + mMarco + mTorn, pb = mSup + mInf;
    return { canto, hv, nVig, acero, pb, pet: mPET, total: acero + pb + mPET, kgM2: (acero + pb + mPET) / area, tSup, tInf, area,
      mezcla: { ACL: acero / (acero + pb + mPET), PB: pb / (acero + pb + mPET), PET: mPET / (acero + pb + mPET) } };
  };
  // comprobación de vigueta (biapoyada, luz W, separación 0,6 m) a flexión ELU y flecha L/300
  AC.compruebaVigueta = function (Wm, canto = 220, gk = 1.2, qk = 2.0) {
    const v = AC.MONTANTES[AC.CANTOS_JM[canto] || 200], q = (1.35 * gk + 1.5 * qk) * 0.6, qs = (gk + qk) * 0.6; // kN/m
    const M = q * Wm ** 2 / 8, Wel = v.I / (v.h / 20) * 1e3; // mm³ (I cm⁴ → mm⁴ /(h/2))
    const sigma = M * 1e6 / Wel, f = 5 * qs * (Wm * 1000) ** 4 / (384 * AC.E * v.I * 1e4);
    return { M, sigma, fyd: 280 / AC.GM, util: sigma / (280 / AC.GM), flecha: f, lim: Wm * 1000 / 300, ok: sigma <= 280 / AC.GM && f <= Wm * 1000 / 300 };
  };

  // viga HEB biapoyada: q kN/m ELU, qs servicio, luz L m
  AC.compruebaViga = function (perfil, L, q, qs) {
    const p = AC.HEB[perfil], MEd = q * L ** 2 / 8, MRd = p.Wpl * 1e3 * AC.FY / AC.GM / 1e6, f = 5 * qs * (L * 1000) ** 4 / (384 * AC.E * p.Iy * 1e4);
    return { perfil, MEd, MRd, util: MEd / MRd, flecha: f, lim: L * 1000 / 300, ok: MEd <= MRd && f <= L * 1000 / 300 };
  };
  // pilar HEB a compresión centrada con pandeo (curva c, eje débil): χ por EN 1993-1-1 6.3.1
  AC.compruebaPilar = function (perfil, N, L) {
    const p = AC.HEB[perfil], Ncr = Math.PI ** 2 * AC.E * p.Iz * 1e4 / (L * 1000) ** 2 / 1000; // kN
    const Npl = p.A * 100 * AC.FY / 1000, lam = Math.sqrt(Npl / Ncr), a = 0.49, phi = 0.5 * (1 + a * (lam - 0.2) + lam ** 2);
    const chi = Math.min(1, 1 / (phi + Math.sqrt(phi ** 2 - lam ** 2))), NbRd = chi * Npl / AC.GM;
    return { perfil, N, Ncr, lam, chi, NbRd, util: N / NbRd, ok: N <= NbRd };
  };
  AC.elegir = function (tipo, ...args) {
    const f = tipo === 'viga' ? AC.compruebaViga : AC.compruebaPilar;
    for (const k of Object.keys(AC.HEB)) { const r = f(k, ...args); if (r.ok) return r; }
    return f('HEB200', ...args);
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
