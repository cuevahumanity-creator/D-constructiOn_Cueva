/* PLASTICPeople · catálogo de tableros, colores y mobiliario de colaboradores para configurar el aspecto de la casa.
   Datos de las fuentes públicas consultadas el 17-12-2026 (códigos S1–S34 al final). Los colores hex son aproximaciones
   inferidas de las fotos de muestra (no verificadas por el fabricante). No hay ensayos publicados (densidad, Euroclase, flexión):
   el fuego y la densidad se marcan como no verificados. Las medidas de mobiliario NO están publicadas: son estimaciones ◇. */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const P = CC.pp = {};

  P.EMPRESA = {
    nombre: 'PLASTICPeople Spain SL', web: 'https://weareplasticpeople.com/es/', matriz: 'https://plasticpeople.vn',
    sede: 'Vinyols i els Arcs (Tarragona) · nave en Reus · showrooms Materfad y Matter (Barcelona)', contacto: 'hola@plasticpeople.es',
    claims: ['100 % residuo plástico, sin aditivos ni tintes: el color sale del propio residuo', 'Más de 35 tipos de plástico aceptados', 'Durabilidad declarada > 50 años; 100 % reciclable', '1 t de material evita hasta 2 t de CO₂ (declaración, sin EPD publicada)', 'Garantía 3, 5 o 6 años según la fuente'],
    formatosES: [[2400, 1200], [1000, 1000]], formatosVN: [[2440, 1220], [1200, 600]], tolerancia: '±1 mm de espesor', plazo: '3 semanas bajo pedido', precioES: 'desde 20 €/m² (prensa)',
    pendientes: ['Ficha AIJU 0089659-1', 'Catálogo Projects FEB26', 'Euroclase EN 13501-1', 'Densidad y flexión ensayadas', '% por polímero']
  };

  // aspecto: mono | moteado | terrazo | marmolado | vitreo | piedra
  // ext: 'si' | 'recubrimiento' | 'no' · uv: true resistente | false decolora sin recubrimiento · suelo: 'si' | 'recubrimiento' | 'no'
  const F = (id, familia, nombre, aspecto, hex, tonos, espesores, o = {}) => ({ id, familia, nombre, aspecto, hex, tonos, espesores, formatos: o.formatos || [[2400, 1200], [1200, 600]], ext: o.ext || 'si', uv: o.uv !== false, suelo: o.suelo || 'si', residuo: o.residuo || 'plásticos mixtos', kgM2: o.kgM2, precio: o.precio || null, translucido: !!o.translucido, fuente: o.fuente || 'S1 S12', nota: o.nota || '', exteriorDecl: o.exteriorDecl });
  P.TABLEROS = [
    F('TPP', 'TPP', 'TPP', 'moteado', '#A39A8D', ['#9D927E', '#ADA595', '#C6C2C0', '#796F61'], [5, 10, 14, 20], { ext: 'recubrimiento', uv: false, suelo: 'recubrimiento', residuo: 'briks de leche (plástico + aluminio), ~1.200 briks/m²', nota: 'Mosaico de trozos del envase original, superficie acolchada.' }),
    F('TPP+', 'TPP', 'TPP+', 'moteado', '#A19C93', ['#9D968C', '#ADA89D', '#C2C0B8'], [5, 10, 14, 20], { ext: 'recubrimiento', uv: false, residuo: 'briks de leche', nota: 'Grano más pequeño que TPP.' }),
    F('TPA-SV', 'TPA', 'TPA Silver', 'mono', '#A4A19D', ['#AEACA8', '#9A9892', '#C7C5C3', '#7E7B74'], [5, 10, 14, 20], { residuo: 'briks (Tetra Pak)', precio: '€', nota: 'Liso y plano, parecido a mármol gris.', fuente: 'S1 S12 S20' }),
    F('TPA-GY', 'TPA', 'TPA+ Grey', 'mono', '#9E9D9C', ['#989896', '#A2A1A0', '#B1B1B1'], [5, 10, 14, 20], { residuo: 'briks (Tetra Pak)', nota: 'Más oscuro y uniforme.' }),
    F('CPA', 'CPA', 'CPA (cubierta y fachada)', 'mono', '#575C54', ['#9BA299', '#778074', '#494E41'], [6], { formatos: [[2390, 1150]], residuo: 'plásticos mixtos', nota: 'Panel de cubierta y fachada «flame retardant» (declarado); reduce el puente térmico hasta un 60 % (declarado).', exteriorDecl: true }),
    F('SPA-GY', 'SPA', 'SPA Gray', 'mono', '#9E9C9B', ['#9B9998', '#AAA7A6'], [5, 10, 14, 20], { residuo: 'Tetra Pak, >4.000 envases/m²', precio: '€€', nota: 'Aspecto de cemento, grano fino, reflejos plateados del aluminio.', fuente: 'S5 S12 S18' }),
    F('SPA-DG', 'SPA', 'SPA Dark Gray', 'mono', '#6E6C6B', ['#5F5D5C', '#7A7877'], [5, 10, 14, 20], { residuo: 'Tetra Pak', precio: '€€', fuente: 'S19', nota: 'Color aproximado (sin foto analizada).' }),
    F('SPA-BK', 'SPA', 'SPA Black', 'mono', '#242223', ['#282627', '#1C1B1C'], [5, 10, 14, 20], { residuo: 'Tetra Pak' }),
    F('SPA-BL', 'SPA', 'SPA Blue', 'mono', '#678EB4', ['#729AC0', '#5C83A9'], [5, 10, 14, 20], { residuo: 'Tetra Pak' }),
    F('SPA-RD', 'SPA', 'SPA Red', 'mono', '#A26D74', ['#A46F76', '#9A646A'], [5, 10, 14, 20], { residuo: 'Tetra Pak' }),
    F('SPA-GN', 'SPA', 'SPA Green', 'mono', '#7B9189', ['#768D84', '#889D97'], [5, 10, 14, 20], { residuo: 'Tetra Pak' }),
    F('GLZ-BL', 'GLAZE', 'GLAZE Blue', 'vitreo', '#2E3F7D', ['#2F4282', '#1E2C68', '#425693'], [5, 10, 14, 20], { translucido: true, nota: 'Duro, vítreo, semitranslúcido por zonas.' }),
    F('GLZ-RD', 'GLAZE', 'GLAZE Red', 'vitreo', '#933F40', ['#924243', '#9C5558'], [5, 10, 14, 20], { translucido: true, ext: 'recubrimiento', uv: false }),
    F('GLZ-GN', 'GLAZE', 'GLAZE Green', 'vitreo', '#117121', ['#0E6D1E', '#1C822C'], [5, 10, 14, 20], { translucido: true }),
    F('GLZ-OR', 'GLAZE', 'GLAZE Orange', 'vitreo', '#D9772B', ['#E08436', '#C9661F'], [5, 10, 14, 20], { translucido: true, ext: 'recubrimiento', uv: false, nota: 'Color aproximado (sin foto analizada).' }),
    F('TRZ-BL', 'TERRAZZO', 'TERRAZZO Blue', 'terrazo', '#737887', ['#7F818A', '#464E69', '#9DA1AA'], [10, 14, 20], { residuo: 'pajitas, tapones, mascarillas, etiquetas · ~17 kg/m²', kgM2: 17, nota: 'Requiere mecanizado de acabado.' }),
    F('TRZ-W1', 'TERRAZZO', 'TERRAZZO WI (blanco, partículas de color)', 'terrazo', '#B5AEB1', ['#D4D5DF', '#ADAAA6', '#8A7174', '#C45A4A', '#3E7DC6'], [10, 14, 20], { kgM2: 17 }),
    F('TRZ-W2', 'TERRAZZO', 'TERRAZZO WII (partículas oscuras)', 'terrazo', '#A8AAA9', ['#E3E4E2', '#C8CAC8', '#595A5A'], [10, 14, 20], { kgM2: 17 }),
    F('TRZ-MI', 'TERRAZZO', 'Terrazzo Marble Iberia', 'terrazo', '#D9D3CB', ['#E6E1DA', '#B9B0A6', '#7B726A'], [10, 14, 20], { precio: '€€€€', fuente: 'S15', nota: 'Color aproximado.' }),
    F('MHP-OC', 'MHP Mixed', 'MHP Ocean', 'marmolado', '#3E7DC6', ['#2D70C4', '#3888CB', '#2259B9', '#73A6D3'], [10, 14, 20], { ext: 'no', precio: '€€€', fuente: 'S8 S12 S17' }),
    F('MHP-ME', 'MHP Mixed', 'MHP Meadows', 'marmolado', '#AAC1B1', ['#DADEE2', '#C1D2C6', '#9CBDA1', '#6D9579'], [10, 14, 20], { ext: 'no' }),
    F('MHP-TF', 'MHP Mixed', 'Tuttifrutti', 'marmolado', '#96897B', ['#887B6E', '#9F9E82', '#C2C6B3', '#6F4648'], [10, 14, 20], { ext: 'no', nota: 'Salpicado multicolor.' }),
    F('STN-MA', 'MHP Stone', 'MARBLE', 'marmolado', '#D8D2C9', ['#DDD8CF', '#E4DFD9', '#CAC3B7'], [5, 10, 14, 20], { nota: 'Mezcla de terrazo y mármol.' }),
    F('STN-ON', 'MHP Stone', 'ONYX', 'marmolado', '#D1CEC7', ['#CFCCC4', '#DDDCD6'], [5, 10, 14, 20], { nota: '«Todos los tonos de blanco».' }),
    F('STN-GR', 'MHP Stone', 'GRANITE', 'piedra', '#B1B2B4', ['#D9DADB', '#ADAFB1', '#77787B'], [5, 10, 14, 20], { nota: 'Requiere mecanizado de acabado.' }),
    F('STN-QZ', 'MHP Stone', 'QUARTZ', 'marmolado', '#9E988C', ['#ACA79C', '#CCC9C0', '#6C6557'], [5, 10, 14, 20], { translucido: true, nota: 'Aspecto de «tormenta».' }),
    F('MSP-GA', 'MSP', 'MSP Galaxy', 'marmolado', '#5B8FB0', ['#597F97', '#85AEC8', '#3175A6'], [5, 10, 15], { ext: 'no', formatos: [[1200, 600]], residuo: 'bolsas de plástico, ~1.500 bolsas/m²', nota: 'Solo bajo pedido.' }),
    F('PAF', 'PAF', 'PAF', 'moteado', '#857867', ['#8E8975', '#7D735A', '#623F35'], [10, 15], { formatos: [[2440, 1220]], ext: 'recubrimiento', uv: false, residuo: 'films multicapa, sachets y etiquetas', nota: 'Brillante, con etiquetas visibles en mosaico.' }),
    F('PAF-YO', 'PAF', 'PAF Yogour', 'moteado', '#C9C3B9', ['#E2DDD5', '#B8B2A6', '#9A9488', '#D7C9A1'], [10, 15], { ext: 'recubrimiento', uv: false, precio: '€', residuo: 'tapas de yogur, >15.000 tapas/m², alto contenido de aluminio', fuente: 'S16', nota: 'Color aproximado.' }),
    F('FIR-CR', 'FIR', 'Cream (FIRE CREAM)', 'mono', '#E4DCC8', ['#EAE3D1', '#D9CFB8'], [10, 14, 20, 30], { precio: '€€€', residuo: 'residuo postindustrial y de construcción, >23 kg/m²', kgM2: 23, fuente: 'S13 S14 S27', nota: '«Fire resistant, halogen-free, self-extinguishing» (declarado). ACV y EPD de inèdit sin cifras publicadas. Color aproximado.' })
  ];
  P.POLES = [{ id: 'POL-35', seccion: [35, 35], largo: 2400 }, { id: 'POL-2242', seccion: [22, 42], largo: 2400 }, { id: 'POL-2353', seccion: [23, 53], largo: 2400 }, { id: 'POL-D26', diametro: 26, largo: 2400 }, { id: 'POL-D36', diametro: 36, largo: 2400 }];
  P.tablero = (id) => P.TABLEROS.find(t => t.id === id);
  P.ZONAS = [
    { id: 'fachada', nombre: 'Fachada (piel ventilada)', exterior: true, defecto: 'SPA-GY' },
    { id: 'zocalo', nombre: 'Zócalo (franja inferior)', exterior: true, defecto: 'SPA-BK' },
    { id: 'interior', nombre: 'Trasdosado interior', exterior: false, defecto: 'FIR-CR' },
    { id: 'tabiques', nombre: 'Tabiques', exterior: false, defecto: 'TPA-SV' },
    { id: 'suelo', nombre: 'Suelo técnico', exterior: false, suelo: true, defecto: 'TRZ-W2' },
    { id: 'mobiliario', nombre: 'Mobiliario y encimeras', exterior: false, defecto: 'TRZ-W1' }
  ];
  P.aspectoDefecto = () => Object.fromEntries(P.ZONAS.map(z => [z.id, z.defecto]));
  // validación de un tablero en una zona (aptitud declarada por el fabricante)
  P.validar = function (zona, id) {
    const t = P.tablero(id), z = P.ZONAS.find(q => q.id === zona), av = [];
    if (!t || !z) return av;
    if (z.exterior && t.ext === 'no') av.push({ sev: 'alta', txt: `${t.nombre} no es apto para exterior según la matriz de propiedades del fabricante.` });
    if (z.exterior && t.ext === 'recubrimiento') av.push({ sev: 'media', txt: `${t.nombre} necesita recubrimiento en exterior${t.uv ? '' : ' (se decolora con UV)'}.` });
    if (z.suelo && t.suelo !== 'si') av.push({ sev: 'media', txt: `${t.nombre} en suelo requiere recubrimiento.` });
    if (z.exterior) av.push({ sev: 'baja', txt: 'Sin Euroclase publicada: la fachada exige clasificación ensayada (EN 13501-1).' });
    return av;
  };

  /* ---------- Mobiliario ----------
     piezas: cajas [x0,y0,z0,x1,y1,z1] en mm (x ancho, y alto, z fondo; origen en la esquina trasera izquierda inferior) con ranura de
     material 'cuerpo' | 'sobre' | 'poste' | 'tierra' | 'cojin'. Todas las medidas son ◇ estimaciones: ningún colaborador publica dimensiones. */
  const caja = (x0, y0, z0, x1, y1, z1, m = 'cuerpo') => [x0, y0, z0, x1, y1, z1, m];
  const patas4 = (W, D, H, s = 35, m = 'poste') => [caja(0, 0, 0, s, H, s, m), caja(W - s, 0, 0, W, H, s, m), caja(0, 0, D - s, s, H, D, m), caja(W - s, 0, D - s, W, H, D, m)];
  P.MUEBLES = [
    { id: 'RICE-TAB', nombre: 'Taburete «street stool»', colaborador: 'Rice Studios / Rice Creative (Vietnam)', fuente: 'S1 S30', verificado: 'colaboración verificada; medidas ◇', dims: [300, 260, 300], estancia: ['salon', 'cocina'],
      desc: 'Inspirado en el taburete monobloque de la calle vietnamita; conjunto de 1 mesa + 3 taburetes con > 45 kg de plástico.',
      piezas: () => [caja(0, 230, 0, 300, 260, 300, 'sobre'), caja(0, 0, 0, 30, 230, 300), caja(270, 0, 0, 300, 230, 300), caja(30, 90, 135, 270, 120, 165)] },
    { id: 'RICE-MESA', nombre: 'Mesa baja «street table»', colaborador: 'Rice Studios / Rice Creative (Vietnam)', fuente: 'S1 S30', verificado: 'colaboración verificada; medidas ◇', dims: [700, 450, 700], estancia: ['salon'],
      piezas: () => [caja(0, 425, 0, 700, 450, 700, 'sobre'), caja(30, 0, 30, 60, 425, 670), caja(640, 0, 30, 670, 425, 670), caja(60, 200, 335, 640, 225, 365)] },
    { id: 'LIBRO', nombre: 'Estantería «Libro»', colaborador: 'esPattio (Impulse Days Barcelona 2024)', fuente: 'S29', verificado: 'producto verificado; medidas ◇', dims: [900, 1800, 350], estancia: ['salon', 'dormitorio'],
      desc: 'Estantería de planchas de plástico reciclado PLASTICPeople.',
      piezas: () => { const r = [caja(0, 0, 0, 20, 1800, 350), caja(880, 0, 0, 900, 1800, 350), caja(20, 0, 0, 880, 1800, 20)]; for (let k = 0; k < 5; k++) r.push(caja(20, 40 + k * 430, 20, 880, 60 + k * 430, 350, 'sobre')); return r; } },
    { id: 'MOTUS', nombre: 'Jardinera modular «Motus»', colaborador: 'CitySens Lab (Barcelona)', fuente: 'S27', verificado: 'producto verificado (FIRE CREAM, ACV de inèdit); medidas ◇', dims: [1200, 450, 500], estancia: ['exterior'],
      piezas: () => [caja(0, 0, 0, 1200, 450, 20), caja(0, 0, 480, 1200, 450, 500), caja(0, 0, 20, 20, 450, 480), caja(1180, 0, 20, 1200, 450, 480), caja(20, 30, 20, 1180, 50, 480), caja(20, 50, 20, 1180, 420, 480, 'tierra')] },
    { id: 'HU-CATA', alternativa: 'RICE-MESA', nombre: 'Mesa de cata', colaborador: 'HABIT UP SPACES · AMBIT, PLASTICPeople, inèdit, CitySens Lab, Aleteo', fuente: 'S26 S27 S28', verificado: 'proyecto verificado; medidas ◇', dims: [1800, 900, 800], estancia: ['salon', 'cocina'],
      piezas: () => [caja(0, 870, 0, 1800, 900, 800, 'sobre'), caja(60, 0, 60, 90, 870, 740), caja(1710, 0, 60, 1740, 870, 740), caja(90, 300, 385, 1710, 330, 415)] },
    { id: 'HU-TAB', nombre: 'Taburete alto', colaborador: 'HABIT UP SPACES', fuente: 'S26 S27', verificado: 'proyecto verificado; medidas ◇', dims: [380, 650, 380], estancia: ['cocina'],
      piezas: () => [caja(0, 625, 0, 380, 650, 380, 'sobre'), ...patas4(380, 380, 625), caja(35, 250, 35, 345, 270, 345)] },
    { id: 'HU-CARRO', nombre: 'Carro móvil', colaborador: 'HABIT UP SPACES', fuente: 'S26 S27', verificado: 'proyecto verificado; medidas ◇', dims: [800, 900, 500], estancia: ['cocina', 'salon'],
      piezas: () => [caja(0, 60, 0, 800, 80, 500, 'sobre'), caja(0, 450, 0, 800, 470, 500, 'sobre'), caja(0, 870, 0, 800, 900, 500, 'sobre'), ...patas4(800, 500, 870)] },
    { id: 'LUU-CUBO', nombre: 'Cubo con uniones ocultas', colaborador: "Luu's Atelier / An Hà (Vietnam)", fuente: 'S1', verificado: 'proyecto verificado; medidas ◇', dims: [450, 450, 450], estancia: ['salon', 'dormitorio'],
      desc: 'Cubo macizo de tablero con estructura interior de barras Poles.', piezas: () => [caja(0, 0, 0, 450, 450, 450)] },
    { id: 'LUU-APAR', nombre: 'Aparador con sobre de madera', colaborador: "Luu's Atelier / An Hà (Vietnam)", fuente: 'S1', verificado: 'proyecto verificado; medidas ◇', dims: [1600, 800, 450], estancia: ['salon'],
      piezas: () => [caja(0, 100, 0, 1600, 780, 450), caja(0, 780, 0, 1600, 800, 450, 'madera'), caja(40, 0, 40, 75, 100, 410, 'poste'), caja(1525, 0, 40, 1560, 100, 410, 'poste')] },
    { id: 'P4P-CELOSIA', nombre: 'Celosía de Poles', colaborador: "Pizza 4P's / Bloom Architecture (Poles 23×53 y Ø26)", fuente: 'S1 S11', verificado: 'proyecto verificado; módulo ◇', dims: [1200, 2200, 60], estancia: ['salon'],
      piezas: () => { const r = [caja(0, 0, 0, 1200, 30, 60, 'poste'), caja(0, 2170, 0, 1200, 2200, 60, 'poste')]; for (let k = 0; k < 13; k++) r.push(caja(k * 92, 30, 4, k * 92 + 23, 2170, 57, 'poste')); return r; } },
    // diseños propios Casa Circular hechos con los mismos tableros (para completar estancias)
    { id: 'CC-COCINA', alternativa: 'CC-COCINA-18', nombre: 'Cocina lineal 2,4 m', colaborador: 'Desarrollo CC con tableros PLASTICPeople', fuente: 'LAB', verificado: 'diseño propio ◇', dims: [2400, 900, 600], estancia: ['cocina'],
      piezas: () => { const r = [caja(0, 100, 0, 2400, 860, 580), caja(0, 860, 0, 2400, 900, 620, 'sobre'), caja(0, 0, 40, 2400, 100, 560, 'poste')]; for (let k = 1; k < 4; k++) r.push(caja(k * 600 - 2, 110, 580, k * 600 + 2, 850, 584, 'poste')); return r; } },
    { id: 'CC-COCINA-18', nombre: 'Cocina lineal 1,8 m', colaborador: 'Desarrollo CC con tableros PLASTICPeople', fuente: 'LAB', verificado: 'diseño propio ◇', dims: [1800, 900, 600], estancia: ['cocina'],
      piezas: () => { const r = [caja(0, 100, 0, 1800, 860, 580), caja(0, 860, 0, 1800, 900, 620, 'sobre'), caja(0, 0, 40, 1800, 100, 560, 'poste')]; for (let k = 1; k < 3; k++) r.push(caja(k * 600 - 2, 110, 580, k * 600 + 2, 850, 584, 'poste')); return r; } },
    { id: 'CC-MESA', nombre: 'Mesa de comedor', colaborador: 'Desarrollo CC con tableros PLASTICPeople', fuente: 'LAB', verificado: 'diseño propio ◇', dims: [1600, 750, 850], estancia: ['salon', 'cocina'],
      piezas: () => [caja(0, 730, 0, 1600, 750, 850, 'sobre'), caja(100, 0, 100, 140, 730, 750), caja(1460, 0, 100, 1500, 730, 750), caja(140, 600, 405, 1460, 630, 445)] },
    { id: 'CC-SILLA', nombre: 'Silla de tablero', colaborador: 'Desarrollo CC con tableros PLASTICPeople', fuente: 'LAB', verificado: 'diseño propio ◇', dims: [450, 820, 480], estancia: ['salon', 'cocina'],
      piezas: () => [caja(0, 430, 0, 450, 450, 450, 'sobre'), caja(0, 450, 0, 450, 820, 20), ...patas4(450, 450, 430)] },
    { id: 'CC-SOFA', alternativa: 'LUU-CUBO', nombre: 'Sofá modular', colaborador: 'Desarrollo CC con tableros PLASTICPeople', fuente: 'LAB', verificado: 'diseño propio ◇', dims: [2000, 800, 850], estancia: ['salon'],
      piezas: () => [caja(0, 0, 0, 2000, 300, 850), caja(80, 300, 150, 1920, 420, 850, 'cojin'), caja(0, 300, 0, 2000, 800, 150), caja(0, 300, 150, 80, 600, 850), caja(1920, 300, 150, 2000, 600, 850)] },
    { id: 'CC-CAMA', alternativa: 'CC-CAMA-90', nombre: 'Cama 150', colaborador: 'Desarrollo CC con tableros PLASTICPeople', fuente: 'LAB', verificado: 'diseño propio ◇', dims: [1600, 900, 2050], estancia: ['dormitorio'],
      piezas: () => [caja(0, 0, 0, 1600, 300, 2050), caja(30, 300, 30, 1570, 520, 2020, 'cojin'), caja(0, 0, 0, 1600, 900, 40)] },
    { id: 'CC-CAMA-90', nombre: 'Cama 90', colaborador: 'Desarrollo CC con tableros PLASTICPeople', fuente: 'LAB', verificado: 'diseño propio ◇', dims: [1000, 900, 2050], estancia: ['dormitorio'],
      piezas: () => [caja(0, 0, 0, 1000, 300, 2050), caja(30, 300, 30, 970, 520, 2020, 'cojin'), caja(0, 0, 0, 1000, 900, 40)] },
    { id: 'CC-ARMARIO', alternativa: 'LUU-CUBO', nombre: 'Armario 1,2 m', colaborador: 'Desarrollo CC con tableros PLASTICPeople', fuente: 'LAB', verificado: 'diseño propio ◇', dims: [1200, 2200, 600], estancia: ['dormitorio'],
      piezas: () => [caja(0, 0, 0, 1200, 2200, 600), caja(598, 60, 600, 602, 2140, 604, 'poste')] },
    { id: 'CC-LAVABO', nombre: 'Mueble de lavabo', colaborador: 'Desarrollo CC con tableros PLASTICPeople', fuente: 'LAB', verificado: 'diseño propio ◇', dims: [800, 850, 450], estancia: ['bano'],
      piezas: () => [caja(0, 150, 0, 800, 830, 450), caja(0, 830, 0, 800, 850, 470, 'sobre')] }
  ];
  P.mueble = (id) => P.MUEBLES.find(m => m.id === id);
  P.PROGRAMA = { // estancia → muebles en orden de colocación
    salon: ['CC-SOFA', 'RICE-MESA', 'LIBRO', 'LUU-APAR', 'CC-MESA', 'CC-SILLA', 'CC-SILLA', 'CC-SILLA', 'CC-SILLA', 'LUU-CUBO'],
    cocina: ['CC-COCINA', 'HU-CATA', 'HU-TAB', 'HU-TAB', 'HU-CARRO'],
    dormitorio: ['CC-CAMA', 'CC-ARMARIO', 'LUU-CUBO', 'LIBRO'],
    bano: ['CC-LAVABO'],
    exterior: ['MOTUS', 'MOTUS']
  };
  // volumen de tablero y tableros 2400 × 1200 equivalentes (con 15 % de retal ◇)
  P.consumo = function (m) {
    const cajas = m.piezas(); let vol = 0, area = 0;
    // panel macizo si su menor dimensión es ≤ 40 mm; si no, carcasa de tablero de 20 mm (las cajas del modelo son envolventes)
    cajas.forEach(([x0, y0, z0, x1, y1, z1, mat]) => { if (mat === 'tierra' || mat === 'cojin' || mat === 'madera') return; const d = [x1 - x0, y1 - y0, z1 - z0].sort((a, b) => a - b);
      if (d[0] <= 40) { vol += d[0] * d[1] * d[2] / 1e9; area += d[1] * d[2] / 1e6; } else { const sup = 2 * (d[0] * d[1] + d[0] * d[2] + d[1] * d[2]) / 1e6; vol += sup * 0.02; area += sup / 2; } });
    return { vol, kg: vol * 950, area, tableros: area * 1.15 / 2.88 };
  };

  P.FUENTES = {
    S1: 'https://weareplasticpeople.com/es/', S2: 'https://plasticpeople.vn/materials/', S5: 'https://plasticpeople.vn/material/spa/', S7: 'https://plasticpeople.vn/material/terrazzo/', S8: 'https://plasticpeople.vn/material/mhp/', S11: 'https://plasticpeople.vn/material/poles/',
    S12: 'Catálogo «BtoB – PLASTICPeople Materials Aug26 Eng-VN» (Google Drive, enlazado desde plasticpeople.vn)', S13: 'https://www.materialbank.com/eu/en-GB/brands/plasticpeople-2076', S14: 'https://www.materialbank.com/eu/en-GB/products/cream-102211403',
    S15: 'https://www.materialbank.com/eu/en-GB/products/terrazzo-marble-iberia-102211407', S16: 'https://www.materialbank.com/eu/en-GB/products/paf-yogour-102211401', S17: 'https://www.materialbank.com/eu/en-GB/products/ocean-102211405', S18: 'https://www.materialbank.com/eu/en-GB/products/spa-gray-102211397',
    S19: 'https://www.materialbank.com/eu/en-GB/products/spa-dark-gray-102211399', S20: 'https://www.materialbank.com/eu/en-GB/products/tpa-silver-102211409', S21: 'https://www.diaridetarragona.com/economia/197756/building-blocks-de-plastico-mh22169467.html',
    S26: 'https://dev.ambitcluster.org/en/the-cluster/what-we-do/news/habit-up-spaces-demuestra-el-potencial-del-diseno-circular-para-transformar-espacios-contract', S27: 'https://ineditinnova.com/en/els-residus-de-dificil-reciclatge-entren-a-linteriorisme-dalt-valor-gracies-al-projecte-habit-up-spaces/',
    S28: 'https://capital-riesgo.es/en/articles/acci-supports-a-project-to-transform-the-interior-design-of-collective-spaces-using-100-recycled-materials/', S29: 'https://espattiobrand.com/en/stories/fairs-partnerships-showrooms/impulse-days-furniture-design-barcelona-2024/',
    S30: 'https://saigoneer.com/saigon-environment/20722-plasticpeople-a-factory-where-dead-plastics-are-reborn-as-contemporary-furniture'
  };
  P.SIN_IDENTIFICAR = ['rmoob', 'manc', 'recyclast'];

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
