/* Gráficos SVG sin dependencias: barras, líneas, dispersión, histograma, Gantt, anillo, red neuronal,
   perfiles de Glaser y miniaturas isométricas de componentes. */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const M = CC.mat;
  const G = CC.graf = {};
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  G.esc = esc;
  const nice = (max) => { if (max <= 0) return 1; const e = Math.pow(10, Math.floor(Math.log10(max))), f = max / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; };
  G.nice = nice;
  const ticks = (lo, hi, n = 5) => { const st = nice((hi - lo) / n); const out = []; for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) out.push(+v.toFixed(10)); return out; };

  G.barras = function ({ cats, series, W = 640, H = 260, apilado = true, fmt = (v) => M.fmt(v, 0), unidad = '', min0 = true, ml = 56, linea = null }) {
    const mt = 14, mb = 46, mr = 12, iw = W - ml - mr, ih = H - mt - mb;
    const tot = cats.map((_, i) => apilado ? series.reduce((s, se) => s + Math.max(0, se.v[i]), 0) : Math.max(...series.map(se => se.v[i])));
    const neg = cats.map((_, i) => apilado ? series.reduce((s, se) => s + Math.min(0, se.v[i]), 0) : Math.min(0, ...series.map(se => se.v[i])));
    let hi = Math.max(...tot, linea ? linea.v : 0, 1e-9), lo = Math.min(0, ...neg);
    const tk = ticks(lo, hi); hi = Math.max(hi, tk[tk.length - 1]); lo = Math.min(lo, tk[0]);
    const y = v => mt + ih - (v - lo) / (hi - lo) * ih, bw = iw / cats.length;
    let s = `<svg class="graf" viewBox="0 0 ${W} ${H}">`;
    tk.forEach(t => { s += `<line class="rej" x1="${ml}" x2="${W - mr}" y1="${y(t)}" y2="${y(t)}"/><text x="${ml - 6}" y="${y(t) + 3}" text-anchor="end">${esc(fmt(t))}</text>`; });
    cats.forEach((c, i) => {
      let accP = 0, accN = 0; const x0 = ml + i * bw + bw * 0.16, w = bw * 0.68;
      series.forEach((se, k) => {
        const v = se.v[i]; if (!v) return;
        let a, b;
        if (apilado) { if (v >= 0) { a = accP; b = accP + v; accP = b; } else { a = accN + v; b = accN; accN = a; } }
        else { const ww = w / series.length; a = Math.min(0, v); b = Math.max(0, v); s += `<rect x="${x0 + k * ww}" y="${y(b)}" width="${ww - 1}" height="${Math.max(0.5, y(a) - y(b))}" fill="${se.color}"><title>${esc(se.nombre)} · ${esc(c)}: ${esc(fmt(v))} ${unidad}</title></rect>`; return; }
        s += `<rect x="${x0}" y="${y(b)}" width="${w}" height="${Math.max(0.5, y(a) - y(b))}" fill="${se.color}"><title>${esc(se.nombre)} · ${esc(c)}: ${esc(fmt(v))} ${unidad}</title></rect>`;
      });
      if (apilado) s += `<text x="${x0 + w / 2}" y="${y(accP) - 4}" text-anchor="middle" class="t-ink">${esc(fmt(accP + accN))}</text>`;
      const lab = String(c); s += `<text x="${x0 + w / 2}" y="${H - mb + 14}" text-anchor="middle">${esc(lab.length > 14 ? lab.slice(0, 13) + '…' : lab)}</text>`;
    });
    if (linea) s += `<line x1="${ml}" x2="${W - mr}" y1="${y(linea.v)}" y2="${y(linea.v)}" stroke="${linea.color || 'var(--alert)'}" stroke-dasharray="5 4"/><text x="${W - mr}" y="${y(linea.v) - 5}" text-anchor="end" style="fill:${linea.color || 'var(--alert)'}">${esc(linea.nombre)}</text>`;
    s += `<line class="eje" x1="${ml}" x2="${W - mr}" y1="${y(0)}" y2="${y(0)}"/>`;
    let lx = ml; series.forEach(se => { s += `<rect x="${lx}" y="${H - 16}" width="9" height="9" fill="${se.color}"/><text x="${lx + 13}" y="${H - 8}">${esc(se.nombre)}</text>`; lx += 22 + se.nombre.length * 6.4; });
    return s + '</svg>';
  };

  G.lineas = function ({ series, W = 640, H = 240, xlab = '', ylab = '', fmtx = v => M.fmt(v, 0), fmty = v => M.fmt(v, 0), ymin, ymax, xmin, xmax, bandas = [], marcas = [], ml = 52, leyenda = true }) {
    const mt = 12, mb = leyenda ? 46 : 30, mr = 14, iw = W - ml - mr, ih = H - mt - mb;
    const xs = series.flatMap(s => s.pts.map(p => p[0])), ys = series.flatMap(s => s.pts.map(p => p[1]));
    const x0 = xmin ?? Math.min(...xs), x1 = xmax ?? Math.max(...xs); let y0 = ymin ?? Math.min(0, ...ys), y1 = ymax ?? Math.max(...ys) * 1.05;
    const tk = ticks(y0, y1); if (ymax == null) y1 = Math.max(y1, tk[tk.length - 1]); if (ymin == null) y0 = Math.min(y0, tk[0]);
    const X = v => ml + (v - x0) / ((x1 - x0) || 1) * iw, Y = v => mt + ih - (v - y0) / ((y1 - y0) || 1) * ih;
    let s = `<svg class="graf" viewBox="0 0 ${W} ${H}">`;
    bandas.forEach(b => { s += `<rect x="${X(b.x0)}" y="${mt}" width="${Math.max(0, X(b.x1) - X(b.x0))}" height="${ih}" fill="${b.color}" opacity="${b.op ?? 0.12}"/>${b.nombre ? `<text x="${X(b.x0) + 4}" y="${mt + 12}">${esc(b.nombre)}</text>` : ''}`; });
    ticks(y0, y1).forEach(t => { if (t < y0 - 1e-9 || t > y1 + 1e-9) return; s += `<line class="rej" x1="${ml}" x2="${W - mr}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${ml - 6}" y="${Y(t) + 3}" text-anchor="end">${esc(fmty(t))}</text>`; });
    ticks(x0, x1, 6).forEach(t => { if (t < x0 - 1e-9 || t > x1 + 1e-9) return; s += `<text x="${X(t)}" y="${mt + ih + 14}" text-anchor="middle">${esc(fmtx(t))}</text>`; });
    s += `<line class="eje" x1="${ml}" x2="${ml}" y1="${mt}" y2="${mt + ih}"/><line class="eje" x1="${ml}" x2="${W - mr}" y1="${mt + ih}" y2="${mt + ih}"/>`;
    marcas.forEach(m => { if (m.y != null) s += `<line x1="${ml}" x2="${W - mr}" y1="${Y(m.y)}" y2="${Y(m.y)}" stroke="${m.color}" stroke-dasharray="5 4"/><text x="${W - mr - 2}" y="${Y(m.y) - 4}" text-anchor="end" style="fill:${m.color}">${esc(m.nombre)}</text>`; if (m.x != null) s += `<line x1="${X(m.x)}" x2="${X(m.x)}" y1="${mt}" y2="${mt + ih}" stroke="${m.color}" stroke-dasharray="${m.dash || '5 4'}"/>${m.nombre ? `<text x="${X(m.x) + 4}" y="${mt + 10}" style="fill:${m.color}">${esc(m.nombre)}</text>` : ''}`; });
    series.forEach(se => {
      if (!se.pts.length) return;
      const d = se.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
      if (se.area) s += `<path d="${d} L${X(se.pts[se.pts.length - 1][0])} ${Y(y0)} L${X(se.pts[0][0])} ${Y(y0)} Z" fill="${se.color}" opacity="0.13"/>`;
      s += `<path d="${d}" fill="none" stroke="${se.color}" stroke-width="${se.w || 1.8}" ${se.dash ? `stroke-dasharray="${se.dash}"` : ''}/>`;
      if (se.puntos) se.pts.forEach(p => { s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3" fill="${se.color}"><title>${esc(se.nombre)}: ${esc(fmty(p[1]))}</title></circle>`; });
    });
    if (xlab) s += `<text x="${W - mr}" y="${mt + ih + 28}" text-anchor="end">${esc(xlab)}</text>`;
    if (ylab) s += `<text x="${ml}" y="${mt - 2}">${esc(ylab)}</text>`;
    if (leyenda) { let lx = ml; series.forEach(se => { if (!se.nombre) return; s += `<line x1="${lx}" x2="${lx + 14}" y1="${H - 10}" y2="${H - 10}" stroke="${se.color}" stroke-width="2" ${se.dash ? `stroke-dasharray="${se.dash}"` : ''}/><text x="${lx + 18}" y="${H - 7}">${esc(se.nombre)}</text>`; lx += 30 + se.nombre.length * 6.4; }); }
    return s + '</svg>';
  };

  G.dispersion = function ({ pts, W = 300, H = 300, lim = 5, caja = 1, color = 'var(--real)', mal = 'var(--alert)' }) {
    const c = W / 2, k = (W / 2 - 14) / lim; let s = `<svg class="graf" viewBox="0 0 ${W} ${H}">`;
    for (let v = -lim; v <= lim; v++) s += `<line class="rej" x1="${c + v * k}" x2="${c + v * k}" y1="8" y2="${H - 8}"/><line class="rej" y1="${c + v * k}" y2="${c + v * k}" x1="8" x2="${W - 8}"/>`;
    s += `<rect x="${c - caja * k}" y="${c - caja * k}" width="${2 * caja * k}" height="${2 * caja * k}" fill="none" stroke="var(--ok)" stroke-dasharray="4 3"/>`;
    pts.forEach(p => { const x = M.clamp(p[0], -lim, lim), y = M.clamp(p[1], -lim, lim); s += `<circle cx="${c + x * k}" cy="${c - y * k}" r="1.7" fill="${p[2] ? color : mal}" opacity=".7"/>`; });
    s += `<text x="${W - 10}" y="${c - 4}" text-anchor="end">x mm</text><text x="${c + 4}" y="14">y mm</text>`;
    return s + '</svg>';
  };

  G.histograma = function ({ datos, bins = 30, W = 420, H = 180, color = 'var(--real)', marcas = [], fmt = v => M.fmt(v, 1) }) {
    const h = M.histograma(datos, bins), mx = Math.max(...h.h), ml = 8, mb = 22, iw = W - 2 * ml, ih = H - mb - 8;
    let s = `<svg class="graf" viewBox="0 0 ${W} ${H}">`;
    h.h.forEach((v, i) => { const bh = v / mx * ih; s += `<rect x="${ml + i * iw / bins}" y="${8 + ih - bh}" width="${iw / bins - 1}" height="${bh}" fill="${color}" opacity=".85"/>`; });
    const X = v => ml + (v - h.lo) / (h.hi - h.lo) * iw;
    marcas.forEach(m => { s += `<line x1="${X(m.v)}" x2="${X(m.v)}" y1="4" y2="${8 + ih}" stroke="${m.color}" stroke-dasharray="4 3"/><text x="${X(m.v) + 3}" y="14" style="fill:${m.color}">${esc(m.nombre)}</text>`; });
    s += `<text x="${ml}" y="${H - 6}">${esc(fmt(h.lo))}</text><text x="${W - ml}" y="${H - 6}" text-anchor="end">${esc(fmt(h.hi))}</text>`;
    return s + '</svg>';
  };

  G.gantt = function ({ plan, W = 980, fila = 15, colores = {}, marcaT = null }) {
    const fin = Math.max(...plan.map(p => p.fin)), ml = 210, mr = 16, iw = W - ml - mr, H = plan.length * fila + 34;
    const X = v => ml + v / fin * iw;
    let s = `<svg class="graf gantt" viewBox="0 0 ${W} ${H}">`;
    ticks(0, fin, 10).forEach(t => { s += `<line class="rej" x1="${X(t)}" x2="${X(t)}" y1="18" y2="${H}"/><text x="${X(t)}" y="12" text-anchor="middle">${M.fmt(t, 0)} h</text>`; });
    for (let d = 8; d < fin; d += 8) s += `<line x1="${X(d)}" x2="${X(d)}" y1="18" y2="${H}" stroke="var(--line2)" stroke-dasharray="2 3"/>`;
    plan.forEach((p, i) => {
      const y = 22 + i * fila, c = colores[p.grupo] || 'var(--real2)';
      s += `<text x="${ml - 8}" y="${y + fila * 0.62}" text-anchor="end" style="fill:${p.critica ? 'var(--ink)' : 'var(--muted)'}">${esc(p.nombre.length > 30 ? p.nombre.slice(0, 29) + '…' : p.nombre)}</text>`;
      s += `<rect class="bar ${p.critica ? 'crit' : ''}" x="${X(p.inicio)}" y="${y + 2}" width="${Math.max(1.5, X(p.fin) - X(p.inicio))}" height="${fila - 5}" fill="${c}"><title>${esc(p.nombre)} · ${M.fmt(p.inicio, 1)}–${M.fmt(p.fin, 1)} h${p.critica ? ' · camino crítico' : ''}</title></rect>`;
    });
    if (marcaT != null) s += `<line x1="${X(marcaT)}" x2="${X(marcaT)}" y1="16" y2="${H}" stroke="var(--sim)" stroke-width="1.5"/>`;
    return s + '</svg>';
  };

  G.anillo = function ({ v, max = 1, W = 150, color = 'var(--real)', txt, sub }) {
    const r = W / 2 - 10, c = W / 2, a = M.clamp(v / max, 0, 1) * Math.PI * 2, L = 2 * Math.PI * r;
    return `<svg class="graf" viewBox="0 0 ${W} ${W}"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--pale2)" stroke-width="10"/><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${color}" stroke-width="10" stroke-dasharray="${a / (Math.PI * 2) * L} ${L}" transform="rotate(-90 ${c} ${c})"/><text x="${c}" y="${c + 6}" text-anchor="middle" style="fill:var(--ink);font:600 22px var(--mono)">${esc(txt)}</text>${sub ? `<text x="${c}" y="${c + 24}" text-anchor="middle">${esc(sub)}</text>` : ''}</svg>`;
  };

  G.red = function ({ capas, pesos, act, W = 420, H = 230, etiquetasIn = [], etiquetasOut = [] }) {
    const ml = 110, mr = 70, xs = capas.map((_, i) => ml + i * (W - ml - mr) / (capas.length - 1));
    const ys = capas.map(n => Array.from({ length: n }, (_, j) => 14 + (j + 0.5) * (H - 28) / n));
    let s = `<svg class="graf red-svg" viewBox="0 0 ${W} ${H}">`, o = 0;
    for (let l = 0; l < capas.length - 1; l++) {
      const nin = capas[l], nout = capas[l + 1];
      for (let i = 0; i < nin; i++) for (let j = 0; j < nout; j++) { const w = pesos ? pesos[o + i * nout + j] : 0; const a = Math.min(1, Math.abs(w) / 1.5); s += `<line x1="${xs[l]}" y1="${ys[l][i]}" x2="${xs[l + 1]}" y2="${ys[l + 1][j]}" stroke="${w >= 0 ? 'var(--real)' : 'var(--sim)'}" stroke-opacity="${0.05 + a * 0.55}" stroke-width="${0.4 + a * 1.4}"/>`; }
      o += (nin + 1) * nout;
    }
    capas.forEach((n, l) => ys[l].forEach((y, j) => { const v = act && act[l] ? act[l][j] : 0; const a = Math.min(1, Math.abs(v)); s += `<circle cx="${xs[l]}" cy="${y}" r="${Math.min(8, (H - 28) / n / 2.6)}" fill="${v >= 0 ? `rgba(86,220,230,${0.15 + a * 0.85})` : `rgba(245,158,11,${0.15 + a * 0.85})`}"/>`; if (l === 0 && etiquetasIn[j]) s += `<text x="${xs[0] - 12}" y="${y + 3}" text-anchor="end">${esc(etiquetasIn[j])}</text>`; if (l === capas.length - 1 && etiquetasOut[j]) s += `<text x="${xs[l] + 12}" y="${y + 3}">${esc(etiquetasOut[j])}</text>`; }));
    return s + '</svg>';
  };

  G.glaser = function ({ g, W = 520, H = 250 }) {
    const pts = g.puntos, xt = pts[pts.length - 1].x || 1, ml = 44, mr = 46, mt = 14, mb = 34, iw = W - ml - mr, ih = H - mt - mb;
    const X = v => ml + v / xt * iw;
    const Tmin = Math.min(...pts.map(p => p.T)) - 2, Tmax = Math.max(...pts.map(p => p.T)) + 2, Pmax = Math.max(...pts.map(p => Math.max(p.p, p.ps))) * 1.08;
    const YT = v => mt + ih - (v - Tmin) / (Tmax - Tmin) * ih, YP = v => mt + ih - v / Pmax * ih;
    let s = `<svg class="graf" viewBox="0 0 ${W} ${H}">`;
    pts.forEach((p, i) => { if (i) s += `<rect x="${X(pts[i - 1].x)}" y="${mt}" width="${Math.max(0.5, X(p.x) - X(pts[i - 1].x))}" height="${ih}" fill="${i % 2 ? 'var(--pale)' : 'var(--pale2)'}" opacity=".6"><title>${esc(p.nombre)}</title></rect>`; });
    const ruta = (f, Y) => pts.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(f(p)).toFixed(1)).join(' ');
    s += `<path d="${ruta(p => p.T, YT)}" fill="none" stroke="var(--real)" stroke-width="2"/>`;
    s += `<path d="${ruta(p => p.ps, YP)}" fill="none" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="5 3"/>`;
    s += `<path d="${ruta(p => p.p, YP)}" fill="none" stroke="var(--sim)" stroke-width="2"/>`;
    pts.forEach(p => { if (p.cond) s += `<circle cx="${X(p.x)}" cy="${YP(p.p)}" r="5" fill="none" stroke="var(--alert)" stroke-width="2"><title>Condensación en ${esc(p.nombre)}</title></circle>`; });
    s += `<text x="${ml - 6}" y="${mt + 8}" text-anchor="end" style="fill:var(--real)">°C</text><text x="${W - mr + 6}" y="${mt + 8}" style="fill:var(--sim)">Pa</text>`;
    [Tmin, (Tmin + Tmax) / 2, Tmax].forEach(t => s += `<text x="${ml - 6}" y="${YT(t) + 3}" text-anchor="end">${M.fmt(t, 0)}</text>`);
    [0, Pmax / 2, Pmax].forEach(p => s += `<text x="${W - mr + 6}" y="${YP(p) + 3}">${M.fmt(p, 0)}</text>`);
    s += `<text x="${ml}" y="${H - 18}">interior</text><text x="${W - mr}" y="${H - 18}" text-anchor="end">exterior</text>`;
    s += `<line x1="${ml}" x2="${ml + 14}" y1="${H - 6}" y2="${H - 6}" stroke="var(--real)" stroke-width="2"/><text x="${ml + 18}" y="${H - 3}">T</text><line x1="${ml + 40}" x2="${ml + 54}" y1="${H - 6}" y2="${H - 6}" stroke="var(--sim)" stroke-width="2"/><text x="${ml + 58}" y="${H - 3}">p vapor</text><line x1="${ml + 120}" x2="${ml + 134}" y1="${H - 6}" y2="${H - 6}" stroke="var(--muted)" stroke-dasharray="5 3" stroke-width="1.6"/><text x="${ml + 138}" y="${H - 3}">p saturación</text>`;
    return s + '</svg>';
  };

  // Miniatura isométrica de un componente (caja con detalles por familia)
  G.mini = function (c) {
    const d = c.dims || [1, 1, 1], mx = Math.max(...d), k = 60 / mx;
    let L = d[0] * k, W = d[1] * k, H = d[2] * k;
    if (c.familia === 'pboard' || c.id === 'MEM' || c.id === 'INS') { H = Math.max(H, 3); }
    L = Math.max(L, 6); W = Math.max(W, 4); H = Math.max(H, 3);
    const cx = 100, cy = 62, a = 0.866, b = 0.5;
    const P = (x, y, z) => [cx + (x - y) * a, cy + (x + y) * b - z];
    const col = { islab: '#9aa0ab', plaex: '#29BC29', pboard: '#E8894A', lab: '#A38BFF', envolvente: '#f2e6a8', carpinteria: '#9fd3e6', instalacion: '#4a8fd4', util: '#F59E0B' }[c.familia] || '#8FB3BA';
    const x0 = -L / 2, y0 = -W / 2, z0 = -H / 2 + 10;
    const top = [P(x0, y0, z0 + H), P(x0 + L, y0, z0 + H), P(x0 + L, y0 + W, z0 + H), P(x0, y0 + W, z0 + H)];
    const izq = [P(x0, y0 + W, z0), P(x0 + L, y0 + W, z0), P(x0 + L, y0 + W, z0 + H), P(x0, y0 + W, z0 + H)];
    const der = [P(x0 + L, y0, z0), P(x0 + L, y0 + W, z0), P(x0 + L, y0 + W, z0 + H), P(x0 + L, y0, z0 + H)];
    const poly = (ps, f, o) => `<polygon points="${ps.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${f}" fill-opacity="${o}" stroke="${f}" stroke-width="1"/>`;
    let s = `<svg viewBox="0 0 200 130">` + poly(izq, col, 0.35) + poly(der, col, 0.55) + poly(top, col, 0.8);
    if (c.nucleos) for (let i = 0; i < c.nucleos; i++) { const xx = x0 + (i + 0.5) * L / c.nucleos, p = P(xx, 0, z0 + H); s += `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${Math.min(L / c.nucleos, W) * 0.3}" ry="${Math.min(L / c.nucleos, W) * 0.18}" fill="#05070A" opacity=".55"/>`; }
    if (c.familia === 'islab') { for (let i = 1; i < d[0] / 750; i++) { const p1 = P(x0 + i * 750 * k, y0, z0 + H), p2 = P(x0 + i * 750 * k, y0 + W, z0 + H); s += `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="#05070A" stroke-opacity=".35"/>`; } for (let i = 1; i < d[1] / 750; i++) { const p1 = P(x0, y0 + i * 750 * k, z0 + H), p2 = P(x0 + L, y0 + i * 750 * k, z0 + H); s += `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="#05070A" stroke-opacity=".35"/>`; } }
    return s + '</svg>';
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
