/* Portada de la plataforma (CC 3.7): un relato guiado sobre la casa Natura generada en vivo por el núcleo.
   Escena 3D a pantalla completa (VisorPro: cielo físico, sol real, AgX) con ocho láminas:
     01 El planeta plástico — un planeta flotante hecho con el plástico de la casa, a su volumen real en escama, cubierto
        de botellas, bolsas, sillas, cajas y latas; gente de plástico translúcido camina por él hasta que la naturaleza
        avanza, lo cubre de musgo, hierba y árboles y los entierra.
     02 De planeta a casa — el tiempo rebobina y el planeta se deshace en escama que vuela y levanta la casa en 4D.
     03 El sistema · 04 La fábrica · 05 El montaje · 06 El exterior iPath (anillo de piezas bicomponente) · 07 Tu casa ·
     08 La plataforma.
   Encima: marca D-constructiOn con la «O» iluminada (isotipo CUEVA animado), fichas con iconos, cifras con widgets
   (anillo de composición, barras por familia, curva de montaje, módulos de huella), puntos activos y ficha técnica.
   Debajo: panel de la casa, la cadena residuo → gestor → fábricas → obra → vuelta, iPath, la calculadora, las
   herramientas, el diseño activo, sus hallazgos y el ciclo C01–C09. Claro u oscuro según el tema de la plataforma.
   Regla de la casa: cian = documentado; ámbar ◇ = hipótesis o simulación. Nada aquí acredita aptitud. */
