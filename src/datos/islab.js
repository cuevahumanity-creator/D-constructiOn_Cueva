/* i-Slab (CUEVA) · catálogo 2026.1 y cálculo orientativo, reimplementados a partir de
   i-Slab\web\js\nucleo\catalogo.js, calc.js, losa.js y secciones\sanitario\modelo.js (Manual Técnico EDRO v10, Manual de Montaje v19).
   Regla de i-Slab: «ninguna cifra sin fuente»; todo lo calculado es orientativo. Unidades: mm, kN, t salvo indicación. */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const I = CC.islab = {};

  I.FUENTE = 'i-Slab\\web\\js\\nucleo\\catalogo.js (CATALOGO_CUEVA 2026.1) · calc.js · losa.js';
  I.SISTEMA = { modulo: 1500, trama: 750, offsetTaladro: 100, taladroHA: 32, taladroAcero: 28, metrica: 'M24 8.8', parMontaje: 400, parEstructural: 800, flechaMontaje: '10 mm cada 6 m', voladizoMax: 1500, tolerancia: 2 };
  I.LARGOS = [1500, 3000, 4500, 6000, 7500, 9000];
  I.ANCHOS = [3000, 2250, 1500];
  I.FORMATOS = [['J1', 1500, 1500], ['J2', 3000, 1500], ['J4-225', 3000, 2250], ['J4', 3000, 3000], ['J6-150', 4500, 1500], ['J6-225', 4500, 2250], ['J6', 4500, 3000],
    ['J8-150', 6000, 1500], ['J8-225', 6000, 2250], ['J8', 6000, 3000], ['J10-150', 7500, 1500], ['J10-225', 7500, 2250], ['J10', 7500, 3000], ['J12-150', 9000, 1500], ['J12-225', 9000, 2250], ['J12', 9000, 3000]];
  I.TIPOLOGIAS = {
    M: { nombre: 'Maciza', desc: 'Canto constante.' },
    A: { nombre: 'Aligerada', desc: 'Retícula de nervios bajo losa superior continua; casetones de 1100 × 1100 abiertos por abajo; cara superior plana.' },
    N: { nombre: 'Nervada', desc: 'Bastidor de nervios con el campo abierto para entrevigado ligero (madera + tablero).' }
  };
  I.BANDA = 200; I.CAMPO = 1100;
  I.CANTOS = { forjado: [140, 180, 220, 260, 300], fachada: [120, 140, 160, 180, 220], infraestructura: [80, 140, 260] };
  I.MATERIAL = { nombre: 'HA-40/P/12/I · CEM I 42,5 R · 20 kg/m³ fibras metálicas', acero: 'B 500 S', recubrimiento: 15, densidad: 25, acabado: 'cara de molde lisa, superior fratasada', color: '#c9c3b8' };
  I.ARMADOS = { I: { barra: 'Ø10', uso: 'vivienda', mu: [13.2, 24.52, 35.6] }, II: { barra: 'Ø10/Ø12', uso: 'suelo radiante', mu: [15.83, 29.55, 43.17] }, III: { barra: 'Ø12', uso: 'oficinas', mu: [18.16, 33.68, 49.52] }, IV: { barra: 'Ø16', uso: 'gran luz (desde 220)', factor: 1.7 } };
  I.CARGAS = { vivienda: { g: 2, q: 2, arm: 'I' }, radiante: { g: 2, q: 3, arm: 'II' }, oficina: { g: 3, q: 3, arm: 'III' }, cubierta: { g: 1.5, q: 1, arm: 'I' }, comercial: { g: 2, q: 5, arm: 'III' } };
  I.ESBELTEZ = { M: [24, 30], A: [21.5, 27], N: [18, 22] };
  I.UNIONES = { UH1: [200, 200], UH2: [200, 400], UH3: [400, 400], UH4: [400, 400] }; // serie 20, S355 e = 10 mm galvanizado
  I.SANITARIO = { nivelacion: 100, placaCM: [740, 740, 140], chapaBase: 10, enano: 600, chapaCabeza: 10, holgura: 40, tuerca: 24, placaUH: 10, enanoMin: 300, enanoMax: 1200 };
  I.MONTAJE = ['Replanteo y dados', 'Forjado sanitario desde el origen y la escuadra de arranque', 'Cosido con placas a 400 N·m y pilares apuntalados', 'Vigas, apuntaladas cada 3 m desde vanos de 4,5 m', 'Forjado superior a 800 N·m y repaso de pilares hasta 800', 'Cubierta: apriete medio y estructural, retirada descendente de puntales y sellado'];
  I.SEGURIDAD = ['No sujetar la placa con las manos', 'No pasar bajo carga', 'Placa asegurada con al menos el apriete de seguridad', 'Huecos protegidos con los taladros previstos'];
  I.OBRAS = [
    { nombre: 'Piedrahita (Ávila)', datos: '29 piezas, 828 lecturas RFID, 5 camiones, 43,34 m³, 136 km; pieza #406 J8 (2,25) con 33 lecturas', fecha: '16–19/06/2026' },
    { nombre: 'Llar de Mar, Son Parc (Menorca)', datos: '16 viviendas, 3.000 m² de placas; cantera, planta y fábrica en la isla (licenciataria OADAC)', fecha: 'en curso' }
  ];
  I.PATENTE = 'ES 2 569 130 B1 (2014) · PCT ES2018070589 · ES2020070475';

  I.losaAligerada = (h) => h <= 140 ? h / 2 : h <= 220 ? 80 : h <= 260 ? 90 : 100;
  I.ejes = (D) => { const e = [0]; for (let v = 1500; v < D; v += 1500) e.push(v); e.push(D); return e; };
  // fracción de macizo por módulo de 1500 (A: bandas a canto completo + campo con losa superior)
  I.fraccion = function (tip, h) {
    if (tip === 'M') return 1;
    if (tip === 'N') return 1 - (I.CAMPO * I.CAMPO) / (1500 * 1500);
    const Am = 1500 * 1500, Ac = I.CAMPO * I.CAMPO, t = I.losaAligerada(h);
    return ((Am - Ac) * h + Ac * t) / (Am * h);
  };
  I.autopeso = (tip, h) => I.MATERIAL.densidad * h / 1000 * I.fraccion(tip, h); // kN/m²
  I.peso = (L, W, tip, h) => I.autopeso(tip, h) * (L / 1000) * (W / 1000) / 9.81; // t
  I.mu = function (arm, h) {
    if (arm === 'IV') return I.mu('III', h) * I.ARMADOS.IV.factor;
    const m = I.ARMADOS[arm].mu, k = (m[2] - m[0]) / 120; return m[0] + k * (h - 120);
  };
  I.qd = (tip, h, uso) => { const c = I.CARGAS[uso] || I.CARGAS.vivienda; return 1.35 * (I.autopeso(tip, h) + c.g) + 1.5 * c.q; };
  I.luzUni = function (tip, h, uso = 'vivienda', arm, continuo = false) {
    arm = arm || (I.CARGAS[uso] || I.CARGAS.vivienda).arm;
    const qd = I.qd(tip, h, uso), Lr = Math.sqrt((continuo ? 10 : 8) * I.mu(arm, h) / qd);
    const lam = I.ESBELTEZ[tip][continuo ? 1 : 0] * (arm === 'IV' ? 1.12 : 1), Le = lam * h / 1000;
    const L = Math.min(Lr, Le);
    return { L, Lmod: Math.floor(L / 0.75 + 1e-9) * 0.75, limita: Lr < Le ? 'resistencia' : 'deformación', Lr, Le, qd };
  };
  I.luzBi = function (tip, h, uso = 'vivienda') {
    const base = 3.0 * (h / 120) * (tip === 'M' ? 1.05 : 1);
    const f = Math.min(1.08, Math.sqrt(I.qd('A', 120, 'vivienda') / I.qd(tip, h, uso)));
    const L = Math.min(7.5, base * f); return { L, Lmod: Math.floor(L / 0.75 + 1e-9) * 0.75 };
  };
  // trama de enlace: puntos cada 750 sobre los ejes de módulo; taladros a ±100; tipo por número de taladros
  I.trama = function (L, W) {
    const pts = new Map(), add = (x, y) => pts.set(x + ',' + y, [x, y]);
    I.ejes(W).forEach(y => { for (let x = 0; x <= L + 1e-6; x += 750) add(x, y); });
    I.ejes(L).forEach(x => { for (let y = 0; y <= W + 1e-6; y += 750) add(x, y); });
    return [...pts.values()].map(([x, y]) => {
      const tal = [[-100, -100], [100, -100], [-100, 100], [100, 100]].map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a > 0 && a < L && b > 0 && b < W);
      return { x, y, taladros: tal, tipo: 'TP' + tal.length };
    }).filter(p => p.taladros.length);
  };
  I.pernos = function (h) {
    const r = (v, k) => Math.ceil(v / k) * k;
    const agarre = h + 28, pasante = r(h + 57, 20), varilla = r(agarre + 40 + 18, 10);
    return { agarre, cosido: h <= 220 ? `perno M24 × ${pasante}` : `varilla M24 × ${varilla} + 2 tuercas`, nivelacion: r(h + 190, 10), esparrago: h <= 220 ? r(h + 43, 10) : null, sobresale: 4 + 20 + 9 };
  };
  I.acopio = function (L, W, h) {
    const area = L * W / 1e6; let pila = Math.min(area <= 4.5 ? 6 : 4, Math.floor(1000 / (h + 50)));
    if (area >= 13.5) pila = Math.min(pila, Math.max(2, Math.floor((area <= 4.5 ? 6 : 4) * 140 / h)));
    return pila;
  };
  I.transporte = function (L, W, tip, h) {
    const t = I.peso(L, W, tip, h), porPeso = Math.floor(25 / t), filas = L <= 6600 ? 2 : 1;
    const plano = Math.min(porPeso, filas * I.acopio(L, W, h)), caballete = Math.min(porPeso, filas * 2 * Math.floor(900 / (h + 30)));
    return { t, porPeso, plano: Math.max(1, plano), caballete: Math.max(1, caballete), especial: W > 2550 };
  };
  I.rendimiento = (nPiezas, m2, nPernos) => { const min = nPiezas * 10 + m2 * 0.4 + nPernos * 4; return { min, h: min / 60, jornadas: min / 60 / 8 }; };
  I.designacion = (tip, fid, h, arm) => { const f = I.FORMATOS.find(x => x[0] === fid) || [fid, 0, 3000]; return `${tip}${fid.split('-')[0].slice(1)}${f[2] !== 3000 ? '(' + (f[2] / 1000).toLocaleString('es-ES') + ')' : ''}-HA-${h / 10}·${arm}`; };
  I.formato = (id) => { const f = I.FORMATOS.find(x => x[0] === id); return f ? { id, L: f[1], W: f[2] } : null; };
  // pila de cotas del forjado sanitario sobre dados (sanitario/modelo.js · alturas)
  I.alturasSanitario = function (h, enano = 600) {
    const S = I.SANITARIO, capas = [['Nivelación', S.nivelacion], ['Placa CM', S.placaCM[2]], ['Chapa base del enano', S.chapaBase], ['Enano metálico', enano], ['Chapa de cabeza', S.chapaCabeza], ['Holgura de nivelación', S.holgura], ['Tuerca + arandela', S.tuerca], ['Placa UH', S.placaUH]];
    let z = 0; const out = capas.map(([n, e]) => { const c = { n, e, z0: z, z1: z + e }; z += e; return c; });
    return { capas: out, caraInferior: z, caraSuperior: z + h, camara: z - S.nivelacion - S.placaCM[2] };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
