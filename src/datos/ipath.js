/* iPath (CUEVA · Eco-iPath) · infraestructura urbana modular y circular para exteriores y urbanismo.
   Fuentes (consulta 20-12-2026, leídas en el navegador, sin copiar material propietario):
     · Catálogo municipal iPath — https://oadac.github.io/catalogo-ipath-aytos/  (14 aplicaciones, series J, 8 fases)
     · Aspe Municipal OS v21 — https://oadac.github.io/ASPE/#servicios  (modelo material, pieza J2, actuaciones)
     · Prefabricador del Puerto (CUEVA, local, solo lectura): pieza bicomponente — plancha reciclada de 20 mm como base y
       molde perdido + losa de hormigón con fibra (≈8 cm peatonal, ≈22 cm rodado), 40 kg/m³ de fibra, cinco formatos.
   Las series J coinciden con los formatos i-Slab (CC.islab.FORMATOS): J1 1,5×1,5 · J2 3×1,5 · J4 3×3 · J6 4,5×3 · J8 6×3 · J10 7,5×3 m.
   Regla: cian = documentado (ev:'doc'); ámbar ◇ = hipótesis o derivado de la plataforma (ev:'hip'). */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const P = CC.ipath = {};

  P.NOMBRE = 'iPath';
  P.LEMA = 'El suelo que piensa. La ciudad que evoluciona.';
  P.MARCA = 'iPath · Eco-iPath by CUEVA';
  P.FUENTES = [
    { id: 'catalogo', txt: 'Catálogo municipal iPath · oadac.github.io/catalogo-ipath-aytos · consulta 20-12-2026' },
    { id: 'aspe', txt: 'Aspe Municipal OS v21 (LIFE R-Mob TraceLoop) · oadac.github.io/ASPE · consulta 20-12-2026' },
    { id: 'prefab', txt: 'Prefabricador · mundo del Puerto SCWC (CUEVA), guion y pieza bicomponente' }
  ];

  // Pieza bicomponente: base de plancha reciclada (PLASTICPeople) que es a la vez molde perdido y matriz de fabricación,
  // con losa de hormigón HA350 con fibra metálica de neumático reciclado. mm.
  P.PIEZA = {
    base: { espesor: 20, material: 'plancha reciclada PLASTICPeople (base y molde perdido)', ev: 'doc' },
    losa: { peatonal: 80, rodado: 220, hormigon: 'HA350', fibra: 'fibra metálica de neumático reciclado', fibraKgM3: 40, ev: 'doc' },
    etiqueta: 'RFID embebida por plancha · identidad + DPP + POI',
    montaje: 'Montaje seco y verificable · sustitución por tramos',
    ev: 'doc'
  };

  // Modelo material por m² (Aspe, base de proyecto)
  P.MODELO_M2 = { plasticoKg: 25, ha350M3: 0.08, fibraKg: 3.2, masaKg: 225, ev: 'doc' };

  // Formatos J (m). Área de J2 documentada en Aspe (4,5 m², 112,5 kg plástico, 0,36 m³, 14,4 kg fibra, 1.012,5 kg).
  P.FORMATOS = [
    { id: 'J1', l: 1.5, a: 1.5 }, { id: 'J2', l: 3, a: 1.5 }, { id: 'J4', l: 3, a: 3 },
    { id: 'J6', l: 4.5, a: 3 }, { id: 'J8', l: 6, a: 3 }, { id: 'J10', l: 7.5, a: 3 }
  ].map(f => {
    const s = f.l * f.a, M = P.MODELO_M2;
    return Object.assign(f, { m2: s, plasticoKg: s * M.plasticoKg, ha350M3: s * M.ha350M3, fibraKg: s * M.fibraKg, masaKg: s * M.masaKg, ev: f.id === 'J2' ? 'doc' : 'hip' });
  });

  // Aplicaciones del catálogo municipal (14) con sus series J
  P.APLICACIONES = [
    { n: 1, nombre: 'Aceras y recorridos', grupo: 'Espacio público', series: 'J1 · J2 · J4', icono: '═' },
    { n: 2, nombre: 'Plazas y espacios cívicos', grupo: 'Espacio público', series: 'J4 · J6 · J8', icono: '▦' },
    { n: 3, nombre: 'Carriles bici', grupo: 'Movilidad', series: 'J2 · J6 · J8', icono: '↝' },
    { n: 4, nombre: 'Pasos y cruces seguros', grupo: 'Movilidad', series: 'J1 · J2 · J4', icono: '◎' },
    { n: 5, nombre: 'Parkings urbanos y modulares', grupo: 'Actividad', series: 'J6 · J8 · J10', icono: 'P' },
    { n: 6, nombre: 'Paradas e intercambiadores', grupo: 'Movilidad', series: 'J4 · J6 · J8', icono: '⇄' },
    { n: 7, nombre: 'Parques y zonas verdes', grupo: 'Espacio público', series: 'J1 · J2 · J4', icono: '❀' },
    { n: 8, nombre: 'Redes, servicios y registros', grupo: 'Servicios', series: 'J2 · J4 · J6', icono: '⌗' },
    { n: 9, nombre: 'Urbanismo temporal', grupo: 'Actividad', series: 'J1 · J2 · J4', icono: '↻' },
    { n: 10, nombre: 'Zonas industriales y logísticas', grupo: 'Actividad', series: 'J6 · J8 · J10', icono: '▰' },
    { n: 11, nombre: 'Vivienda pública modular', grupo: 'Edificación', series: 'Sistema CUEVA', icono: '⌂' },
    { n: 12, nombre: 'Colegios y centros educativos', grupo: 'Edificación', series: 'Sistema CUEVA', icono: '✎' },
    { n: 13, nombre: 'Edificios municipales y cívicos', grupo: 'Edificación', series: 'Sistema CUEVA', icono: '▣' },
    { n: 14, nombre: 'Equipamientos sanitarios y cuidados', grupo: 'Edificación', series: 'Sistema CUEVA', icono: '✚' }
  ];
  P.TRANSVERSALES = ['Drenaje y resiliencia', 'Accesibilidad universal', 'Montaje rápido y verificable'];
  P.FASES = ['Diagnóstico', 'Diseño', 'Fabricación', 'Logística', 'Instalación', 'Operación', 'Reconfiguración', 'Segundo uso'];
  P.CICLO = ['Diseñar · formato, textura y función', 'Instalar · montaje seco y verificable', 'Gestionar · ubicación, estado e histórico', 'Recuperar · reutilizar, reconfigurar o reciclar'];

  // Demostrador municipal de Aspe (LIFE R-Mob TraceLoop): familias y superficie de diseño
  P.ASPE = {
    superficie: 1079, plasticoKg: 26975, ha350M3: 86.32, fibraKg: 3452.8, masaKg: 242775, lectores: 31,
    familias: [
      { id: 'A1–A5', nombre: 'Acceso urbano controlado', m2: 120, nota: '5 nodos · antena y sensores · distintivos revocables' },
      { id: 'P1–P6', nombre: 'Paso elevado inteligente', m2: 234, nota: '6 pasos · LED y presencia sincronizados' },
      { id: 'J2', nombre: 'Aceras J2', m2: 225, nota: '2 × 75 × 1,5 m · 50 módulos nominales' },
      { id: 'M1', nombre: 'Entorno multifuncional Pumptrack', m2: 500, nota: '≤500 m² · plataforma perimetral · 4 modos' },
      { id: 'MANC-R', nombre: 'Mobiliario circular', m2: 0, nota: 'familias derivadas de placa PLASTICPeople' },
      { id: 'CABKA', nombre: 'Palet circular trazable', m2: 0, nota: 'packaging · fase producto' }
    ],
    ev: 'doc'
  };

  // Para exteriores de la vivienda CC (derivado de la plataforma ◇): perímetro transitable de obra y urbanización de parcela.
  // anchoPerimetro: anillo de J2 alrededor de la huella, por donde circulan los robots de montaje y después queda o se recupera.
  P.EXTERIORES = [
    { id: 'anillo', nombre: 'Anillo perimetral de obra (J2)', uso: 'pista de robots durante el montaje; se desmonta y vuelve a stock o queda como acera', ev: 'hip' },
    { id: 'acceso', nombre: 'Acceso rodado (J8, canto 22 cm)', uso: 'entrada de camión y grúa a la parcela', ev: 'hip' },
    { id: 'terraza', nombre: 'Terraza y senda (J1 · J2)', uso: 'exterior de la vivienda, drenante y reparable', ev: 'hip' },
    { id: 'aparcamiento', nombre: 'Plaza de aparcamiento (J6)', uso: 'rodado con registro', ev: 'hip' }
  ];

  // Anillo iPath adaptado a la planta baja (◇ propuesta): huella = unión de las placas i-Slab del forjado inferior; anillo de 1,5 m
  // de ancho a 0,75 m de la fachada, sobre una malla de 0,75 m (la trama i-Slab). Se cubre con J2 (3 × 1,5), J1 (1,5 × 1,5) y piezas
  // de ajuste de 0,75 m donde la geometría no deja otra. Devuelve también el recorrido ordenado del anillo (para los robots).
  P.anilloPB = function (piezas, o = {}) {
    const C = 0.75, sep = o.sep != null ? o.sep : 1, anchoC = o.ancho != null ? o.ancho : 2; // celdas: holgura 0,75 m, ancho 1,5 m
    const pl = piezas.filter(p => p.fam === 'islab' && p.placa && (p.nivel || 0) === 0 && (p.fase || 0) === 0 && !p.forjado && !p.cubiertaPlaca && !p.oculto);
    if (!pl.length) return null;
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; pl.forEach(p => { x0 = Math.min(x0, p.x - p.sx / 2); x1 = Math.max(x1, p.x + p.sx / 2); z0 = Math.min(z0, p.z - p.sz / 2); z1 = Math.max(z1, p.z + p.sz / 2); });
    const m = sep + anchoC + 2, ox = x0 - m * C, oz = z0 - m * C, nx = Math.round((x1 - x0) / C) + 2 * m, nz = Math.round((z1 - z0) / C) + 2 * m;
    const F = new Uint8Array(nx * nz), id = (i, j) => j * nx + i, cx = (i) => ox + (i + 0.5) * C, cz = (j) => oz + (j + 0.5) * C;
    pl.forEach(p => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = cx(i), z = cz(j); if (x > p.x - p.sx / 2 && x < p.x + p.sx / 2 && z > p.z - p.sz / 2 && z < p.z + p.sz / 2) F[id(i, j)] = 1; } });
    const dilata = (A, k) => { const B = new Uint8Array(nx * nz); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (!A[id(i, j)]) continue; for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) { const ii = i + a, jj = j + b; if (ii >= 0 && jj >= 0 && ii < nx && jj < nz) B[id(ii, jj)] = 1; } } return B; };
    const D1 = dilata(F, sep), D2 = dilata(F, sep + anchoC), R = new Uint8Array(nx * nz); for (let k = 0; k < R.length; k++) R[k] = D2[k] && !D1[k] ? 1 : 0;
    // teselado voraz: J2 (4 × 2 celdas, en las dos orientaciones), J1 (2 × 2) y ajuste (2 × 1, 1 × 2, 1 × 1)
    const usado = new Uint8Array(nx * nz), out = [], cabe = (i, j, w, h) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) { const ii = i + a, jj = j + b; if (ii >= nx || jj >= nz || !R[id(ii, jj)] || usado[id(ii, jj)]) return false; } return true; };
    const pon = (i, j, w, h, f) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) usado[id(i + a, j + b)] = 1; out.push({ x: ox + (i + w / 2) * C, z: oz + (j + h / 2) * C, l: w * C - 0.02, a: h * C - 0.02, rot: 0, f }); };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (!R[id(i, j)] || usado[id(i, j)]) continue;
      if (cabe(i, j, 4, 2)) pon(i, j, 4, 2, 'J2'); else if (cabe(i, j, 2, 4)) pon(i, j, 2, 4, 'J2'); else if (cabe(i, j, 2, 2)) pon(i, j, 2, 2, 'J1'); else if (cabe(i, j, 2, 1)) pon(i, j, 2, 1, 'ajuste'); else if (cabe(i, j, 1, 2)) pon(i, j, 1, 2, 'ajuste'); else pon(i, j, 1, 1, 'ajuste'); }
    // recorrido: celdas del anillo ordenadas por ángulo alrededor del centro de la huella (vale para plantas en L, U o rectangulares)
    const xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, cel = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (R[id(i, j)]) cel.push({ x: cx(i), z: cz(j), ang: Math.atan2(cz(j) - zc, cx(i) - xc) });
    cel.sort((a, b) => a.ang - b.ang);
    const n = out.length, area = out.reduce((s2, q) => s2 + (q.l + 0.02) * (q.a + 0.02), 0);
    return { piezas: out, celdas: cel, huella: { x0, x1, z0, z1 }, m2: area, n, cuenta: out.reduce((c, q) => (c[q.f] = (c[q.f] || 0) + 1, c), {}) };
  };

  // Masa y plástico de un recorrido de ancho a (m) y largo L (m) ◇ (con el modelo material de Aspe)
  P.tramo = (L, a) => { const s = L * a, M = P.MODELO_M2; return { m2: s, piezasJ2: Math.ceil(s / 4.5), plasticoKg: s * M.plasticoKg, masaKg: s * M.masaKg, ha350M3: s * M.ha350M3 }; };
})(typeof window !== 'undefined' ? window : globalThis);