(function () {
  'use strict';
  const CC = window.CC, A = CC.app, D = CC.datos, f = A.f, T = window.THREE;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t;
  const ease = (x) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const MOD = 'nanca-natura';
  const ESCAMA = 330; // kg/m³ aparente de escama suelta ◇ (la misma que el tráiler)
  const U = { silla: 2500, botella: 25, pajita: 0.5, bala: 1.1 * 0.75 * 0.95 * 400 }; // g por unidad ◇ (comparador de la plataforma) · bala 400 kg/m³ ◇
  const ev = (k, txt) => `<span class="pt-ev ${k === 'doc' ? 'doc' : 'hip'}">${txt || (k === 'doc' ? 'documentado' : 'hipótesis ◇')}</span>`;
  const P = { v: null, r: null, cap: 0, guiada: true, tGuia: 0, raf: 0, el: null, hot: [], hotSel: null, ex: 0, A0: null, listo: false };
  const calc = (id) => A.secciones.modelos.calcular(id, 'dcon');
  const MARCA = (cls = '') => `<b class="dc-marca ${cls}">D-constructi<img class="dc-o" src="recursos/marcas/cueva-o.svg" alt="O">n</b>`;

  // ---------- iconos (trazo 1,6 sobre 24 × 24) ----------
  const IC = {
    planeta: '<circle cx="12" cy="12" r="6.5"/><path d="M3 15.5c3.5 2.4 14 -1.3 18 -6.5"/><path d="M8.5 8.2l1.6 1.2M13.6 13.3l1.4.6M11 15.4l.6 1.5"/>',
    escama: '<path d="M4 18 9 6l2 5 3-3 6 10z"/><path d="M6 6.5h2M15.5 4.5l1.5 1M19 9l1.2.5"/>',
    capas: '<path d="M12 3 3 8l9 5 9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 16.5l9 5 9-5"/>',
    fabrica: '<path d="M3 21V10l5 3V10l5 3V6h3v15z"/><path d="M16 9h5v12h-5"/><path d="M6 17h2M11 17h2"/>',
    robot: '<path d="M5 21h7M8.5 21v-4l3.5-5.5 4.5 2"/><circle cx="12" cy="11.5" r="1.4"/><path d="M16.5 13.5l2.5 3M12 10l-1-4.5h3.5"/>',
    ipath: '<path d="M3 17l9-4 9 4-9 4z"/><path d="M3 13l9-4 9 4"/><path d="M12 9V3M10 5l2-2 2 2"/>',
    casa: '<path d="M3 11 12 4l9 7v10H3z"/><path d="M9 21v-6h6v6"/>',
    rejilla: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    residuo: '<path d="M5 7h14l-1.5 14h-11z"/><path d="M3 7h18M9 7V4h6v3M10 11v6M14 11v6"/>',
    piezas: '<path d="M3 8h8v5H3zM13 8h8v5h-8zM8 13h8v5H8z"/>',
    reloj: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    hoja: '<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15z"/><path d="M5 19 14 10"/>',
    rayo: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  const ico = (k, cls = '') => `<svg class="pt-ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || ''}</svg>`;

  // ---------- widgets SVG ----------
  function donut(partes, txt) {
    const tot = partes.reduce((s, p) => s + p.v, 0) || 1, R = 15.9155; let acc = 0;
    return `<svg class="pt-w donut" viewBox="0 0 42 42"><circle cx="21" cy="21" r="${R}" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="5"/>${partes.map(p => { const k = p.v / tot * 100, s = `<circle cx="21" cy="21" r="${R}" fill="none" stroke="${p.col}" stroke-width="5" stroke-dasharray="${k.toFixed(2)} ${(100 - k).toFixed(2)}" stroke-dashoffset="${(25 - acc).toFixed(2)}"><title>${p.n}: ${f(k, 0)} %</title></circle>`; acc += k; return s; }).join('')}<text x="21" y="23.5" text-anchor="middle">${txt}</text></svg>`;
  }
  function barra(partes) {
    const tot = partes.reduce((s, p) => s + p.v, 0) || 1;
    return `<div class="pt-w pt-barw">${partes.map(p => `<i style="flex:${(p.v / tot).toFixed(4)};background:${p.col}" title="${p.n}: ${f(p.v)}"></i>`).join('')}</div>`;
  }
  function curva(ys, col) {
    const n = ys.length, mx = Math.max(...ys, 1), pts = ys.map((y, i) => `${(i / (n - 1) * 100).toFixed(1)},${(30 - y / mx * 27).toFixed(1)}`).join(' ');
    return `<svg class="pt-w curva" viewBox="0 0 100 32" preserveAspectRatio="none"><polygon points="0,32 ${pts} 100,32" fill="${col}" fill-opacity=".18"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`;
  }
  function columnas(vals, col) {
    const mx = Math.max(...vals.map(v => Math.abs(v.v)), 1);
    return `<div class="pt-w cols">${vals.map(v => `<div title="${v.n}: ${f(v.v / 1000, 1)} t CO₂e"><i style="height:${(Math.abs(v.v) / mx * 100).toFixed(1)}%;background:${v.v < 0 ? '#4FD1A5' : col}"></i><small>${v.n}</small></div>`).join('')}</div>`;
  }

  // ---------- masas por grupo constructivo (líneas del análisis) ----------
  const famDe = (l) => ((D.comp(String(l.id).split(' ')[0]) || {}).familia) || '';
  const idDe = (l) => String(l.id).split(' ')[0];
  function masa(r, pred) { return r.an.masas.lineas.reduce((s, l) => s + (pred(idDe(l), famDe(l)) ? l.masa : 0), 0); }

  // ---------- puntos activos sobre la casa ----------
  const HOT = [
    { id: 'islab', t: 'Matriz iSLAB', col: '#9aa0ab', ev: 'doc', sel: (p) => p.fam === 'islab' && !(p.nivel > 0), pm: (id, fa) => fa === 'islab', cuenta: (p) => p.fam === 'islab',
      txt: 'Placas de hormigón armado con fibras de la serie J sobre la trama de 750 mm. Fijan cota cero, ejes e interfaces; abajo como solera y arriba como forjado. Se unen con conectores: se pueden desmontar.',
      res: () => `Hormigón ${CC.islab && CC.islab.MATERIAL ? CC.islab.MATERIAL.nombre.split(' · ')[0] : 'HA-40'}; árido grueso reciclado de RCD en sustitución del ${f(CC.dcon.opciones(P.r.d).aridoRCD * 100, 0)} % ◇` },
    { id: 'plaex', t: 'Muro PLAEX Brick&Panel', col: '#29BC29', ev: 'doc', sel: (p) => p.fam === 'plaex' && p.tipo === 'A1' && !(p.nivel > 0), pm: (id, fa) => fa === 'plaex', cuenta: (p) => p.fam === 'plaex' && p.tipo !== 'VAR',
      txt: 'Bloque A1 de 406,4 × 203,2 × 101,6 mm y 11,3 kg, con dos núcleos y cola de milano: se apila en seco, sin mortero, y se vuelve a desmontar. Varillas de atado a la cimentación.',
      res: () => 'PLAEX-crete: más del 90 % residuo, termoplástico y árido de la construcción (plaex.ca)' },
    { id: 'piel', t: 'Piel PLASTICPeople ventilada', col: '#E8894A', ev: 'doc', sel: (p) => p.fam === 'pboard' && /^PB/.test(p.tipo), pm: (id, fa) => fa === 'pboard' || /^PB/.test(id), cuenta: (p) => p.fam === 'pboard',
      txt: 'Tablero de plástico reciclado de 2.400 × 1.200 mm atornillado sobre rastreles, con cámara ventilada detrás. Cada tablero se cambia o se recupera entero.',
      res: () => 'Envases, briks, tapones y plástico mixto prensados en caliente' },
    { id: 'celosia', t: 'Celosía de lama', col: '#c8a27a', ev: 'hip', sel: (p) => p.celosia && p.tipo === 'LMV', pm: (id) => id === 'LMV' || id === 'RIE', cuenta: (p) => p.tipo === 'LMV',
      txt: 'Lamas verticales de 45 × 100 mm cada 120 mm, en los lados y a la altura del diseño original Nanca. Tamizan el sol y las vistas del patio.',
      res: () => 'Lama de plástico reciclado; las de doble altura serían un perfil a medida ◇' },
    { id: 'cubierta', t: 'Cubierta y remates', col: '#56DCE6', ev: 'hip', sel: (p) => p.tipo === 'B-01' || p.tipo === 'ALB', pm: (id) => id === 'B-01' || id === 'ALB' || id === 'REM', cuenta: (p) => p.tipo === 'B-01' || p.tipo === 'ALB' || p.tipo === 'REM', alto: true,
      txt: 'Casetes de cubierta sobre la placa superior, aislamiento y grava; peto rematado con albardilla de tablero.',
      res: () => 'Casete y remates de plástico reciclado ◇' },
    { id: 'pergola', t: 'Pérgola y pórtico', col: '#F59E0B', ev: 'hip', sel: (p) => p.tipo === 'LAM' || p.tipo === 'VPR', pm: (id) => ['LAM', 'VPR', 'POS', 'VPO'].includes(id), cuenta: (p) => ['LAM', 'VPR', 'POS', 'VPO'].includes(p.tipo), alto: true,
      txt: 'Lamas de 50 × 140 mm cada 250 mm sobre vigas; los postes y jácenas del pórtico, de pala de aerogenerador recuperada.',
      res: () => 'Plástico reciclado y GFRP de pala ◇' }
  ];

  // ---------- láminas ----------
  const CAPS = [
    { id: 'planeta', t: 'El planeta plástico', dur: 19, i: 'planeta' }, { id: 'materiales', t: 'De planeta a casa', dur: 14, i: 'escama' },
    { id: 'sistema', t: 'El sistema', dur: 12, i: 'capas' }, { id: 'fabrica', t: 'La fábrica', dur: 13, i: 'fabrica' },
    { id: 'montaje', t: 'El montaje', dur: 17, i: 'robot' }, { id: 'ipath', t: 'El exterior · iPath', dur: 14, i: 'ipath' },
    { id: 'tucasa', t: 'Tu casa', dur: 14, i: 'casa' }, { id: 'plataforma', t: 'La plataforma', dur: 14, i: 'rejilla' }];
  const li = (col, b, s) => `<div class="pt-li"><i style="background:${col}"></i><div><b>${b}</b><span>${s}</span></div></div>`;
  function panelCap(i) {
    const r = P.r, c = CAPS[i], n = `<div class="pt-n">${String(i + 1).padStart(2, '0')} <small>/ ${String(CAPS.length).padStart(2, '0')}</small></div>`;
    if (!r) return `${n}<h2>${c.t}</h2><p>Generando la casa Natura con el núcleo de la plataforma…</p>`;
    const B = r.bal, casa = r.an.casa, V = B.plastico / ESCAMA, pl = P.pl;
    if (c.id === 'planeta') return `<div class="pt-k" id="ptFase">Hoy · un mundo de usar y tirar</div>
      ${li('#E8894A', `Plástico · ${f(B.plastico / 1000, 1)} t`, 'botellas, bolsas, film, cajas, sillas, briks y plástico mixto de difícil reciclaje')}
      ${li('#bdb5a8', `RCD · ${f(B.rcd / 1000, 1)} t ◇`, 'hormigón y fábrica de demolición, machacados como árido')}
      ${li('#cfc6e8', `Palas · ${f(B.pala / 1000, 1)} t ◇`, 'fibra de vidrio de aerogeneradores al final de su vida')}
      ${n}<h2>Un planeta hecho con el plástico de una casa</h2>
      <p>Todo el plástico que desvía la casa Natura, suelto en escama, ocupa <b>${f(V, 0)} m³</b>: una esfera de <b>${f(pl ? 2 * pl.R : 0, 1)} m</b> de diámetro. Sobre ella, gente de plástico. Si no hacemos nada, la naturaleza acaba enterrándolo todo… durante siglos.</p>${ev('hip', 'masas del núcleo · densidad aparente ◇')}`;
    if (c.id === 'materiales') return `<div class="pt-k">Lo que llega en bruto sale en formato</div>
      ${li('#E8894A', 'Tablero PLASTICPeople', '2.400 × 1.200 mm · 6, 12 y 20 mm · prensado de escama')}
      ${li('#29BC29', 'Bloque PLAEX A1', '406,4 × 203,2 × 101,6 mm · 11,3 kg · cola de milano')}
      ${li('#9aa0ab', 'Placa iSLAB serie J', 'trama de 750 mm · hormigón con árido RCD ◇')}
      ${li('#cfc6e8', 'Perfil de pala', 'postes y jácenas de GFRP recuperado ◇')}
      ${n}<h2>O lo convertimos en casa</h2><p>Rebobinamos. Un centro de gestión recibe el residuo en bruto, lo pesa, lo identifica con su código LER y lo separa. La escama limpia se convierte en tablero y en bloque, el árido vuelve al hormigón, y el planeta se deshace en una casa.</p>${ev('doc', 'formatos de catálogo')}`;
    if (c.id === 'sistema') return `<div class="pt-k">Pulsa los puntos de la casa</div>
      ${HOT.slice(0, 4).map(h => li(h.col, h.t, h.res())).join('')}
      ${n}<h2>Tres sistemas, una casa</h2><p>Matriz de hormigón iSLAB, muro de bloques PLAEX y piel PLASTICPeople ventilada: ${f(casa.piezas.length)} piezas con identidad propia, separables por familias al final de su vida.</p>${ev('doc', 'geometría y masas del núcleo')}`;
    if (c.id === 'fabrica') return `<div class="pt-k">Sin piel: muro PLAEX y matriz iSLAB a la vista</div>
      ${li('#56DCE6', 'Centro de gestión (CGM)', 'báscula, código LER, triaje y salida en bala, granza, escama o árido ◇')}
      ${li('#E8894A', 'PLASTICPeople', 'escama prensada en caliente en tablero')}
      ${li('#29BC29', 'PLAEX', 'IMIX8 y MATEx en dos contenedores de 40 pies · 2 operarios por turno')}
      ${li('#9aa0ab', 'iSLAB · iPath', 'prefabricado de hormigón con fibras; en iPath la plancha reciclada es la base y el molde perdido')}
      ${n}<h2>Del centro de gestión a la fábrica</h2><p>PLAEX escanea el residuo que entra con sensores y ajusta la máquina en marcha. El interior de sus equipos no está publicado: aquí se representa como caja negra.</p>${ev('doc', 'plaex.ca · consulta 20-12-2026')}`;
    if (c.id === 'montaje') return `<div class="pt-k" id="ptTarea">Montaje robotizado · 4D</div>
      <div class="pt-barra"><i id="ptBarra"></i></div><div class="pt-mini" id="ptPzs">0 / ${f(casa.piezas.length)} piezas</div>
      ${n}<h2>Se monta sola, hilada a hilada</h2><p><b>${f(r.plan.dias, 1)} días</b> de montaje robotizado con tres robots R-COL 24/7 y grúa para las placas: ${f(r.plan.plan.length)} tareas, ${f(r.plan.horasPersona, 0)} h·persona en turno.</p>${ev('hip', 'plan del núcleo · simulación')}`;
    if (c.id === 'ipath') {
      const IP = CC.ipath, ri = P.ip, tr = ri ? IP.tramo(ri.m2, 1) : null;
      return `<div class="pt-k">${A.esc(IP.LEMA)}</div>
      ${li('#E8894A', 'Base · plancha reciclada de 20 mm', 'PLASTICPeople · es a la vez molde perdido y matriz de fabricación')}
      ${li('#c9c3b8', 'Losa HA350 con fibra', `≈80 mm peatonal · ≈220 mm rodado · ${IP.PIEZA.losa.fibraKgM3} kg/m³ de fibra de neumático reciclado`)}
      ${li('#56DCE6', 'Identidad y montaje seco', 'RFID embebida, DPP y POI · se sustituye por tramos')}
      ${n}<h2>Fuera de casa, iPath</h2><p>El exterior se pavimenta con piezas bicomponente iPath de la serie J. Alrededor de la Natura, un anillo de <b>${ri ? f(ri.n) : '—'} piezas</b> (${ri ? f(ri.m2, 0) : '—'} m²): primero pista de los robots de montaje, después acera; o vuelve al stock. Con el modelo material de Aspe, ${tr ? f(tr.plasticoKg / 1000, 1) : '—'} t de plástico ◇.</p>${ev('doc', 'catálogo iPath · Aspe')} ${ev('hip', 'anillo de la Natura ◇')}`;
    }
    if (c.id === 'tucasa') return `<div class="pt-k">¿Cuánto residuo es tu casa?</div>
      <div class="pt-calc"><label><span>Superficie útil</span><input type="range" min="40" max="320" step="5" value="${Math.round(casa.areaUtil / 5) * 5}" id="ptM2"><b id="ptM2v"></b></label><div class="pt-eq" id="ptEq"></div></div>
      ${n}<h2>Tu casa, en residuo</h2><p>Proporción de la Natura traducida: ${f(B.total / casa.areaUtil, 0)} kg/m² útil. Ajusta la superficie y mira a qué equivale.</p><div class="pt-fila"><button class="pt-b lima" data-ir="disenar">Diseñar mi casa →</button><button class="pt-b" data-ir="modelos">Ver los 14 modelos</button></div>`;
    return `<div class="pt-k">Doce herramientas sobre el mismo núcleo</div>
      <div class="pt-mapa">${A.TABS.filter(t => t.id !== 'inicio').map(t => `<button data-ir="${t.id}"><small>${t.n}</small>${t.t}</button>`).join('')}<a href="trailer.html" target="_blank">▶ Tráiler</a></div>
      ${n}<h2>Todo lo que puedes hacer aquí</h2><p>Diseñar, calcular, cuantificar la huella, planificar el montaje humano, el automontaje y el robotizado, y seguir cada pieza con su pasaporte. En local, sin red.</p>`;
  }

  // ---------- texturas y geometrías ----------
  let semilla = 7; const rnd = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  function paleta() { const pal = []; CC.pp.TABLEROS.forEach(t => pal.push(t.hex, ...(t.tonos || []).slice(0, 2))); return pal; }
  function texEscama(rep = [7, 3]) {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), pal = paleta();
    g.fillStyle = '#6f6a62'; g.fillRect(0, 0, 512, 512); semilla = 7;
    for (let i = 0; i < 5600; i++) { g.save(); g.translate(rnd() * 512, rnd() * 512); g.rotate(rnd() * 6.3); g.fillStyle = pal[Math.floor(rnd() * pal.length)]; g.globalAlpha = 0.55 + rnd() * 0.35; const w = 3 + rnd() * 9, h = 2 + rnd() * 6; g.fillRect(-w / 2, -h / 2, w, h); g.restore(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 4; return t;
  }
  const limpia = (g) => { ['uv1', 'uv2', 'color'].forEach(k => g.attributes[k] && g.deleteAttribute(k)); if (!g.attributes.uv) g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g.index ? g : g; };
  function fundir(partes) { const gs = partes.map(p => { let g = p.index ? p.toNonIndexed() : p; return limpia(g); }); const g = T.mergeGeometries(gs); g.computeBoundingSphere(); return g; }
  const geo = {
    botella: () => { const pr = [[0, 0], [0.042, 0], [0.046, 0.01], [0.046, 0.15], [0.03, 0.2], [0.016, 0.225], [0.016, 0.25], [0, 0.25]].map(([x, y]) => new T.Vector2(x, y)); return new T.LatheGeometry(pr, 9).translate(0, -0.05, 0).rotateZ(Math.PI / 2); },
    bolsa: () => { const g = new T.PlaneGeometry(0.55, 0.42, 6, 5); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 11 + y * 7) * 0.05 + Math.cos(y * 15) * 0.03); } g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g; },
    silla: () => fundir([new T.BoxGeometry(0.46, 0.04, 0.44).translate(0, 0.44, 0), new T.BoxGeometry(0.46, 0.42, 0.04).translate(0, 0.66, -0.2).rotateX(-0.12),
      ...[[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].map(([x, z]) => new T.CylinderGeometry(0.025, 0.03, 0.44, 5).translate(x, 0.22, z)),
      new T.BoxGeometry(0.04, 0.04, 0.4).translate(-0.24, 0.62, 0), new T.BoxGeometry(0.04, 0.04, 0.4).translate(0.24, 0.62, 0)]).rotateZ(1.1).translate(0, 0.12, 0),
    caja: () => fundir([new T.BoxGeometry(0.56, 0.04, 0.38).translate(0, 0.02, 0), ...[-1, 1].map(s => new T.BoxGeometry(0.56, 0.26, 0.03).translate(0, 0.15, s * 0.175)), ...[-1, 1].map(s => new T.BoxGeometry(0.03, 0.26, 0.38).translate(s * 0.265, 0.15, 0))]),
    lata: () => new T.CylinderGeometry(0.033, 0.033, 0.12, 8).rotateZ(Math.PI / 2),
    trozo: () => new T.BoxGeometry(0.16, 0.03, 0.1),
    persona: () => fundir([
      ...[-1, 1].map(s => new T.CylinderGeometry(0.075, 0.06, 0.82, 7).translate(s * 0.1, 0.41, 0)),
      new T.CylinderGeometry(0.19, 0.14, 0.64, 10).translate(0, 1.13, 0), new T.SphereGeometry(0.16, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 1.44, 0),
      ...[-1, 1].map(s => new T.CylinderGeometry(0.055, 0.045, 0.66, 6).rotateZ(s * 0.1).translate(s * 0.26, 1.1, 0)),
      new T.CylinderGeometry(0.05, 0.05, 0.08, 6).translate(0, 1.55, 0), new T.SphereGeometry(0.125, 12, 10).translate(0, 1.7, 0)]),
    brizna: () => new T.ConeGeometry(0.035, 0.17, 3, 1).translate(0, 0.085, 0),
    arbol: () => { const t = new T.CylinderGeometry(0.06, 0.1, 0.75, 6).translate(0, 0.37, 0), c1 = new T.IcosahedronGeometry(0.55, 1).translate(0, 1.05, 0), c2 = new T.IcosahedronGeometry(0.4, 1).translate(0.24, 1.4, 0.1), c3 = new T.IcosahedronGeometry(0.36, 1).translate(-0.22, 1.3, -0.12);
      const pinta = (g, col) => { g = g.toNonIndexed(); const n = g.attributes.position.count, a = new Float32Array(n * 3), cc = new T.Color(col); for (let i = 0; i < n; i++) { a[i * 3] = cc.r; a[i * 3 + 1] = cc.g; a[i * 3 + 2] = cc.b; } g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); ['uv1', 'uv2'].forEach(k => g.attributes[k] && g.deleteAttribute(k)); return g; };
      return T.mergeGeometries([pinta(t, '#6b5238'), pinta(c1, '#4f8f34'), pinta(c2, '#63a33c'), pinta(c3, '#5a9a38')]); }
  };

  // material que la naturaleza «se traga»: la instancia se encoge, se hunde en su normal y verdea cuando el frente la pasa
  function inyectar(mat, U, clave, modo) {
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uFrente = U.uFrente;
      const cuerpo = modo === 'brota'
        ? 'float ent = smoothstep(aAng + 0.05, aAng + 0.16, uFrente); vEnt = 0.0; transformed *= ent;'
        : 'float ent = smoothstep(aAng, aAng + 0.08, uFrente); vEnt = ent; transformed *= (1.0 - ent * 0.96); transformed.y -= ent * 0.35;';
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aAng; uniform float uFrente; varying float vEnt;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + cuerpo);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vEnt;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.17, 0.27, 0.08), vEnt * 0.85);');
    };
    mat.customProgramCacheKey = () => 'pt37-' + clave + '-' + modo;
    return mat;
  }

  // ---------- escena 01–02: el planeta plástico ----------
  function crearPlaneta(v, r) {
    const lig = !!v.ligero, casa = r.an.casa, box = v.caja, c = box.getCenter(new T.Vector3()), sz = box.getSize(new T.Vector3()), yT = casa.yTerreno || 0;
    const Vm = r.bal.plastico / ESCAMA, R = Math.cbrt(3 * Vm / (4 * Math.PI));
    const acc = v.acceso || 'N', lat = v.dirLado(acc === 'N' || acc === 'S' ? 'E' : 'S');
    const ext = Math.abs(lat.x) > 0.5 ? sz.x : sz.z, centro = c.clone().addScaledVector(lat, ext / 2 + R + 4.5); centro.y = yT + R + 2.8;
    const U = { uFrente: { value: 0 }, uPolo: { value: new T.Vector3(0.5, 0.78, 0.36).normalize() } };
    const g = new T.Group(); g.name = 'ptPlaneta'; g.position.copy(centro); v.scene.add(g);
    const giro = new T.Group(); g.add(giro);
    const polo = U.uPolo.value, angDe = (n) => Math.acos(cl(n.dot(polo), -1, 1)) / Math.PI;
    // núcleo: escama compactada que verdea con el frente
    const mc = new T.MeshStandardMaterial({ map: texEscama([6, 3]), roughness: 0.8 });
    mc.onBeforeCompile = (sh) => {
      sh.uniforms.uFrente = U.uFrente; sh.uniforms.uPolo = U.uPolo;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPo = normalize(position);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPo; uniform float uFrente; uniform vec3 uPolo;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          float an = acos(clamp(dot(vPo, uPolo), -1.0, 1.0)) / 3.14159265;
          float rr = fract(sin(dot(vPo.xy * 97.3 + vPo.z * 17.1, vec2(12.9898, 78.233))) * 43758.5453);
          float bo = 0.03 * sin(vPo.x * 23.0) * cos(vPo.z * 19.0);
          float k = smoothstep(an - 0.03, an + 0.01, uFrente + bo);
          vec3 musgo = mix(vec3(0.16, 0.30, 0.07), vec3(0.34, 0.50, 0.14), rr);
          diffuseColor.rgb = mix(diffuseColor.rgb, musgo, k);`);
    };
    mc.customProgramCacheKey = () => 'pt37-nucleo';
    const nucleo = new T.Mesh(new T.IcosahedronGeometry(R * 0.965, lig ? 4 : 6), mc); nucleo.castShadow = true; nucleo.receiveShadow = true; giro.add(nucleo);
    // reparto de Fibonacci sobre la esfera con desorden
    const sobre = (n, fn) => { const ga = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, rr = Math.sqrt(1 - y * y), th = ga * i + rnd() * 0.6; const nn = new T.Vector3(Math.cos(th) * rr, y, Math.sin(th) * rr).add(new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.05)).normalize(); fn(i, nn); } };
    const o = new T.Object3D(), up = new T.Vector3(0, 1, 0), q = new T.Quaternion(), qr = new T.Quaternion(), col = new T.Color();
    const colocar = (nn, h, giroLibre = 1, incl = 0.25) => { o.position.copy(nn).multiplyScalar(R * 0.965 + h); q.setFromUnitVectors(up, nn); qr.setFromAxisAngle(up, rnd() * Math.PI * 2 * giroLibre); o.quaternion.copy(q).multiply(qr); o.rotateX((rnd() - 0.5) * incl); o.rotateZ((rnd() - 0.5) * incl); };
    const capa = (gf, n, mat, colores, h, escala, clave, modo = 'traga') => {
      const gg = gf(); const im = new T.InstancedMesh(gg, inyectar(mat, U, clave, modo), n), ang = new Float32Array(n);
      sobre(n, (i, nn) => { colocar(nn, typeof h === 'function' ? h() : h); const e = typeof escala === 'function' ? escala() : escala; o.scale.setScalar(e); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.set(colores[Math.floor(rnd() * colores.length)])); ang[i] = angDe(nn) + (rnd() - 0.5) * 0.03; });
      gg.setAttribute('aAng', new T.InstancedBufferAttribute(ang, 1)); im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false; giro.add(im); return im;
    };
    semilla = 41;
    const k = lig ? 0.35 : 1, pal = paleta();
    const PET = ['#a9d3e0', '#8fc4d6', '#c7e6d4', '#e9f2f4', '#7fb3c9', '#9fd0b8'], VIVO = ['#d9452b', '#f2c230', '#2f6fd1', '#2ea05a', '#e8894a', '#f4f1e8', '#8c3fb8', '#1f1f22'];
    capa(geo.botella, Math.round(1100 * k), new T.MeshStandardMaterial({ roughness: 0.18, metalness: 0.0, transparent: true, opacity: 0.86 }), PET, () => 0.03 + rnd() * 0.05, () => 1.4 + rnd() * 0.9, 'botella');
    capa(geo.bolsa, Math.round(460 * k), new T.MeshStandardMaterial({ roughness: 0.55, side: T.DoubleSide }), ['#f4f4ef', '#e6e1d6', '#2a2b2e', '#3b6fb0', '#c9d6dc', '#d6c08a'], 0.04, () => 0.9 + rnd() * 1.1, 'bolsa');
    capa(geo.silla, Math.round(70 * k) + 8, new T.MeshStandardMaterial({ roughness: 0.42 }), ['#f4f1e8', '#f4f1e8', '#2b2c2f', '#3d6b3a', '#c9c2b2'], 0.05, () => 1.3 + rnd() * 0.4, 'silla');
    capa(geo.caja, Math.round(130 * k), new T.MeshStandardMaterial({ roughness: 0.5 }), ['#2f6fd1', '#d9452b', '#f2c230', '#2ea05a', '#3a3c40'], 0.02, () => 1.1 + rnd() * 0.5, 'caja');
    capa(geo.lata, Math.round(320 * k), new T.MeshStandardMaterial({ roughness: 0.3, metalness: 0.75 }), ['#c7cdd2', '#d9452b', '#2a6bd6', '#e7e7e7', '#d8b23a'], 0.03, () => 1.5 + rnd() * 0.6, 'lata');
    capa(geo.trozo, Math.round(900 * k), new T.MeshStandardMaterial({ roughness: 0.6 }), pal.concat(VIVO), 0.012, () => 0.8 + rnd() * 1.6, 'trozo');
    // la naturaleza: hierba y árboles que brotan detrás del frente
    capa(geo.brizna, Math.round(lig ? 1600 : 7000), new T.MeshStandardMaterial({ roughness: 0.9 }), ['#5f9a3a', '#7cb648', '#97c95a', '#4e8a33', '#b0d46a'], -0.02, () => 0.5 + rnd() * 0.9, 'brizna', 'brota');
    const mArbol = new T.MeshStandardMaterial({ roughness: 0.82, vertexColors: true });
    capa(geo.arbol, lig ? 18 : 46, mArbol, ['#ffffff', '#e4f2d8', '#d2e8c0'], -0.05, () => 0.8 + rnd() * 0.9, 'arbol', 'brota');
    // gente de plástico translúcido
    const NP = lig ? 22 : 54, gp = geo.persona(), mp = new T.MeshPhysicalMaterial({ roughness: 0.14, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.88, emissive: '#000000' });
    mp.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.38;'); };
    mp.customProgramCacheKey = () => 'pt37-gente';
    const gente = new T.InstancedMesh(gp, mp, NP); gente.castShadow = true; gente.receiveShadow = true; gente.frustumCulled = false; giro.add(gente);
    const PERS = []; const PC = ['#ff4d6d', '#ffd23f', '#3fa7ff', '#47e5bc', '#ff8f3f', '#c77dff', '#8ee3f5', '#f5f5f0', '#9bff6a'];
    sobre(NP, (i, nn) => { const t0 = new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).projectOnPlane(nn).normalize(); PERS.push({ n0: nn, t0, w: (0.1 + rnd() * 0.12) * (rnd() < 0.5 ? -1 : 1), fase: rnd() * 6, s: 1.0 + rnd() * 0.3, h: 0 }); gente.setColorAt(i, col.set(PC[i % PC.length])); });
    const nP = new T.Vector3(), tP = new T.Vector3(), xP = new T.Vector3(), mB = new T.Matrix4(), sc = new T.Vector3(), pos = new T.Vector3();
    let tPrev = 0;
    function pintarGente(tg) {
      const dt = tg < tPrev ? 0 : Math.min(0.1, tg - tPrev); if (tg < tPrev) PERS.forEach(p => { p.a = 0; }); tPrev = tg;
      for (let i = 0; i < NP; i++) {
        const p = PERS[i];
        // caminan por un círculo máximo; se paran y se hunden cuando el frente los alcanza (ángulo en su sitio actual)
        p.a = (p.a || 0) + dt * p.w * (1 - p.h * 0.97); const a = p.a + p.fase * 0.02, ca = Math.cos(a), sa = Math.sin(a);
        nP.copy(p.n0).multiplyScalar(ca).addScaledVector(p.t0, sa).normalize();
        tP.copy(p.n0).multiplyScalar(-sa).addScaledVector(p.t0, ca).normalize(); if (p.w < 0) tP.negate();
        const enterr = sm((U.uFrente.value - angDe(nP) - 0.02) / 0.14); p.h = enterr;
        xP.crossVectors(nP, tP).normalize();
        const bob = Math.abs(Math.sin(tg * 5.2 + p.fase)) * 0.05 * (1 - enterr);
        pos.copy(nP).multiplyScalar(R * 0.965 - 0.04 + bob - enterr * 1.95 * p.s);
        mB.makeBasis(xP, nP, tP); mB.setPosition(pos);
        const balanceo = Math.sin(tg * 2.6 + p.fase) * 0.05 * (1 - enterr) + enterr * 0.35;
        o.matrix.makeRotationZ(balanceo); mB.multiply(o.matrix); mB.scale(sc.setScalar(p.s));
        gente.setMatrixAt(i, mB);
      }
      gente.instanceMatrix.needsUpdate = true;
    }
    pintarGente(0);
    // escamas que vuelan del planeta a la casa (lámina 02)
    const NF = lig ? 500 : 1500, fm = new T.InstancedMesh(new T.BoxGeometry(1, 0.1, 0.62), new T.MeshStandardMaterial({ roughness: 0.55, side: T.DoubleSide }), NF);
    fm.castShadow = false; fm.frustumCulled = false; fm.visible = false; v.scene.add(fm);
    const ps = casa.piezas.filter(p => !p.oculto && ['plaex', 'pboard', 'islab', 'lab', 'envolvente', 'exterior'].includes(p.fam) && p.tipo !== 'SUE');
    const w = ps.map(p => p.sx * p.sy + p.sy * p.sz + p.sx * p.sz), W = w.reduce((a, b) => a + b, 0);
    const reposo = new Float32Array(NF * 3), dest = new Float32Array(NF * 3), sem = new Float32Array(NF * 4);
    semilla = 99;
    for (let i = 0; i < NF; i++) {
      const nn = new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(R * 0.98);
      reposo[i * 3] = centro.x + nn.x; reposo[i * 3 + 1] = centro.y + nn.y; reposo[i * 3 + 2] = centro.z + nn.z;
      let qq = rnd() * W, kk = 0; while (qq > w[kk] && kk < ps.length - 1) { qq -= w[kk]; kk++; } const p = ps[kk];
      let lx = (rnd() - 0.5) * p.sx, ly = (rnd() - 0.5) * p.sy, lz = (rnd() - 0.5) * p.sz; const cara = Math.floor(rnd() * 3);
      if (cara === 0) ly = p.sy / 2; else if (cara === 1) lx = Math.sign(lx || 1) * p.sx / 2; else lz = Math.sign(lz || 1) * p.sz / 2;
      const r0 = p.rot || 0, cs = Math.cos(r0), sn = Math.sin(r0); dest[i * 3] = p.x + lx * cs + lz * sn; dest[i * 3 + 1] = p.y + ly; dest[i * 3 + 2] = p.z - lx * sn + lz * cs;
      sem[i * 4] = rnd(); sem[i * 4 + 1] = rnd(); sem[i * 4 + 2] = rnd(); sem[i * 4 + 3] = rnd();
      fm.setColorAt(i, col.set(pal[Math.floor(rnd() * pal.length)]));
    }
    function vuelo(kv, tg) { // kv: 0 en el planeta · 1 todo en la casa
      let suma = 0;
      for (let i = 0; i < NF; i++) {
        const d = sem[i * 4] * 0.5, ki = sm((kv - d) / 0.5); suma += ki;
        const x = lerp(reposo[i * 3], dest[i * 3], ki), z = lerp(reposo[i * 3 + 2], dest[i * 3 + 2], ki), y = lerp(reposo[i * 3 + 1], dest[i * 3 + 1], ki) + Math.sin(ki * Math.PI) * (3 + sem[i * 4 + 1] * 5);
        o.position.set(x, y, z); const gi = ki * (8 + sem[i * 4 + 2] * 10) + tg * (ki > 0 && ki < 1 ? 3 : 0); o.rotation.set(sem[i * 4 + 3] * 6 + gi, sem[i * 4 + 1] * 6 + gi * 0.6, gi * 0.3);
        o.scale.setScalar(lerp(0.26, 0.09, ki) * (ki > 0.985 || ki < 0.002 ? 0 : 1)); o.updateMatrix(); fm.setMatrixAt(i, o.matrix);
      }
      fm.instanceMatrix.needsUpdate = true; fm.visible = kv > 0 && kv < 0.999;
      const resto = 1 - suma / NF, e = Math.cbrt(Math.max(0, resto)); g.scale.setScalar(Math.max(0.001, e)); g.visible = resto > 0.004;
    }
    return { g, giro, U, R, centro, V: Vm, gente, pintarGente, vuelo, fm, NP };
  }

  // ---------- escena 06: anillo perimetral iPath ----------
  function crearIPath(v, r) {
    const casa = r.an.casa, yT = casa.yTerreno || 0, b = new T.Box3();
    casa.piezas.forEach(p => { if (p.oculto || !p.sx || p.fam === 'exterior') return; const k = CC.casa.caja(p); b.expandByPoint(new T.Vector3(k[0], k[1], k[2])); b.expandByPoint(new T.Vector3(k[3], k[4], k[5])); });
    const gap = 1.2, L = 3, W = 1.5, x0 = b.min.x - gap - W, x1 = b.max.x + gap + W, z0 = b.min.z - gap - W, z1 = b.max.z + gap + W;
    // perímetro en orden de colocación: esquinas J1 (1,5 × 1,5) y tramos de J2 (3 × 1,5 ajustados al lado)
    const piezas = [], esq = (x, z) => piezas.push({ x, z, lx: W, lz: W });
    const tira = (a0, a1, fijo, eje, rev) => { const n = Math.max(1, Math.round((a1 - a0) / L)), l = (a1 - a0) / n, ps = []; for (let i = 0; i < n; i++) { const m = a0 + (i + 0.5) * l; ps.push(eje === 'x' ? { x: m, z: fijo, lx: l, lz: W } : { x: fijo, z: m, lx: W, lz: l }); } piezas.push(...(rev ? ps.reverse() : ps)); };
    // CC 3.9: el anillo sigue el perímetro de la planta baja (CC.ipath.anilloPB); si no hay placas de planta baja, rectángulo como antes
    const pb = CC.ipath && CC.ipath.anilloPB ? CC.ipath.anilloPB(casa.piezas) : null;
    if (pb && pb.piezas.length) { const cxp = (pb.huella.x0 + pb.huella.x1) / 2, czp = (pb.huella.z0 + pb.huella.z1) / 2; pb.piezas.map(q => ({ x: q.x, z: q.z, lx: q.l + 0.02, lz: q.a + 0.02, ang: Math.atan2(q.z - czp, q.x - cxp) })).sort((p1, p2) => p1.ang - p2.ang).forEach(q => piezas.push(q)); }
    else { esq(x0 + W / 2, z0 + W / 2); tira(x0 + W, x1 - W, z0 + W / 2, 'x'); esq(x1 - W / 2, z0 + W / 2); tira(z0 + W, z1 - W, x1 - W / 2, 'z');
    esq(x1 - W / 2, z1 - W / 2); tira(x0 + W, x1 - W, z1 - W / 2, 'x', true); esq(x0 + W / 2, z1 - W / 2); tira(z0 + W, z1 - W, x0 + W / 2, 'z', true); }
    const n = piezas.length, TB = 0.02, TC = 0.08;
    const mB = new T.MeshStandardMaterial({ roughness: 0.6 }), mL = new T.MeshStandardMaterial({ color: '#e4dfd3', roughness: 0.88 }), mLed = new T.MeshBasicMaterial({ color: '#56DCE6', toneMapped: false });
    const base = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mB, n), losa = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mL, n), led = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mLed, n);
    [base, losa].forEach(m => { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; });
    led.frustumCulled = false;
    const g = new T.Group(); g.name = 'ptIPath'; g.add(base, losa, led); g.visible = false; v.scene.add(g);
    const pal = paleta(), col = new T.Color(), o = new T.Object3D(); semilla = 23;
    piezas.forEach((p, i) => base.setColorAt(i, col.set(pal[Math.floor(rnd() * pal.length)])));
    // aristas BIM de cada pieza
    const ar = []; piezas.forEach(p => { const a = p.lx / 2 - 0.01, c = p.lz / 2 - 0.01, y = yT + TB + TC + 0.003; ar.push(p.x - a, y, p.z - c, p.x + a, y, p.z - c, p.x + a, y, p.z - c, p.x + a, y, p.z + c, p.x + a, y, p.z + c, p.x - a, y, p.z + c, p.x - a, y, p.z + c, p.x - a, y, p.z - c); });
    const ga = new T.BufferGeometry(); ga.setAttribute('position', new T.Float32BufferAttribute(ar, 3));
    const lin = new T.LineSegments(ga, new T.LineBasicMaterial({ color: 0x3d9dff, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false })); g.add(lin);
    function pintar(k) { // 0 nada · 1 anillo completo (cada pieza baja a su sitio en orden)
      for (let i = 0; i < n; i++) {
        const p = piezas[i], ki = sm((k * (n + 6) - i) / 6), dy = (1 - ease(ki)) * 2.6, vis = ki > 0.001 ? 1 : 0, e = vis ? 1 : 0.0001;
        o.rotation.set(0, 0, 0); o.position.set(p.x, yT + TB / 2 + dy, p.z); o.scale.set((p.lx - 0.02) * e, TB * e, (p.lz - 0.02) * e); o.updateMatrix(); base.setMatrixAt(i, o.matrix);
        o.position.set(p.x, yT + TB + TC / 2 + dy, p.z); o.scale.set((p.lx - 0.03) * e, TC * e, (p.lz - 0.03) * e); o.updateMatrix(); losa.setMatrixAt(i, o.matrix);
        const lx = p.lx > p.lz ? p.lx - 0.3 : 0.08, lz = p.lx > p.lz ? 0.08 : p.lz - 0.3;
        o.position.set(p.x, yT + TB + TC + 0.004 + dy, p.z); o.scale.set(lx * e * (ki > 0.98 ? 1 : 0.0001), 0.006, lz * e * (ki > 0.98 ? 1 : 0.0001)); o.updateMatrix(); led.setMatrixAt(i, o.matrix);
      }
      base.instanceMatrix.needsUpdate = losa.instanceMatrix.needsUpdate = led.instanceMatrix.needsUpdate = true; lin.visible = true; // el replanteo se ve antes de que bajen las piezas
    }
    pintar(0);
    const m2 = piezas.reduce((s, p) => s + p.lx * p.lz, 0);
    return { g, pintar, n, m2, centro: b.getCenter(new T.Vector3()) };
  }

  function crearBIM(casa, ex) {
    const grupos = new Map(), une = (k, b) => { const g = grupos.get(k); if (!g) grupos.set(k, b.slice()); else { for (let j = 0; j < 3; j++) { g[j] = Math.min(g[j], b[j]); g[j + 3] = Math.max(g[j + 3], b[j + 3]); } } };
    casa.piezas.forEach(p => { if (p.oculto || !p.sx) return; let k = null;
      if (p.fam === 'plaex' && p.tipo !== 'VAR') k = 'm' + (p.nivel || 0) + '|' + p.muro; else if (p.fam === 'islab') k = 'i' + p.n; else if (p.tipo === 'VEN' || p.tipo === 'PUE') k = 'v' + p.n; else if (p.tipo === 'VPR' || p.tipo === 'POS' || p.tipo === 'VPO') k = 'e' + p.n;
      if (!k) return; const b = CC.casa.caja(p), dy = (p.fase || 0) * ex * 0.55; b[1] += dy; b[4] += dy; une(k, b); });
    const pos = [], e = 0.018;
    grupos.forEach(b => { const [x0, y0, z0, x1, y1, z1] = [b[0] - e, b[1] - e, b[2] - e, b[3] + e, b[4] + e, b[5] + e];
      const v = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]];
      [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([a, c]) => pos.push(...v[a], ...v[c])); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    const l = new T.Group(); l.name = 'ptBIM';
    const vis = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x3d9dff, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false, fog: false }));
    const velo = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x5fb2ff, transparent: true, opacity: 0.2, depthWrite: false, depthTest: false, toneMapped: false, fog: false }));
    vis.renderOrder = 6; velo.renderOrder = 5; l.add(velo, vis); return l;
  }
  function bim(on) {
    const v = P.v; if (!v) return; P.bims = P.bims || {};
    Object.values(P.bims).forEach(l => l.visible = false);
    if (!on) { v.necesita = true; return; }
    const k = String(P.ex); if (!P.bims[k]) { P.bims[k] = crearBIM(P.r.an.casa, P.ex); v.scene.add(P.bims[k]); }
    P.bims[k].visible = true; v.necesita = true;
  }

  // ---------- cámara ----------
  function volar(pos, obj, ms = 1600) {
    const v = P.v, p0 = v.camera.position.clone(), o0 = v.controls.target.clone(), t0 = performance.now(), id = (v._anim = (v._anim || 0) + 1);
    const paso = (t) => { if (id !== v._anim || v._fin) return; const k = Math.min(1, (t - t0) / ms), q = ease(k); v.camera.position.lerpVectors(p0, pos, q); v.controls.target.lerpVectors(o0, obj, q); v.necesita = true; v._tq = t + 260; if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }
  function rotY(vec, a) { const c = Math.cos(a), s = Math.sin(a); return new T.Vector3(vec.x * c + vec.z * s, vec.y, -vec.x * s + vec.z * c); }
  function encuadre(id) {
    const A0 = P.A0, d = A0.pos.clone().sub(A0.obj), c = A0.obj.clone();
    if (id === 'planeta') { const pc = P.pl.centro, h = d.clone().setY(0).normalize(); return [pc.clone().add(rotY(h, 0.35).multiplyScalar(P.pl.R * 7.2)).setY(pc.y + P.pl.R * 1.1), pc.clone().setY(pc.y + P.pl.R * 0.62)]; }
    if (id === 'materiales') { const m = c.clone().lerp(P.pl.centro.clone().setY(c.y), 0.45); return [m.clone().add(d.clone().multiplyScalar(1.16)), m]; }
    if (id === 'sistema') { const o = c.clone().setY(c.y + 2.4); return [o.clone().add(rotY(d, 0.42).multiplyScalar(1.12)).setY(o.y + d.y * 0.86), o]; }
    if (id === 'fabrica') return [c.clone().add(rotY(d, -0.55).multiplyScalar(0.84)), c];
    if (id === 'montaje') return [c.clone().add(rotY(d, 0.15).multiplyScalar(1.02)), c];
    if (id === 'ipath') return [c.clone().add(rotY(d, -0.25).multiplyScalar(0.82)).setY(c.y + d.y * 1.05), c];
    if (id === 'plataforma') return [c.clone().add(rotY(d, 2.6).multiplyScalar(1.08)), c];
    return [A0.pos.clone(), c];
  }
  function bruma(noche) {
    const v = P.v, fg = v.scene.fog; if (!fg || !fg.isFog) return;
    fg.near = noche ? 60 : 38; fg.far = noche ? 700 : 460; if (!noche) fg.color.lerp(new T.Color('#d9c4a8'), 0.28); v.necesita = true;
  }
  function desplazarVista() {
    const v = P.v; if (!v) return; const w = v.cont.clientWidth, h = v.cont.clientHeight, off = w > 900 ? -Math.round(w * 0.13) : 0, k = w + 'x' + h + 'x' + off;
    if (P._vo === k) return; P._vo = k; if (off) v.camera.setViewOffset(w, h, off, 0, w, h); else v.camera.clearViewOffset(); v.camera.updateProjectionMatrix(); v.necesita = true; v._tq = performance.now() + 200;
  }

  // ---------- estado por lámina ----------
  function limpiar() {
    const v = P.v; v.animar = null; v.controls.autoRotate = false; if (v.capasVis) v.setCapas(null);
    if (P.ex) { P.ex = 0; v.setDespiece(0); } bim(false);
    if (P.pl) { P.pl.g.visible = false; P.pl.fm.visible = false; }
    if (P.ip) P.ip.g.visible = false;
    cerrarFicha();
  }
  const FASES = [[0, 'Hoy · un mundo de usar y tirar'], [4.5, 'Mañana · la naturaleza lo cubre y lo entierra… durante siglos ◇'], [13.5, 'O lo convertimos en casa →']];
  function entrar(i) {
    P.cap = i; P.tGuia = 0; const v = P.v, c = CAPS[i];
    const el = P.el; if (!el) return;
    el.querySelectorAll('.pt-chips button').forEach((b, k) => { b.classList.toggle('on', k === i); b.style.setProperty('--k', 0); });
    const cap = el.querySelector('#ptCap'); cap.innerHTML = `<div class="pt-in">${panelCap(i)}</div>`;
    cap.classList.remove('c1', 'c2'); if (innerWidth > 900) { const alto = () => cap.firstElementChild.offsetHeight > cap.clientHeight + 2; if (alto()) cap.classList.add('c1'); if (alto()) cap.classList.add('c2'); }
    cap.querySelectorAll('[data-ir]').forEach(b => b.addEventListener('click', () => { A.ir(b.dataset.ir); window.scrollTo(0, 0); }));
    el.querySelector('#ptLam').innerHTML = `${String(i + 1).padStart(2, '0')}<small>/${String(CAPS.length).padStart(2, '0')}</small>`;
    el.querySelector('#ptParte').textContent = c.t;
    el.querySelectorAll('.pt-prog i').forEach((s, k) => s.classList.toggle('on', k <= i));
    if (c.id === 'tucasa') calcMini();
    if (!v || !P.r) return;
    limpiar(); const tmax = P.r.tmax, pl = P.pl;
    const [pos, obj] = encuadre(c.id);
    let hora = 16.6;
    if (c.id === 'planeta') {
      v.setTiempo(-1); pl.g.visible = true; pl.g.scale.setScalar(1); pl.U.uFrente.value = 0; const t0 = performance.now(); let fase = -1;
      v.animar = (t) => { const tau = (t - t0) / 1000; pl.giro.rotation.y = tau * 0.07; pl.U.uFrente.value = sm((tau - 4.5) / 9) * 1.25; pl.pintarGente(tau);
        const fz = FASES.filter(x => tau >= x[0]).length - 1; if (fz !== fase) { fase = fz; const e = document.getElementById('ptFase'); if (e) { e.textContent = FASES[fz][1]; e.classList.toggle('lima', fz === 2); } } };
      v.controls.autoRotate = true; v.controls.autoRotateSpeed = 0.38; hora = 17.2;
    } else if (c.id === 'materiales') {
      v.setTiempo(-1); pl.g.visible = true; pl.g.scale.setScalar(1); const f0 = pl.U.uFrente.value, t0 = performance.now(), dur = 10500, giro0 = pl.giro.rotation.y;
      v.animar = (t) => { const ms = t - t0, rew = sm(ms / 1400); pl.U.uFrente.value = f0 * (1 - rew); pl.giro.rotation.y = giro0 * (1 - rew); pl.pintarGente(ms / 1000);
        const k = cl((ms - 1400) / dur); pl.vuelo(sm(cl(k / 0.75)), t / 1000); v.setTiempo(sm(cl((k - 0.12) / 0.85)) * tmax);
        if (k >= 1) { v.animar = null; pl.g.visible = false; pl.fm.visible = false; v.setTiempo(1e12); v._tq = performance.now() + 200; } };
      hora = 15.4;
    } else if (c.id === 'sistema') { v.setTiempo(1e12); P.ex = 0.9; v.setDespiece(0.9); bim(true); hora = 15.0; }
    else if (c.id === 'fabrica') { v.setTiempo(1e12); v.setCapas({ pboard: false, exterior: false, envolvente: false }); bim(true); v.controls.autoRotate = true; v.controls.autoRotateSpeed = 0.35; hora = 14.6; }
    else if (c.id === 'montaje') {
      bim(true); const t0 = performance.now(), dur = 15000, tareas = P.r.plan.plan.slice().sort((a, b) => a.inicio - b.inicio); let ult = -1;
      v.animar = (t) => { const k = ((t - t0) / dur) % 1.08, tt = Math.min(1, k) * tmax; v.setTiempo(tt);
        const n = v.mallas.reduce((s, m) => s + m.count, 0), tot = P.nTot || (P.nTot = v.mallas.reduce((s, m) => s + m.userData.ts.length, 0)), q = Math.round(n / Math.max(1, tot) * 200);
        if (q !== ult) { ult = q; const ta = tareas.filter(x => x.inicio * 3600 <= tt).pop(), e1 = document.getElementById('ptTarea'), e2 = document.getElementById('ptBarra'), e3 = document.getElementById('ptPzs');
          const h = tt / 3600; if (e1) e1.textContent = `Día ${f(Math.floor(h / 24) + 1)} · ${ta ? ta.nombre : 'replanteo'}`; if (e2) e2.style.width = (n / Math.max(1, tot) * 100).toFixed(1) + '%'; if (e3) e3.textContent = `${f(Math.round(n / Math.max(1, tot) * P.r.an.casa.piezas.length))} / ${f(P.r.an.casa.piezas.length)} piezas`; } };
      hora = 13.5;
    } else if (c.id === 'ipath') {
      v.setTiempo(1e12); const ip = P.ip; ip.g.visible = true; ip.pintar(0); const t0 = performance.now();
      v.animar = (t) => { const k = cl((t - t0 - 900) / 8500); ip.pintar(k); if (k >= 1) { v.animar = null; v._tq = performance.now() + 200; } };
      hora = 11.5;
    } else if (c.id === 'tucasa') { v.setTiempo(1e12); hora = 16.15; }
    else { v.setTiempo(1e12); v.controls.autoRotate = true; v.controls.autoRotateSpeed = 0.3; hora = 16.6; }
    if (c.id !== 'ipath' && P.ip) P.ip.g.visible = ['tucasa', 'plataforma'].includes(c.id);
    if (P.ip && P.ip.g.visible && c.id !== 'ipath') P.ip.pintar(1);
    v.setSol(9, hora); bruma(false);
    if (c.id === 'tucasa') v.vista('jardin'); else volar(pos, obj, c.id === 'planeta' ? 2000 : 1600);
    colocarHot();
  }

  // ---------- puntos activos ----------
  function prepararHot() {
    const r = P.r, casa = r.an.casa, A0 = P.A0, dir = A0.pos.clone().sub(A0.obj).setY(0).normalize(), c = A0.obj;
    const elegidos = [];
    P.hot = HOT.map(h => {
      const cand = casa.piezas.filter(p => !p.oculto && h.sel(p)); if (!cand.length) return null;
      let best = null, bs = -1e9; cand.forEach(p => { const lejos = elegidos.every(q => Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) > 6); const s = (p.x - c.x) * dir.x + (p.z - c.z) * dir.z + (h.alto ? p.y * 2 : 0.1 * p.y) - (lejos ? 0 : 1e4); if (s > bs) { bs = s; best = p; } });
      elegidos.push(best); return { h, p: best, kg: masa(r, h.pm), n: casa.piezas.filter(h.cuenta).length };
    }).filter(Boolean);
  }
  function colocarHot() {
    const capa = P.el && P.el.querySelector('#ptHot'); if (!capa) return;
    const id = CAPS[P.cap].id, ver = ['sistema', 'fabrica', 'tucasa'].includes(id);
    const tag = id === 'planeta' && P.pl ? `<div class="pt-tag abajo" id="ptTag"><div><b>${f(P.r.bal.plastico / 1000, 1)} t de plástico</b><span>${f(P.pl.V, 0)} m³ de escama suelta · Ø ${f(2 * P.pl.R, 1)} m · ${f(P.pl.NP)} figuras ◇</span></div></div>`
      : id === 'ipath' && P.ip ? `<div class="pt-tag ip" id="ptTag"><div><b>${f(P.ip.n)} piezas iPath · ${f(P.ip.m2, 0)} m²</b><span>anillo de obra J1 + J2 · después acera o stock ◇</span></div></div>` : '';
    capa.innerHTML = tag + (ver ? P.hot.map((o, k) => `<button class="pt-h ${o.h.ev}" data-k="${k}" style="--c:${o.h.col}"><i></i><span>${o.h.t}</span></button>`).join('') : '');
    capa.querySelectorAll('.pt-h').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); ficha(+b.dataset.k); }));
  }
  function moverHot() {
    const capa = P.el && P.el.querySelector('#ptHot'); if (!capa || !P.v) return;
    const w = capa.clientWidth, hh = capa.clientHeight, cam = P.v.camera, v3 = new T.Vector3();
    const tg = capa.querySelector('#ptTag');
    if (tg) { const id = CAPS[P.cap].id;
      if (id === 'planeta') { const c = P.pl.centro; v3.set(c.x, c.y - P.pl.R * P.pl.g.scale.y - 0.4, c.z); } else { const c = P.ip.centro; v3.set(c.x, (P.r.an.casa.yTerreno || 0) + 0.6, c.z); }
      v3.project(cam); const tw = (tg.firstElementChild.offsetWidth || 300) / 2 + 8; tg.style.transform = `translate(${cl((v3.x + 1) / 2 * w, tw, w - tw).toFixed(1)}px, ${cl((1 - v3.y) / 2 * hh, 80, hh - 40).toFixed(1)}px)`; }
    capa.querySelectorAll('.pt-h').forEach(b => { const o = P.hot[+b.dataset.k], p = o.p; v3.set(p.x, p.y + (p.fase || 0) * P.ex * 0.55, p.z).project(cam);
      const vis = v3.z < 1 && v3.z > -1 && Math.abs(v3.x) < 1.02 && Math.abs(v3.y) < 1.02; b.style.display = vis ? '' : 'none'; b.style.transform = `translate(${((v3.x + 1) / 2 * w).toFixed(1)}px, ${((1 - v3.y) / 2 * hh).toFixed(1)}px)`; });
  }
  function ficha(k) {
    const o = P.hot[k], h = o.h, el = P.el.querySelector('#ptFicha'); P.hotSel = k; parar();
    el.innerHTML = `<button class="x" aria-label="Cerrar">×</button><div class="pt-k" style="color:${h.col}">${h.ev === 'doc' ? 'Componente documentado' : 'Componente con hipótesis ◇'}</div><h3>${h.t}</h3><p>${h.txt}</p>
      <div class="pt-fk"><div><b>${f(o.kg / 1000, 1)}</b><span>t en la Natura</span></div><div><b>${f(o.n)}</b><span>piezas</span></div><div><b>${f(o.kg / Math.max(1, P.r.an.casa.areaUtil), 0)}</b><span>kg/m² útil</span></div></div>
      <div class="pt-res"><small>De qué residuo sale</small>${h.res()}</div>${ev(h.ev)}<div class="pt-fila"><button class="pt-b" data-ir="catalogo">Ver en el catálogo →</button></div>`;
    el.classList.add('v');
    el.querySelector('.x').onclick = cerrarFicha; el.querySelector('[data-ir]').onclick = () => A.ir('catalogo');
    P.el.querySelectorAll('.pt-h').forEach(b => b.classList.toggle('sel', +b.dataset.k === k));
  }
  function cerrarFicha() { const el = P.el && P.el.querySelector('#ptFicha'); if (el) el.classList.remove('v'); P.hotSel = null; P.el && P.el.querySelectorAll('.pt-h.sel').forEach(b => b.classList.remove('sel')); }

  // ---------- calculadora ----------
  function equivalentes(kgPl) {
    return [['silla', f(kgPl * 1000 / U.silla), 'sillas monobloque de 2,5 kg ◇'], ['botella', f(kgPl * 1000 / U.botella / 1e6, 1) + ' M', 'botellas de PET de 1,5 L (25 g ◇)'],
      ['pajita', f(kgPl * 1000 / U.pajita / 1e6, 0) + ' M', 'pajitas (0,5 g ◇)'], ['bala', f(Math.ceil(kgPl / U.bala)), `balas prensadas de ${f(U.bala, 0)} kg ◇`]];
  }
  const ICO = {
    silla: '<path d="M7 3h10v8H7zM6 11h12v2H6zM7 13l-1 8M17 13l1 8M9 13l-.5 5M15 13l.5 5"/>', botella: '<path d="M10 2h4v3l2 3v13H8V8l2-3z"/><path d="M8 12h8"/>',
    pajita: '<path d="M7 21 15 3l3 1"/><path d="M9 21 17 4"/>', bala: '<path d="M3 7h18v12H3z"/><path d="M8 7v12M16 7v12M3 12h18"/>' };
  const icoEq = (k) => `<svg viewBox="0 0 24 24">${ICO[k]}</svg>`;
  function calcMini() {
    const r = P.r, el = P.el && P.el.querySelector('#ptM2'); if (!r || !el) return;
    const upd = () => { const m2 = +el.value, k = m2 / r.an.casa.areaUtil; P.el.querySelector('#ptM2v').textContent = `${f(m2)} m²`;
      P.el.querySelector('#ptEq').innerHTML = `<div class="tot"><b>${f(r.bal.total * k / 1000, 0)} t</b><span>de residuo desviado ◇</span></div>` + equivalentes(r.bal.plastico * k).map(([i, n, t]) => `<div>${icoEq(i)}<b>${n}</b><span>${t}</span></div>`).join(''); };
    el.oninput = () => { parar(); upd(); }; upd();
  }
  let base = MOD;
  function calcGrande(cont) {
    const sel = cont.querySelector('#ptBase'), m2 = cont.querySelector('#ptM2b'), out = cont.querySelector('#ptOut');
    const upd = () => {
      const r = calc(base), a = r.an.casa.areaUtil, k = +m2.value / a, B = r.bal;
      cont.querySelector('#ptM2bv').textContent = `${f(+m2.value)} m²`;
      const fila = (n, kg, col, e) => `<div class="pt-bar"><span>${n}</span><i style="--w:${(kg / Math.max(1, B.total * k) * 100).toFixed(1)}%;--c:${col}"></i><b>${f(kg / 1000, 1)} t</b>${e}</div>`;
      out.innerHTML = `<div class="pt-tot"><b>${f(B.total * k / 1000, 1)} t</b><span>de residuo desviado por una casa de ${f(+m2.value)} m² con la proporción de ${A.esc(r.m.nombre)} (${f(B.porM2, 0)} kg/m²)</span></div>
        ${fila('Plástico', B.plastico * k, '#E8894A', ev('doc', 'masa'))}${fila('RCD', B.rcd * k, '#bdb5a8', ev('hip'))}${fila('Pala', B.pala * k, '#cfc6e8', ev('hip'))}
        <div class="pt-eqg">${equivalentes(B.plastico * k).map(([i, n, t]) => `<div>${icoEq(i)}<b>${n}</b><span>${t}</span></div>`).join('')}</div>
        <p class="pt-nota">Equivalencia en masa: cuántas unidades harían falta si todo el plástico de la casa viniera de ese objeto. Masas unitarias del comparador de la plataforma, órdenes de magnitud ◇. El bloque PLAEX cuenta con su masa completa, como en el balance del núcleo.</p>`;
    };
    sel.onchange = () => { base = sel.value; const r = calc(base); m2.value = Math.round(r.an.casa.areaUtil / 5) * 5; upd(); };
    m2.oninput = upd; upd();
  }

  // ---------- widgets de cifras (se rellenan cuando la casa está calculada) ----------
  function widgets(r) {
    const el = P.el, B = r.bal, casa = r.an.casa, acv = r.an.acv.mod;
    const fams = { islab: 0, plaex: 0, pboard: 0, otros: 0 }; casa.piezas.forEach(p => { const k = fams[p.fam] != null ? p.fam : 'otros'; fams[k]++; });
    const comp = [{ n: 'Plástico', v: B.plastico, col: '#E8894A' }, { n: 'RCD ◇', v: B.rcd, col: '#bdb5a8' }, { n: 'Pala ◇', v: B.pala, col: '#a99be0' }];
    const famP = [{ n: 'iSLAB', v: fams.islab, col: '#9aa0ab' }, { n: 'PLAEX', v: fams.plaex, col: '#29BC29' }, { n: 'PLASTICPeople', v: fams.pboard, col: '#E8894A' }, { n: 'Otras', v: fams.otros, col: '#56DCE6' }];
    const tareas = r.plan.plan.slice().sort((a, b) => a.inicio - b.inicio), hmax = Math.max(1, ...tareas.map(t => (t.fin != null ? t.fin : t.inicio))), N = 28;
    const cum = Array.from({ length: N }, (_, i) => tareas.filter(t => t.inicio <= hmax * i / (N - 1)).length);
    const mods = [{ n: 'A1–3', v: acv.A1A3 }, { n: 'A4', v: acv.A4 }, { n: 'A5', v: acv.A5 }, { n: 'B4', v: acv.B4 }, { n: 'C', v: acv.C1 + acv.C2 + acv.C3 + acv.C4 }, { n: 'D', v: acv.D }];
    const pon = (id, html) => { const e = el.querySelector(id); if (e) e.innerHTML = html; };
    pon('#ptW1', donut(comp, f(B.plastico / B.total * 100, 0) + '%')); pon('#ptW2', barra(famP)); pon('#ptW3', curva(cum, '#C6F04D')); pon('#ptW4', columnas(mods, '#F59E0B'));
    // panel bajo la escena
    const leyenda = (ps, fmt) => ps.map(p => `<li><i style="background:${p.col}"></i>${p.n}<b>${fmt(p.v)}</b></li>`).join('');
    pon('#ptD1', `${donut(comp, f(B.total / 1000, 0) + ' t')}<ul>${leyenda(comp, v => f(v / 1000, 1) + ' t')}</ul>`);
    pon('#ptD2', `${barra(famP)}<ul>${leyenda(famP, v => f(v))}</ul>`);
    pon('#ptD3', `${curva(cum, 'var(--real)')}<div class="pt-dx"><span>día 1</span><span>${f(r.plan.dias, 1)} días · ${f(tareas.length)} tareas</span></div>`);
    pon('#ptD4', `${columnas(mods, 'var(--sim)')}<div class="pt-dx"><span>EN 15978 · t CO₂e por módulo ◇</span></div>`);
  }

  // ---------- bucle de la portada (guía, puntos activos) ----------
  function parar() { P.guiada = false; marcarModo(); }
  function marcarModo() { if (!P.el) return; P.el.querySelector('#ptExp').classList.toggle('on', !P.guiada); P.el.querySelector('#ptGuia').classList.toggle('on', P.guiada); P.el.querySelector('#ptAyuda').style.opacity = P.guiada ? 0 : 1; }
  function bucle() {
    let prev = performance.now();
    const tick = (now) => {
      if (!P.el || !P.el.isConnected || A.actual !== 'inicio') { P.raf = 0; return; }
      P.raf = requestAnimationFrame(tick); const dt = Math.min(1, (now - prev) / 1000); prev = now;
      if (P.guiada && P.listo && !document.hidden) { P.tGuia += dt; const c = CAPS[P.cap], b = P.el.querySelector('.pt-chips button.on'); if (b) b.style.setProperty('--k', cl(P.tGuia / c.dur).toFixed(3)); if (P.tGuia > c.dur) entrar((P.cap + 1) % CAPS.length); }
      desplazarVista(); moverHot();
    };
    if (!P.raf) P.raf = requestAnimationFrame(tick);
  }

  // ---------- HTML ----------
  const KPI = (id, l, cls, cap, i, w) => `<div class="pt-kpi ${cls}"><span>${ico(i)}${l}</span><b id="${id}">…</b><small>${cap}</small><div class="pt-kw" id="${w}"></div></div>`;
  function ipathBanda() {
    const IP = CC.ipath; if (!IP) return '';
    const J = IP.FORMATOS, mx = Math.max(...J.map(j => j.l));
    return `<section class="pt-sec pt-ipath">
      <div class="pt-ipa"><div class="pt-sk">${ico('ipath')} Exteriores e infraestructura urbana · iPath</div><h2>El suelo que piensa.<br>La ciudad que evoluciona.</h2>
        <p class="pt-lead">iPath lleva la misma lógica de la casa a aceras, plazas, carriles bici, pasos, aparcamientos y parques: piezas bicomponente de la serie J, con la plancha reciclada como base y molde perdido y una losa de hormigón con fibra, identificadas, de montaje seco y sustituibles por tramos. En la plataforma, el anillo perimetral de obra por donde circulan los robots y que después queda como acera o vuelve al stock ◇.</p>
        <div class="pt-ipk"><div><b>${f(IP.MODELO_M2.plasticoKg)}</b><span>kg de plástico por m²</span></div><div><b>${f(IP.MODELO_M2.masaKg)}</b><span>kg de masa por m²</span></div><div><b>${f(IP.ASPE.superficie)}</b><span>m² en el demostrador de Aspe</span></div><div><b>${IP.APLICACIONES.length}</b><span>aplicaciones de catálogo</span></div></div>
        <div class="pt-fila">${ev('doc', 'catálogo iPath · Aspe Municipal OS · 20-12-2026')}<button class="pt-b lima" data-ir="catalogo" data-pest="ipath">Ver iPath en el catálogo →</button></div></div>
      <div class="pt-ipb">${piezaSVG()}<div class="pt-jf">${J.map(j => `<div title="${j.id}: ${f(j.l, 1)} × ${f(j.a, 1)} m"><i style="width:${(j.l / mx * 100).toFixed(0)}%;aspect-ratio:${j.l}/${j.a}"></i><b>${j.id}</b><span>${f(j.l, 1)} × ${f(j.a, 1)} m · ${f(j.masaKg / 1000, 1)} t</span></div>`).join('')}</div></div>
    </section>`;
  }
  // pieza bicomponente en axonometría (despiece): losa con fibra, etiqueta RFID, plancha reciclada con nervios
  function piezaSVG() {
    const iso = (x, y, z) => [170 + (x - z) * 0.866 * 52, 165 + (x + z) * 0.5 * 52 - y * 52];
    const caja = (x0, y0, z0, lx, ly, lz, cTop, cIzq, cDer, extra = '') => {
      const p = (x, y, z) => iso(x, y, z).map(n => n.toFixed(1)).join(',');
      return `<g ${extra}><polygon points="${p(x0, y0 + ly, z0)} ${p(x0 + lx, y0 + ly, z0)} ${p(x0 + lx, y0 + ly, z0 + lz)} ${p(x0, y0 + ly, z0 + lz)}" fill="${cTop}"/>
        <polygon points="${p(x0, y0, z0 + lz)} ${p(x0 + lx, y0, z0 + lz)} ${p(x0 + lx, y0 + ly, z0 + lz)} ${p(x0, y0 + ly, z0 + lz)}" fill="${cIzq}"/>
        <polygon points="${p(x0 + lx, y0, z0)} ${p(x0 + lx, y0, z0 + lz)} ${p(x0 + lx, y0 + ly, z0 + lz)} ${p(x0 + lx, y0 + ly, z0)}" fill="${cDer}"/></g>`;
    };
    const L = 3, W = 1.5; let s = '';
    let nerv = ''; for (let i = 0; i < 4; i++) nerv += caja(-L / 2 + 0.25 + i * 0.83, -0.62, -W / 2 + 0.1, 0.08, 0.07, W - 0.2, '#c96f37', '#9e5226', '#b35e2d');
    s += `<g class="pz b">${nerv}${caja(-L / 2, -0.55, -W / 2, L, 0.06, W, '#E8894A', '#b8622b', '#cf7438')}</g>`;
    s += caja(-0.2, 0.05, 0.1, 0.24, 0.03, 0.16, '#56DCE6', '#2f9aa3', '#3cb3bd', 'class="pz t"');
    s += caja(-L / 2, 0.35, -W / 2, L, 0.24, W, '#d9d4ca', '#a9a398', '#bdb7ac', 'class="pz l"');
    const [ax, ay] = iso(L / 2 + 0.15, 0.47, -W / 2), [bx, by] = iso(L / 2 + 0.15, -0.52, -W / 2), [cx, cy] = iso(0.02, 0.06, 0.18);
    return `<svg class="pt-pieza" viewBox="0 0 400 300" role="img" aria-label="Pieza bicomponente iPath en despiece">
      ${s}<g class="pt-cota"><line x1="${ax}" y1="${ay}" x2="${ax + 40}" y2="${ay}"/><text x="${ax + 44}" y="${ay + 4}">Losa HA350 + fibra</text><text x="${ax + 44}" y="${ay + 18}" class="s">≈80 peatonal · ≈220 mm rodado</text>
      <line x1="${cx}" y1="${cy}" x2="${cx + 120}" y2="${cy - 34}"/><text x="${cx + 124}" y="${cy - 30}">Etiqueta RFID · DPP + POI</text>
      <line x1="${bx}" y1="${by}" x2="${bx + 40}" y2="${by}"/><text x="${bx + 44}" y="${by + 4}">Plancha reciclada 20 mm</text><text x="${bx + 44}" y="${by + 18}" class="s">base y molde perdido</text></g></svg>`;
  }
  function html() {
    const an = A.estado.an, c = an.casa, rob = A.estado.planes.find(p => p.modo === 'robotizado') || A.estado.plan;
    const tabs = A.TABS.filter(t => t.id !== 'inicio');
    const DESC = { modelos: 'Los 14 modelos Nanca traducidos a piezas, con montaje, masas y balance de residuo.', disenar: 'Dibuja sobre la trama de 750 mm o genera la casa a partir de un programa.', aspecto: 'Tableros, colores y acabados interiores, tablero a tablero.', catalogo: 'Cada componente con medidas, masa, fuente y evidencia. Ahora con iPath para exteriores.',
      ingenieria: 'Transmitancia, Glaser, cargas, viento, dilatación y fuego.', huella: 'ACV por módulos EN 15978, MCI y residuo desviado.', montaje: 'Plan de obra y secuencia 4D pieza a pieza.', automontaje: 'Manual paso a paso para montarla tú.', robotica: 'R-COL, R-GRU y grúa 24/7 sin colisiones ni barridos.',
      neuronas: 'Dos redes que aprenden a secuenciar y a encajar.', gemelo: 'Pasaporte digital por pieza y gemelo térmico.', fuentes: 'Qué está documentado, qué es hipótesis y de dónde sale.' };
    return `
    <div class="portada" id="portada">
      <div class="pt-esc" id="ptEsc"></div><div class="pt-grado"></div><div class="pt-velo"></div><div class="pt-hot" id="ptHot"></div>
      <div class="pt-izq"><div class="pt-cab">
        <div class="pt-lock">${MARCA('xl')}<div class="pt-ceja"><span>CUEVA</span><span>Casa Circular iSLAB</span><span>CC 3.7</span></div></div>
        <h1>Casas hechas de lo que tiramos.</h1>
        <div class="pt-chips">${CAPS.map((k, i) => `<button data-c="${i}" title="${k.t}">${ico(k.i)}<small>${String(i + 1).padStart(2, '0')}</small><em>${k.t}</em></button>`).join('')}</div>
      </div>
      <aside class="pt-cap" id="ptCap"></aside></div>
      <div class="pt-kpis">${KPI('ptK1', 'Residuo desviado', '', 't · plástico, RCD y pala ◇', 'residuo', 'ptW1')}${KPI('ptK2', 'Piezas', 'c', 'con identidad propia', 'piezas', 'ptW2')}${KPI('ptK3', 'Montaje robotizado', 'l', 'días · 3 R-COL 24/7 ◇', 'reloj', 'ptW3')}${KPI('ptK4', 'Huella A1–A3', 'a', 'kgCO₂e por m² útil ◇', 'hoja', 'ptW4')}</div>
      <div class="pt-ficha" id="ptFicha"></div>
      <div class="pt-acc"><em id="ptAyuda">Arrastra para girar · rueda para acercar · botón derecho para desplazar · pulsa un punto para ver su ficha</em><button id="ptExp">${ico('planeta')}Explorar la escena</button><button id="ptGuia" class="on">${ico('flecha')}Vista guiada</button></div>
      <div class="pt-meta"><div><small>Proyecto</small><b>D-constructiOn</b></div><div><small>Parte</small><b id="ptParte">El planeta plástico</b></div><div><small>Modelo</small><b>Natura · Nanca</b></div><div class="lam"><small>Lámina</small><b id="ptLam">01<small>/08</small></b></div></div>
      <div class="pt-prog">${CAPS.map(() => '<i></i>').join('')}</div>
      <div class="pt-carga" id="ptCarga"><i></i>Generando la casa Natura con el núcleo de la plataforma…</div>
    </div>
    <div class="pt-cuerpo">
      <section class="pt-sec pt-panel">
        <div class="pt-sk">${ico('rejilla')} Panel de la casa Natura · núcleo de la plataforma</div>
        <div class="pt-dash">
          <div class="pt-dw"><h4>${ico('residuo')}Residuo desviado</h4><div id="ptD1" class="pt-dd"></div></div>
          <div class="pt-dw"><h4>${ico('piezas')}Piezas por sistema</h4><div id="ptD2" class="pt-dd"></div></div>
          <div class="pt-dw"><h4>${ico('reloj')}Curva de montaje robotizado</h4><div id="ptD3" class="pt-dd"></div></div>
          <div class="pt-dw"><h4>${ico('hoja')}Huella por módulo</h4><div id="ptD4" class="pt-dd"></div></div>
        </div>
      </section>
      <section class="pt-sec">
        <div class="pt-sk">${ico('flecha')} La cadena real · del residuo en bruto a la casa</div>
        <h2>Nada llega limpio. Todo sale en formato.</h2>
        <p class="pt-lead">El residuo no sale de un único sitio. Llega en bruto de la obra, de la ciudad, del campo, del mar y de los parques eólicos a un centro de gestión que lo pesa, lo identifica y lo separa. De ahí sale en bala, granza, escama o árido hacia las fábricas, y de ellas a la obra y a la calle. Al final de su vida, la casa se desmonta y vuelve a empezar.</p>
        <div class="pt-cadena">
          <div>${ico('residuo', 'gr')}<small>01 · Origen</small><b>Residuo en bruto</b><ul><li>Obra: sacas y contenedores por código LER (17 01 01 hormigón, 17 02 03 plástico…)</li><li>Ciudad: envases, briks, tapones</li><li>Campo y mar: film agrícola, cajas, redes</li><li>Eólica: palas de 40–60 m, ≈ 6–10 t de GFRP cada una ◇</li></ul>${ev('doc', 'Lista Europea de Residuos')}</div>
          <div>${ico('rejilla', 'gr')}<small>02 · Centro de gestión (CGM)</small><b>Pesar, identificar, separar</b><ul><li>Báscula, documento de identificación y aceptación del lote</li><li>Playa de descarga y triaje: trómel, separador magnético, óptico NIR y cabina manual ◇</li><li>Salidas: balas por polímero, granza, escama, árido RCD, pala triturada ◇</li><li>Trazabilidad: el contenedor conserva su identidad; el lote cambia con su contenido</li></ul>${ev('doc', 'RD 553/2020 · piloto Waste Manager')} ${ev('hip', 'maquinaria tipo ◇')}</div>
          <div>${ico('fabrica', 'gr')}<small>03 · Fábricas</small><b>Tablero, bloque, placa, pieza</b><ul><li><b class="o">PLASTICPeople</b> · escama prensada en caliente: tablero de 2.400 × 1.200 mm, 6/12/20 mm</li><li><b class="g">PLAEX</b> · PLAEX-crete con más del 90 % de residuo. IMIX8 y MATEx en dos contenedores de 40 pies con jaula; sensores que escanean el residuo; 2 operarios por turno</li><li><b class="i">iSLAB</b> · placa de hormigón ${CC.islab && CC.islab.MATERIAL ? A.esc(CC.islab.MATERIAL.nombre) : 'HA-40 con fibras'}; árido RCD ◇</li><li><b class="c">iPath</b> · losa HA350 con fibra sobre plancha reciclada de 20 mm, que es base y molde perdido</li></ul>${ev('doc', 'catálogos · plaex.ca · iPath')}</div>
          <div>${ico('robot', 'gr')}<small>04 · Obra</small><b>Montaje en seco</b><ul><li>Anillo iPath perimetral: pista de los robots ◇</li><li>Matriz iSLAB con grúa</li><li>Muro PLAEX hilada a hilada: 3 robots R-COL 24/7 o cuadrilla</li><li>Piel atornillada sobre rastreles · cada pieza con su EPC y su pasaporte</li></ul>${ev('hip', 'plan simulado ◇')}</div>
          <div>${ico('planeta', 'gr')}<small>05 · Vida y vuelta</small><b>La casa es un banco de materiales</b><ul><li>Bloque sin mortero: se desmonta y se reutiliza</li><li>Tablero atornillado: se cambia o se regranula</li><li>Placa y pieza iPath con conectores: se trasladan</li><li>Ciclo CUEVA C09: desmontar, reutilizar, regranular</li></ul>${ev('hip')}</div>
        </div>
      </section>
      ${ipathBanda()}
      <section class="pt-sec pt-calcg" id="ptCalcG">
        <div><div class="pt-sk">${ico('casa')} Calculadora · aprende con tus números</div><h2>¿Cuánto residuo es una casa?</h2>
          <p class="pt-lead">Elige un modelo como proporción y cambia la superficie. Los kilos salen del mismo núcleo que calcula la casa pieza a pieza.</p>
          <label class="pt-ctl"><span>Modelo de referencia</span><select id="ptBase">${['nanca-basic', 'nanca-line', 'nanca-natura', 'nanca-myway'].map(id => `<option value="${id}" ${id === base ? 'selected' : ''}>${A.esc(CC.nanca.modelo(id).nombre)}</option>`).join('')}</select></label>
          <label class="pt-ctl"><span>Superficie útil <b id="ptM2bv"></b></span><input type="range" id="ptM2b" min="40" max="320" step="5" value="180"></label></div>
        <div id="ptOut"></div>
      </section>
      <section class="pt-sec">
        <div class="pt-sk">${ico('rejilla')} Qué puedes hacer aquí</div><h2>Doce herramientas, un mismo núcleo</h2>
        <div class="pt-secs">${tabs.map(t => `<button data-ir="${t.id}"><svg viewBox="0 0 24 24">${t.i}</svg><small>${t.n}</small><b>${t.t}</b><span>${DESC[t.id] || ''}</span></button>`).join('')}
          <a class="pt-trailer" href="trailer.html" target="_blank"><small>▶</small><b>Tráiler navegable</b><span>Del residuo a la casa en capítulos: centro de gestión, fábricas, automontaje y vida de la casa.</span></a></div>
      </section>
      <section class="pt-sec">
        <div class="pt-sk">Tu diseño activo en el diseñador · recalculado en vivo</div>
        <div class="kpis">
          ${A.kpi(f(c.areaUtil, 1), 'm²', 'superficie útil · ' + c.niveles.length + ' nivel' + (c.niveles.length > 1 ? 'es' : ''))}
          ${A.kpi(f(c.piezas.filter(p => !p.oculto).length), '', 'piezas con identidad propia')}
          ${A.kpi(f(an.masas.fracPlastSinMatriz * 100, 1), '%', 'masa polimérica o PLAEX-crete fuera de la matriz', 'real')}
          ${A.kpi(f(an.acv.recIn / 1000, 1), 't', 'plástico reciclado incorporado', 'ok')}
          ${A.kpi(f(an.acv.porM2.A1A3, 0), 'kg/m²', 'CO₂e A1–A3 por m² útil', 'sim', A.ev('sim'))}
          ${A.kpi(f(an.circ.MCI, 2), '', 'índice de circularidad MCI', 'real')}
          ${A.kpi(f(rob.dias, 1), 'días', 'montaje robotizado (3 R-COL)', 'sim', A.ev('sim'))}
          ${A.kpi(f(an.energia.Um, 2), 'W/m²K', `U muro · límite ${f(an.energia.lim.muro, 2)} (zona ${an.energia.zona})`, an.energia.cumple.muro ? 'ok' : 'alert')}
        </div>
        <div class="pt-sk mt2">Lo que la plataforma ha encontrado en este diseño</div>
        <div class="g2" id="hallazgos"></div>
        <div class="pt-sk mt2">Ciclo CUEVA de la vivienda · C01–C09</div>
        <div class="flujo">${[['C01', 'Definir', 'Programa, clima y crecimiento', 'disenar'], ['C02', 'Diseñar', 'Trama 750, muros, huecos, piel', 'disenar'], ['C03', 'Calcular', 'U, Glaser, cargas, viento, fuego', 'ingenieria'], ['C04', 'Cuantificar', 'ACV EN 15978 y MCI', 'huella'], ['C05', 'Fabricar e identificar', 'EPC CUEVA-96 por pieza y lote', 'gemelo'], ['C06', 'Montar', 'Cuadrilla, automontaje o robots', 'montaje'], ['C07', 'Certificar', 'Neuronas, POI y actas SHA-256', 'gemelo'], ['C08', 'Operar', 'Gemelo térmico, CO₂ y reglas', 'gemelo'], ['C09', 'Circular', 'Desmontar, reutilizar, regranular', 'huella']].map(([n, t, d, s]) => `<div data-ir="${s}" style="cursor:pointer"><div class="ceja">${n}</div><b>${t}</b><div class="muted">${d}</div></div>`).join('')}</div>
        <div class="banda-sim mt2">Estudio conceptual. Masas, emisiones y tiempos marcados ◇ son hipótesis o simulación. Ninguna cifra acredita aptitud estructural, de fuego o de agua ni autoriza obra.</div>
      </section>
    </div>`;
  }

  // ---------- contador animado ----------
  function contar(el, hasta, dec = 0, ms = 1400) { const t0 = performance.now(); const paso = (t) => { const k = ease(cl((t - t0) / ms)); el.textContent = f(hasta * k, dec); if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); }

  // ---------- montaje de la escena ----------
  function escena() {
    const el = P.el, cont = el.querySelector('#ptEsc');
    const r = P.r || (P.r = calc(MOD));
    const B = r.bal;
    contar(el.querySelector('#ptK1'), B.total / 1000); contar(el.querySelector('#ptK2'), r.an.casa.piezas.length);
    contar(el.querySelector('#ptK3'), r.plan.dias, 1); contar(el.querySelector('#ptK4'), r.an.acv.total / r.an.casa.areaUtil);
    try { widgets(r); } catch (e) { console.error(e); }
    if (A.sin3D) { el.querySelector('#ptCarga').style.display = 'none'; return; }
    try {
      if (!P.v) {
        const v = P.v = new CC.visor.VisorPro(cont, {});
        v.mes = 9; v.hora = 17;
        v.mostrar(r.an.casa, { calendario: r.cal, aspecto: r.d.aspecto, acceso: r.m.acceso || 'N' });
        r.tmax = Math.max(...Object.values(r.cal));
        v.vista('aerea', { animar: false }); P.A0 = { pos: v.camera.position.clone(), obj: v.controls.target.clone() };
        P.pl = crearPlaneta(v, r); P.ip = crearIPath(v, r); prepararHot();
        v.renderer.domElement.addEventListener('pointerdown', () => { if (P.guiada) parar(); v.controls.autoRotate = false; });
        v.renderer.domElement.addEventListener('click', () => cerrarFicha());
      } else P.v.mover(cont);
      P.listo = true; el.querySelector('#ptCarga').style.display = 'none';
      entrar(P.cap); bucle();
    } catch (e) { console.error(e); el.querySelector('#ptCarga').textContent = 'No se pudo generar la escena 3D: ' + e.message; }
  }

  A.secciones.inicio = {
    _P: P, // depuración
    mostrar(el) {
      P.el = el; P.listo = false; el.innerHTML = html();
      el.querySelectorAll('.pt-cuerpo [data-ir]').forEach(b => b.addEventListener('click', () => { if (b.dataset.pest && A.secciones.catalogo) A.secciones.catalogo.pestana = b.dataset.pest; A.ir(b.dataset.ir); window.scrollTo(0, 0); }));
      el.querySelector('#hallazgos').innerHTML = A.hallazgos(A.estado.an).map(h => `<div class="caja" data-ir="${h.sec}" style="cursor:pointer"><h3>${A.esc(h.t)} <span class="ceja">${h.sev === 'alta' ? '<span class="ev alert">riesgo</span>' : h.sev === 'ok' ? '<span class="ev ok">resuelto</span>' : h.sev === 'doc' ? A.ev('doc', 'fuente') : '<span class="ev sim">atención</span>'}</span></h3><p class="muted" style="margin:0">${A.esc(h.d)}</p></div>`).join('');
      el.querySelectorAll('#hallazgos [data-ir]').forEach(b => b.addEventListener('click', () => { A.ir(b.dataset.ir); window.scrollTo(0, 0); }));
      el.querySelectorAll('.pt-chips button').forEach(b => b.addEventListener('click', () => { parar(); entrar(+b.dataset.c); }));
      el.querySelector('#ptExp').onclick = () => { parar(); if (P.v) P.v.controls.autoRotate = false; };
      el.querySelector('#ptGuia').onclick = () => { P.guiada = true; marcarModo(); entrar(P.cap); };
      marcarModo(); entrar(P.cap);
      setTimeout(() => { if (P.el !== el || !el.isConnected) return; if (scrollY > 0 && scrollY < 140) scrollTo(0, 0); escena(); try { calcGrande(el.querySelector('#ptCalcG')); } catch (e) { console.error(e); } }, 40);
    }
  };
})();
