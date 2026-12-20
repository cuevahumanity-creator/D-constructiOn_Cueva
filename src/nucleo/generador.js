/* Generador de distribuciones por programa (CC 3.3). Tipologías en bandas sobre la trama de 375 mm:
   · banda sur de día (salón-cocina, comedor, cocina independiente) y banda norte de noche (dormitorios, baños, estudio);
   · con pasillo central cuando hay más de dos piezas de noche que no pueden abrir al salón;
   · variantes por fondo de banda, orden de piezas y posición de los baños.
   Cada variante se valida con interior.derivar (solapes, mínimos, acceso) y se puntúa: ajuste a la superficie objetivo,
   compacidad (perímetro/√área), placas i-Slab por m² (teselado real), circulación y luz natural. Diseño de estudio. */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const G = CC.gen = {};
  const T = 0.375, U = 0.75, r3 = (v) => Math.round(v * 1000) / 1000, up = (v, p) => r3(Math.ceil(v / p - 1e-9) * p);
  G.PROGRAMA = { dormitorios: 2, banos: 1, cocinaIndependiente: false, estudio: false, superficie: 60 };

  G.proponer = function (prog, n = 6) {
    prog = Object.assign({}, G.PROGRAMA, prog || {});
    const IT = CC.interior, C = CC.casa, out = [];
    const nD = Math.max(0, prog.dormitorios), nB = Math.max(1, prog.banos);
    for (const fondoN of [3.0, 3.375, 3.75]) for (const fondoS of [3.0, 3.375, 3.75, 4.125]) for (const banoCentro of [true, false]) for (const pasillo of [false, true]) {
      if (!pasillo && nD > 2) continue; // más de dos dormitorios: pasillo
      // banda norte: dormitorios (principal 3,375; resto 3,0), baños 1,5–2,25 y estudio 2,25
      const piezasN = [];
      for (let k = 0; k < nD; k++) piezasN.push({ tipo: 'dormitorio', w: k === 0 ? 3.375 : 3.0 });
      if (prog.estudio) piezasN.push({ tipo: 'estudio', w: 2.25 });
      const banos = []; for (let k = 0; k < nB; k++) banos.push({ tipo: k === 0 ? 'bano' : 'aseo', w: k === 0 ? 1.875 : 1.5 });
      if (banoCentro) { const mid = Math.ceil(piezasN.length / 2); piezasN.splice(mid, 0, ...banos); } else piezasN.push(...banos);
      let Wn = piezasN.reduce((a, p) => a + p.w, 0);
      // banda sur: salón-cocina (o salón + cocina independiente)
      const sur = prog.cocinaIndependiente ? [{ tipo: 'salon', w: 0 }, { tipo: 'cocina', w: 2.625 }] : [{ tipo: 'salon', w: 0 }];
      const minSalon = Math.max(3.75, (prog.superficie * 0.38) / fondoS);
      let W = Math.max(Wn, minSalon + (prog.cocinaIndependiente ? 2.625 : 0));
      // superficie objetivo: crece el ancho (múltiplos de 750 para que la huella encaje en la trama i-Slab)
      const fondoP = pasillo ? 1.125 : 0, D = fondoN + fondoS + fondoP;
      W = Math.max(W, prog.superficie / D); W = up(W, U);
      if (W > 16.5 || W < 4.5) continue;
      const extra = r3(W - Wn); if (extra > 0) { const dp = piezasN.find(p => p.tipo === 'dormitorio') || piezasN.find(p => p.tipo === 'estudio') || piezasN[0]; if (dp) dp.w = r3(dp.w + extra); }
      const est = []; let x = 0, id = 1;
      const zS = fondoN + fondoP;
      piezasN.forEach(p => { est.push({ id: 'E' + id++, tipo: p.tipo, x: r3(x), z: 0, w: r3(p.w), h: fondoN, nivel: 0 }); x += p.w; });
      if (pasillo) est.push({ id: 'E' + id++, tipo: 'paso', nombre: 'Pasillo', x: 0, z: fondoN, w: W, h: fondoP, nivel: 0 });
      const wCoc = prog.cocinaIndependiente ? 2.625 : 0;
      est.push({ id: 'E' + id++, tipo: 'salon', nombre: prog.cocinaIndependiente ? 'Salón-comedor' : 'Salón-cocina', x: 0, z: zS, w: r3(W - wCoc), h: fondoS, nivel: 0 });
      if (wCoc) est.push({ id: 'E' + id++, tipo: 'cocina', x: r3(W - wCoc), z: zS, w: wCoc, h: fondoS, nivel: 0 });
      // nombres
      let nd = 0; est.forEach(e => { if (e.tipo === 'dormitorio') e.nombre = nd++ ? 'Dormitorio ' + (nd) : 'Dormitorio principal'; if (e.tipo === 'bano') e.nombre = 'Baño'; if (e.tipo === 'aseo') e.nombre = 'Aseo'; if (e.tipo === 'estudio') e.nombre = 'Estudio'; });
      // huecos: ventana en la fachada de cada pieza vividera (aristas de 750 centrales), puerta de entrada al sur del salón
      const ab = {}, I = Math.round(W / U), J = Math.round(D / U);
      est.forEach(e => { const t = IT.TIPOS[e.tipo] || {}; if (e.tipo === 'paso') return;
        const i0 = Math.round(e.x / U), i1 = Math.round((e.x + e.w) / U);
        if (e.z === 0) { const ic = Math.floor((i0 + i1 - 1) / 2); ab[`x:${ic},0`] = 'V'; if (e.w >= 3 && t.luz) ab[`x:${ic + 1},0`] = 'V'; }
        if (Math.abs(e.z + e.h - D) < 1e-6) { const ic = Math.floor((i0 + i1 - 1) / 2); if (e.tipo === 'salon') { ab[`x:${Math.max(i0, ic - 1)},${J}`] = 'V'; ab[`x:${ic + 1},${J}`] = 'P'; if (ic + 3 < i1) ab[`x:${ic + 3},${J}`] = 'V'; } else ab[`x:${ic},${J}`] = 'V'; }
        if (e.x === 0 && t.luz) ab[`z:0,${Math.floor((Math.round(e.z / U) + Math.round((e.z + e.h) / U) - 1) / 2)}`] = 'V';
        if (Math.abs(e.x + e.w - W) < 1e-6 && t.luz) ab[`z:${I},${Math.floor((Math.round(e.z / U) + Math.round((e.z + e.h) / U) - 1) / 2)}`] = 'V'; });
      const d = { estancias: est, aberturas: ab, puertas: null };
      const der = IT.derivar(d, 0), graves = der.val.filter(v => v.sev === 'alta' || v.cod === 'MINIMOS');
      if (graves.length) continue;
      const tes = C.mejorTeselado(der.celdas), area = der.celdas.length * U * U, perim = C.segmentos(der.celdas).reduce((a, s2) => a + (s2.b - s2.a) * U, 0);
      const circ = est.filter(e => e.tipo === 'paso').reduce((a, e) => a + e.w * e.h, 0) / area;
      const ajuste = Math.abs(area - prog.superficie) / prog.superficie, compac = perim / Math.sqrt(area) / 4, placasM2 = (tes.placas.length + 3 * tes.restos.length) / area;
      const sinLuz = est.filter(e => (IT.TIPOS[e.tipo] || {}).luz && !Object.keys(ab).some(k => toca(k, e))).length;
      const nota = 100 - 8 * der.val.length - 60 * ajuste - 25 * (compac - 1) - 120 * placasM2 - 40 * circ - 15 * sinLuz - 3 * der.tabiques.length;
      out.push({ d, nota, area, W, D, placas: tes.placas.length, restos: tes.restos.length, circ, compac, sinLuz, pasillo, fondoN, fondoS, banoCentro, descripcion: `${f2(W)} × ${f2(D)} m · ${tes.placas.length} placas${tes.restos.length ? ' + ' + tes.restos.length + ' restos' : ''}${pasillo ? ' · pasillo' : ''}${banoCentro ? ' · baño central' : ''}` });
    }
    // variantes distintas mejor puntuadas
    const vistas = new Set();
    return out.sort((a, b) => b.nota - a.nota).filter(v => { const k = v.W + '|' + v.D + '|' + v.pasillo + '|' + v.banoCentro; if (vistas.has(k)) return false; vistas.add(k); return true; }).slice(0, n);
    function toca(k, e) { const [o, r] = k.split(':'), [i, j] = r.split(',').map(Number); if (o === 'x') return i * U >= e.x - 1e-6 && (i + 1) * U <= e.x + e.w + 1e-6 && (Math.abs(j * U - e.z) < 1e-6 || Math.abs(j * U - e.z - e.h) < 1e-6); return j * U >= e.z - 1e-6 && (j + 1) * U <= e.z + e.h + 1e-6 && (Math.abs(i * U - e.x) < 1e-6 || Math.abs(i * U - e.x - e.w) < 1e-6); }
    function f2(v) { return v.toFixed(2).replace('.', ','); }
  };

  // simetría y giro del diseño completo (estancias, huecos, puertas y muebles)
  G.espejo = function (d, eje = 'x') {
    const IT = CC.interior, der = IT.derivar(d, 0), cs = der.celdas.map(k => k.split(',').map(Number));
    const Wc = Math.max(...cs.map(c => c[0])) + 1, Jc = Math.max(...cs.map(c => c[1])) + 1, W = Wc * U, D = Jc * U;
    d.estancias.forEach(e => { if (eje === 'x') e.x = r3(W - e.x - e.w); else e.z = r3(D - e.z - e.h); });
    const ab = {}; Object.entries(d.aberturas).forEach(([k, v]) => { const [o, r] = k.split(':'), [i, j] = r.split(',').map(Number);
      if (eje === 'x') ab[o === 'x' ? `x:${Wc - 1 - i},${j}` : `z:${Wc - i},${j}`] = v; else ab[o === 'x' ? `x:${i},${Jc - j}` : `z:${i},${Jc - 1 - j}`] = v; });
    d.aberturas = ab; d.puertas = null; d.muebles = null; return d;
  };
  G.girar = function (d) { // 90° en sentido horario: (x, z) → (D − z − h, x)
    const IT = CC.interior, der = IT.derivar(d, 0), cs = der.celdas.map(k => k.split(',').map(Number)), Jc = Math.max(...cs.map(c => c[1])) + 1, D = Jc * U;
    d.estancias.forEach(e => { const nx = r3(D - e.z - e.h), nz = e.x; e.z = nz; e.x = nx; const w = e.w; e.w = e.h; e.h = w; });
    const ab = {}; Object.entries(d.aberturas).forEach(([k, v]) => { const [o, r] = k.split(':'), [i, j] = r.split(',').map(Number);
      if (o === 'x') ab[`z:${Jc - j},${i}`] = v; else ab[`x:${Jc - 1 - j},${i}`] = v; });
    d.aberturas = ab; d.puertas = null; d.muebles = null; return d;
  };
  G.copiarPlanta = function (d, de = 0, a = 1) {
    d.estancias = d.estancias.filter(e => (e.nivel || 0) !== a).concat(d.estancias.filter(e => (e.nivel || 0) === de).map((e, k) => ({ ...e, id: 'N' + a + '-' + (k + 1), nivel: a })));
    d.puertas = null; d.muebles = null; return d;
  };

  // exportación del plano (planta del nivel dado) a DXF R12 (LINE y TEXT por capas) y SVG
  G.dxf = function (casa, nivel = 0) {
    const L = [], ox = 0, oz = 0, add = (capa, x1, y1, x2, y2) => L.push(`0\nLINE\n8\n${capa}\n10\n${x1.toFixed(4)}\n20\n${(-y1).toFixed(4)}\n11\n${x2.toFixed(4)}\n21\n${(-y2).toFixed(4)}`);
    const tx = (capa, x, y, h, t) => L.push(`0\nTEXT\n8\n${capa}\n10\n${x.toFixed(4)}\n20\n${(-y).toFixed(4)}\n40\n${h}\n1\n${t}`);
    const rect = (capa, x0, y0, x1, y1) => { add(capa, x0, y0, x1, y0); add(capa, x1, y0, x1, y1); add(capa, x1, y1, x0, y1); add(capa, x0, y1, x0, y0); };
    casa.piezas.filter(p => p.nivel === nivel && !p.oculto && ['A1', 'A2', 'C1', 'C2', 'PBE', 'PBI', 'TAB', 'HEB', 'VEN', 'PUE', 'PUI', 'MUE', 'AIS', 'STU'].includes(p.tipo)).forEach(p => { const b = CC.casa.caja(p); rect('CC-' + p.tipo, b[0] - ox, b[2] - oz, b[3] - ox, b[5] - oz); });
    (casa.estancias || []).filter(e => !e.auto || e.tipo === 'paso').forEach(e => { const x = casa.dims.ox + e.x + e.w / 2, z = casa.dims.oz + e.z + e.h / 2; tx('CC-ESTANCIAS', x - 0.6, z, 0.18, `${e.nombre} ${e.area.toFixed(2)} m2`); });
    return `0\nSECTION\n2\nENTITIES\n${L.join('\n')}\n0\nENDSEC\n0\nEOF\n`;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
