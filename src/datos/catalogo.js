/* Catálogo integral de la plataforma Casa Circular iSLAB · versión CC 3.0
   Regla de la casa (heredada de CUEVA × PLAEX): cada cifra lleva su evidencia.
     doc = documentado en las fuentes locales del proyecto (cita en `fuente`)
     val = transcrito, a validar con el fabricante
     ref = referencia genérica de literatura (ICE v3, CTE, EN…), sustituir por EPD/ficha del fabricante
     sim = ◇ hipótesis de laboratorio o valor simulado
   Ninguna cifra acredita aptitud, conformidad ni comercialización. */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const D = CC.datos = {};

  D.EV = { doc: 'documentado', val: 'a validar', ref: 'referencia genérica', sim: '◇ hipótesis' };

  D.FUENTES = {
    PX: { nombre: 'Plataforma CUEVA × PLAEX', ruta: 'Escritorio\\Plaex\\plataforma (js/core.js, core2.js, core4.js)', estado: 'local' },
    J: { nombre: 'CUEVA serie J · serie-j 1.0.0', ruta: 'Plaex\\plataforma\\js\\core2.js · líneas 11–22', estado: 'local' },
    SIM: { nombre: 'Gemelo Menorca Hub · maquinaria iSLAB', ruta: 'CUEVA_TWINGENERATOR-SUITE\\CUEVA_SUITE\\js\\maquinaria\\islab.js', estado: 'local' },
    PB: { nombre: 'PlasticPeople · Plastic Board (modelo local)', ruta: 'Plaex\\plataforma\\js\\core2.js · líneas 38–46', estado: 'local · ficha AIJU 0089659-1 pendiente' },
    CC2: { nombre: 'Casa Circular · Evolución Astra-02', ruta: '09 Casa Circular iSLAB\\evolucion-astra-02', estado: 'local' },
    CAD: { nombre: 'Pinza doble cilindro (SolidCraft, 24 operaciones)', ruta: 'Plaex\\plataforma\\assets\\cad\\manifiesto.json', estado: 'local' },
    HUB: { nombre: 'Cueva Hub · gemelo de vivienda', ruta: 'CUEVA\\Despliegue\\01-Obra-y-vivienda\\cueva-neurona\\hub', estado: 'local' },
    NEU: { nombre: 'Neuronas CUEVA v07', ruta: 'Escritorio\\Neuronas_CUEVA\\output\\neuronas_v7', estado: 'local' },
    GLEC: { nombre: 'Puerto SCWC · huella de transporte (GLEC v3.2)', ruta: 'Puerto_SCWC\\datos\\huella.json', estado: 'local' },
    ICE: { nombre: 'ICE Database v3.0 (Univ. Bath) · órdenes de magnitud', ruta: 'literatura', estado: 'genérica' },
    CTE: { nombre: 'CTE DB-HE 2019 · DB-SE-AE · DB-SI · DB-HR', ruta: 'literatura normativa (comprobar versión vigente)', estado: 'genérica' },
    LAB: { nombre: 'Desarrollo Casa Circular (piezas especiales)', ruta: 'esta plataforma', estado: 'concepto' },
    IND: { nombre: 'INDRESMAT SL · KLIMA-PUR (klima-pur.eu, indresmat.com) y base de datos del Passive House Institute (componente 2442wi04)', ruta: 'https://database.passivehouse.com/es/components/details/window/indresmat-sl-klima-pur-2442wi04', estado: 'web consultada 2026-12-19' },
    NANCA: { nombre: 'Generador Nanca · CUEVA (modelos Basic, Line, Natura, My Way y colecciones)', ruta: 'CUEVA\\Generador de Modelos Cliente\\Origen generador\\generador-nanca\\core', estado: 'local' },
    DCON: { nombre: 'D-constructiOn · propuesta de rama CUEVA (RCD, plástico y palas de aerogenerador)', ruta: 'esta plataforma · src/datos/dcon.js', estado: 'hipótesis de proyecto ◇' },
    ISLAB: { nombre: 'i-Slab · catálogo CUEVA 2026.1 (EDRO v10 / montaje v19)', ruta: '09 Casa Circular iSLAB\\i-Slab\\web\\js\\nucleo\\catalogo.js · calc.js', estado: 'local' }
  };

  /* ---------- Materiales ----------
     rho kg/m³ · lambda W/mK · mu (-) · alfa 1/K · E GPa corto plazo · kCreep (E diferido = E·kCreep) · Hc MJ/kg
     ef: kgCO2e/kg A1-A3 · efV: virgen equivalente (para el módulo D) · rec: contenido reciclado · fin: tasa de reciclado al final
     euro: clase de reacción al fuego esperable sin tratamiento · eur: €/kg orientativo */
  D.MAT = {
    HA: { nombre: 'Hormigón armado prefabricado (iSLAB)', rho: 2500, lambda: 2.3, mu: 80, alfa: 10e-6, E: 33, kCreep: 0.4, Hc: 0, ef: 0.11, efV: 0.11, rec: 0.05, fin: 0.9, euro: 'A1', eur: 0.12, color: '#9aa0ab',
      ev: { rho: 'ref', ef: 'doc', lambda: 'ref' }, nota: 'Factor 0,11 kgCO₂e/kg de passport.js (Cueva Hub). Placa J.10 de fábrica: HA-35/B/16/XC2, CEM III/A 351 kg/m³, a/c 0,433 (islab.js).' },
    PXC: { nombre: 'PLAEX-crete (bloque)', rho: 1677, lambda: 0.83, mu: 2000, alfa: 50e-6, E: 1.76, kCreep: 0.5, Hc: 20, fck: 18.1, ef: 0.35, efV: 0.35, desviado: 36 / 22.7, rec: 0.9, fin: 0.85, euro: 'por ensayar', eur: 1.6, color: '#29BC29',
      ev: { rho: 'doc', lambda: 'doc', E: 'doc', fck: 'doc', ef: 'sim', desviado: 'doc', mu: 'sim', alfa: 'sim', Hc: 'sim', rec: 'val' }, nota: 'fc 18,1 MPa, ρ 1677, E 1,76 GPa, k 0,83, absorción 0,32 (core2.js, documentado). Los 18 kg (A1) y 36 kg (A2) de la plataforma PLAEX son CO₂ DESVIADO, no emisión incorporada: aquí se muestran aparte. La emisión A1-A3 de 0,35 kgCO₂e/kg es una hipótesis ◇ (recogida, triturado, mezcla y prensado en caliente) hasta disponer de EPD. «>90 % reciclado» en el DPP PLAEX. Composición pendiente.' },
    PB: { nombre: 'Plastic Board (plástico reciclado)', rho: 950, lambda: 0.40, mu: 100000, alfa: 140e-6, E: 0.9, kCreep: 0.33, Hc: 43, fy: 12, ef: 0.45, efV: 1.9, rec: 1.0, fin: 0.9, euro: 'E (sin ignifugar)', eur: 2.4, color: '#E8894A',
      ev: { rho: 'doc', lambda: 'ref', mu: 'ref', alfa: 'ref', E: 'ref', Hc: 'ref', ef: 'ref', euro: 'sim' }, nota: 'Masa superficial 5,7/11,4/19 kg/m² para 6/12/20 mm (core2.js) ⇒ ρ ≈ 950. Resto: poliolefina reciclada típica. Ficha AIJU 0089659-1 y Projects FEB26 pendientes.' },
    TPE: { nombre: 'Elastómero termoplástico', rho: 1100, lambda: 0.2, mu: 30000, alfa: 180e-6, E: 0.01, Hc: 38, ef: 2.6, efV: 2.6, rec: 0.3, fin: 0.5, euro: 'E', eur: 4, color: '#3d5150', ev: { ef: 'ref' } },
    GFP: { nombre: 'Polipropileno reciclado reforzado con vidrio', rho: 1200, lambda: 0.25, mu: 10000, alfa: 40e-6, E: 5, kCreep: 0.5, Hc: 30, ef: 1.1, efV: 2.2, rec: 0.6, fin: 0.7, euro: 'E', eur: 3.5, color: '#d65b2b', ev: { ef: 'ref' } },
    PET: { nombre: 'Fibra de PET reciclado (aislamiento)', rho: 20, lambda: 0.037, mu: 1.5, alfa: 0, E: 0, Hc: 23, ef: 1.6, efV: 2.7, rec: 0.85, fin: 0.6, euro: 'B-s2,d0 (con tratamiento)', eur: 4.5, color: '#f2e6a8', ev: { lambda: 'ref', ef: 'ref', euro: 'sim' } },
    EPS: { nombre: 'EPS reciclado grafitado', rho: 18, lambda: 0.032, mu: 40, alfa: 70e-6, E: 0.005, Hc: 40, ef: 2.5, efV: 3.3, rec: 0.3, fin: 0.4, euro: 'E', eur: 3.2, color: '#c9cdd2', ev: { lambda: 'ref', ef: 'ref' } },
    HDPE: { nombre: 'HDPE reciclado (perfiles y rastreles)', rho: 950, lambda: 0.40, mu: 100000, alfa: 150e-6, E: 0.9, kCreep: 0.33, Hc: 43, ef: 0.5, efV: 1.9, rec: 1.0, fin: 0.9, euro: 'E', eur: 2.2, color: '#5d6f78', ev: { ef: 'ref' } },
    PVC: { nombre: 'PVC reciclado (carpintería)', rho: 1400, lambda: 0.17, mu: 50000, alfa: 70e-6, E: 3, Hc: 18, ef: 1.0, efV: 2.4, rec: 0.5, fin: 0.8, euro: 'B-s3,d0', eur: 3, color: '#e9eef2', ev: { ef: 'ref' } },
    VID: { nombre: 'Vidrio (triple, bajo emisivo)', rho: 2500, lambda: 1.0, mu: 1e7, alfa: 9e-6, E: 70, Hc: 0, ef: 1.4, efV: 1.4, rec: 0.2, fin: 0.3, euro: 'A1', eur: 2.5, color: '#9fd3e6', ev: { ef: 'ref' } },
    LDPE: { nombre: 'Membrana PE/PA de difusión variable', rho: 920, lambda: 0.33, mu: 50000, alfa: 200e-6, E: 0.2, Hc: 43, ef: 2.1, efV: 2.1, rec: 0, fin: 0.3, euro: 'E', eur: 5, color: '#7aa6b8', ev: { ef: 'ref' } },
    PP: { nombre: 'PP / PEX (instalaciones)', rho: 910, lambda: 0.22, mu: 10000, alfa: 150e-6, E: 1.3, Hc: 44, ef: 2.0, efV: 2.0, rec: 0.2, fin: 0.4, euro: 'E', eur: 6, color: '#4a8fd4', ev: { ef: 'ref' } },
    AC: { nombre: 'Acero (varilla, anclajes)', rho: 7850, lambda: 50, mu: 1e7, alfa: 12e-6, E: 210, Hc: 0, ef: 1.55, efV: 1.55, rec: 0.6, fin: 0.95, euro: 'A1', eur: 1.8, color: '#6f7a86', ev: { ef: 'ref' } },
    ACE: { nombre: 'Acero laminado S275 (HEB)', rho: 7850, lambda: 50, mu: 1e7, alfa: 12e-6, E: 210, Hc: 0, ef: 1.55, efV: 1.55, rec: 0.6, fin: 0.95, euro: 'A1', eur: 1.6, color: '#5f6b78', ev: { ef: 'ref' }, nota: 'ICE v3 perfil laminado (media mundial). Con acero de horno eléctrico (EAF) puede bajar a 0,5–0,8: sustituir por la EPD del suministrador.' },
    ACL: { nombre: 'Acero galvanizado conformado en frío (steel frame)', rho: 7850, lambda: 50, mu: 1e7, alfa: 12e-6, E: 210, Hc: 0, ef: 2.6, efV: 2.6, rec: 0.35, fin: 0.95, euro: 'A1', eur: 2.2, color: '#9aa3ad', ev: { ef: 'ref' }, nota: 'ICE v3 chapa galvanizada (orden de magnitud). Montantes C y canales U S280GD + Z275.' },
    MAD: { nombre: 'Madera contralaminada CLT (abeto C24)', rho: 470, lambda: 0.13, mu: 50, alfa: 5e-6, E: 11, kCreep: 0.6, Hc: 18, ef: 0.20, efV: 0.20, biog: 1.6, rec: 0, fin: 0.6, euro: 'D-s2,d0', eur: 1.4, color: '#c9a56b', ev: { rho: 'ref', lambda: 'ref', ef: 'ref', biog: 'ref' }, nota: 'Factor fósil A1–A3 de EPD típicas de CLT europeo (orden de magnitud). El carbono biogénico almacenado (≈ 1,6 kgCO₂/kg) se informa aparte (EN 16485) y no se resta del total.' },
    GLU: { nombre: 'Madera laminada GL24h (pilares y vigas)', rho: 420, lambda: 0.13, mu: 50, alfa: 5e-6, E: 11.5, kCreep: 0.6, Hc: 18, ef: 0.19, efV: 0.19, biog: 1.6, rec: 0, fin: 0.6, euro: 'D-s2,d0', eur: 1.6, color: '#b8894f', ev: { ef: 'ref', biog: 'ref' }, nota: 'EN 14080. Carbono biogénico informado aparte.' },
    C24: { nombre: 'Madera aserrada C24 (montantes)', rho: 420, lambda: 0.13, mu: 50, alfa: 5e-6, E: 11, Hc: 18, ef: 0.11, efV: 0.11, biog: 1.6, rec: 0, fin: 0.6, euro: 'D-s2,d0', eur: 0.9, color: '#d2b17a', ev: { ef: 'ref', biog: 'ref' } },
    BPU: { nombre: 'Bio-poliuretano de alta densidad (KLIMA-PUR)', rho: 480, lambda: 0.073, mu: 60, alfa: 60e-6, E: 0.6, Hc: 25, ef: 2.0, efV: 3.5, rec: 0, fin: 0.3, euro: 'no publicada', eur: 6, color: '#e8e2d6', ev: { rho: 'doc', lambda: 'doc', ef: 'sim' }, nota: 'Densidad 470–490 kg/m³ (ficha Passive House) o 550 kg/m³ (web klima-pur.eu): las fuentes no coinciden. λ 0,073 W/mK documentada. Base biológica 60–70 % (declaración, sin indicar a qué material se refiere). Factor de emisión sin EPD: hipótesis.' },
    GFR: { nombre: 'GFRP de pala de aerogenerador recuperada (segmento)', rho: 1900, lambda: 0.35, mu: 10000, alfa: 12e-6, E: 25, kCreep: 0.7, Hc: 12, ef: 0.12, efV: 2.5, rec: 1.0, fin: 0.3, euro: 'por ensayar', eur: 0.8, color: '#d9d4c7', ev: { rho: 'ref', ef: 'sim', E: 'sim' }, nota: 'Laminado de fibra de vidrio y resina (epoxi o poliéster) de pala desmantelada. Masa por metro de perfil = área maciza de la sección hueca (≈32 % ◇). EF solo de corte y acondicionamiento ◇; resistencia por ensayo de cada lote.' },
    GFT: { nombre: 'GFRP de pala triturado (fibra y carga)', rho: 1350, lambda: 0.3, mu: 5000, alfa: 20e-6, E: 0, Hc: 12, ef: 0.25, efV: 2.5, rec: 1.0, fin: 0.2, euro: 'por ensayar', eur: 0.3, color: '#cfc6e8', ev: { ef: 'sim' }, nota: 'Trituración mecánica (0,1–0,4 kgCO₂e/kg en la literatura ◇). Uso como fibra o árido ligero en fracción baja ◇.' },
    CEL: { nombre: 'Polímero celular reciclado (casetes)', rho: 160, lambda: 0.045, mu: 200, alfa: 80e-6, E: 0.2, kCreep: 0.4, Hc: 35, ef: 1.4, efV: 2.5, rec: 0.7, fin: 0.7, euro: 'por ensayar', eur: 4, color: '#e1d7bc', ev: { rho: 'sim', ef: 'sim', lambda: 'sim' } }
  };

  /* ---------- Componentes ----------
     familia: islab | plaex | pboard | lab | envolvente | carpinteria | instalacion | util
     dims mm [largo, ancho, alto] · masa kg con ev · mat (clave de D.MAT) */
  const J = (id, L, W, t, extra) => ({ id, familia: 'islab', nombre: 'Placa ' + id, marca: 'CUEVA · serie J', rev: 'serie-j 1.0.0 · nominal', fuente: 'J', dims: [L, W, 180], mat: 'HA',
    masa: +(t * 1000).toFixed(0), ev: { dims: 'doc', masa: 'doc', canto: 'sim' }, ifc: 'IfcSlab',
    rol: `Módulo de ${L / 750} × ${W / 750} pasos de 750 mm. Fija cota cero, ejes y crecimiento. Peso con tipología A-180 (fracción 0,7012 · 25 kN/m³).`,
    interfaz: 'Cara superior ↔ junta de asiento J-01. Taladros, insertos y armado no prescritos.',
    reparacion: 'Descargar y revisar con el responsable estructural antes de intervenir.', montaje: 'grua', automontaje: false, ...extra });

  D.COMP = [
    J('J1', 1500, 1500, 0.72), J('J2', 3000, 1500, 1.45), J('J4-225', 3000, 2250, 2.17), J('J4', 3000, 3000, 2.90),
    J('J6-150', 4500, 1500, 2.17), J('J6-225', 4500, 2250, 3.26), J('J6', 4500, 3000, 4.34),
    J('J8-150', 6000, 1500, 2.90), J('J8-225', 6000, 2250, 4.34), J('J8', 6000, 3000, 5.79),
    J('J10-150', 7500, 1500, 3.62), J('J10-225', 7500, 2250, 5.43, { nota: 'La J.10 de fábrica mide 7.480 × 2.250 × 300 en el gemelo de Menorca. Los 20 mm de diferencia con el nominal siguen sin explicar: se conservan ambas cifras.' }), J('J10', 7500, 3000, 7.24),
    J('J12-150', 9000, 1500, 4.34, { nota: 'Serie J12 pendiente de validación técnica.' }), J('J12-225', 9000, 2250, 6.51), J('J12', 9000, 3000, 8.69),

    { id: 'A1', familia: 'plaex', nombre: 'Brick A1', marca: 'PLAEX · Brick&Panel', rev: 'catálogo 2026 citado', fuente: 'PX', dims: [406.4, 203.2, 101.6], mat: 'PXC', masa: 11.3, co2Pieza: 18, co2Tipo: 'desviado', nucleos: 2,
      ev: { dims: 'doc', masa: 'doc', co2Pieza: 'val' }, ifc: 'IfcBuildingElementProxy', montaje: 'robot', automontaje: true,
      rol: 'Bloque base de 16 × 8 × 4 pulgadas, dos núcleos Ø3,5" sobre paso de 203,2 mm, orejetas en cola de milano y collarín.',
      interfaz: 'Carril R-01 ↔ bloque ↔ bloque (cola de milano + collarín) ↔ clip de piel.', reparacion: 'No extraer bajo carga. Descargar la hilada superior, retirar por el núcleo, revisar collarín.' },
    { id: 'A2', familia: 'plaex', nombre: 'Brick A2', marca: 'PLAEX · Brick&Panel', rev: 'catálogo 2026 citado', fuente: 'PX', dims: [406.4, 203.2, 203.2], mat: 'PXC', masa: 22.7, co2Pieza: 36, nucleos: 2,
      ev: { dims: 'doc', masa: 'val', co2Pieza: 'doc' }, ifc: 'IfcBuildingElementProxy', montaje: 'robot', automontaje: true,
      rol: 'Doble altura (8"). Hilada estándar de los muros portantes PLAEX.', interfaz: 'Igual que A1; la pinza manipula 22,7 + 9,9 = 32,6 kg (R-COL 35 kg).', reparacion: 'Reevaluar manipulación y altura libre. Mantener segregado de A1.' },
    { id: 'A2D', familia: 'plaex', nombre: 'Brick A2D (canal)', marca: 'PLAEX · Brick&Panel', rev: 'interpretación local', fuente: 'PX', dims: [406.4, 203.2, 203.2], mat: 'PXC', masa: 21.5, co2Pieza: 34, nucleos: 2,
      ev: { dims: 'val', masa: 'val' }, ifc: 'IfcBuildingElementProxy', montaje: 'robot', automontaje: true,
      rol: 'Hilada con canal horizontal para instalaciones (a validar).', interfaz: 'Canal ↔ registro técnico T-01.', reparacion: 'Aislar instalaciones antes de manipular.' },
    { id: 'C1', familia: 'plaex', nombre: 'Brick C1 (medio)', marca: 'PLAEX · Brick&Panel', rev: 'lectura 2026', fuente: 'PX', dims: [203.2, 203.2, 101.6], mat: 'PXC', masa: 5.7, nucleos: 1,
      ev: { dims: 'val', masa: 'val' }, ifc: 'IfcBuildingElementProxy', montaje: 'robot', automontaje: true,
      rol: 'Medio bloque de cierre de hilada. El catálogo dice 4×4×4"; se modela 8×8×4" (a validar).', interfaz: 'Extremo de paño ↔ retorno E-01.', reparacion: 'Igual que A1.' },
    { id: 'C2', familia: 'plaex', nombre: 'PLAEX Cube C2', marca: 'PLAEX · Brick&Panel', rev: 'lectura 2026', fuente: 'PX', dims: [203.2, 203.2, 203.2], mat: 'PXC', masa: 11.3, nucleos: 1, ev: { dims: 'val', masa: 'val' }, ifc: 'IfcBuildingElementProxy', montaje: 'robot', automontaje: true, rol: 'Medio bloque de 8" de extremo.', interfaz: 'Extremo de paño.', reparacion: 'Igual que A2.' },
    { id: 'RC1', familia: 'plaex', nombre: 'Retorno RC1', marca: 'PLAEX · Brick&Panel', rev: 'interpretación', fuente: 'PX', dims: [203.2, 203.2, 101.6], mat: 'PXC', masa: 5.9, nucleos: 1, ev: { dims: 'val', masa: 'val' }, ifc: 'IfcBuildingElementProxy', montaje: 'robot', automontaje: true, rol: 'Pieza de esquina o encuentro (interpretación).', interfaz: 'Encuentro en L/T.', reparacion: 'Separar los dos paños estabilizados.' },
    { id: 'DIN', familia: 'plaex', nombre: 'Kit de dintel', marca: 'PLAEX · Brick&Panel', rev: 'catálogo 2026 citado', fuente: 'PX', dims: [1219.2, 203.2, 203.2], mat: 'PXC', masa: 27, ev: { masa: 'val', dims: 'sim' }, ifc: 'IfcBeam', montaje: 'grua', automontaje: true, eurPieza: 350,
      rol: 'Dintel sobre hueco (9 kg por cada 4 celdas en la plataforma PLAEX; 350 $ el kit).', interfaz: 'Apoyo ≥ 1 celda a cada lado del hueco.', reparacion: 'Apuntalar el hueco antes de retirar.' },
    { id: 'VAR', familia: 'plaex', nombre: 'Varilla roscada + PLAEX Anchor', marca: 'PLAEX · Brick&Panel', rev: 'catálogo 2026 citado', fuente: 'PX', dims: [2800, 16, 16], mat: 'AC', masa: 2.4, ev: { masa: 'val', dims: 'sim' }, ifc: 'IfcMechanicalFastener', montaje: 'manual', automontaje: true,
      rol: 'Atado vertical cada 6 celdas (48"), extremos, encuentros y apoyos de hueco. Diámetro sin publicar.', interfaz: 'Matriz iSLAB ↔ núcleos ↔ coronación. Anclaje a la placa sin resolver (el carril R-01 no equivale).', reparacion: 'Destensar antes de desmontar hiladas.' },

    { id: 'PB6', familia: 'pboard', nombre: 'Plastic Board 6', marca: 'PlasticPeople', rev: 'PB6 · modelo local', fuente: 'PB', dims: [2400, 1200, 6], mat: 'PB', masa: 16.4, ev: { dims: 'doc', masa: 'doc' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true,
      rol: 'Tablero fino: trasdosado interior, mobiliario, revestimiento de tabique.', interfaz: 'Rastrel ↔ tablero (atornillado con holgura).', reparacion: 'Desatornillar, identificar lote por el canto, clasificar para reuso.' },
    { id: 'PB12', familia: 'pboard', nombre: 'Plastic Board 12', marca: 'PlasticPeople', rev: 'PB12 · modelo local', fuente: 'PB', dims: [2400, 1200, 12], mat: 'PB', masa: 32.8, ev: { dims: 'doc', masa: 'doc' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true,
      rol: 'Piel exterior ventilada de referencia. Cupón U01 de 400 × 100 × 12 en Astra-02.', interfaz: 'Clip K-01 (punto fijo + punto deslizante) ↔ rastrel HDPE ↔ aislamiento.', reparacion: 'Sujetar antes de liberar clips; sustituir el tablero sin tocar el muro.' },
    { id: 'PB20', familia: 'pboard', nombre: 'Plastic Board 20', marca: 'PlasticPeople', rev: 'PB20 · modelo local', fuente: 'PB', dims: [2400, 1200, 20], mat: 'PB', masa: 54.7, ev: { dims: 'doc', masa: 'doc', uso: 'sim' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true,
      rol: 'Tablero grueso: suelo técnico, peldaños, piel de zócalo expuesta a impacto. Prestaciones pendientes.', interfaz: 'Rastrel a ≤ s_max calculado.', reparacion: 'Dos personas; identificar lote.' },
    { id: 'PB3x1', familia: 'pboard', nombre: 'PlasticBoard 3×1 (familia R5)', marca: 'PlasticPeople · Alsina', rev: 'familia conceptual R5', fuente: 'PB', dims: [3000, 1000, 20], mat: 'PB', masa: 57, ev: { dims: 'doc', masa: 'sim' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true,
      rol: 'Panel de encofrado recuperable de la entrega Alsina R5 (12 paneles para muro 6×3). Aquí como alternativa de piel en formato 3 m.', interfaz: 'Marco perimetral; mantenimiento en 5 secciones (marco, tablero, sellados, superficies, fijaciones).', reparacion: 'Ciclo postures-v2 de retorno y mantenimiento.' },

    { id: 'J-01', familia: 'lab', nombre: 'Junta de asiento', marca: 'Desarrollo CC', rev: 'J-01 · r2', fuente: 'LAB', dims: [406.4, 228, 6], mat: 'TPE', masa: 0.61, ev: { dims: 'doc', masa: 'sim' }, ifc: 'IfcDiscreteAccessory', montaje: 'robot', automontaje: true, porMetro: true,
      rol: 'Banda separadora continua. No se presupone que selle.', interfaz: 'Losa ↔ carril. Medir compresión residual y drenaje.', reparacion: 'Retirar carril, sustituir tramo, repetir prueba de agua.' },
    { id: 'R-01', familia: 'lab', nombre: 'Carril de transición', marca: 'Desarrollo CC', rev: 'R-01 · r2', fuente: 'LAB', dims: [406.4, 228, 30], mat: 'GFP', masa: 3.33, ev: { dims: 'doc', masa: 'sim' }, ifc: 'IfcMember', montaje: 'robot', automontaje: true, porMetro: true,
      rol: 'Concilia la trama 750 (iSLAB) con el paso 203,2 (PLAEX): 750 − 4 × 203,2 = 62,8 mm por módulo. Absorbe la reserva de extremo.', interfaz: 'Junta ↔ pie del bloque. Retención y camino de cargas abiertos.', reparacion: 'Estabilizar el paño en banco antes de recambiar.' },
    { id: 'S-01', familia: 'lab', nombre: 'Tapa de coronación', marca: 'Desarrollo CC', rev: 'TS · CC2', fuente: 'LAB', dims: [406.4, 228, 20], mat: 'GFP', masa: 2.2, ev: { dims: 'doc', masa: 'sim' }, ifc: 'IfcDiscreteAccessory', montaje: 'robot', automontaje: true, porMetro: true,
      rol: 'Cierra U02; junta superior de reserva 4–18 mm (banda hipotética).', interfaz: 'Última hilada ↔ casete o forjado. Sin transferencia de carga atribuida.', reparacion: 'Descargar cubierta localmente.' },
    { id: 'K-01', familia: 'lab', nombre: 'Clip de piel (fijo / deslizante)', marca: 'Desarrollo CC', rev: 'K-01 · r2', fuente: 'LAB', dims: [40, 24, 30], mat: 'GFP', masa: 0.035, ev: { dims: 'doc', masa: 'sim' }, ifc: 'IfcMechanicalFastener', montaje: 'manual', automontaje: true,
      rol: 'Un punto fijo por tablero y el resto con colisa para absorber la dilatación calculada.', interfaz: 'Rastrel ↔ tablero.', reparacion: 'Revisar fatiga en la raíz y sustituir por pares.' },
    { id: 'E-01', familia: 'lab', nombre: 'Retorno de esquina', marca: 'Desarrollo CC', rev: 'E-01 · r1', fuente: 'LAB', dims: [228, 228, 140], mat: 'GFP', masa: 1.8, ev: { dims: 'doc', masa: 'sim' }, ifc: 'IfcDiscreteAccessory', montaje: 'manual', automontaje: true,
      rol: 'Giro del carril sin recortar el bloque.', interfaz: 'Dos extremos de carril ↔ encuentro ortogonal.', reparacion: 'Separar los dos paños estabilizados.' },
    { id: 'T-01', familia: 'lab', nombre: 'Registro técnico', marca: 'Desarrollo CC', rev: 'T-01 · r1', fuente: 'LAB', dims: [360, 240, 56], mat: 'GFP', masa: 1.1, ev: { dims: 'doc', masa: 'sim' }, ifc: 'IfcDistributionChamberElement', montaje: 'manual', automontaje: true,
      rol: 'Paso de servicios en el zócalo sin perforar la matriz.', interfaz: 'Canal A2D ↔ tapa practicable.', reparacion: 'Reponer sellos ensayados.' },
    { id: 'B-01', familia: 'lab', nombre: 'Casete de cubierta', marca: 'Desarrollo CC', rev: 'B-01 · r2', fuente: 'LAB', dims: [3000, 750, 160], mat: 'CEL', masa: 58, ev: { dims: 'doc', masa: 'sim' }, ifc: 'IfcRoof', montaje: 'grua', automontaje: true,
      rol: 'Cubierta ligera repetible sobre la trama de 750. Luz máxima = 3,0 m (su largo): si el vano es mayor, se exige línea de apoyo intermedia.', interfaz: 'Tapa S-01 ↔ casete ↔ membrana.', reparacion: 'Estabilizar el tramo; revisar continuidad de membrana.' },
    { id: 'F-01', familia: 'lab', nombre: 'Casete de forjado ligero', marca: 'Desarrollo CC', rev: 'F-01 · r1', fuente: 'LAB', dims: [3000, 750, 220], mat: 'CEL', masa: 96, ev: { dims: 'sim', masa: 'sim' }, ifc: 'IfcSlab', montaje: 'grua', automontaje: false,
      rol: 'Forjado polimérico para el crecimiento arriba (V01) cuando no se usa placa J. Provisional: arriostramiento, cargas, fuego y vibración sin resolver.', interfaz: 'Coronación ↔ casete ↔ junta J-01 de la planta superior.', reparacion: 'Apuntalar y descargar.' },
    { id: 'RAS', familia: 'envolvente', nombre: 'Rastrel de cámara ventilada', marca: 'Desarrollo CC', rev: 'RAS · r1', fuente: 'LAB', dims: [2400, 40, 27], mat: 'HDPE', masa: 2.46, ev: { masa: 'sim' }, ifc: 'IfcMember', montaje: 'manual', automontaje: true,
      rol: 'Perfil vertical de HDPE reciclado: crea la cámara de 27 mm y recibe los clips. Separación = s_max del cálculo de viento.', interfaz: 'Bloque (núcleo) ↔ rastrel ↔ clip.', reparacion: 'Desatornillar.' },
    { id: 'AIS', familia: 'envolvente', nombre: 'Panel de fibra de PET reciclado', marca: 'genérico', rev: 'λ 0,037', fuente: 'ICE', dims: [1200, 600, 100], mat: 'PET', masa: 1.44, ev: { masa: 'ref' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true,
      rol: 'Aislamiento exterior continuo entre rastreles (botellas de PET recuperadas).', interfaz: 'Muro ↔ aislamiento ↔ cámara.', reparacion: 'Recuperable y reciclable si se mantiene seco.' },
    { id: 'MEM', familia: 'envolvente', nombre: 'Membrana de difusión variable', marca: 'genérico', rev: 'sd 0,25–10 m', fuente: 'ICE', dims: [50000, 1500, 0.2], mat: 'LDPE', masa: 13.8, ev: { masa: 'ref' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true,
      rol: 'Control de vapor en cara caliente y bajo cubierta.', interfaz: 'Solapes 100 mm encintados.', reparacion: 'Parchear con cinta compatible.' },
    { id: 'VEN', familia: 'carpinteria', nombre: 'Ventana PVC reciclado', marca: 'genérico', rev: 'Uw 0,9', fuente: 'ICE', dims: [1219.2, 120, 1219.2], mat: 'PVC', masa: 48, Uw: 0.9, g: 0.5, ev: { masa: 'ref', Uw: 'ref' }, ifc: 'IfcWindow', montaje: 'manual', automontaje: true, mezcla: { PVC: 0.45, VID: 0.55 },
      rol: 'Hueco modular de 6 celdas (1.219,2 mm) con premarco de HDPE.', interfaz: 'Dintel PLAEX ↔ premarco ↔ cinta de estanqueidad.', reparacion: 'Desmontar desde el interior.' },
    { id: 'PUE', familia: 'carpinteria', nombre: 'Puerta exterior PVC/PB', marca: 'genérico', rev: 'Ud 1,1', fuente: 'ICE', dims: [1016, 120, 2235.2], mat: 'PVC', masa: 52, Uw: 1.1, ev: { masa: 'ref' }, ifc: 'IfcDoor', montaje: 'manual', automontaje: true, mezcla: { PVC: 0.6, PB: 0.4 },
      rol: 'Hueco de 5 celdas × 22 hiladas.', interfaz: 'Dintel ↔ premarco.', reparacion: 'Desmontar hoja y premarco.' },
    { id: 'TAB', familia: 'envolvente', nombre: 'Tabique seco PB6 + montante HDPE', marca: 'Desarrollo CC', rev: 'TAB · r1', fuente: 'LAB', dims: [1000, 90, 2500], mat: 'PB', masa: 34, ev: { masa: 'sim' }, ifc: 'IfcWall', montaje: 'manual', automontaje: true, porMetro: true, mezcla: { PB: 0.8, HDPE: 0.2 },
      rol: 'Partición interior desmontable (por metro lineal): dos PB6 sobre montantes de HDPE con PET de 50 mm.', interfaz: 'Junta J-01 ↔ montante ↔ tapa.', reparacion: 'Desatornillar y reutilizar.' },
    { id: 'INS', familia: 'instalacion', nombre: 'Kit de instalaciones (PEX/PP, tubo eléctrico)', marca: 'genérico', rev: 'por m² útil', fuente: 'ICE', dims: [1000, 1000, 1], mat: 'PP', masa: 2.6, ev: { masa: 'ref' }, ifc: 'IfcDistributionSystem', montaje: 'manual', automontaje: false, porM2: true,
      rol: 'Fontanería y canalizaciones por canal A2D y registros T-01. Conexión eléctrica por instalador autorizado.', interfaz: 'Registros sin perforar la matriz.', reparacion: 'Registrable.' },

    { id: 'RC2', familia: 'plaex', nombre: 'Retorno RC2', marca: 'PLAEX · Brick&Panel', rev: 'interpretación', fuente: 'PX', dims: [203.2, 203.2, 203.2], mat: 'PXC', masa: 11.8, nucleos: 1, ev: { dims: 'val', masa: 'val' }, ifc: 'IfcBuildingElementProxy', montaje: 'robot', automontaje: true, rol: 'Retorno o esquina de 8" (interpretación).', interfaz: 'Encuentro en L/T de muretes.', reparacion: 'Separar los dos paños estabilizados.' },
    { id: 'ZAP', familia: 'cimentacion', nombre: 'Zapata corrida', marca: 'Obra · in situ', rev: 'PLAEX DEF_PARAMS', fuente: 'PX', dims: [1000, 508, 254], mat: 'HA', masa: 310, ev: { dims: 'doc', masa: 'ref' }, ifc: 'IfcFooting', montaje: 'manual', automontaje: false, porMetro: true,
      rol: 'Zapata corrida de 508 × 254 mm bajo muretes (parámetros de la plataforma PLAEX). Masa por metro.', interfaz: 'Varilla roscada + PLAEX Anchor ↔ zapata. Cálculo de terreno pendiente.', reparacion: 'No desmontable: hormigón in situ (machaqueo al final de vida).' },
    { id: 'REJ', familia: 'lab', nombre: 'Rejilla de ventilación de cámara', marca: 'Desarrollo CC', rev: 'REJ · r1', fuente: 'LAB', dims: [406.4, 203.2, 203.2], mat: 'PP', masa: 1.6, ev: { dims: 'sim', masa: 'sim' }, ifc: 'IfcAirTerminal', montaje: 'manual', automontaje: true,
      rol: 'Pieza de PP reciclado con lamas en lugar de un A2 de la hilada sobre rasante del murete, cada ~2,4 m: ventila la cámara sanitaria.', interfaz: 'Hueco de A2 ↔ rejilla con malla antirroedores.', reparacion: 'Extraíble desde el exterior.' },
    { id: 'NIV', familia: 'cimentacion', nombre: 'Hormigón de nivelación', marca: 'i-Slab · sanitario', rev: 'catálogo 2026.1', fuente: 'ISLAB', dims: [900, 900, 100], mat: 'HA', masa: 194, ev: { dims: 'doc', masa: 'ref' }, ifc: 'IfcFooting', montaje: 'manual', automontaje: false, rol: 'Capa de 100 mm bajo cada placa CM (pila de cotas del sanitario i-Slab).', interfaz: 'Terreno ↔ placa CM.', reparacion: '—' },
    { id: 'CM', familia: 'cimentacion', nombre: 'Placa CM prefabricada (dado)', marca: 'i-Slab · sanitario', rev: 'catálogo 2026.1', fuente: 'ISLAB', dims: [740, 740, 140], mat: 'HA', masa: 192, ev: { dims: 'doc', masa: 'ref' }, ifc: 'IfcFooting', montaje: 'grua', automontaje: false,
      rol: 'Dado prefabricado de 740 × 740 × 140 sobre nivelación; recibe el enano con tacos M12.', interfaz: 'Placa CM ↔ chapa base del enano (tacos M12 × 100).', reparacion: 'Recuperable si se retira el enano.' },
    { id: 'ENA', familia: 'cimentacion', nombre: 'Enano metálico', marca: 'i-Slab · sanitario', rev: 'catálogo 2026.1 · L / L-2 / L-4', fuente: 'ISLAB', dims: [160, 160, 600], mat: 'AC', masa: 22, ev: { dims: 'doc', masa: 'sim' }, ifc: 'IfcColumn', montaje: 'manual', automontaje: false,
      rol: 'Soporte de acero de 600 mm nominal (300–1200) entre placa CM y placa UH: un angular en esquina, dos en T en borde, cuatro en cruz en interior.', interfaz: 'Chapa de cabeza ↔ holgura de nivelación 40 ↔ tuerca 24 ↔ placa UH.', reparacion: 'Atornillado: desmontable y reutilizable.' },
    { id: 'UH', familia: 'union', nombre: 'Placa de unión UH-20/28', marca: 'i-Slab · enlace en seco', rev: 'S355 · e 10 mm galvanizado', fuente: 'ISLAB', dims: [400, 400, 10], mat: 'AC', masa: 12.6, ev: { dims: 'doc', masa: 'ref' }, ifc: 'IfcPlate', montaje: 'manual', automontaje: false,
      rol: 'Placa hembra de enlace: UH1 200×200, UH2 200×400, UH3 y UH4 400×400 según los taladros reunidos en el punto de trama.', interfaz: 'Taladros Ø28 ↔ taladros Ø32 de la pieza a ±100 del punto de trama.', reparacion: 'Desatornillar en orden inverso al apriete en cruz.' },
    { id: 'PERNO', familia: 'union', nombre: 'Perno M24 8.8 + arandela + tuerca', marca: 'i-Slab · enlace en seco', rev: 'par 400 / 800 N·m', fuente: 'ISLAB', dims: [44, 44, 280], mat: 'AC', masa: 1.25, ev: { dims: 'doc', masa: 'ref' }, ifc: 'IfcMechanicalFastener', montaje: 'manual', automontaje: false,
      rol: 'Cosido M24 × (canto + 57, redondeado a 20); apriete medio 400 N·m y estructural 800 N·m en cruz. Sobresale 33 mm (arandela 4 + tuerca 20 + 3 hilos).', interfaz: 'Placa UH ↔ pieza ↔ placa UH.', reparacion: 'Llave dinamométrica; reapriete registrado en el gemelo.' },
    { id: 'SUE', familia: 'envolvente', nombre: 'Suelo técnico PB20 sobre rastreles', marca: 'Desarrollo CC', rev: 'SUE · r1', fuente: 'LAB', dims: [750, 750, 130], mat: 'PB', masa: 13.5, ev: { dims: 'sim', masa: 'sim' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true, porM2: true, mezcla: { PB: 0.75, HDPE: 0.1, PET: 0.15 },
      rol: 'Suelo registrable de 130 mm: PB20 sobre rastreles de HDPE con 80 mm de PET; aloja tuercas y placas de enlace y las instalaciones.', interfaz: 'Placa iSLAB ↔ rastrel ↔ PB20 ↔ tabique.', reparacion: 'Tableros levantables.' },
    // ---------- CC 3.2 · sistema ligero de acero y remates de envolvente ----------
    { id: 'HEB', familia: 'acero', nombre: 'Pilar HEB', marca: 'perfil laminado S275', rev: 'EN 10365', fuente: 'ICE', dims: [140, 140, 2500], mat: 'ACE', masa: 84, ev: { dims: 'ref', masa: 'ref' }, ifc: 'IfcColumn', montaje: 'grua', automontaje: false,
      rol: 'Pilar bajo las vigas de apoyo de las placas i-Slab. Perfil elegido por pandeo (curva c, eje débil) con la carga de los vanos contiguos.', interfaz: 'Placa base 20 mm atornillada a la placa i-Slab (o a la trama de enlace) ↔ pilar ↔ casquillo de viga.', reparacion: 'Apuntalar las vigas que recibe antes de soltar.' },
    { id: 'VIG', familia: 'acero', nombre: 'Viga HEB', marca: 'perfil laminado S275', rev: 'EN 10365', fuente: 'ICE', dims: [4500, 140, 140], mat: 'ACE', masa: 152, ev: { dims: 'ref', masa: 'ref' }, ifc: 'IfcBeam', montaje: 'grua', automontaje: false,
      rol: 'Viga bajo el borde largo de las placas: la placa salva su ancho (≤ 3 m). Perfil por flexión ELU y flecha L/300.', interfaz: 'Casquillos atornillados al pilar ↔ viga ↔ taladros de la trama de enlace i-Slab.', reparacion: 'Descargar la placa antes de soltar la viga.' },
    { id: 'PLB', familia: 'acero', nombre: 'Placa base de pilar', marca: 'S275 · 20 mm', rev: 'concepto', fuente: 'LAB', dims: [240, 240, 20], mat: 'ACE', masa: 9, ev: { dims: 'sim', masa: 'sim' }, ifc: 'IfcPlate', montaje: 'manual', automontaje: false,
      rol: 'Reparto del pilar sobre la placa i-Slab con pernos a la trama de enlace (taladros Ø32 a ±100).', interfaz: 'Pernos M24 ↔ placa i-Slab.', reparacion: 'Desatornillar.' },
    { id: 'STU', familia: 'acero', nombre: 'Montante C steel frame', marca: 'C galvanizado S280GD', rev: 'C140×50×12×1,2', fuente: 'ICE', dims: [2500, 140, 50], mat: 'ACL', masa: 6.2, ev: { dims: 'ref', masa: 'ref' }, ifc: 'IfcMember', montaje: 'manual', automontaje: true,
      rol: 'Montante cada 600 mm (dos por tablero de 1.200), doble en juntas de panel y en jambas de hueco.', interfaz: 'Canales U arriba y abajo ↔ montante ↔ tableros a dos caras (tornillo autotaladrante).', reparacion: 'Panel desmontable por juntas.' },
    { id: 'TRK', familia: 'acero', nombre: 'Canal U steel frame', marca: 'U galvanizado S280GD', rev: 'U140×40×1,2', fuente: 'ICE', dims: [1000, 140, 40], mat: 'ACL', masa: 1.7, ev: { masa: 'ref' }, ifc: 'IfcMember', montaje: 'manual', automontaje: true, rol: 'Canal inferior y superior del panel; antepecho bajo ventana (por metro).', interfaz: 'Placa i-Slab (banda J-01) ↔ canal ↔ montantes.', reparacion: 'Desatornillar.' },
    { id: 'CAB', familia: 'acero', nombre: 'Cargadero de hueco', marca: 'C galvanizado doble', rev: '2 × C140 · 200 mm', fuente: 'LAB', dims: [1000, 140, 200], mat: 'ACL', masa: 5, ev: { masa: 'sim' }, ifc: 'IfcBeam', montaje: 'manual', automontaje: true, rol: 'Dintel ligero sobre huecos del entramado (por metro).', interfaz: 'Montantes de jamba ↔ cargadero.', reparacion: 'Apuntalar.' },
    { id: 'AIC', familia: 'envolvente', nombre: 'PET entre montantes', marca: 'fibra de PET reciclado', rev: 'λ 0,037', fuente: 'ICE', dims: [1200, 600, 140], mat: 'PET', masa: 2.0, ev: { masa: 'ref' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true, rol: 'Aislamiento en el canto del entramado (botellas de PET recuperadas).', interfaz: 'Montante ↔ PET ↔ tableros.', reparacion: 'Recuperable si se mantiene seco.' },
    { id: 'PBE', familia: 'pboard', nombre: 'Tablero PLASTICPeople exterior (cara de fachada)', marca: 'PLASTICPeople', rev: 'tablero 12 mm · zona fachada', fuente: 'PB', dims: [2400, 1200, 12], mat: 'PB', masa: 32.8, ev: { dims: 'doc', masa: 'doc' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true, rol: 'Cara exterior del panel sándwich: es el acabado de fachada elegido en Aspecto.', interfaz: 'Montante ↔ tablero (tornillo con holgura para la dilatación).', reparacion: 'Desatornillar y clasificar por lote.' },
    { id: 'PBI', familia: 'pboard', nombre: 'Tablero PLASTICPeople interior', marca: 'PLASTICPeople', rev: 'tablero 12 mm · zona interior', fuente: 'PB', dims: [2400, 1200, 12], mat: 'PB', masa: 32.8, ev: { dims: 'doc', masa: 'doc' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true, rol: 'Cara interior del panel; se coloca tras pasar instalaciones.', interfaz: 'Montante ↔ tablero.', reparacion: 'Desatornillar.' },
    { id: 'TRA', familia: 'pboard', nombre: 'Trasdosado PB6 sobre rastreles', marca: 'PLASTICPeople', rev: 'PB6 · zona interior', fuente: 'PB', dims: [2400, 1200, 6], mat: 'PB', masa: 16.4, ev: { dims: 'doc', masa: 'doc' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true, rol: 'Cubre la cara interior del bloque PLAEX hasta el techo; cámara de instalaciones de 30 mm y membrana.', interfaz: 'Rastrel ↔ PB6.', reparacion: 'Desatornillar.' },
    { id: 'REC', familia: 'pboard', nombre: 'Recercado de hueco', marca: 'PLASTICPeople', rev: 'tablero 12 mm', fuente: 'LAB', dims: [1000, 300, 12], mat: 'PB', masa: 3.4, ev: { masa: 'sim' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true, rol: 'Forra jambas y cabezal en todo el espesor del muro: ningún canto de aislamiento, cámara o bloque queda visto.', interfaz: 'Premarco ↔ recercado ↔ cantos de piel y trasdosado (sellado).', reparacion: 'Desatornillar.' },
    { id: 'VIE', familia: 'pboard', nombre: 'Vierteaguas', marca: 'PLASTICPeople', rev: 'tablero 12 mm con goterón', fuente: 'LAB', dims: [1000, 330, 12], mat: 'PB', masa: 3.8, ev: { masa: 'sim' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true, rol: 'Alféizar que vuela 30 mm sobre la piel con goterón.', interfaz: 'Antepecho ↔ vierteaguas ↔ ventana.', reparacion: 'Desatornillar.' },
    { id: 'ARR', familia: 'envolvente', nombre: 'Perfil de arranque perforado', marca: 'aluminio reciclado', rev: 'L 50 mm', fuente: 'LAB', dims: [1000, 150, 46], mat: 'AC', masa: 0.6, ev: { masa: 'sim' }, ifc: 'IfcDiscreteAccessory', montaje: 'manual', automontaje: true, rol: 'Cierra la cámara y el aislamiento en el arranque (malla antiinsectos) y deja ventilar.', interfaz: 'Placa i-Slab ↔ perfil ↔ primer tablero.', reparacion: 'Desatornillar.' },
    { id: 'REM', familia: 'pboard', nombre: 'Remate de coronación', marca: 'PLASTICPeople', rev: 'tablero 12 mm', fuente: 'LAB', dims: [1000, 300, 12], mat: 'PB', masa: 3.4, ev: { masa: 'sim' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true, rol: 'Frente que tapa el canto de la cubierta y solapa 80 mm la piel (goterón).', interfaz: 'Canto de cubierta ↔ remate ↔ albardilla.', reparacion: 'Desatornillar.' },
    { id: 'ALB', familia: 'pboard', nombre: 'Albardilla', marca: 'PLASTICPeople', rev: 'tablero 20 mm', fuente: 'LAB', dims: [1000, 170, 20], mat: 'PB', masa: 3.2, ev: { masa: 'sim' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: true, rol: 'Corona el remate y el canto de la membrana con pendiente hacia la cubierta.', interfaz: 'Remate ↔ albardilla ↔ membrana.', reparacion: 'Desatornillar.' },
    { id: 'JM', familia: 'islab', nombre: 'Placa i-Slab de entramado metálico', marca: 'propuesta CC (no está en el catálogo i-Slab)', rev: 'JM-220 ◇', fuente: 'LAB', dims: [6000, 3000, 220], mat: 'ACL', masa: 900, ev: { dims: 'sim', masa: 'sim' }, ifc: 'IfcSlab', montaje: 'grua', automontaje: false,
      rol: 'Alternativa ligera: marco y viguetas C200 a 600 mm, tablero PLASTICPeople de 20 mm arriba y 12 mm abajo, PET en todo el canto. Mismos formatos J y misma trama de enlace.', interfaz: 'Placas UH en esquinas ↔ dados o vigas HEB.', reparacion: 'Desmontable por tableros.' },
    // ---------- CC 3.3 · mix plástico–madera y ventana bio-PUR ----------
    { id: 'JC', familia: 'islab', nombre: 'Placa i-Slab de madera contralaminada (CLT)', marca: 'propuesta CC (no está en el catálogo i-Slab)', rev: 'JC-160 · 5 capas ◇', fuente: 'LAB', dims: [6000, 3000, 160], mat: 'MAD', masa: 1354, ev: { dims: 'sim', masa: 'sim' }, ifc: 'IfcSlab', montaje: 'grua', automontaje: false,
      rol: 'Placa CLT de 5 capas cruzadas en los formatos J y con la misma trama de enlace (placas UH en esquinas). Ligera, almacena carbono biogénico; exige apoyo separado del terreno (dados o muretes) y protección frente al agua en obra.', interfaz: 'Placas UH y pernos M24 en la trama ↔ dados, muretes o vigas.', reparacion: 'Desmontable; reutilizable si se mantiene seca.' },
    { id: 'PIM', familia: 'madera', nombre: 'Pilar de madera laminada GL24h', marca: 'GL24h · EN 14080', rev: 'sección por cálculo', fuente: 'LAB', dims: [160, 160, 2500], mat: 'GLU', masa: 27, ev: { dims: 'sim', masa: 'ref' }, ifc: 'IfcColumn', montaje: 'grua', automontaje: false,
      rol: 'Pilar del pórtico de madera bajo las vigas de apoyo de las placas; sección elegida por pandeo (EN 1995-1-1, kc).', interfaz: 'Zapata metálica en U atornillada a la placa ↔ pilar ↔ herraje oculto de viga.', reparacion: 'Apuntalar la viga antes de soltar.' },
    { id: 'VIM', familia: 'madera', nombre: 'Viga de madera laminada GL24h', marca: 'GL24h · EN 14080', rev: 'sección por cálculo', fuente: 'LAB', dims: [4500, 160, 320], mat: 'GLU', masa: 97, ev: { dims: 'sim', masa: 'ref' }, ifc: 'IfcBeam', montaje: 'grua', automontaje: false,
      rol: 'Viga bajo el borde largo de las placas; flexión ELU y flecha final L/300 con fluencia (kdef 0,6).', interfaz: 'Herraje oculto ↔ pilar; tornillos a la trama de la placa.', reparacion: 'Descargar la placa antes de soltar.' },
    { id: 'STM', familia: 'madera', nombre: 'Montante de madera C24', marca: 'C24 · EN 338', rev: '45 × canto', fuente: 'LAB', dims: [2500, 200, 45], mat: 'C24', masa: 9.5, ev: { masa: 'ref' }, ifc: 'IfcMember', montaje: 'manual', automontaje: true, rol: 'Entramado de madera alternativo al acero: rompe el puente térmico del montante metálico.', interfaz: 'Durmiente y carrera de madera ↔ montante ↔ tableros a dos caras.', reparacion: 'Panel desmontable.' },
    { id: 'KLIMA', familia: 'carpinteria', nombre: 'Ventana KLIMA-PUR (bio-poliuretano)', marca: 'INDRESMAT SL · KLIMA-PUR', rev: 'Passive House 2442wi04 · clase phB', fuente: 'IND', dims: [1219.2, 69, 1219.2], mat: 'BPU', masa: 52, Uw: 1.0, Uf: 0.93, ev: { dims: 'doc', Uw: 'doc', masa: 'sim' }, ifc: 'IfcWindow', montaje: 'manual', automontaje: true,
      mezcla: { BPU: 0.36, VID: 0.64 },
      rol: 'Marco macizo de bio-poliuretano de alta densidad (sin refuerzo declarado), oscilobatiente, apertura interior, triple vidrio 4/14/4/14/4 (40 mm), herraje Roto, vidrio Guardian, cualquier RAL. Uw 1,00 W/m²K certificado (Passive House, 2-4-2025); Uf 0,92–0,93, Ψ vidrio 0,038.',
      interfaz: 'Marco de 69 mm de profundidad ↔ recercado CC ↔ cinta de estanqueidad.', reparacion: 'Desmontar desde el interior; marco reciclable sin separar materiales (declaración).',
      noPublicado: ['Rw acústico', 'clases de aire/agua/viento (EN 12207/12208/12210)', 'seguridad', 'tamaños máximos', 'peso por metro', 'EPD/huella', 'precio', 'número de cámaras y juntas'] },
    // ---------- D-constructiOn · escaleras, exteriores y piezas de pala recuperada (propuestas CC ◇) ----------
    { id: 'ESP', familia: 'escalera', nombre: 'Peldaño de tablero PLASTICPeople', marca: 'propuesta CC', rev: '2 × 20 mm encolados ◇', fuente: 'LAB', dims: [1100, 280, 40], mat: 'PB', masa: 11.7, ev: { masa: 'sim' }, ifc: 'IfcStairFlight', montaje: 'manual', automontaje: false,
      rol: 'Huella de 40 mm (dos tableros de 20 mm) con canto redondeado y banda antideslizante; tabica abierta.', interfaz: 'Escuadras atornilladas a la zanca (recta) o abrazadera al mástil (caracol).', reparacion: 'Sustituible peldaño a peldaño.' },
    { id: 'ESZ', familia: 'escalera', nombre: 'Zanca de acero (UPN 140) o de perfil de pala ◇', marca: 'propuesta CC', rev: 'zanca dentada', fuente: 'LAB', dims: [4000, 60, 140], mat: 'ACE', masa: 64, ev: { masa: 'ref' }, ifc: 'IfcMember', montaje: 'manual', automontaje: false,
      rol: 'Dos zancas laterales del tramo recto, apoyadas en el suelo técnico y colgadas del canto del forjado i-Slab.', interfaz: 'Placa de anclaje a la placa i-Slab (trama de enlace) ↔ escuadras de peldaño.', reparacion: 'Desmontable en seco.' },
    { id: 'ESC', familia: 'escalera', nombre: 'Mástil de escalera de caracol', marca: 'propuesta CC', rev: 'tubo Ø 120 ◇', fuente: 'LAB', dims: [120, 120, 3600], mat: 'ACE', masa: 55, ev: { masa: 'ref' }, ifc: 'IfcMember', montaje: 'manual', automontaje: false,
      rol: 'Escalera de caracol para huecos donde no cabe un tramo recto con huella ≥ 0,22 m (uso restringido ◇).', interfaz: 'Placa base sobre suelo técnico ↔ peldaños abrazados ↔ anclaje al canto del forjado.', reparacion: 'Desmontable por peldaños.' },
    { id: 'BAR', familia: 'exterior', nombre: 'Barandilla de tablero y montantes', marca: 'propuesta CC', rev: 'altura 0,95–1,00 m ◇', fuente: 'LAB', dims: [1000, 40, 1000], mat: 'PB', masa: 21, ev: { masa: 'sim' }, ifc: 'IfcRailing', montaje: 'manual', automontaje: false, mezcla: { PB: 0.86, AC: 0.14 },
      rol: 'Peto de tablero PLASTICPeople de 20 mm sobre montantes de acero en bordes de hueco, altillos y terrazas.', interfaz: 'Montantes atornillados al canto del forjado o sobre la albardilla.', reparacion: 'Paños sustituibles.' },
    { id: 'TAR', familia: 'exterior', nombre: 'Tarima de tablero PLASTICPeople', marca: 'PLASTICPeople · tablero exterior', rev: '25 mm ◇', fuente: 'LAB', dims: [2400, 1200, 25], mat: 'PB', masa: 68, ev: { masa: 'sim' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: false,
      rol: 'Pavimento de terrazas, porches y patios con tablero de plástico reciclado apto para exterior.', interfaz: 'Tornillería oculta a rastreles de perfil reciclado.', reparacion: 'Levantar el tablero dañado.' },
    { id: 'RAT', familia: 'exterior', nombre: 'Rastrel de perfil reciclado 60 × 50', marca: 'perfil de plástico reciclado', rev: 'HDPE', fuente: 'LAB', dims: [2400, 60, 50], mat: 'HDPE', masa: 6.8, ev: { masa: 'sim' }, ifc: 'IfcMember', montaje: 'manual', automontaje: false,
      rol: 'Rastrel de tarima a 0,5 m; no se pudre ni necesita tratamiento.', interfaz: 'Sobre plots regulables o sobre la membrana de la terraza.', reparacion: 'Sustituible.' },
    { id: 'PLT', familia: 'exterior', nombre: 'Plot regulable de PP reciclado', marca: 'genérico', rev: '35–250 mm', fuente: 'ICE', dims: [100, 100, 150], mat: 'PP', masa: 0.8, ev: { masa: 'ref' }, ifc: 'IfcElementAssembly', montaje: 'manual', automontaje: false,
      rol: 'Apoyo nivelable de rastreles sobre terreno compactado (sub-base de árido RCD ◇) o sobre la terraza.', interfaz: 'Cabeza con pestañas para el rastrel.', reparacion: 'Regulable sin desmontar.' },
    { id: 'POS', familia: 'exterior', nombre: 'Poste de porche o pórtico', marca: 'GL24h · acero · pala recuperada ◇', rev: 'según material', fuente: 'DCON', dims: [160, 160, 2600], mat: 'GFR', masa: 41, ev: { masa: 'sim' }, ifc: 'IfcColumn', montaje: 'manual', automontaje: false,
      rol: 'Poste de porche, pérgola o pórtico de volado. En D-constructiOn: segmento de pala de aerogenerador recuperada (sección hueca de GFRP) relleno en la base ◇.', interfaz: 'Placa de anclaje sobre dado de hormigón con árido RCD ◇.', reparacion: 'Desmontable.' },
    { id: 'VPO', familia: 'exterior', nombre: 'Jácena de pórtico de volado', marca: 'GL24h · acero · pala recuperada ◇', rev: 'predimensionado ◇', fuente: 'DCON', dims: [3000, 160, 260], mat: 'GFR', masa: 75, ev: { masa: 'sim' }, ifc: 'IfcBeam', montaje: 'grua', automontaje: false,
      rol: 'Recibe el forjado i-Slab que vuela sobre el porche y el muro de planta alta que apoya en ese borde.', interfaz: 'Herraje a poste ↔ apoyo en el muro de planta baja.', reparacion: 'Apuntalar el forjado antes de soltar.' },
    { id: 'VPR', familia: 'exterior', nombre: 'Jácena y vigueta de pérgola', marca: 'GL24h · acero · pala recuperada ◇', rev: 'según material', fuente: 'DCON', dims: [3750, 140, 240], mat: 'GFR', masa: 45, ev: { masa: 'sim' }, ifc: 'IfcBeam', montaje: 'manual', automontaje: false,
      rol: 'Jácenas en los lados largos y viguetas cada 0,4–0,6 m de porches y pérgolas; rieles de celosía.', interfaz: 'Herrajes atornillados.', reparacion: 'Desmontable.' },
    { id: 'LAM', familia: 'exterior', nombre: 'Lama de pérgola de plástico reciclado 50 × 140', marca: 'PLASTICPeople · perfil macizo a medida ◇', rev: '50 × 140, paso 250 (rejilla Nanca)', fuente: 'NANCA', dims: [3000, 50, 140], mat: 'PB', masa: 20, ev: { dims: 'doc', masa: 'sim' }, ifc: 'IfcMember', montaje: 'manual', automontaje: false,
      rol: 'Lamas horizontales de pérgola con la geometría del diseño original Nanca (5 × 14 cm cada 0,25 m, perpendiculares al lado largo), en plástico reciclado.', interfaz: 'Apoyo y tornillo inoxidable sobre las vigas perimetrales o sobre la celosía que corona.', reparacion: 'Lama a lama.' },
    { id: 'LMV', familia: 'exterior', nombre: 'Lama vertical de celosía de plástico reciclado', marca: 'PLASTICPeople · perfil macizo a medida ◇', rev: '45 × 100 paso 120 (acabado madera) · 30 × 120 paso 100 (grafito) · 80 × 160 paso 240 (piedra)', fuente: 'NANCA', dims: [45, 100, 2740], mat: 'PB', masa: 12, ev: { dims: 'doc', masa: 'sim' }, ifc: 'IfcMember', montaje: 'manual', automontaje: false,
      rol: 'Celosía de lamas verticales por paños, como en el diseño Nanca (madera, aluminio u hormigón → plástico reciclado del mismo aspecto): altura simple, doble o hasta cubierta, en rejilla global.', interfaz: 'Rieles de anclaje inferior, superior e intermedio (en doble altura) por la cara interior.', reparacion: 'Lama a lama; las alturas dobles son perfil continuo a medida ◇.' },
    { id: 'RIE', familia: 'exterior', nombre: 'Riel de anclaje de celosía 30 × 60', marca: 'PLASTICPeople · perfil reciclado ◇', rev: '30 × 60', fuente: 'NANCA', dims: [3000, 30, 60], mat: 'PB', masa: 1.7, ev: { masa: 'sim' }, ifc: 'IfcMember', montaje: 'manual', automontaje: false,
      rol: 'Riel continuo detrás de las lamas que las arriostra y las ancla a dados, tarima o cubierta.', interfaz: 'Tornillería inoxidable.', reparacion: 'Desmontable.' },
    { id: 'PAR', familia: 'cubierta', nombre: 'Par de cubierta inclinada', marca: 'GL24h · pala recuperada ◇', rev: '60 × 160 cada 0,6 m', fuente: 'DCON', dims: [3500, 60, 160], mat: 'GFR', masa: 18, ev: { masa: 'sim' }, ifc: 'IfcBeam', montaje: 'manual', automontaje: false,
      rol: 'Pares de la cubierta ligera a una o dos aguas sobre la placa i-Slab (traducción de las cubiertas inclinadas de Nanca).', interfaz: 'Durmiente atornillado a la placa · cumbrera.', reparacion: 'Desmontable.' },
    { id: 'CMB', familia: 'cubierta', nombre: 'Cumbrera o carrera alta', marca: 'GL24h · pala recuperada ◇', rev: '120 × 240', fuente: 'DCON', dims: [6000, 120, 240], mat: 'GFR', masa: 60, ev: { masa: 'sim' }, ifc: 'IfcBeam', montaje: 'grua', automontaje: false,
      rol: 'Viga de cumbrera apoyada en los piñones.', interfaz: 'Herraje a piñón.', reparacion: 'Apuntalar antes de soltar.' },
    { id: 'DUR', familia: 'cubierta', nombre: 'Durmiente de cubierta', marca: 'perfil reciclado ◇', rev: '120 × 60', fuente: 'DCON', dims: [6000, 120, 60], mat: 'GFR', masa: 12, ev: { masa: 'sim' }, ifc: 'IfcMember', montaje: 'manual', automontaje: false,
      rol: 'Apoyo de los pares sobre la placa de cubierta.', interfaz: 'Anclaje químico a la placa.', reparacion: 'Desmontable.' },
    { id: 'FAL', familia: 'cubierta', nombre: 'Faldón de tablero CPA con aislamiento PET', marca: 'PLASTICPeople CPA (cubierta y fachada)', rev: 'CPA 20 + PET 100 ◇', fuente: 'PB', dims: [1200, 3500, 120], mat: 'PB', masa: 23, ev: { masa: 'sim' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: false,
      rol: 'Cubierta ventilada a una o dos aguas con el aspecto de la chapa del original Nanca.', interfaz: 'Sobre pares con rastrel de ventilación.', reparacion: 'Panel a panel.' },
    { id: 'PIN', familia: 'cubierta', nombre: 'Piñón de tablero PLASTICPeople', marca: 'PLASTICPeople (acabado de fachada)', rev: 'triangular, 30 mm', fuente: 'PB', dims: [6000, 30, 2500], mat: 'PB', masa: 28, ev: { masa: 'sim' }, ifc: 'IfcWall', montaje: 'manual', automontaje: false,
      rol: 'Cierre de testero de la cubierta inclinada con el mismo tablero de la fachada.', interfaz: 'Sobre montantes al durmiente.', reparacion: 'Sustituible.' },
    { id: 'CUB', familia: 'exterior', nombre: 'Tablero de cubierta de porche', marca: 'PLASTICPeople CPA (cubierta y fachada)', rev: 'sobre viguetas, pendiente de evacuación ◇', fuente: 'PB', dims: [2400, 1200, 20], mat: 'PB', masa: 55, ev: { masa: 'sim' }, ifc: 'IfcCovering', montaje: 'manual', automontaje: false,
      rol: 'Cubierta ligera de porche con tablero CPA de cubierta y fachada.', interfaz: 'Tornillería con arandela estanca a viguetas.', reparacion: 'Sustituible.' },
    { id: 'DAP', familia: 'exterior', nombre: 'Dado de hormigón con árido RCD', marca: 'in situ', rev: '0,5 × 0,5 × 0,5 m ◇', fuente: 'DCON', dims: [500, 500, 500], mat: 'HA', masa: 288, ev: { masa: 'ref' }, ifc: 'IfcFooting', montaje: 'manual', automontaje: false,
      rol: 'Cimentación puntual de postes de porche y pórtico con árido reciclado de RCD ◇.', interfaz: 'Placa de anclaje con pernos.', reparacion: 'Demolible y reciclable como RCD.' },
    { id: 'PIS', familia: 'exterior', nombre: 'Piscina o alberca (fuera de alcance)', marca: '—', rev: 'solo representación', fuente: 'NANCA', dims: [6000, 3000, 1400], mat: 'HA', masa: 0, ev: {}, ifc: 'IfcSpace', montaje: 'manual', automontaje: false,
      rol: 'Elemento del modelo Nanca que la plataforma dibuja pero no construye ni computa.', interfaz: '—', reparacion: '—' },
    { id: 'PINZA', familia: 'util', nombre: 'Pinza doble cilindro', marca: 'CAD del equipo', rev: 'SolidCraft · 24 operaciones', fuente: 'CAD', dims: [480, 180, 368.65], mat: 'AC', masa: 9.9, ev: { masa: 'doc', dims: 'doc' }, ifc: 'equipo externo', montaje: '—', automontaje: false,
      rol: 'Plato 480 × 180 × 20, brida Ø110, tubos Ø76/Ø62 a 203,2 mm que bajan 320 mm, punta cónica Ø76→Ø24, 4 uñas, almohadillas Ø116 y referenciador en V. 3.669,3 cm³ en aluminio 6082.',
      interfaz: 'Núcleos del bloque. Sobre apoyo cerrado (carril) invade 218,4 mm con A1.', reparacion: 'Solo referencia de estudio.' }
  ];
  D.comp = (id) => D.COMP.find(c => c.id === id);

  /* ---------- Robots y equipos (plataforma PLAEX, documentado como especificación de concepto) ---------- */
  D.ROBOTS = {
    'R-COL': { nombre: 'R-COL · columna elevadora', base: 'AMR omnidireccional (E.BoxBot G4)', brazo: '6 ejes (Assistant G4)', alcanceZ: 3.0, alcanceXY: 1.3, alcanceH: 1.0, carga: 35, v: 0.9, vMover: 0.6, kPlace: 1.0, R: 1.4, huella: [0.8, 0.6], L1: 0.75, L2: 0.70, hombro: 0.18, muneca: 0.26, patasAbajo: 12, patasArriba: 8, energiaKW: 1.6, eurHora: 38, ev: 'doc' },
    'R-GRU': { nombre: 'R-GRU · mini grúa de orugas', base: 'orugas + 4 estabilizadores', brazo: 'pluma articulada telescópica + muñeca 3 ejes', alcanceZ: 8.5, alcanceXY: 8.0, alcanceH: 8.0, carga: 300, v: 0.45, vMover: 0.45, kPlace: 1.25, R: 2.2, huella: [2.4, 0.9], L1: 2.4, L2: 2.1, patasAbajo: 25, patasArriba: 15, energiaKW: 7.5, eurHora: 85, ev: 'doc' },
    'AGV': { nombre: 'Transpaleta G4', v: 1.1, cargaS: 20, descargaS: 15, cap: 36, ev: 'doc' }
  };
  D.TIEMPOS = { pick: 4, giro: 2, vBrazo: 0.8, vColumna: 0.25, retry: 7, place: { A1: 7, A2: 9, A2D: 9, C1: 6, C2: 6.5, RC1: 7, DIN: 22, VAR: 30 }, ev: 'doc' };
  D.PINZAS = {
    externa: { nombre: 'Pinza externa', sigAct: 1.2, sigRot: 0.6, embocador: false, referenciador: false, clamp: 0 },
    doble: { nombre: 'Doble cilindro (CAD)', sigAct: 0.15, sigRot: 0, embocador: false, referenciador: false, clamp: 1.5 },
    embocador: { nombre: 'Doble + embocador', sigAct: 0.15, sigRot: 0, embocador: true, referenciador: false, clamp: 1.5 },
    completa: { nombre: 'Completa (+ referenciador)', sigAct: 0.15, sigRot: 0, embocador: true, referenciador: true, clamp: 1.5 },
    lateral: { nombre: 'Lateral conceptual (Astra-02)', sigAct: 0.4, sigRot: 0.2, embocador: false, referenciador: true, clamp: 1.0, conceptual: true }
  };

  /* ---------- Neuronas CUEVA ---------- */
  // Neurona = punto de control que, si está activa, provoca una transición de estado en la pieza (NeuronaTipo.java)
  D.NEURONA_TIPOS = [
    { tipo: 'ALTA_RFID', etapa: 0, estado: 'ASIGNADA', lugar: 'fábrica', hw: 'Vector (E-P)' },
    { tipo: 'MOLDE_INICIO', etapa: 1, estado: 'EN_FABRICACION', lugar: 'fábrica', hw: 'Órbita Gate (ES-R1)' },
    { tipo: 'MOLDE_FIN', etapa: 1, estado: 'FABRICADA', lugar: 'fábrica', hw: 'Órbita Gate (ES-R1)' },
    { tipo: 'ALMACEN', etapa: 2, estado: 'EN_ALMACEN_FABRICA', lugar: 'fábrica', hw: 'Disco lectora D-LEC' },
    { tipo: 'GRUA_CARGA', etapa: 3, estado: 'CARGADA', lugar: 'fábrica', hw: 'Órbita Move (ES-C)' },
    { tipo: 'ARCO_SALIDA_FABRICA', etapa: 3, estado: 'EN_TRANSPORTE', lugar: 'fábrica', hw: 'Órbita (ES-B) + MC51' },
    { tipo: 'ARCO_ENTRADA_OBRA', etapa: 4, estado: 'EN_OBRA', lugar: 'obra', hw: 'Órbita (ES-B) + UR4' },
    { tipo: 'ROBOT_PINZA', etapa: 4, estado: 'EN_MONTAJE', lugar: 'obra', hw: 'Lector UHF en plato de pinza' },
    { tipo: 'GRUA_OBRA', etapa: 5, estado: 'MONTADA', lugar: 'obra', hw: 'Órbita Move Mini (ES-CM)' },
    { tipo: 'CERTIFICADORA', etapa: 6, estado: 'CERTIFICADA', lugar: 'obra', hw: 'Dron + Titán Go Visión (P-L2)' }
  ];
  D.ETAPAS = ['diseño', 'fabricación', 'almacén', 'transporte', 'obra', 'montada', 'certificada'];
  D.NEURONA_HW = [
    { cod: 'E-P', nombre: 'Vector', nivel: 'elemental', w: 0.49, eur: 108.81, ip: 'IP40', nota: 'M5Stack CoreS3 + DinBase · operario' },
    { cod: 'ES-B', nombre: 'Órbita', nivel: 'esencial', w: 21.5, ip: 'IP54', nota: 'Arduino VENTUNO Q · 40 TOPS · 4 puertos RF · 900 tags/s' },
    { cod: 'ES-D', nombre: 'Órbita Disco IA', nivel: 'esencial', nota: 'Ø260 · Pi 5 + Hailo-8L' },
    { cod: 'P-L2', nombre: 'Titán Go Visión', nivel: 'primaria', nota: 'Pi 5 8 GB + visión' },
    { cod: 'P-T', nombre: 'Titán', nivel: 'primaria', nota: 'RTX' },
    { cod: 'C-C', nombre: 'Atlas', nivel: 'central', w: 1518, nota: 'Dell R770 + RTX PRO 6000 96 GB' },
    { cod: 'D-LEC', nombre: 'Disco lectora de edificio', nivel: 'disco', nota: 'parche UHF · RPi4 · NVMe · PoE' },
    { cod: 'D-CAM', nombre: 'Disco neurona de campo', nivel: 'disco', ip: 'IP67', nota: 'solar · LoRa + UHF' }
  ];
  // Reglas de operación del gemelo de vivienda (rules.js, Cueva Hub)
  D.REGLAS_SENSOR = [
    { k: 'co2', etiqueta: 'CO₂', op: '>', v: 1300, u: 'ppm', min: 20, sev: 'seria' },
    { k: 'rh', etiqueta: 'Humedad relativa', op: '>', v: 78, u: '%', min: 90, sev: 'media' },
    { k: 'tmin', etiqueta: 'Temperatura baja', op: '<', v: 17, u: '°C', min: 0, sev: 'media' },
    { k: 'tmax', etiqueta: 'Temperatura alta', op: '>', v: 29, u: '°C', min: 0, sev: 'media' },
    { k: 'leak', etiqueta: 'Fuga', op: '≥', v: 1, u: '', min: 0, sev: 'crítica' }
  ];

  /* ---------- Climas (valores orientativos para el cálculo comparativo) ---------- */
  // zona CTE, grados-día calefacción base 18 (≈), enero T media y HR, carga de nieve sk kN/m², qb kN/m², invierno de cálculo
  D.CLIMAS = {
    malaga: { nombre: 'Málaga', zona: 'A3', HDD: 650, CDD: 900, Tene: 12.2, HRene: 0.70, sk: 0.2, qb: 0.42 },
    sevilla: { nombre: 'Sevilla', zona: 'B4', HDD: 850, CDD: 1350, Tene: 10.7, HRene: 0.76, sk: 0.2, qb: 0.42 },
    valencia: { nombre: 'Valencia', zona: 'B3', HDD: 950, CDD: 900, Tene: 10.4, HRene: 0.65, sk: 0.2, qb: 0.45 },
    menorca: { nombre: 'Menorca (Ciutadella)', zona: 'B3', HDD: 1050, CDD: 700, Tene: 10.9, HRene: 0.78, sk: 0.2, qb: 0.52 },
    barcelona: { nombre: 'Barcelona', zona: 'C2', HDD: 1300, CDD: 650, Tene: 9.0, HRene: 0.70, sk: 0.4, qb: 0.45 },
    bilbao: { nombre: 'Bilbao', zona: 'C1', HDD: 1500, CDD: 200, Tene: 9.0, HRene: 0.79, sk: 0.3, qb: 0.52 },
    madrid: { nombre: 'Madrid', zona: 'D3', HDD: 1900, CDD: 800, Tene: 6.3, HRene: 0.71, sk: 0.6, qb: 0.42 },
    burgos: { nombre: 'Burgos', zona: 'E1', HDD: 2900, CDD: 100, Tene: 2.6, HRene: 0.86, sk: 0.6, qb: 0.45 }
  };
  // CTE DB-HE 2019 Tabla 3.1.1.a · Ulim W/m²K (comprobar versión vigente)
  D.ULIM = {
    A: { muro: 0.70, cubierta: 0.50, suelo: 0.80, hueco: 2.7 }, B: { muro: 0.56, cubierta: 0.44, suelo: 0.75, hueco: 2.3 },
    C: { muro: 0.49, cubierta: 0.40, suelo: 0.70, hueco: 2.1 }, D: { muro: 0.41, cubierta: 0.35, suelo: 0.65, hueco: 1.8 }, E: { muro: 0.37, cubierta: 0.33, suelo: 0.59, hueco: 1.8 }
  };

  /* ---------- Parámetros de ciclo de vida (editables en la interfaz) ---------- */
  D.LCA = {
    vida: 50, redKg: 0.12, // kgCO2e/kWh (analytics.js, Cueva Hub)
    camion: 0.191, // kgCO2e/t·km WTW, camión rígido 12-20 t (GLEC v3.2, Puerto SCWC)
    barco: 0.012, // kgCO2e/t·km (referencia genérica)
    gasoilGrua: 2.68 * 12, // kgCO2e/h grúa móvil (12 L/h · 2,68 kg/L)
    distancias: { HA: 80, PXC: 250, PB: 120, otros: 300 }, // km por defecto · PXC importación opcional
    scopCal: 3.5, seerRef: 4.0, // bomba de calor
    residuoObra: { HA: 0.01, PXC: 0.02, PB: 0.06, otros: 0.04 },
    incineracion: 2.7, // kgCO2e/kg plástico mezclado incinerado sin recuperación (C fósil)
    reciclaje: 0.25, // kgCO2e/kg proceso de regranulado (C3)
    vertedero: 0.01,
    calidadD: 0.8, // factor de calidad del reciclado que sustituye virgen
    vidaPiel: 30, vidaInstal: 25, vidaCarpinteria: 35,
    botella: 0.025, // kg por botella de PET de 1,5 L
    articulado: 0.085, // kgCO2e/t·km WTW, camión articulado 40 t con carga completa (placas i-Slab) (GLEC v3, orden de magnitud)
    ropax: 0.06, // kgCO2e/t·km ferry RoPax de carga rodada (referencia genérica)
    obraHormigon: 30, // km de la central de hormigón in situ (zapatas, nivelación, relleno) ◇
    base: { convencional: 380, madera: 210, hormigon: 450 } // kgCO2e/m² A1-A3 (órdenes de magnitud de literatura)
  };

  /* ---------- Unidades de obra por modo de montaje (horas o segundos, ◇ estimación) ---------- */
  D.RENDIMIENTOS = {
    manual: { bloqueS: 55, pielM2H: 0.55, aislM2H: 0.25, carpUdH: 2.5, tabiqueMH: 1.1, cubiertaUdH: 0.6, instalM2H: 0.9, membranaM2H: 0.08, eurHora: 32, personas: 4 },
    automontaje: { bloqueS: 95, pielM2H: 0.9, aislM2H: 0.4, carpUdH: 4, tabiqueMH: 1.8, cubiertaUdH: 1.0, instalM2H: 1.2, membranaM2H: 0.12, eurHora: 0, personas: 3 },
    robot: { bloqueS: null, pielM2H: 0.55, aislM2H: 0.25, carpUdH: 2.5, tabiqueMH: 1.1, cubiertaUdH: 0.45, instalM2H: 0.9, membranaM2H: 0.08, eurHora: 32, personas: 2 }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
