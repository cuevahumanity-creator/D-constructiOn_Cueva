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

  // Masa y plástico de un recorrido de ancho a (m) y largo L (m) ◇ (con el modelo material de Aspe)
  P.tramo = (L, a) => { const s = L * a, M = P.MODELO_M2; return { m2: s, piezasJ2: Math.ceil(s / 4.5), plasticoKg: s * M.plasticoKg, masaKg: s * M.masaKg, ha350M3: s * M.ha350M3 }; };
})(typeof window !== 'undefined' ? window : globalThis);
