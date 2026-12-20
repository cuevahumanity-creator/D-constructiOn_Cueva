/* Diseñador CC 3.2 · editor de planta por estancias (modelo del generador Nanca de CUEVA llevado al plástico).
   Estancias rectangulares en la trama de 375 mm (media placa i-Slab): la huella, las fachadas, los tabiques y las puertas se
   derivan; los muebles se arrastran (paso 50 mm) y giran; los huecos se abren sobre la trama de 750; deshacer/rehacer (80). */
(function () {
  'use strict';
  const CC = window.CC, A = CC.app, D = CC.datos, f = A.f, IT = CC.interior, T = IT.T, U = 0.75;
  const r3 = (v) => Math.round(v * 1000) / 1000, snap = (v, p) => r3(Math.round(v / p) * p);
  let vista = { corte: null, rx: false, desp: 0, capas: { islab: true, plaex: true, lab: true, pboard: true, envolvente: true, carpinteria: true, cubierta: true, interior: true, varillas: false, cim: true, union: true, acero: true } };
  const ed = { herr: 'sel', nivel: 0, sel: null, pila: [], rehacer: [], pal: null, arr: null };
  const DEF = { salon: [4.5, 3.75], cocina: [2.25, 3], comedor: [3, 3], dormitorio: [3, 3], bano: [1.5, 2.25], aseo: [1.125, 1.5], estudio: [2.25, 2.25], paso: [1.125, 3], recibidor: [1.5, 1.5], lavadero: [1.5, 1.5] };
  const d = () => A.estado.d;

  // ---------- historial ----------
  const foto = () => JSON.stringify({ estancias: d().estancias, puertas: d().puertas, muebles: d().muebles, aberturas: d().aberturas, plantas: d().plantas });
  const guardar = () => { ed.pila.push(foto()); if (ed.pila.length > 80) ed.pila.shift(); ed.rehacer = []; };
  const restaurar = (j) => { Object.assign(A.estado.d, JSON.parse(j)); ed.sel = null; A.cambio(); };
  const deshacer = () => { if (!ed.pila.length) return; ed.rehacer.push(foto()); restaurar(ed.pila.pop()); };
  const rehacerF = () => { if (!ed.rehacer.length) return; ed.pila.push(foto()); restaurar(ed.rehacer.pop()); };

  // ---------- utilidades de modelo ----------
  const origen = () => { const c = A.estado.an.casa.dims; return { ox: c.ox, oz: c.oz }; };
  const congelarMuebles = () => { if (d().muebles) return; const { ox, oz } = origen(); d().muebles = A.estado.an.casa.mobiliario.muebles.map(m => ({ mueble: m.mueble, x: r3(m.x - ox), z: r3(m.z - oz), rot: m.rot, nivel: m.nivel })); };
  const congelarPuertas = () => { if (d().puertas) return; d().puertas = (A.estado.an.casa.ders || []).flatMap((der, nv) => der ? der.puertas.map(p => ({ o: p.o, linea: p.linea, c: p.c, ancho: p.ancho, nivel: nv })) : []); };
  const huella = (dd) => IT.derivar(dd, 0).celdas;
  const solapa = (a, b) => (a.nivel || 0) === (b.nivel || 0) && Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1e-6 && Math.min(a.z + a.h, b.z + b.h) - Math.max(a.z, b.z) > 1e-6;
  function sitioLibre(w, h, nivel) { // posición en trama de 375 que toca la huella sin solapar, con máximo contacto
    const est = d().estancias.filter(e => (e.nivel || 0) === nivel); if (!est.length) return { x: 0, z: 0 };
    const x0 = Math.min(...est.map(e => e.x)) - w, x1 = Math.max(...est.map(e => e.x + e.w)), z0 = Math.min(...est.map(e => e.z)) - h, z1 = Math.max(...est.map(e => e.z + e.h));
    let mejor = null;
    for (let x = x0; x <= x1 + 1e-6; x += T) for (let z = z0; z <= z1 + 1e-6; z += T) {
      const c = { x: r3(x), z: r3(z), w, h, nivel }; if (est.some(e => solapa(c, e))) continue;
      let contacto = 0; est.forEach(e => { const ox = Math.min(c.x + w, e.x + e.w) - Math.max(c.x, e.x), oz = Math.min(c.z + h, e.z + e.h) - Math.max(c.z, e.z);
        if ((Math.abs(c.x + w - e.x) < 1e-6 || Math.abs(e.x + e.w - c.x) < 1e-6) && oz > 0) contacto += oz; if ((Math.abs(c.z + h - e.z) < 1e-6 || Math.abs(e.z + e.h - c.z) < 1e-6) && ox > 0) contacto += ox; });
      if (contacto > 0 && (!mejor || contacto > mejor.c)) mejor = { x: c.x, z: c.z, c: contacto };
    }
    return mejor || { x: r3(x1), z: r3(Math.min(...est.map(e => e.z))) };
  }
  const nuevoId = () => { let k = d().estancias.length + 1; while (d().estancias.some(e => e.id === 'E' + k)) k++; return 'E' + k; };
  const nombreAuto = (tipo, nivel) => { const t = IT.TIPOS[tipo]; const n = d().estancias.filter(e => e.tipo === tipo).length; return t.nombre + (['dormitorio', 'bano', 'estudio'].includes(tipo) && n ? ' ' + (n + 1) : ''); };
  function anadirEstancia(tipo) {
    guardar(); const [w, h] = DEF[tipo] || [3, 3], p = sitioLibre(w, h, ed.nivel);
    const e = { id: nuevoId(), tipo, nombre: nombreAuto(tipo, ed.nivel), x: p.x, z: p.z, w, h, nivel: ed.nivel };
    d().estancias.push(e); ed.sel = { t: 'est', id: e.id }; d().muebles = null; A.cambio();
  }

  // ---------- plano SVG en metros ----------
  function dibujar(el) {
    const an = A.estado.an, c = an.casa, dd = d(), der = IT.derivar(dd, ed.nivel), { ox, oz } = origen();
    const est = der.est, cs = dd.celdas.map(k => k.split(',').map(Number));
    const exts = (dd.exteriores || []).filter(e => (e.nivel || 0) === ed.nivel);
    const xs = est.flatMap(e => [e.x, e.x + e.w]).concat(cs.flatMap(q => [q[0] * U, (q[0] + 1) * U]), exts.flatMap(e => [e.x, e.x + e.w])), zs = est.flatMap(e => [e.z, e.z + e.h]).concat(cs.flatMap(q => [q[1] * U, (q[1] + 1) * U]), exts.flatMap(e => [e.z, e.z + e.h]));
    const X0 = Math.floor(Math.min(...xs) / U) * U - 2.25, X1 = Math.ceil(Math.max(...xs) / U) * U + 2.25, Z0 = Math.floor(Math.min(...zs) / U) * U - 2.25, Z1 = Math.ceil(Math.max(...zs) / U) * U + 1.5;
    ed.vb = [X0, Z0, X1 - X0, Z1 - Z0];
    const k = 1 / 55; // grosor de línea de referencia (m por px aprox.)
    let s = `<svg class="plano ed" viewBox="${X0} ${Z0} ${X1 - X0} ${Z1 - Z0}" preserveAspectRatio="xMidYMid meet">`;
    // tramas: 375 (edición) y 750 (i-Slab)
    for (let x = X0; x <= X1 + 1e-6; x += T) s += `<line x1="${r3(x)}" y1="${Z0}" x2="${r3(x)}" y2="${Z1}" class="${Math.abs(x / U - Math.round(x / U)) < 1e-6 ? 'tr750' : 'tr375'}"/>`;
    for (let z = Z0; z <= Z1 + 1e-6; z += T) s += `<line x1="${X0}" y1="${r3(z)}" x2="${X1}" y2="${r3(z)}" class="${Math.abs(z / U - Math.round(z / U)) < 1e-6 ? 'tr750' : 'tr375'}"/>`;
    // placas i-Slab
    c.teselado.placas.forEach(p => { s += `<rect class="ed-placa" x="${p.i * U + 0.04}" y="${p.j * U + 0.04}" width="${p.li * U - 0.08}" height="${p.lj * U - 0.08}"/><text class="ed-placa-t" x="${p.i * U + 0.12}" y="${p.j * U + 0.3}">${p.id}${c.losaMet ? ' JM' : ''}</text>`; });
    // exteriores D-constructiOn (tarima, porche, pérgola, celosía, piscina): solo lectura en el plano
    exts.forEach(e => { const agua = e.tipo === 'piscina';
      s += `<rect x="${e.x}" y="${e.z}" width="${e.w}" height="${e.h}" style="fill:${agua ? '#5fb6cf' : '#9bc48a'};fill-opacity:.22;stroke:${agua ? '#5fb6cf' : '#9bc48a'};stroke-width:${2 * k};stroke-dasharray:${8 * k} ${5 * k}"/><text x="${e.x + 0.12}" y="${e.z + 0.32}" style="font-size:0.24px;fill:#9bc48a">${A.esc((e.nombre || e.tipo).split(' · ')[0])}${e.pergola ? ' · pérgola' : ''}${e.celosia ? ' · lamas' : ''}</text>`; });
    // estancias
    est.forEach(e => { const t = IT.TIPOS[e.tipo] || IT.TIPOS.paso, sel = ed.sel && ed.sel.t === 'est' && ed.sel.id === e.id;
      s += `<rect class="ed-est ${sel ? 'sel' : ''} ${e.auto ? 'auto' : ''}" data-est="${e.auto ? '' : e.id}" x="${e.x}" y="${e.z}" width="${e.w}" height="${e.h}" style="fill:${t.color}"/>`;
      s += `<text class="ed-est-t" x="${e.x + e.w / 2}" y="${e.z + e.h / 2 - 0.08}">${A.esc(e.nombre)}</text><text class="ed-est-a" x="${e.x + e.w / 2}" y="${e.z + e.h / 2 + 0.28}">${f(e.area, 2)} m²${e.auto ? '' : ` · ${f(e.w, 3)} × ${f(e.h, 3)}`}</text>`; });
    // muebles
    const muebles = dd.muebles ? dd.muebles.map((m, idx) => ({ ...m, idx })).filter(m => (m.nivel || 0) === ed.nivel) : c.mobiliario.muebles.filter(m => m.nivel === ed.nivel).map(m => ({ mueble: m.mueble, x: m.x - ox, z: m.z - oz, rot: m.rot, auto: true }));
    const choques = new Set((c.mobiliario.choques || []).map(q => q.idx));
    muebles.forEach((m, i) => { const pm = CC.pp.mueble(m.mueble); if (!pm) return; const w = pm.dims[0] / 1000, dp = pm.dims[2] / 1000, giro = Math.round((m.rot || 0) / (Math.PI / 2)) % 2 !== 0, hw = (giro ? dp : w) / 2, hd = (giro ? w : dp) / 2;
      const sel = ed.sel && ed.sel.t === 'mue' && ed.sel.idx === (m.idx ?? i), fr = [-Math.sin(m.rot || 0), Math.cos(m.rot || 0)];
      s += `<g class="ed-mue ${sel ? 'sel' : ''} ${choques.has(m.idx) ? 'choca' : ''}" data-mue="${m.idx ?? i}"><rect x="${m.x - hw}" y="${m.z - hd}" width="${2 * hw}" height="${2 * hd}"/><line x1="${m.x}" y1="${m.z}" x2="${m.x + fr[0] * Math.min(hw, hd) * 0.8}" y2="${m.z + fr[1] * Math.min(hw, hd) * 0.8}"/><text x="${m.x}" y="${m.z + 0.06}">${A.esc(pm.nombre.split(' ')[0])}</text></g>`; });
    // fachadas y huecos (aristas de la huella)
    const nv = ed.nivel;
    CC.casa.aristas(dd.celdas).forEach(a => { const [x1, y1, x2, y2] = a.eje === 'x' ? [a.i * U, a.j * U, (a.i + 1) * U, a.j * U] : [a.i * U, a.j * U, a.i * U, (a.j + 1) * U];
      let ab = dd.aberturas[a.k]; if (nv > 0 && ab === 'P') ab = 'V';
      s += `<line class="ed-fach ${c.sistema} ${ab ? 'h' + ab : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      if (ed.herr === 'huecos') s += `<line class="ed-hit" data-ar="${a.k}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; });
    // tabiques y puertas
    der.tabiques.forEach((t, ti) => { const ps = der.puertas.filter(p => p.o === t.o && Math.abs(p.linea - t.linea) < 1e-3 && p.c > t.a && p.c < t.b);
      let tramos = [[t.a, t.b]]; ps.forEach(p => { const o = []; tramos.forEach(([a, b]) => { if (p.c + p.ancho / 2 <= a || p.c - p.ancho / 2 >= b) o.push([a, b]); else { if (p.c - p.ancho / 2 > a) o.push([a, p.c - p.ancho / 2]); if (p.c + p.ancho / 2 < b) o.push([p.c + p.ancho / 2, b]); } }); tramos = o; });
      tramos.forEach(([a, b]) => { s += t.o === 'x' ? `<line class="ed-tab" x1="${a}" y1="${t.linea}" x2="${b}" y2="${t.linea}"/>` : `<line class="ed-tab" x1="${t.linea}" y1="${a}" x2="${t.linea}" y2="${b}"/>`; });
      if (ed.herr === 'puertas') s += t.o === 'x' ? `<line class="ed-hit" data-tab="${ti}" x1="${t.a}" y1="${t.linea}" x2="${t.b}" y2="${t.linea}"/>` : `<line class="ed-hit" data-tab="${ti}" x1="${t.linea}" y1="${t.a}" x2="${t.linea}" y2="${t.b}"/>`; });
    der.puertas.forEach((p, pi) => { const w = p.ancho, a0 = p.c - w / 2, sel = ed.sel && ed.sel.t === 'pue' && ed.sel.i === pi;
      const arco = p.o === 'x' ? `M${a0},${p.linea} L${a0},${p.linea + w * 0.92} A${w * 0.92},${w * 0.92} 0 0 0 ${a0 + w * 0.92},${p.linea}` : `M${p.linea},${a0} L${p.linea + w * 0.92},${a0} A${w * 0.92},${w * 0.92} 0 0 1 ${p.linea},${a0 + w * 0.92}`;
      s += `<path class="ed-puerta ${sel ? 'sel' : ''}" data-pue="${pi}" d="${arco}"/>`; });
    // pilares (sistema ligero)
    if (c.acero && c.acero.geo) c.acero.geo.pilares.forEach(q => { const b = c.acero.pilarB; s += `<rect class="ed-pilar" x="${q.x - ox - b / 2}" y="${q.z - oz - b / 2}" width="${b}" height="${b}"/>`; });
    // asas de la estancia seleccionada y cotas
    const eSel = ed.sel && ed.sel.t === 'est' && dd.estancias.find(e => e.id === ed.sel.id);
    if (eSel && ed.herr === 'sel') { const h = 0.16; [['nw', eSel.x, eSel.z], ['n', eSel.x + eSel.w / 2, eSel.z], ['ne', eSel.x + eSel.w, eSel.z], ['e', eSel.x + eSel.w, eSel.z + eSel.h / 2], ['se', eSel.x + eSel.w, eSel.z + eSel.h], ['s', eSel.x + eSel.w / 2, eSel.z + eSel.h], ['sw', eSel.x, eSel.z + eSel.h], ['w', eSel.x, eSel.z + eSel.h / 2]].forEach(([q, x, z]) => { s += `<rect class="ed-asa" data-asa="${q}" x="${x - h / 2}" y="${z - h / 2}" width="${h}" height="${h}"/>`; }); }
    const bx0 = Math.min(...cs.map(q => q[0])) * U, bx1 = (Math.max(...cs.map(q => q[0])) + 1) * U, bz0 = Math.min(...cs.map(q => q[1])) * U, bz1 = (Math.max(...cs.map(q => q[1])) + 1) * U;
    s += `<g class="ed-cota"><line x1="${bx0}" y1="${bz0 - 0.9}" x2="${bx1}" y2="${bz0 - 0.9}"/><text x="${(bx0 + bx1) / 2}" y="${bz0 - 1.05}">${f(bx1 - bx0, 2)} m</text><line x1="${bx0 - 0.9}" y1="${bz0}" x2="${bx0 - 0.9}" y2="${bz1}"/><text x="${bx0 - 1.05}" y="${(bz0 + bz1) / 2}" transform="rotate(-90 ${bx0 - 1.05} ${(bz0 + bz1) / 2})">${f(bz1 - bz0, 2)} m</text>`;
    // cadena de cotas de estancias sobre la fachada norte
    const cortesX = [...new Set(est.filter(e => Math.abs(e.z - bz0) < 1e-6).flatMap(e => [e.x, e.x + e.w]))].sort((a, b) => a - b);
    cortesX.slice(1).forEach((x, i) => { const a = cortesX[i]; s += `<line x1="${a}" y1="${bz0 - 0.45}" x2="${x}" y2="${bz0 - 0.45}"/><text class="pq" x="${(a + x) / 2}" y="${bz0 - 0.55}">${f(x - a, 3)}</text>`; });
    s += `</g><text class="ed-norte" x="${X1 - 0.5}" y="${Z0 + 0.7}">N ↑</text></svg>`;
    el.innerHTML = s;
    el.dataset.n = der.est.length;
  }

  // ---------- interacción ----------
  function puntoM(svg, e) { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); }
  function enlazar(cont) {
    if (cont._enlazado) return; cont._enlazado = true;
    cont.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
    cont.addEventListener('pointerdown', (e) => {
      const svg = cont.querySelector('svg'); if (!svg || e.button !== 0) return;
      const p = puntoM(svg, e), tgt = e.target, dd = d();
      if (ed.herr === 'huecos') { const a = tgt.closest('[data-ar]'); if (!a) return; guardar(); const k = a.dataset.ar, ciclo = { undefined: 'V', V: 'P', P: undefined }, nv = ciclo[dd.aberturas[k]]; if (nv) dd.aberturas[k] = nv; else delete dd.aberturas[k]; A.cambio(); return; }
      if (ed.herr === 'puertas') {
        const pu = tgt.closest('[data-pue]'); const der = IT.derivar(dd, ed.nivel);
        if (pu) { guardar(); congelarPuertas(); const q = der.puertas[+pu.dataset.pue]; dd.puertas = dd.puertas.filter(x => !((x.nivel || 0) === ed.nivel && x.o === q.o && Math.abs(x.linea - q.linea) < 1e-3 && Math.abs(x.c - q.c) < 1e-3)); A.cambio(); return; }
        const tb = tgt.closest('[data-tab]'); if (!tb) return; const t = der.tabiques[+tb.dataset.tab], w = 0.825;
        if (t.b - t.a < w + 0.1) { A.estado.avisoEd = 'Tabique demasiado corto para una puerta de 825 mm.'; panel(document.getElementById('panelDis')); barra(document.getElementById('edBarra')); return; }
        guardar(); congelarPuertas(); const c0 = snap(t.o === 'x' ? p.x : p.y, 0.075); dd.puertas.push({ o: t.o, linea: t.linea, c: Math.max(t.a + w / 2 + 0.05, Math.min(t.b - w / 2 - 0.05, c0)), ancho: w, nivel: ed.nivel }); A.cambio(); return;
      }
      if (ed.herr === 'muebles' && ed.pal) { guardar(); congelarMuebles(); dd.muebles.push({ mueble: ed.pal, x: snap(p.x, 0.05), z: snap(p.y, 0.05), rot: 0, nivel: ed.nivel }); ed.sel = { t: 'mue', idx: dd.muebles.length - 1 }; A.cambio(); return; }
      // seleccionar / arrastrar
      const asa = tgt.closest('[data-asa]'), mu = tgt.closest('[data-mue]'), es = tgt.closest('[data-est]'), pu = tgt.closest('[data-pue]');
      if (asa && ed.sel && ed.sel.t === 'est') { const e0 = dd.estancias.find(x => x.id === ed.sel.id); ed.arr = { tipo: 'asa', q: asa.dataset.asa, p0: p, e0: { ...e0 }, base: foto() }; }
      else if (mu) { const idx = +mu.dataset.mue; congelarMuebles(); const m = dd.muebles[idx]; ed.sel = { t: 'mue', idx }; ed.arr = { tipo: 'mue', p0: p, m0: { ...m }, base: foto() }; }
      else if (pu) { congelarPuertas(); const der = IT.derivar(dd, ed.nivel), q = der.puertas[+pu.dataset.pue]; const i = dd.puertas.findIndex(x => (x.nivel || 0) === ed.nivel && x.o === q.o && Math.abs(x.linea - q.linea) < 1e-3 && Math.abs(x.c - q.c) < 1e-3); ed.sel = { t: 'pue', i: +pu.dataset.pue }; if (i >= 0) ed.arr = { tipo: 'pue', i, p0: p, c0: dd.puertas[i].c, base: foto(), q }; }
      else if (es && es.dataset.est) { const e0 = dd.estancias.find(x => x.id === es.dataset.est); ed.sel = { t: 'est', id: e0.id }; ed.arr = { tipo: 'est', p0: p, e0: { ...e0 }, base: foto() }; }
      else { ed.sel = null; ed.arr = null; }
      cont.setPointerCapture(e.pointerId); dibujar(cont); panel(document.getElementById('panelDis')); barra(document.getElementById('edBarra'));
    });
    cont.addEventListener('pointermove', (e) => {
      if (!ed.arr) return; const svg = cont.querySelector('svg'), p = puntoM(svg, e), a = ed.arr, dd = d(), dx = p.x - a.p0.x, dz = p.y - a.p0.y;
      if (a.tipo === 'est') { const e1 = dd.estancias.find(x => x.id === ed.sel.id); e1.x = r3(a.e0.x + snap(dx, T)); e1.z = r3(a.e0.z + snap(dz, T)); a.mov = true; }
      if (a.tipo === 'asa') { const e1 = dd.estancias.find(x => x.id === ed.sel.id), q = a.q, o = a.e0, mn = 2 * T;
        if (q.includes('e')) e1.w = Math.max(mn, r3(o.w + snap(dx, T))); if (q.includes('s')) e1.h = Math.max(mn, r3(o.h + snap(dz, T)));
        if (q.includes('w')) { const nx = Math.min(o.x + o.w - mn, r3(o.x + snap(dx, T))); e1.w = r3(o.w + o.x - nx); e1.x = nx; }
        if (q.includes('n')) { const nz = Math.min(o.z + o.h - mn, r3(o.z + snap(dz, T))); e1.h = r3(o.h + o.z - nz); e1.z = nz; } a.mov = true; }
      if (a.tipo === 'mue') { const m = dd.muebles[ed.sel.idx]; m.x = r3(a.m0.x + snap(dx, 0.05)); m.z = r3(a.m0.z + snap(dz, 0.05)); a.mov = true; }
      if (a.tipo === 'pue') { const q = a.q, dp = dd.puertas[a.i], der = IT.derivar(JSON.parse(a.base), ed.nivel); const t = der.tabiques.find(tb => tb.o === q.o && Math.abs(tb.linea - q.linea) < 1e-3 && q.c > tb.a && q.c < tb.b);
        if (t) dp.c = Math.max(t.a + dp.ancho / 2 + 0.05, Math.min(t.b - dp.ancho / 2 - 0.05, r3(a.c0 + snap(q.o === 'x' ? dx : dz, 0.075)))); a.mov = true; }
      if (a.mov) dibujar(cont);
    });
    const fin = () => { const a = ed.arr; ed.arr = null; if (!a || !a.mov) return; ed.pila.push(a.base); if (ed.pila.length > 80) ed.pila.shift(); ed.rehacer = [];
      if (a.tipo === 'est' || a.tipo === 'asa') { d().muebles = null; if (d().puertas) d().puertas = null; }
      A.cambio(); };
    cont.addEventListener('pointerup', fin); cont.addEventListener('pointercancel', fin);
    cont.addEventListener('dblclick', () => { const n = document.getElementById('inpNombre'); if (n) { n.focus(); n.select(); } });
  }
  function teclas(e) {
    if (A.actual !== 'disenar' || /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName)) return;
    const dd = d(), k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); deshacer(); return; }
    if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); rehacerF(); return; }
    if ((e.ctrlKey || e.metaKey) && k === 'd' && ed.sel && ed.sel.t === 'est') { e.preventDefault(); guardar(); const e0 = dd.estancias.find(x => x.id === ed.sel.id), p = sitioLibre(e0.w, e0.h, e0.nivel || 0), n = { ...e0, id: nuevoId(), nombre: nombreAuto(e0.tipo), x: p.x, z: p.z }; dd.estancias.push(n); ed.sel = { t: 'est', id: n.id }; dd.muebles = null; A.cambio(); return; }
    const herr = { v: 'sel', a: 'estancia', h: 'huecos', p: 'puertas', m: 'muebles' }[k]; if (herr && !e.ctrlKey) { ed.herr = herr; A.secciones.disenar.actualizar(document.getElementById('disenar')); return; }
    if (!ed.sel) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); guardar();
      if (ed.sel.t === 'est') { if (dd.estancias.length > 1) { dd.estancias = dd.estancias.filter(x => x.id !== ed.sel.id); dd.muebles = null; dd.puertas = null; } }
      if (ed.sel.t === 'mue') dd.muebles.splice(ed.sel.idx, 1);
      if (ed.sel.t === 'pue') { congelarPuertas(); const q = IT.derivar(dd, ed.nivel).puertas[ed.sel.i]; if (q) dd.puertas = dd.puertas.filter(x => !((x.nivel || 0) === ed.nivel && x.o === q.o && Math.abs(x.linea - q.linea) < 1e-3 && Math.abs(x.c - q.c) < 1e-3)); }
      ed.sel = null; A.cambio(); return; }
    if (k === 'r' && ed.sel.t === 'mue') { guardar(); const m = dd.muebles[ed.sel.idx]; m.rot = ((m.rot || 0) + Math.PI / 2) % (2 * Math.PI); A.cambio(); return; }
    const flecha = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
    if (flecha) { e.preventDefault(); guardar();
      if (ed.sel.t === 'est') { const e0 = dd.estancias.find(x => x.id === ed.sel.id); if (e.shiftKey) { e0.w = Math.max(2 * T, r3(e0.w + flecha[0] * T)); e0.h = Math.max(2 * T, r3(e0.h + flecha[1] * T)); } else { e0.x = r3(e0.x + flecha[0] * T); e0.z = r3(e0.z + flecha[1] * T); } dd.muebles = null; dd.puertas = null; }
      if (ed.sel.t === 'mue') { const m = dd.muebles[ed.sel.idx]; m.x = r3(m.x + flecha[0] * 0.05); m.z = r3(m.z + flecha[1] * 0.05); }
      A.cambio(); }
  }
  window.addEventListener('keydown', teclas);

  // ---------- panel lateral ----------
  function panel(el) {
    if (!el) return;
    const an = A.estado.an, c = an.casa, dd = d(), AP = Object.assign({}, CC.acero.DEF, dd.acero || {}), L = Object.assign({ tip: 'A', h: 180, arm: 'I', mat: 'hormigon' }, dd.losa || {});
    const der = IT.derivar(dd, ed.nivel), sel = ed.sel;
    const eSel = sel && sel.t === 'est' && dd.estancias.find(e => e.id === sel.id), mSel = sel && sel.t === 'mue' && dd.muebles && dd.muebles[sel.idx];
    const val = (c.ders || []).flatMap(x => x ? x.val : []);
    const avisos = c.avisos.filter(a => !a.cod).concat(an.est.ok ? [] : [{ sev: 'alta', txt: c.sistema === 'acero' ? 'Algún pilar o viga supera su resistencia: revisa Ingeniería.' : 'Compresión del muro por encima de la resistencia de diseño.' }]);
    const P = CC.pp;
    el.innerHTML = `
      <div class="blq"><div class="fila sb"><div class="ceja"><span class="n">02</span>Diseñador por estancias</div><div class="fila" style="gap:6px"><button class="btn peq" id="btnUndo" title="Ctrl+Z" ${ed.pila.length ? '' : 'disabled'}>↶</button><button class="btn peq" id="btnRedo" title="Ctrl+Y" ${ed.rehacer.length ? '' : 'disabled'}>↷</button><button class="btn peq" id="btnReset">Restablecer</button></div></div>
        <div class="ctl mt"><div class="lab">Tipología de partida</div><select id="selPreset">${Object.entries(CC.casa.PRESETS).map(([k, p]) => `<option value="${k}" ${dd.preset === k ? 'selected' : ''}>${A.esc(p.nombre)}</option>`).join('')}</select></div>
        <div class="ctl"><div class="lab">Sistema constructivo</div>${A.seg('sis', [['plaex', 'Muro PLAEX + piel'], ['acero', 'Entramado ligero + pórtico']], c.sistema)}</div>
      </div>
      ${c.sistema === 'acero' ? `<div class="blq"><div class="ceja mb">Entramado ligero + pórtico ${A.ev('sim', 'predimensionado')}</div>
        <div class="g2" style="gap:8px"><div class="ctl"><div class="lab">Pórtico</div>${A.seg('portico', [['acero', 'Acero HEB'], ['madera', 'Madera GL24h']], AP.portico === 'madera' ? 'madera' : 'acero')}</div><div class="ctl"><div class="lab">Entramado</div>${A.seg('entr', [['acero', 'Acero C'], ['madera', 'Madera C24']], AP.entramado === 'madera' ? 'madera' : 'acero')}</div></div>
        <div class="ctl"><div class="lab">Montante C (canto del muro) <span class="v">${f(c.tW * 1000)} mm de muro</span></div>${A.seg('mont', [[90, 'C90'], [140, 'C140'], [200, 'C200'], [250, 'C250']], AP.montante)}</div>
        <div class="g2" style="gap:8px"><div class="ctl"><div class="lab">Paso de montantes</div>${A.seg('paso', [[0.4, '400'], [0.6, '600']], AP.paso)}</div><div class="ctl"><div class="lab">Tablero a dos caras</div>${A.seg('tab', [[12, '12 mm'], [20, '20 mm']], AP.tablero)}</div></div>
        <div class="g2" style="gap:8px"><div class="ctl"><div class="lab">Altura libre</div>${A.seg('alto', [[2.4, '2,40'], [2.5, '2,50'], [2.7, '2,70']], AP.alto)}</div><div class="ctl"><div class="lab">Luz máx. de viga</div>${A.seg('luzv', [[3, '3,0'], [4.5, '4,5'], [6, '6,0']], AP.luzViga)}</div></div>
        ${AP.portico === 'madera' ? '' : `<div class="g2" style="gap:8px"><div class="ctl"><div class="lab">Pilar</div><select id="selPilar">${['auto', ...Object.keys(CC.acero.HEB)].map(k => `<option ${AP.pilar === k ? 'selected' : ''}>${k}</option>`).join('')}</select></div><div class="ctl"><div class="lab">Viga</div><select id="selViga">${['auto', ...Object.keys(CC.acero.HEB)].map(k => `<option ${AP.viga === k ? 'selected' : ''}>${k}</option>`).join('')}</select></div></div>`}
        <div class="faint" style="font-size:11.5px">${c.acero.nPilares} pilares ${c.acero.pilar} (aprov. ${f(c.acero.chkP.util, 2)}) · ${c.acero.geo.vigas.length} vigas ${c.acero.viga} (aprov. ${f(Math.max(...c.acero.checksV.map(q => Math.max(q.util, q.flecha / q.lim))), 2)}) · U muro ${f(an.energia.Um, 2)} W/m²K (límite ${an.energia.lim.muro})</div></div>`
      : `<div class="blq"><div class="g2" style="gap:10px"><div class="ctl"><div class="lab">Bloque PLAEX</div>${A.seg('bloque', [['A1', 'A1'], ['A2', 'A2']], dd.bloque)}</div><div class="ctl"><div class="lab">Relleno núcleos</div>${A.seg('relleno', [['vacio', 'Vacío'], ['PET', 'PET']], dd.relleno)}</div></div>
        <div class="ctl"><div class="lab">Plastic Board · piel <span class="v">${D.comp(dd.piel).dims[2]} mm</span></div>${A.seg('piel', [['PB6', '6'], ['PB12', '12'], ['PB20', '20'], ['PB3x1', '3×1 R5']], dd.piel)}</div>
        <div class="ctl"><label>Aislamiento exterior <span class="v">${f(dd.aislE * 1000)} mm · ${dd.aislMat}</span></label><input type="range" id="rngAis" min="0.06" max="0.24" step="0.01" value="${dd.aislE}">${A.seg('aisl', [['PET', 'Fibra PET reciclado'], ['EPS', 'EPS reciclado']], dd.aislMat)}</div>
        <label class="chk"><input type="checkbox" id="chkTras" ${dd.trasdosado ? 'checked' : ''}> Trasdosado interior PB6 (cubre el bloque hasta el techo)</label>
        <label class="chk"><input type="checkbox" id="chkApoyo" ${dd.apoyoAuto ? 'checked' : ''}> Línea portante intermedia automática si la luz excede</label></div>`}
      <div class="blq">
        <div class="ctl"><div class="lab">Crecimiento <span class="v">${dd.plantas === 2 ? 'V01 · arriba' : 'V00 · base'}</span></div>${A.seg('plantas', [[1, 'Una planta'], [2, '↑ Dos plantas']], dd.plantas)}</div>
        <div class="ctl"><div class="lab">Matriz i-Slab <span class="v">${A.esc((c.piezas.find(p => p.placa) || {}).designacion || '')}</span></div>${A.seg('lmat', [['hormigon', 'Hormigón'], ['metalico', 'Metálica ◇'], ['clt', 'Madera CLT ◇']], L.mat)}
          ${L.mat === 'clt' ? `<div class="mt" style="margin-top:6px">${A.seg('lhc', CC.madera.CANTOS.map(h => [h, h + '']), L.hc || 160)}</div><div class="faint" style="font-size:11.5px;margin-top:4px">${CC.madera.CLT.capas[L.hc || 160]} capas cruzadas · ${f((L.hc || 160) / 1000 * CC.madera.CLT.rho, 0)} kg/m² · luz orientativa ${f(CC.madera.LUZ_CLT[L.hc || 160], 1)} m · ${f((L.hc || 160) / 1000 * CC.madera.CLT.rho * CC.madera.BIOGENICO, 0)} kg CO₂ biogénico por m². Propuesta CC: no está en el catálogo i-Slab.</div>` : ''}
          ${L.mat === 'metalico' ? `<div class="mt" style="margin-top:6px">${A.seg('lhm', [[180, '180'], [220, '220'], [260, '260']], L.hm || 220)}</div><div class="faint" style="font-size:11.5px;margin-top:4px">Marco y viguetas C a 600, tablero 20 arriba y 12 abajo, PET en el canto · ${f(CC.acero.placaMetalica(6000, 3000, L.hm || 220).kgM2, 1)} kg/m² frente a ${f(CC.islab.autopeso(L.tip, L.h) * 1000 / 9.81, 0)} kg/m² de la placa ${L.tip}-${L.h}. Propuesta CC: no está en el catálogo i-Slab.</div>`
          : `<div class="mt" style="margin-top:6px">${A.seg('ltip', [['A', 'Aligerada'], ['M', 'Maciza'], ['N', 'Nervada']], L.tip)}</div><div class="mt" style="margin-top:6px">${A.seg('lh', CC.islab.CANTOS.forjado.map(h => [h, h + '']), L.h)}</div><div class="mt" style="margin-top:6px">${A.seg('larm', [['I', 'I'], ['II', 'II'], ['III', 'III'], ['IV', 'IV']], L.arm)}</div>`}</div>
        <div class="g2" style="gap:10px"><div class="ctl"><div class="lab">Cubierta</div>${A.seg('cub', c.sistema === 'acero' ? [['J', 'Horm.'], ['JM', 'Met.'], ['JC', 'CLT']] : [['casete', 'Casete'], ['J', 'Horm.'], ['JM', 'Met.'], ['JC', 'CLT']], c.cubT)}</div>
          <div class="ctl"><div class="lab">Forjado V01</div>${A.seg('forj', c.sistema === 'acero' ? [['J', 'Horm.'], ['JM', 'Met.'], ['JC', 'CLT']] : [['casete', 'Casete'], ['J', 'Horm.'], ['JM', 'Met.'], ['JC', 'CLT']], c.forT)}</div></div>
        <div class="ctl"><div class="lab">Ventanas y puertas <span class="v">Uw ${f(an.energia.Uw, 2)} W/m²K</span></div>${A.seg('ventana', [['pvc', 'PVC reciclado'], ['klima', 'KLIMA-PUR · Indresmat']], dd.ventana === 'klima' ? 'klima' : 'pvc')}
          ${dd.ventana === 'klima' ? `<div class="faint" style="font-size:11.5px;margin-top:4px">Marco macizo de bio-poliuretano (69 mm), oscilobatiente, triple vidrio 40 mm. Uw 1,00 certificado Passive House (2442wi04, phB) ${A.ev('doc')}; masa y huella sin publicar ${A.ev('sim')}.</div>` : ''}</div>
        <div class="ctl"><div class="lab">Cimentación</div>${A.seg('cim', [['solera', 'Solera'], ['muretes', 'Muretes PLAEX'], ['dados', 'Dados i-Slab']], c.cim.tipo === 'sanitario' ? 'muretes' : c.cim.tipo)}
          ${c.cim.tipo === 'muretes' ? `<div class="mt" style="margin-top:6px">${A.seg('hsan', [[2, 'Cámara 2 hiladas'], [3, '3'], [4, '4']], dd.hSanitario || 2)}</div>` : ''}
          ${c.cim.tipo === 'dados' ? `<label class="mt" style="display:block;margin-top:6px;font-size:12px">Enano metálico <span class="v num">${dd.enano || 600} mm</span><input type="range" id="rngEnano" min="300" max="1200" step="50" value="${dd.enano || 600}"></label>` : ''}</div>
        <div class="ctl"><div class="lab">Clima de cálculo</div><select id="selClima">${Object.entries(D.CLIMAS).map(([k, c2]) => `<option value="${k}" ${dd.clima === k ? 'selected' : ''}>${c2.nombre} · zona ${c2.zona}</option>`).join('')}</select></div>
      </div>
      <div class="blq"><div class="kpis">
        ${A.kpi(f(c.areaUtil, 1), 'm²', 'útil')}
        ${A.kpi(c.estancias.filter(e => !e.auto).length, '', 'estancias · ' + f(c.mTabique, 1) + ' m de tabique')}
        ${c.sistema === 'acero' ? A.kpi(f(c.bom.PANEL || Object.keys(c.piezas.reduce((o, p) => (p.kit && (o[p.kit] = 1), o), {})).length), '', `paneles steel frame · ${c.acero.nPilares} pilares`) : A.kpi(f((c.bom.A1 || 0) + (c.bom.A2 || 0)), '', `bloques ${dd.bloque}`)}
        ${A.kpi(f(an.masas.total / 1000, 1), 't', `masa total · i-Slab ${f(((an.masas.porGrupo.islab || {}).masa || 0) / 1000 + ((an.masas.porGrupo.islabM || {}).masa || 0) / 1000, 1)} t`)}
        ${A.kpi(f(an.acv.porM2.incorporado, 0), 'kg/m²', 'CO₂e incorporado', 'sim', A.ev('sim'))}
        ${A.kpi(f(c.luzMax, 2), 'm', `luz máx. · límite ${f(c.limiteLuz, 2)}`, c.luzOk ? 'ok' : 'alert')}
      </div></div>
      <div class="blq"><div class="ceja mb">Validación del plano (${val.length})</div>${A.estado.avisoEd ? `<div class="aviso m">${A.esc(A.estado.avisoEd)}</div>` : ''}${val.length ? val.map(a => `<div class="aviso ${a.sev === 'alta' ? '' : a.sev === 'baja' ? 'ok' : 'm'}"><b class="mono">${a.cod}</b> ${A.esc(a.txt)}</div>`).join('') : '<div class="aviso ok">Estancias sin solapes, con mínimos y acceso.</div>'}
        <div class="ceja mt mb">Avisos constructivos</div>${avisos.length ? avisos.map(a => `<div class="aviso ${a.sev === 'alta' ? '' : 'm'}">${A.esc(a.txt)}</div>`).join('') : '<div class="aviso ok">Sin avisos geométricos.</div>'}</div>
      <div class="blq"><div class="fila sb mb"><div class="ceja">Lista de piezas</div><button class="btn peq" id="btnCSV">CSV</button></div>
        <div class="scroll" style="max-height:280px"><table class="t"><thead><tr><th>Pieza</th><th class="r">Cant.</th><th class="r">kg</th><th>Grupo</th></tr></thead><tbody>
        ${an.masas.lineas.map(l => { const c2 = D.comp(String(l.id).split(' ')[0]); return `<tr><td>${A.esc(l.id)} <span class="faint">${A.esc(c2 ? c2.nombre : l.nota || '')}</span></td><td class="r num">${f(l.n, l.n < 10 && l.n % 1 ? 2 : 0)} ${l.unidad === 'ud' ? '' : l.unidad}</td><td class="r num">${f(l.masa, 0)}</td><td class="faint" style="font-size:11px">${A.esc(CC.analisis.GRUPOS[l.grupo] || '')}</td></tr>`; }).join('')}
        </tbody></table></div></div>`;
    A.estado.avisoEd = null;
    const q = (s) => el.querySelector(s), d2 = dd;
    q('#btnUndo').onclick = deshacer; q('#btnRedo').onclick = rehacerF;
    q('#btnReset').onclick = () => { guardar(); const n = CC.casa.disenoInicial(d2.preset); Object.assign(n, { clima: d2.clima, sistema: d2.sistema, acero: d2.acero }); A.estado.d = n; A.cambio(); };
    q('#selPreset').onchange = (e) => { guardar(); const n = CC.casa.disenoInicial(e.target.value); Object.assign(n, { clima: d2.clima, piel: d2.piel, bloque: d2.bloque, sistema: d2.sistema, acero: d2.acero, aspecto: d2.aspecto }); A.estado.d = n; ed.sel = null; A._visorVer = 0; A.cambio(); if (A._visor) A._visor.encuadrar(A._visor.caja); };
    q('#selClima').onchange = (e) => { d2.clima = e.target.value; A.cambio(); };
    if (q('#rngAis')) { q('#rngAis').oninput = (e) => { q('#rngAis').previousElementSibling.querySelector('.v').textContent = f(e.target.value * 1000) + ' mm · ' + d2.aislMat; }; q('#rngAis').onchange = (e) => { d2.aislE = +e.target.value; A.cambio(); }; }
    if (q('#chkTras')) q('#chkTras').onchange = (e) => { d2.trasdosado = e.target.checked; A.cambio(); };
    if (q('#chkApoyo')) q('#chkApoyo').onchange = (e) => { d2.apoyoAuto = e.target.checked; A.cambio(); };
    if (q('#selPilar')) { q('#selPilar').onchange = (e) => { d2.acero = { ...AP, pilar: e.target.value }; A.cambio(); }; q('#selViga').onchange = (e) => { d2.acero = { ...AP, viga: e.target.value }; A.cambio(); }; }
    q('#btnCSV').onclick = A.csvBOM;
    const re = q('#rngEnano'); if (re) { re.oninput = () => re.previousElementSibling.textContent = re.value + ' mm'; re.onchange = () => { d2.enano = +re.value; A.cambio(); }; }
    A.onSeg(el, (k, v) => {
      if (k === 'sis') { guardar(); d2.sistema = v; if (v === 'acero' && d2.cubierta === 'casete') d2.cubierta = 'JM'; if (v === 'acero' && d2.forjado === 'casete') d2.forjado = 'JM'; }
      if (k === 'plantas') { d2.plantas = +v; if (+v === 1 && ed.nivel > 0) ed.nivel = 0; }
      if (k === 'bloque') d2.bloque = v; if (k === 'relleno') d2.relleno = v; if (k === 'piel') d2.piel = v; if (k === 'aisl') d2.aislMat = v;
      if (k === 'cub') d2.cubierta = v; if (k === 'forj') d2.forjado = v;
      if (['mont', 'paso', 'tab', 'alto', 'luzv', 'portico', 'entr'].includes(k)) d2.acero = { ...AP, ...{ mont: { montante: +v }, paso: { paso: +v }, tab: { tablero: +v }, alto: { alto: +v }, luzv: { luzViga: +v }, portico: { portico: v }, entr: { entramado: v } }[k] };
      if (k === 'ventana') d2.ventana = v;
      if (['ltip', 'lh', 'larm', 'lmat', 'lhm', 'lhc'].includes(k)) { d2.losa = Object.assign({ tip: 'A', h: 180, arm: 'I', uso: 'vivienda', mat: 'hormigon' }, d2.losa || {}); if (k === 'ltip') d2.losa.tip = v; if (k === 'lh') d2.losa.h = +v; if (k === 'larm') d2.losa.arm = v; if (k === 'lmat') d2.losa.mat = v; if (k === 'lhm') d2.losa.hm = +v; if (k === 'lhc') d2.losa.hc = +v; if (d2.losa.arm === 'IV' && d2.losa.h < 220) d2.losa.h = 220; }
      if (k === 'cim') d2.cimentacion = v; if (k === 'hsan') d2.hSanitario = +v;
      A.cambio();
    });
  }


  // ---------- generador por programa (variantes puntuadas) ----------
  const prog = { dormitorios: 2, banos: 1, cocinaIndependiente: false, estudio: false, superficie: 60 };
  let variantes = null;
  function miniPlano(v) {
    const est = v.d.estancias, W = v.W, D = v.D, k = 120 / Math.max(W, D);
    return `<svg viewBox="-0.2 -0.2 ${W + 0.4} ${D + 0.4}" style="width:100%;height:90px">${est.map(e => `<rect x="${e.x}" y="${e.z}" width="${e.w}" height="${e.h}" fill="${(IT.TIPOS[e.tipo] || {}).color || '#777'}" fill-opacity=".45" stroke="#e8eef2" stroke-width="${0.6 / k}"/>`).join('')}<rect x="0" y="0" width="${W}" height="${D}" fill="none" stroke="var(--plaex)" stroke-width="${2 / k}"/></svg>`;
  }
  function generador(el) {
    if (!el) return;
    el.innerHTML = `<div class="ed-bq"><div class="ceja mb">Generador por programa · como Nanca, en trama plástica</div>
      <div class="g4" style="gap:6px"><label class="mini-in">Dormitorios<input type="number" min="0" max="5" data-p="dormitorios" value="${prog.dormitorios}"></label><label class="mini-in">Baños<input type="number" min="1" max="3" data-p="banos" value="${prog.banos}"></label><label class="mini-in">Superficie m²<input type="number" min="18" max="180" step="5" data-p="superficie" value="${prog.superficie}"></label>
        <div class="mini-in"><label class="chk" style="margin:0"><input type="checkbox" data-pc="cocinaIndependiente" ${prog.cocinaIndependiente ? 'checked' : ''}> Cocina aparte</label><label class="chk" style="margin:0"><input type="checkbox" data-pc="estudio" ${prog.estudio ? 'checked' : ''}> Estudio</label></div></div>
      <div class="fila mt" style="gap:6px;flex-wrap:wrap"><button class="btn pri peq" id="btnGen">Proponer variantes</button><button class="btn peq" id="btnEspX" title="Simetría este–oeste">⇋ Simetría</button><button class="btn peq" id="btnEspZ" title="Simetría norte–sur">⇵ Simetría</button><button class="btn peq" id="btnGiro">↻ Girar 90°</button>${d().plantas >= 2 ? '<button class="btn peq" id="btnCopiar">Copiar PB → P1</button>' : ''}<button class="btn peq" id="btnDXF">DXF</button><button class="btn peq" id="btnSVG">SVG</button></div>
      ${variantes ? `<div class="gen-var mt">${variantes.length ? variantes.map((v, i) => `<button class="gen-v" data-var="${i}">${miniPlano(v)}<b>${f(v.nota, 0)} pt</b><span>${A.esc(v.descripcion)} · ${f(v.area, 1)} m²</span></button>`).join('') : '<div class="aviso m">Ninguna variante cumple con ese programa: prueba más superficie o menos piezas.</div>'}</div>` : ''}</div>`;
    el.querySelectorAll('[data-p]').forEach(i => i.onchange = () => { prog[i.dataset.p] = +i.value; });
    el.querySelectorAll('[data-pc]').forEach(i => i.onchange = () => { prog[i.dataset.pc] = i.checked; });
    el.querySelector('#btnGen').onclick = () => { variantes = CC.gen.proponer(prog, 6); generador(el); };
    el.querySelectorAll('[data-var]').forEach(b => b.onclick = () => { guardar(); const v = variantes[+b.dataset.var]; Object.assign(A.estado.d, JSON.parse(JSON.stringify(v.d)), { preset: 'generado' }); ed.sel = null; A._visorVer = 0; A.cambio(); if (A._visor) A._visor.encuadrar(A._visor.caja); });
    const tr = (fn) => () => { guardar(); fn(A.estado.d); ed.sel = null; A.cambio(); };
    el.querySelector('#btnEspX').onclick = tr(dd => CC.gen.espejo(dd, 'x')); el.querySelector('#btnEspZ').onclick = tr(dd => CC.gen.espejo(dd, 'z')); el.querySelector('#btnGiro').onclick = tr(dd => CC.gen.girar(dd));
    const bc = el.querySelector('#btnCopiar'); if (bc) bc.onclick = tr(dd => CC.gen.copiarPlanta(dd, 0, 1));
    const bajar = (nombre, txt, tipo) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: tipo })); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
    el.querySelector('#btnDXF').onclick = () => bajar(`casa-circular-planta-${ed.nivel}.dxf`, CC.gen.dxf(A.estado.an.casa, ed.nivel), 'application/dxf');
    el.querySelector('#btnSVG').onclick = () => { const sv = document.querySelector('#planoDis svg'); if (sv) bajar(`casa-circular-planta-${ed.nivel}.svg`, '<?xml version="1.0"?>\n' + sv.outerHTML.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '), 'image/svg+xml'); };
  }

  // ---------- barra del plano: paleta y elemento seleccionado ----------
  function barra(el) {
    if (!el) return;
    const an = A.estado.an, c = an.casa, dd = d(), sel = ed.sel, P = CC.pp;
    const eSel = sel && sel.t === 'est' && dd.estancias.find(e => e.id === sel.id), mSel = sel && sel.t === 'mue' && dd.muebles && dd.muebles[sel.idx];
    el.innerHTML = `<div class="ed-barra">
      ${eSel ? `<div class="ed-bq"><div class="ceja mb">Estancia seleccionada</div>
        <div class="g2" style="gap:8px"><div class="ctl"><div class="lab">Tipo</div><select id="selTipoEst">${Object.entries(IT.TIPOS).filter(([k]) => k !== 'diafano').map(([k, t]) => `<option value="${k}" ${eSel.tipo === k ? 'selected' : ''}>${t.nombre}</option>`).join('')}</select></div>
          <div class="ctl"><div class="lab">Nombre</div><input id="inpNombre" value="${A.esc(eSel.nombre || '')}"></div></div>
        <div class="g4" style="gap:6px">${['x', 'z', 'w', 'h'].map(q => `<label class="mini-in">${{ x: 'X', z: 'Z', w: 'Ancho', h: 'Fondo' }[q]}<input type="number" step="0.375" data-dim="${q}" value="${eSel[q]}"></label>`).join('')}</div>
        <div class="faint mt" style="font-size:11.5px">${f(eSel.w * eSel.h, 2)} m² · mín. ${IT.TIPOS[eSel.tipo].minA} m² y lado ${IT.TIPOS[eSel.tipo].minL} m · ${f(eSel.w / 1.2, 2)} × ${f(eSel.h / 1.2, 2)} tableros de 1.200 · ${f(eSel.w / 0.4064, 2)} bloques A1</div>
        <div class="fila mt" style="gap:6px"><button class="btn peq" id="btnDupl">Duplicar (Ctrl+D)</button><button class="btn peq" id="btnBorrar">Eliminar (Supr)</button></div></div>` : ''}
      ${mSel ? `<div class="ed-bq"><div class="ceja mb">Mueble seleccionado</div><b>${A.esc(P.mueble(mSel.mueble).nombre)}</b> <span class="faint">${A.esc(P.mueble(mSel.mueble).colaborador)}</span>
        <div class="faint" style="font-size:12px">${P.mueble(mSel.mueble).dims.join(' × ')} mm · ${f(mSel.x, 2)}, ${f(mSel.z, 2)} m · giro ${Math.round((mSel.rot || 0) * 180 / Math.PI)}°</div>
        ${(c.mobiliario.choques || []).some(q => q.idx === sel.idx) ? `<div class="aviso">${A.esc(c.mobiliario.choques.find(q => q.idx === sel.idx).motivo)}</div>` : '<div class="aviso ok">Sin interferencias.</div>'}
        <div class="fila mt" style="gap:6px"><button class="btn peq" id="btnGirar">Girar 90° (R)</button><button class="btn peq" id="btnBorrarM">Eliminar (Supr)</button></div></div>` : ''}
      <div class="ed-bq"><div class="ceja mb">${ed.herr === 'muebles' ? 'Mobiliario PLASTICPeople · elige y pulsa en el plano' : 'Añadir estancia (se coloca en el sitio libre con más contacto)'}</div>
        ${ed.herr === 'muebles' ? `<div class="scroll" style="max-height:220px">${P.MUEBLES.map(m => `<button class="chip ${ed.pal === m.id ? 'on' : ''}" data-pal="${m.id}" title="${A.esc(m.colaborador)}">${A.esc(m.nombre)} <span class="faint">${m.dims[0]}×${m.dims[2]}</span></button>`).join('')}</div>
          <div class="fila mt" style="gap:6px"><button class="btn peq" id="btnAutoM">Volver a automático</button><span class="faint" style="font-size:11.5px">${dd.muebles ? 'colocación manual' : 'colocación automática'}</span></div>`
          : `<div>${Object.entries(IT.TIPOS).filter(([k]) => k !== 'diafano').map(([k, t]) => `<button class="chip" data-addest="${k}"><i style="background:${t.color}"></i>${t.nombre}</button>`).join('')}</div>
          ${dd.puertas ? '<div class="fila mt" style="gap:6px"><button class="btn peq" id="btnAutoP">Puertas automáticas</button><span class="faint" style="font-size:11.5px">puertas manuales</span></div>' : ''}`}
      </div>
    </div>`;
    const q = (s2) => el.querySelector(s2), d2 = dd;
    el.querySelectorAll('[data-addest]').forEach(b => b.onclick = () => anadirEstancia(b.dataset.addest));
    el.querySelectorAll('[data-pal]').forEach(b => b.onclick = () => { ed.pal = b.dataset.pal; barra(el); });
    if (q('#btnAutoM')) q('#btnAutoM').onclick = () => { guardar(); d2.muebles = null; ed.sel = null; A.cambio(); };
    if (q('#btnAutoP')) q('#btnAutoP').onclick = () => { guardar(); d2.puertas = null; A.cambio(); };
    if (eSel) {
      q('#selTipoEst').onchange = (e) => { guardar(); eSel.tipo = e.target.value; eSel.nombre = nombreAuto(eSel.tipo); d2.muebles = null; A.cambio(); };
      q('#inpNombre').onchange = (e) => { guardar(); eSel.nombre = e.target.value; A.cambio(); };
      el.querySelectorAll('[data-dim]').forEach(i => i.onchange = () => { guardar(); const v = snap(+i.value, T); eSel[i.dataset.dim] = i.dataset.dim === 'w' || i.dataset.dim === 'h' ? Math.max(2 * T, v) : v; d2.muebles = null; d2.puertas = null; A.cambio(); });
      q('#btnDupl').onclick = () => teclas({ key: 'd', ctrlKey: true, preventDefault() {} });
      q('#btnBorrar').onclick = () => teclas({ key: 'Delete', preventDefault() {} });
    }
    if (mSel) { q('#btnGirar').onclick = () => teclas({ key: 'r', preventDefault() {} }); q('#btnBorrarM').onclick = () => teclas({ key: 'Delete', preventDefault() {} }); }
  }

  // ---------- modulación plástica: cruce de estancias y muros con los módulos del catálogo ----------
  function modulacion(el) {
    const c = A.estado.an.casa, dd = d(), der = IT.derivar(dd, ed.nivel);
    const resto = (L, m) => { const n = Math.floor(L / m + 1e-6); return { n, r: L - n * m }; };
    const filasE = der.est.filter(e => !e.auto).map(e => { const t1 = resto(e.w, 1.2), t2 = resto(e.h, 1.2), b1 = resto(e.w, 0.4064);
      return `<tr><td>${A.esc(e.nombre)}</td><td class="r num">${f(e.w, 3)} × ${f(e.h, 3)}</td><td class="r num">${f(e.area, 2)}</td><td class="r num ${t1.r > 0.01 && t1.r < 0.3 ? 'sim' : ''}">${t1.n} + ${f(t1.r * 1000, 0)}</td><td class="r num">${t2.n} + ${f(t2.r * 1000, 0)}</td><td class="r num">${f(e.w * e.h / 0.75 ** 2, 1)}</td><td class="r num">${b1.n} + ${f(b1.r * 1000, 0)}</td></tr>`; }).join('');
    const tabs = der.tabiques.map((t, i) => { const L = t.b - t.a, n = Math.ceil(L / 1.2 - 1e-6), ret = n * 1.2 - L;
      return `<tr><td class="mono">T${i + 1}</td><td>${t.entre.map(id => A.esc((der.porId.get(id) || {}).nombre || id)).join(' / ')}</td><td class="r num">${f(L, 3)}</td><td class="r num">${n * 2}</td><td class="r num ${ret > 0.6 ? 'sim' : ''}">${f(ret * 2 * 2.4, 2)} m²</td><td class="r num">${Math.ceil(L / 0.6) + 1}</td></tr>`; }).join('');
    const muros = c.muros.filter(m => !m.interior && m.nivel === ed.nivel);
    el.innerHTML = `<table class="t"><thead><tr><th>Estancia</th><th class="r">Ancho × fondo m</th><th class="r">m²</th><th class="r">Tableros 1.200 en ancho</th><th class="r">en fondo</th><th class="r">Celdas i-Slab</th><th class="r">Bloques A1 en ancho</th></tr></thead><tbody>${filasE}</tbody></table>
      <table class="t mt"><thead><tr><th>Tabique</th><th>Separa</th><th class="r">Largo m</th><th class="r">Tableros (2 caras)</th><th class="r">Retal</th><th class="r">Montantes a 600</th></tr></thead><tbody>${tabs || '<tr><td colspan="6" class="faint">Sin tabiques en esta planta</td></tr>'}</tbody></table>
      <table class="t mt"><thead><tr><th>Muro</th><th class="r">Eje m</th><th class="r">${c.sistema === 'acero' ? 'Paneles' : 'Bloques/hilada'}</th><th class="r">${c.sistema === 'acero' ? 'Montantes' : 'Reserva extremo'}</th><th>Huecos</th></tr></thead><tbody>
      ${muros.map(m => { const r = c.reservas.find(x => x.id === m.id); const nb = c.piezas.filter(p => p.muro === m.id && p.hilada === 0 && p.fam === 'plaex').length, ns = c.piezas.filter(p => p.muro === m.id && p.tipo === 'STU' && !p.corto).length;
        return `<tr><td class="mono">${m.id}</td><td class="r num">${f(m.L, 3)}</td><td class="r num">${c.sistema === 'acero' ? m.paneles : nb}</td><td class="r num">${c.sistema === 'acero' ? ns : f(r.extremo * 1000, 1) + ' mm'}</td><td>${m.huecos.map(h => h.tipo + ' ' + f((h.b - h.a) * 1000, 0)).join(' · ') || '—'}</td></tr>`; }).join('')}</tbody></table>
      <p class="muted mt" style="font-size:12.5px">Trama de edición 375 mm (media celda i-Slab de 750). Tablero PLASTICPeople 2.400 × 1.200: los anchos múltiplos de 1,2 m no dejan retal; ámbar = retal menor de 300 mm. Bloque A1 de 406,4: las tramas 750 y 203,2 solo coinciden cada ${f(CC.casa.mcmTramas(), 0)} m (el carril R-01 absorbe la reserva). ${c.sistema === 'acero' ? 'Steel frame: montantes cada ' + f((dd.acero || CC.acero.DEF).paso * 1000) + ' mm (dos por tablero de 1.200), paneles ≤ 3,6 m con juntas fuera de los huecos.' : ''}</p>`;
  }

  A.secciones.disenar = {
    mostrar(el) {
      el.innerHTML = `<div class="split"><div>
          <div class="caja ed-caja"><div class="fila sb"><h3 style="margin:0">Planta · ${A.esc(CC.casa.PRESETS[d().preset] ? 'diseño por estancias' : '')} <span class="ceja" id="edNivel"></span></h3>
            <div class="fila" style="gap:6px">${A.seg('herr', [['sel', '↖ Seleccionar (V)'], ['estancia', '▭ Estancias (A)'], ['huecos', '◫ Huecos (H)'], ['puertas', '◜ Puertas (P)'], ['muebles', '▣ Muebles (M)']], ed.herr)}</div></div>
            <div class="fila mt" style="gap:8px" id="edPlantas"></div><div id="edGen" class="ed-barra"></div><div id="edBarra"></div>
            <div id="planoDis" class="ed-lienzo"></div>
            <div class="fila mt faint" style="font-size:12px;gap:14px"><span><b style="color:var(--plaex)">━</b> fachada</span><span><b class="real">━</b> ventana</span><span><b style="color:var(--pboard)">━</b> puerta</span><span><b style="color:var(--env)">━</b> tabique</span><span>◜ puerta interior</span><span>■ pilar HEB</span><span>▭ placa i-Slab</span><span>Arrastra estancias (trama 375), asas para estirar, muebles a 50 mm · Supr borra · R gira · Ctrl+Z/Y</span></div></div>
          <div class="esc" id="escDis" style="height:min(56vh,560px)">
            <div class="hud"><div class="vidrio leyenda"><span class="ceja"><span class="n">02</span>3D acoplado</span><span id="infoPieza" class="muted" style="max-width:300px;white-space:normal">Pulsa una pieza para ver su ficha.</span></div></div>
            <div class="hud-d">${[['enc', '⌂', 'Encuadrar'], ['planta', '▦', 'Vista en planta']].map(([k, s, t]) => `<button class="btn vidrio" data-h="${k}" title="${t}">${s}</button>`).join('')}</div>
            <div class="hud-b">
              <div class="vidrio fila"><div class="seg" data-seg="corte" style="border:0">${[['', 'Completa'], ['y', 'Planta'], ['x', 'Sección']].map(([v, t]) => `<button data-v="${v}" class="${(vista.corte || '') === v ? 'on' : ''}">${t}</button>`).join('')}</div>
                <button class="btn peq ${vista.rx ? 'on' : ''}" id="btnRx">Rayos X</button>
                <span class="ceja" style="margin-left:6px">Despiece</span><input type="range" id="rngDesp" min="0" max="1.5" step="0.05" value="${vista.desp}" style="width:110px"></div>
              <div class="vidrio fila" style="font-size:12px">${[['islab', 'iSLAB'], ['cim', 'Cimient.'], ['union', 'Enlaces'], ['acero', 'Acero'], ['plaex', 'PLAEX'], ['lab', 'CC'], ['envolvente', 'Aisl.'], ['pboard', 'Tableros'], ['carpinteria', 'Huecos'], ['cubierta', 'Cubierta'], ['interior', 'Interior'], ['varillas', 'Varillas']].map(([k, t]) => `<label class="chk" style="margin:0 4px"><input type="checkbox" data-capa="${k}" ${vista.capas[k] !== false ? 'checked' : ''}>${t}</label>`).join('')}</div>
            </div>
          </div>
          <div class="caja"><h3>Modulación plástica <span class="ceja">estancias, tabiques y muros frente a tablero, celda i-Slab y bloque</span></h3><div id="modDis"></div></div>
        </div><div class="lado" id="panelDis"></div></div>`;
      enlazar(el.querySelector('#planoDis'));
      el.querySelector('.ed-caja').querySelector('[data-seg="herr"]').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; ed.herr = b.dataset.v; if (ed.herr !== 'muebles') ed.pal = null; el.querySelectorAll('[data-seg="herr"] button').forEach(x => x.classList.toggle('on', x === b)); dibujar(el.querySelector('#planoDis')); panel(el.querySelector('#panelDis')); barra(el.querySelector('#edBarra')); });
      this.actualizar(el, true);
    },
    actualizar(el, primera) {
      const dd = d(); if (dd.plantas < 2 && ed.nivel > 0) ed.nivel = 0;
      const pl = el.querySelector('#edPlantas'); pl.innerHTML = dd.plantas >= 2 ? A.seg('nivel', [[0, 'Planta baja'], [1, 'Planta 1']], ed.nivel) : '';
      if (dd.plantas >= 2) A.onSeg(pl, (k, v) => { ed.nivel = +v; ed.sel = null; dibujar(el.querySelector('#planoDis')); modulacion(el.querySelector('#modDis')); panel(el.querySelector('#panelDis')); barra(el.querySelector('#edBarra')); });
      el.querySelectorAll('[data-seg="herr"] button').forEach(x => x.classList.toggle('on', x.dataset.v === ed.herr));
      dibujar(el.querySelector('#planoDis')); panel(el.querySelector('#panelDis')); barra(el.querySelector('#edBarra')); generador(el.querySelector('#edGen')); modulacion(el.querySelector('#modDis'));
      if (A.sin3D) return;
      const v = A.visorCasa(el.querySelector('#escDis'));
      v.controls.autoRotate = false; v.animar = null; v.setTiempo(Infinity);
      aplicarVista(v);
      if (primera) {
        el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { if (b.dataset.h === 'enc') v.encuadrar(v.caja); else v.encuadrar(v.caja, [0.001, 1, 0.001], 0.95); });
        A.onSeg(el.querySelector('.hud-b'), (k, val) => { vista.corte = val || null; aplicarVista(v); });
        el.querySelector('#btnRx').onclick = (e) => { vista.rx = !vista.rx; e.target.classList.toggle('on', vista.rx); aplicarVista(v); };
        el.querySelector('#rngDesp').oninput = (e) => { vista.desp = +e.target.value; v.setDespiece(vista.desp); };
        el.querySelectorAll('[data-capa]').forEach(ch => ch.onchange = () => { vista.capas[ch.dataset.capa] = ch.checked; v.setCapas(vista.capas); });
      }
      A._onPickCasa = (h) => {
        const info = el.querySelector('#infoPieza'); if (!info) return;
        if (!h) { v.resaltar(null); info.textContent = 'Pulsa una pieza para ver su ficha.'; return; }
        const p = v.resaltar(h.n), c = D.comp(p.tipo) || D.comp(String(p.tipo).replace('J-cub', 'J1')) || {};
        info.innerHTML = `<b class="real">${A.esc(p.tipo)}</b> · ${A.esc(c.nombre || p.perfil || '')}<br>${p.muro ? 'Muro ' + p.muro + ' · ' : ''}${p.kit ? 'panel ' + p.kit + ' · ' : ''}${p.hilada != null ? 'hilada ' + (p.hilada + 1) + ' · ' : ''}nivel ${p.nivel}<br>${f(p.sx * 1000)} × ${f(p.sy * 1000)} × ${f(p.sz * 1000)} mm${p.masa ? ` · ${f(p.masa, 1)} kg` : c.masa ? ` · ${f(c.masa, 1)} kg ${A.ev((c.ev && c.ev.masa) || 'sim')}` : ''}<br><span class="faint">${A.esc(c.interfaz || '')}</span>`;
      };
    }
  };
  function aplicarVista(v) {
    const c = A.estado.an.casa;
    v.setCapas(vista.capas); v.setRayosX(vista.rx); v.setDespiece(vista.desp);
    if (vista.corte === 'y') v.setCorte('y', 1.3 + ed.nivel * c.pitchNivel); else if (vista.corte === 'x') v.setCorte('x', 0.05); else v.setCorte(null);
  }
})();
