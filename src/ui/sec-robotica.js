(function () {
  'use strict';
  const CC = window.CC, A = CC.app, D = CC.datos, M = CC.mat, R = CC.robotica, f = A.f, G = CC.graf, T = window.THREE, V = CC.visor;
  let sub = 'obra', visor = null, escena = null, tSim = 0, velocidad = 1000, play = false, mapaVis = false, rutasVis = true;
  const cfg = { rcol: 3, rgru: 0, operarios: 2, turnos: true, robots247: true, politica: 'hiladas', pinza: 'completa', levante: 6, seed: 1 };
  const u01 = { pinza: 'doble', bloque: 'A1', obstaculo: 180, techo: 700, exterior: 1800, desfase: 0, cadMedida: false, margen: 5 };
  const tol = { sigH: 0.25, sigL: 0.3, sigJunta: 0.4 };
  let pinzaSel = 'doble';

  function simular() {
    const an = A.estado.an, t0 = performance.now();
    const opts = { ...cfg, red: cfg.politica === 'red' && A.estado.redA ? new M.MLP(R.CAPAS_A, A.estado.redA) : null };
    if (cfg.politica === 'red' && !opts.red) opts.politica = 'hiladas';
    if (!A.estado.obra || A.estado.obraVer !== A.estado.version) { A.estado.obra = R.prepararObra(an.casa); A.estado.obraVer = A.estado.version; }
    const sim = R.simular(an.casa, { ...opts, obra: A.estado.obra });
    sim.verif = R.verificar(sim); sim.ms = performance.now() - t0; sim.ver = A.estado.version;
    A.estado.sim = sim; tSim = 0;
    return sim;
  }

  /* ---------- Escena 3D de la obra ---------- */
  function construirEscena(cont) {
    const an = A.estado.an, sim = A.estado.sim, obra = sim.obra, casa = an.casa;
    if (!visor) { visor = new V.Visor(cont, { fov: 34 }); A._visorObra = visor; }
    else visor.mover(cont);
    // la casa entera con el calendario real de la simulación: cada pieza aparece al terminar su colocación
    const cal = {}; casa.piezas.forEach(p => cal[p.n] = Infinity); sim.eventos.forEach(e => (e.ns || [e.n]).forEach(n => cal[n] = e.t1)); // un panel prefabricado coloca todas sus piezas a la vez
    visor.construirCasa(casa, { calendario: cal, aspecto: A.estado.d.aspecto });
    visor.visible = true; visor.controls.autoRotate = false; visor.setCorte(null); visor.setRayosX(false); visor.setDespiece(0); visor.setCapas(null);
    const g = visor.extra, o = new T.Object3D(), yG = obra.yG;
    // agentes
    const robots = sim.robots.filter(r => r.tipo === 'R-COL' || r.tipo === 'R-GRU').map((r, i) => {
      const m = r.tipo === 'R-GRU' ? V.robotRGRU() : V.robotRCOL([0x1f3a6b, 0x2b4d84, 0x183056, 0x355c94, 0x22406f, 0x1a3660][i % 6]);
      m.traverse(x => { if (x.isMesh) x.castShadow = true; }); g.add(m);
      const carga = new T.Mesh(V.geoCaja(), visor.mats.plaex); carga.visible = false; m.userData.partes.mun.add(carga); m.userData.partes.carga.visible = false; m.userData.cargaG = carga;
      return { r, m };
    });
    const grua = V.gruaAuto(); grua.position.set(obra.grua.x, yG, obra.grua.z); g.add(grua);
    const operarios = sim.robots.filter(r => r.tipo === 'MANUAL').flatMap(r => [0, 1].map(k => { const w = V.operario(k ? 0xF59E0B : 0x56dce6); w.visible = false; g.add(w); return { r, w, k }; }));
    const agv = V.agv(); const paleAgv = V.pale(36); paleAgv.position.set(0.05, 0.12, 0); agv.add(paleAgv); g.add(agv);
    const pales = {}; obra.estaciones.forEach(e => { const p = V.pale(36); p.position.set(e.px, yG, e.pz); p.rotation.y = Math.abs(Math.sin(e.yaw)) > 0.5 ? 0 : Math.PI / 2; p.visible = false; g.add(p); pales[e.id] = p; });
    const dep = new T.Mesh(new T.BoxGeometry(2.6, 0.02, 3.2), new T.MeshStandardMaterial({ color: 0xF59E0B, transparent: true, opacity: 0.18 })); dep.position.set(obra.deposito.x, yG + 0.01, obra.deposito.z); g.add(dep);
    visor.etiqueta('Acopio · palés', [obra.deposito.x, yG + 0.8, obra.deposito.z]); visor.etiqueta('Grúa autopropulsada', [obra.grua.x, yG + 3.4, obra.grua.z]);
    const grupoRutas = new T.Group(); g.add(grupoRutas);
    sim.robots.forEach(r => r.ev.filter(e => e.tipo === 'mover').forEach(e => { const geo = new T.BufferGeometry().setFromPoints(e.pts.map(p => new T.Vector3(p[0], yG + 0.02, p[1]))); const l = new T.Line(geo, new T.LineBasicMaterial({ color: r.tipo === 'R-GRU' ? 0xf5c400 : 0x56dce6, transparent: true, opacity: 0.3 })); l.userData = { t0: e.t0, t1: e.t1 }; grupoRutas.add(l); }));
    sim.agvViajes.forEach(e => { const geo = new T.BufferGeometry().setFromPoints(e.pts.map(p => new T.Vector3(p[0], yG + 0.015, p[1]))); const l = new T.Line(geo, new T.LineDashedMaterial({ color: 0xF59E0B, dashSize: 0.25, gapSize: 0.15, transparent: true, opacity: 0.35 })); l.computeLineDistances(); l.userData = { t0: e.t0, t1: e.t1 }; grupoRutas.add(l); });
    const est = new T.InstancedMesh(new T.RingGeometry(0.42, 0.48, 32), new T.MeshBasicMaterial({ color: 0x56dce6, transparent: true, opacity: 0.25, side: T.DoubleSide }), obra.estaciones.length);
    obra.estaciones.forEach((e, i) => { o.position.set(e.x, yG + 0.01, e.z); o.rotation.set(-Math.PI / 2, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); est.setMatrixAt(i, o.matrix); }); g.add(est);
    // mapa de holgura
    const cv = document.createElement('canvas'); cv.width = obra.W; cv.height = obra.H; const cx = cv.getContext('2d'), img = cx.createImageData(obra.W, obra.H);
    for (let j = 0; j < obra.H; j++) for (let i = 0; i < obra.W; i++) { const dd = obra.dist[j * obra.W + i] * obra.cel, k = (j * obra.W + i) * 4; const v2 = M.clamp(dd / 1.5, 0, 1); img.data[k] = 255 * (1 - v2); img.data[k + 1] = 120 + 100 * v2; img.data[k + 2] = 200 * v2; img.data[k + 3] = dd < 0.48 ? 170 : 70 * (1 - v2); }
    cx.putImageData(img, 0, 0); const tex = new T.CanvasTexture(cv);
    const [x0, z0, x1, z1] = obra.bounds; const mapa = new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); mapa.rotation.x = -Math.PI / 2; mapa.position.set((x0 + x1) / 2, yG + 0.005, (z0 + z1) / 2); mapa.visible = mapaVis; g.add(mapa);
    escena = { robots, grua, operarios, agv, pales, grupoRutas, mapa, sim, yG };
    escena.suelo = {}; casa.piezas.forEach(p => { if (R.BLOQUES.includes(p.tipo) && !p.murete) { const b = p.y - p.sy / 2; escena.suelo[p.nivel] = Math.min(escena.suelo[p.nivel] ?? Infinity, b); } });
    escena.entregas = {}; sim.agvViajes.forEach(v => (escena.entregas[v.est] = escena.entregas[v.est] || []).push(v.t1));
    escena.colEst = {}; sim.robots.forEach(r => r.ev.forEach(e => { if (e.tipo === 'colocar' && e.est != null) (escena.colEst[e.est] = escena.colEst[e.est] || []).push(e.t0); }));
    const [hx0, hz0, hx1, hz1] = obra.huella; const box = new T.Box3(new T.Vector3(hx0 - 3.5, yG, hz0 - 3.5), new T.Vector3(hx1 + 3.5, 2.6, hz1 + 3.5)); visor.encuadrar(box, [0.9, 0.95, 1.2], 0.8);
  }

  // trayectoria de la herramienta en una colocación: palé → altura segura → (aproximación lateral) → objetivo
  function trayectoria(ac, tk, P) {
    const u = M.clamp((P.t - ac.t0) / Math.max(1e-6, ac.t1 - ac.t0), 0, 1), sm = x => x * x * (3 - 2 * x);
    const Tg = new T.Vector3(tk.x, tk.y, tk.z), hs = Math.max(ac.hs || Tg.y + 0.4, P.base.y + 0.4), base = P.base;
    const lateral = !!ac.normal, ap = lateral ? Tg.clone().add(new T.Vector3(ac.normal[0] * 0.5, 0, ac.normal[1] * 0.5)) : null;
    if (u < 0.18) return { p: new T.Vector3(base.x, hs, base.z).lerp(base, sm(u / 0.18)), carga: false };
    if (u < 0.32) return { p: base.clone().lerp(new T.Vector3(base.x, hs, base.z), sm((u - 0.18) / 0.14)), carga: true };
    if (lateral) {
      if (u < 0.62) { const k = sm((u - 0.32) / 0.3); return { p: new T.Vector3(M.lerp(base.x, ap.x, k), M.lerp(hs, Tg.y, k), M.lerp(base.z, ap.z, k)), carga: true }; }
      if (u < 0.85) return { p: ap.clone().lerp(Tg, sm((u - 0.62) / 0.23)), carga: true };
      return { p: Tg.clone().add(new T.Vector3(ac.normal[0] * (u - 0.85) / 0.15 * 0.4, 0, ac.normal[1] * (u - 0.85) / 0.15 * 0.4)), carga: false };
    }
    if (u < 0.62) { const k = sm((u - 0.32) / 0.3); return { p: new T.Vector3(M.lerp(base.x, Tg.x, k), hs, M.lerp(base.z, Tg.z, k)), carga: true }; }
    if (u < 0.85) return { p: new T.Vector3(Tg.x, hs, Tg.z).lerp(Tg, sm((u - 0.62) / 0.23)), carga: true };
    return { p: Tg.clone().add(new T.Vector3(0, (u - 0.85) / 0.15 * 0.3, 0)), carga: false };
  }

  function fotograma(t) {
    if (!escena) return;
    const sim = escena.sim, obra = sim.obra, yG = escena.yG;
    visor.setTiempo(t);
    escena.robots.forEach(({ r, m }) => {
      const st = R.posEn(r, t), ac = st.activo;
      let yaw = st.yaw;
      if (st.ev && st.ev.tipo !== 'mover' && st.ev.est != null && obra.porId[st.ev.est] && r.tipo === 'R-COL') { const e = obra.porId[st.ev.est]; yaw = Math.atan2(-(e.tz - e.z), e.tx - e.x); }
      m.position.set(st.x, yG, st.z); m.rotation.y = r.tipo === 'R-GRU' ? 0 : yaw; m.updateMatrixWorld(true);
      const carga = m.userData.cargaG; let objetivo, lleva = false;
      if (ac && ac.tipo === 'colocar') {
        const tk = obra.tareas[ac.k], p = tk.p, e = obra.porId[ac.est];
        const base = new T.Vector3(ac.px ?? (e ? e.px : st.x + 1), yG + 0.9, ac.pz ?? (e ? e.pz : st.z));
        const tr = trayectoria(ac, tk, { t, base }); lleva = tr.carga;
        // pieza transportada: geometría real (bloque) o caja con sus medidas y su orientación en planta
        const bloque = R.BLOQUES.includes(p.tipo) && D.comp(p.tipo);
        if (carga.userData.k !== ac.k) {
          carga.geometry = bloque ? V.geoBloque(bloque.dims[0] / 1000, bloque.dims[2] / 1000, bloque.dims[1] / 1000, bloque.nucleos) : V.geoCaja();
          carga.scale.set(bloque ? 1 : p.sx, bloque ? 1 : p.sy, bloque ? 1 : p.sz);
          carga.material = p.tipo === 'PANEL' ? V.matPP((A.estado.d.aspecto || {}).fachada || 'SPA-GY') : p.fam === 'pboard' ? V.matPP((A.estado.d.aspecto || {})[p.zona || 'fachada'] || 'SPA-GY') : visor.mats[V.MAT_POR_TIPO(p.tipo)] || visor.mats.plaex;
          carga.userData.k = ac.k;
        }
        const off = bloque ? 0.332 : p.sy / 2 + 0.06; carga.position.set(0, -off, 0);
        objetivo = tr.p.clone().add(new T.Vector3(0, bloque ? 0 : off - 0.332, 0));
        const P = m.userData.partes, yawBrazo = (P.yawG || P.torre).rotation.y;
        carga.rotation.set(0, -(p.rot || 0) - m.rotation.y - yawBrazo, 0);
      } else { objetivo = new T.Vector3(1.1, 1.0, 0).applyMatrix4(m.matrixWorld); }
      if (r.tipo === 'R-GRU') V.poseRGRU(m, objetivo, false); else V.poseRCOL(m, objetivo, false);
      if (ac && ac.tipo === 'colocar') { const P = m.userData.partes; carga.rotation.y = -(obra.tareas[ac.k].p.rot || 0) - m.rotation.y - (P.yawG || P.torre).rotation.y; }
      carga.visible = lleva;
    });
    // grúa autopropulsada: el gancho lleva la placa (o el dado) del camión a su sitio
    const gr = sim.robots.find(r => r.tipo === 'GRUA'), stg = gr ? R.posEn(gr, t) : null;
    if (stg && stg.activo && stg.activo.tipo === 'colocar') {
      const tk = obra.tareas[stg.activo.k], u = M.clamp((t - stg.activo.t0) / (stg.activo.t1 - stg.activo.t0), 0, 1);
      const sm = x => x * x * (3 - 2 * x), camion = new T.Vector3(obra.grua.x - 2.5, yG + 1.2, obra.grua.z + 2.5), alto = Math.max(tk.top + 2.5, yG + 4);
      let h; if (u < 0.15) h = camion.clone(); else if (u < 0.3) h = camion.clone().lerp(new T.Vector3(camion.x, alto, camion.z), sm((u - 0.15) / 0.15)); else if (u < 0.75) { const k = sm((u - 0.3) / 0.45); h = new T.Vector3(M.lerp(camion.x, tk.x, k), alto, M.lerp(camion.z, tk.z, k)); } else h = new T.Vector3(tk.x, M.lerp(alto, tk.y + tk.p.sy / 2, sm((u - 0.75) / 0.25)), tk.z);
      V.poseGrua(escena.grua, h, u > 0.15 && u < 0.98 ? tk.p : null);
    } else V.poseGrua(escena.grua, new T.Vector3(obra.grua.x - 2.5, yG + 3, obra.grua.z + 2.5), null);
    // operarios (posición indicativa junto a la pieza que montan)
    escena.operarios.forEach(({ r, w, k }) => {
      const st = R.posEn(r, t), ac = st.activo;
      if (!(ac && ac.tipo === 'colocar') || (sim.opc.turnos && (t % 86400) >= (sim.opc.turno || 8) * 3600)) { w.visible = false; return; } // de noche la cuadrilla no está
      const tk = obra.tareas[ac.k], p = tk.p, m = p.muro && A.estado.an.casa.muros.find(x => x.id === p.muro);
      let nx = 0, nz = 0; if (m && !m.interior) { nx = m.eje === 'x' ? 0 : (m.nn ?? m.n[0]); nz = m.eje === 'x' ? (m.nn ?? m.n[1]) : 0; }
      // muro y carpintería: el equipo trabaja por dentro, sobre el forjado (fuera están las estaciones de los robots);
      // envolvente y relevos de altura: por fuera, en andamio; cimentación: en el terreno
      const fuera = p.fase < 0 || p.fam === 'pboard' || p.tipo === 'AIS' || p.tipo === 'RAS' || tk.relevo;
      const lado = fuera ? 0.9 : -0.75, d = (k ? 0.45 : -0.45);
      const suelo = p.fase < 0 ? yG : fuera ? Math.max(yG, tk.base - 1.0) : (escena.suelo[p.nivel] ?? 0);
      w.position.set(tk.x + nx * lado + (nz || !m ? d : 0), suelo, tk.z + nz * lado + (nx ? d : 0)); w.visible = true;
    });
    const viaje = sim.agvViajes.find(v => v.t0 <= t && t <= v.t1) || null;
    if (viaje) { const u = (t - viaje.t0) / (viaje.t1 - viaje.t0), L = M.longitud(viaje.pts); let ob = u * L, acc = 0; for (let i = 1; i < viaje.pts.length; i++) { const a = viaje.pts[i - 1], b = viaje.pts[i], s2 = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + s2 >= ob || i === viaje.pts.length - 1) { const k = s2 ? M.clamp((ob - acc) / s2, 0, 1) : 1; escena.agv.position.set(a[0] + (b[0] - a[0]) * k, yG, a[1] + (b[1] - a[1]) * k); escena.agv.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); break; } acc += s2; } }
    else escena.agv.position.set(obra.deposito.x, yG, obra.deposito.z - 1.2);
    Object.entries(escena.pales).forEach(([id, p]) => { const ent = (escena.entregas[id] || []).filter(x => x <= t); if (!ent.length) { p.visible = false; return; } const td = Math.max(...ent), usados = (escena.colEst[id] || []).filter(x => x >= td && x <= t).length; p.visible = true; p.userData.blq.count = Math.max(0, 36 - usados); });
    escena.grupoRutas.children.forEach(l => { l.visible = rutasVis && l.userData.t0 <= t; l.material.opacity = t <= l.userData.t1 ? 0.95 : 0.22; });
    visor.necesita = true;
  }

  // ocupación: tiras por agente con el motivo de cada espera
  const COL_EV = { colocar: '#29BC29', mover: '#56DCE6', 'palé de bloques': '#F59E0B', 'palé de tableros': '#F59E0B', 'fuera de turno': '#0b1016', 'cede el paso': '#A38BFF', 'paso ocupado': '#A38BFF' };
  function ocupacion(sim) {
    const ag = sim.robots, W = 560, fila = 15, ml = 92, T = Math.max(1, sim.makespan), k = (W - ml - 6) / T;
    let s = `<svg class="graf" viewBox="0 0 ${W} ${ag.length * fila + 22}" id="svgOcup">`;
    ag.forEach((r, i) => { const y = 4 + i * fila; s += `<text x="${ml - 6}" y="${y + 10}" text-anchor="end" style="font-size:10px">${A.esc(r.id)}</text><rect x="${ml}" y="${y}" width="${W - ml - 6}" height="${fila - 4}" fill="rgba(255,255,255,.04)"/>`;
      r.ev.forEach(e => { const w = (e.t1 - e.t0) * k; if (w < 0.25) return; const c = e.tipo === 'espera' ? (COL_EV[e.motivo] || '#3a4552') : COL_EV[e.tipo] || '#29BC29'; s += `<rect x="${(ml + e.t0 * k).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${fila - 4}" fill="${c}"/>`; }); });
    for (let dd = 1; dd * 86400 < T; dd++) s += `<line x1="${ml + dd * 86400 * k}" x2="${ml + dd * 86400 * k}" y1="0" y2="${ag.length * fila + 6}" stroke="var(--line)" stroke-dasharray="2 3"/><text x="${ml + dd * 86400 * k + 2}" y="${ag.length * fila + 18}" style="font-size:9px">día ${dd + 1}</text>`;
    return s + `<line id="cabezal" x1="${ml}" x2="${ml}" y1="0" y2="${ag.length * fila + 6}" stroke="var(--real)" stroke-width="1.5"/></svg>`;
  }
  function resumenOcupacion(sim) {
    const T = Math.max(1, sim.makespan);
    return '<thead><tr><th>Agente</th><th class="r">Coloca</th><th class="r">Se mueve</th><th class="r">Fuera de turno</th><th class="r">Sin trabajo</th><th class="r">Piezas</th></tr></thead><tbody>' + sim.robots.map(r => { const acc = { colocar: 0, mover: 0, turno: 0, sin: 0 }; r.ev.forEach(e => { const d = e.t1 - e.t0; if (e.tipo === 'colocar') acc.colocar += d; else if (e.tipo === 'mover') acc.mover += d; else if (e.motivo === 'fuera de turno') acc.turno += d; else acc.sin += d; });
      return `<tr><td>${A.esc(r.id)}</td><td class="r num">${f(acc.colocar / T * 100, 0)} %</td><td class="r num">${f(acc.mover / T * 100, 0)} %</td><td class="r num">${f(acc.turno / T * 100, 0)} %</td><td class="r num">${f(acc.sin / T * 100, 0)} %</td><td class="r num">${f(r.colocados)}</td></tr>`; }).join('') + '</tbody>';
  }
  // estado de la obra en t: quién trabaja y por qué esperan los demás
  function estadoEn(sim, t) {
    const hora = (7 + (t % 86400) / 3600) % 24, enTurno = !sim.opc.turnos || (t % 86400) < (sim.opc.turno || 8) * 3600;
    const act = [], esp = {}; sim.robots.forEach(r => { const humano = r.tipo === 'MANUAL' || r.tipo === 'GRUA' || !sim.opc.robots247;
      if (humano && !enTurno) { esp['fuera de turno (tarea en pausa)'] = (esp['fuera de turno (tarea en pausa)'] || 0) + 1; return; }
      const st = CC.robotica.posEn(r, t), e = st.activo || (r.ev.find(x => x.t0 <= t && x.t1 > t)); if (!e) return; if (e.tipo === 'colocar' || e.tipo === 'mover') act.push(r.id); else esp[e.motivo] = (esp[e.motivo] || 0) + 1; });
    return { hora, enTurno, act, esp };
  }
  function panelObra(el) {
    const sim = A.estado.sim, v = sim.verif;
    const fl = `${cfg.rcol} R-COL${cfg.rgru ? ' + ' + cfg.rgru + ' R-GRU' : ''}`;
    el.innerHTML = `
      <div class="blq"><div class="ceja"><span class="n">09</span>Flota y política</div>
        <div class="ctl mt"><label>R-COL · columna elevadora <span class="v">${cfg.rcol}</span></label><input type="range" id="rRcol" min="1" max="6" step="1" value="${cfg.rcol}"></div>
        <label class="chk"><input type="checkbox" id="chkGru" ${cfg.rgru ? 'checked' : ''}> Añadir R-GRU (mini grúa: muros interiores, dinteles, carpinterías, casetes, nivel 1)</label>
        <div class="ctl mt"><label>Equipos de operarios <span class="v">${cfg.operarios}</span></label><input type="range" id="rOpe" min="1" max="4" step="1" value="${cfg.operarios}"></div>
        <label class="chk"><input type="checkbox" id="chkTurnos" ${cfg.turnos ? 'checked' : ''}> Turno de obra 7:00–15:00 para operarios y grúa</label>
        <label class="chk"><input type="checkbox" id="chk247" ${cfg.robots247 ? 'checked' : ''}> Robots 24/7 (siguen de noche lo que no depende de la cuadrilla)</label>
        <div class="ctl mt"><div class="lab">Política de secuencia</div>${A.seg('pol', [['hiladas', 'Hiladas'], ['esquinas', 'Esquinas'], ['aleatoria', 'Aleatoria'], ['red', A.estado.redA ? 'Red A ✓' : 'Red A']], cfg.politica)}</div>
        <div class="ctl"><div class="lab">Pinza</div><select id="selPinza">${Object.entries(D.PINZAS).map(([k, p]) => `<option value="${k}" ${cfg.pinza === k ? 'selected' : ''}>${A.esc(p.nombre)}</option>`).join('')}</select></div>
        <div class="ctl"><label>Levante máximo entre estaciones <span class="v">${cfg.levante} hiladas</span></label><input type="range" id="rLev" min="2" max="12" step="1" value="${cfg.levante}"></div>
        <div class="fila"><button class="btn bot" id="btnSim">Simular montaje</button><button class="btn" id="btnFlotas">Comparar flotas</button><button class="btn" id="btnCiclo" title="Usa el ciclo simulado en el plan de montaje">Usar en el plan</button></div>
      </div>
      <div class="blq"><div class="ceja mb">Resultado · ${fl} + grúa + ${cfg.operarios} equipos · ${f(sim.ms || 0, 0)} ms</div><div class="kpis">
        ${A.kpi(f(sim.makespan / 86400, 2), 'días', cfg.turnos ? `obra completa · turnos 7–15 h${cfg.robots247 ? ', robots 24/7' : ''}, curado incluido` : 'obra completa simulada (24 h, curado incluido)', 'sim')}
        ${A.kpi(f(sim.finMuro / 3600, 1), 'h', 'fin del último bloque de muro')}
        ${A.kpi(sim.nota, '/100', 'nota del muro (ideal / real)', sim.nota >= 55 ? 'ok' : 'sim')}
        ${A.kpi(f(sim.bloquesHora, 0), '', 'bloques por hora de robot')}
        ${A.kpi(f(sim.cicloPorRobot, 1), 's', 'ciclo por bloque y robot')}
        ${A.kpi(sim.reintentos, '', 'reintentos de inserción')}
        ${A.kpi(sim.relevos || 0, '', 'piezas fuera de alcance → cuadrilla con andamio', sim.relevos ? 'sim' : 'ok')}
        ${A.kpi(f(sim.kwh, 1), 'kWh', 'energía de robots ◇')}
      </div>
      <table class="t mt">${Object.entries(sim.porAgente || {}).map(([k, n]) => `<tr><td>${A.esc(k)}</td><td class="r num">${f(n)} piezas</td></tr>`).join('')}</table></div>
      <div class="blq"><div class="ceja mb">Ocupación por agente <span class="faint">· verde coloca · azul se mueve · ámbar espera palé · gris sin trabajo · negro fuera de turno</span></div><div id="ocupacion">${ocupacion(sim)}</div>
        <table class="t mt">${resumenOcupacion(sim)}</table></div>
      <div class="blq"><div class="ceja mb">Verificación física de la simulación</div>
        <table class="t"><tr><td>Tramos de ruta que invaden la huella de la losa</td><td class="r num ${v.cruzanMuro ? 'alerta' : 'okc'}">${v.cruzanMuro}</td></tr>
        <tr><td>Muestras de ruta de la transpaleta a menos de 0,30 m de un obstáculo</td><td class="r num ${v.agv ? 'alerta' : 'okc'}">${v.agv || 0}</td></tr>
        <tr><td>Bajadas o aproximaciones que atraviesan una pieza ya colocada</td><td class="r num ${v.barridos ? 'alerta' : 'okc'}">${v.barridos}</td></tr>
        <tr><td>Piezas colocadas antes que lo que las sostiene</td><td class="r num ${v.ordenApoyo ? 'alerta' : 'okc'}">${v.ordenApoyo}</td></tr>
        <tr><td>Colocaciones del R-COL fuera de su alcance vertical (3,0 m desde el terreno)</td><td class="r num ${v.alcance ? 'alerta' : 'okc'}">${v.alcance}</td></tr>
        <tr><td>Separación mínima entre R-COL</td><td class="r num ${v.minEntreRobots < 0.96 ? 'sim' : 'okc'}">${isFinite(v.minEntreRobots) ? f(v.minEntreRobots, 2) + ' m' : '—'}</td></tr>
        <tr><td>Piezas sin colocar</td><td class="r num ${sim.sinHacer ? 'alerta' : 'okc'}">${sim.sinHacer}</td></tr>
        <tr><td>Muestras de ruta comprobadas cada 5 cm</td><td class="r num">${f(v.muestras)}</td></tr></table>
        <p class="faint" style="font-size:11.5px">Apoyo: cada pieza espera a todo lo que tenga debajo en su vertical. Bajada vertical (pinza, gancho) y aproximación lateral (ventosa) se comprueban contra lo ya colocado. Terreno a ${f(sim.obra.yG, 3)} m: el R-COL mide su alcance desde ahí. No prueba la ausencia de colisiones del equipo real.</p></div>
      <div class="blq"><div class="ceja mb">Gemelos de la flota · instante actual</div><div id="gemelosRob"></div></div>
      <div class="blq" id="flotasRes"></div>`;
    el.querySelector('#rRcol').oninput = (e) => { e.target.previousElementSibling.querySelector('.v').textContent = e.target.value; };
    el.querySelector('#rRcol').onchange = (e) => { cfg.rcol = +e.target.value; };
    el.querySelector('#chkGru').onchange = (e) => { cfg.rgru = e.target.checked ? 1 : 0; };
    el.querySelector('#rOpe').onchange = (e) => { cfg.operarios = +e.target.value; };
    el.querySelector('#chkTurnos').onchange = (e) => { cfg.turnos = e.target.checked; };
    el.querySelector('#chk247').onchange = (e) => { cfg.robots247 = e.target.checked; };
    el.querySelector('#selPinza').onchange = (e) => { cfg.pinza = e.target.value; };
    el.querySelector('#rLev').oninput = (e) => { cfg.levante = +e.target.value; e.target.previousElementSibling.querySelector('.v').textContent = e.target.value + ' hiladas'; };
    A.onSeg(el, (k, v2) => { if (k === 'pol') cfg.politica = v2; });
    el.querySelector('#btnSim').onclick = () => { simular(); A.secciones.robotica.actualizar(document.getElementById('robotica')); };
    el.querySelector('#btnCiclo').onclick = () => { A.estado.cicloRobot = sim.cicloPorRobot; A.estado.cicloFijado = true; A.estado.planVer = -1; A.replanificar(); el.querySelector('#btnCiclo').textContent = 'Aplicado ✓'; };
    el.querySelector('#btnFlotas').onclick = () => {
      const out = el.querySelector('#flotasRes'); out.innerHTML = '<div class="muted">Simulando 8 flotas…</div>';
      setTimeout(() => {
        const an = A.estado.an, obra = A.estado.obra, filas = [];
        [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [3, 1], [4, 1]].forEach(([n, g2]) => { const s = R.simular(an.casa, { ...cfg, rcol: n, rgru: g2, obra, soloMuros: true, red: null, politica: cfg.politica === 'red' ? 'hiladas' : cfg.politica }); const eur = (n * D.ROBOTS['R-COL'].eurHora + g2 * D.ROBOTS['R-GRU'].eurHora) * s.finMuro / 3600; filas.push({ n, g2, h: s.finMuro / 3600, nota: s.nota, eur, kwh: s.kwh }); });
        const best = filas.reduce((a, b) => a.h * a.eur < b.h * b.eur ? a : b);
        out.innerHTML = `<div class="ceja mb">Comparación de flotas · muros de la misma obra</div>${G.lineas({ series: [{ nombre: 'makespan h (solo R-COL)', color: 'var(--real)', pts: filas.filter(x => !x.g2).map(x => [x.n, x.h]), puntos: true }, { nombre: '+ R-GRU', color: 'var(--sim)', pts: filas.filter(x => x.g2).map(x => [x.n, x.h]), puntos: true }], W: 400, H: 200, xlab: 'R-COL', fmtx: v => f(v, 0), fmty: v => f(v, 1) })}
          <table class="t"><thead><tr><th>Flota</th><th class="r">h</th><th class="r">Nota</th><th class="r">€ equipo ◇</th></tr></thead><tbody>${filas.map(x => `<tr class="${x === best ? 'sel' : ''}"><td>${x.n} R-COL${x.g2 ? ' + R-GRU' : ''}</td><td class="r num">${f(x.h, 2)}</td><td class="r num">${x.nota}</td><td class="r num">${f(x.eur, 0)}</td></tr>`).join('')}</tbody></table><div class="aviso ok mt">Mejor compromiso plazo × coste: <b>${best.n} R-COL${best.g2 ? ' + R-GRU' : ''}</b>. Rendimiento decreciente: el radio de exclusión de 1,4 m y la longitud de muro limitan los robots útiles a la vez.</div>`;
      }, 30);
    };
  }

  function gemelosRobots(el, t) {
    const sim = A.estado.sim; if (!el || !sim) return;
    el.innerHTML = sim.robots.map(r => {
      const st = R.posEn(r, t), ac = st.activo, hechos = r.ev.filter(e => e.tipo === 'colocar' && e.t1 <= t).length;
      const estado = !ac ? (t > (r.ev.length ? r.ev[r.ev.length - 1].t1 : 0) ? 'terminado' : 'en espera') : ac.tipo === 'colocar' ? 'colocando' : ac.tipo === 'mover' ? 'desplazándose' : 'esperando ' + (ac.motivo || '');
      const usado = r.ev.filter(e => e.t0 <= t).reduce((s, e) => s + (Math.min(t, e.t1) - e.t0) * (e.tipo === 'colocar' ? 1 : e.tipo === 'mover' ? 0.8 : 0.15), 0) / 3600 * (r.spec.energiaKW || 0);
      const bat = r.tipo === 'MANUAL' || r.tipo === 'GRUA' ? null : Math.max(5, 100 - usado / 2.4 * 100);
      const pieza = ac && ac.tipo === 'colocar' ? sim.obra.tareas[ac.k] : null;
      return `<div class="caja" style="padding:10px 12px"><div class="fila sb"><b class="mono">${r.id}</b><span class="ev ${estado === 'colocando' ? 'ok' : estado.startsWith('desp') ? '' : 'sim'}">${estado}</span></div>
        <div class="fila sb" style="font-size:12px"><span class="muted">${hechos} / ${r.colocados} piezas</span><span class="muted">util. ${f(r.util * 100, 0)} %</span>${bat != null ? `<span class="sim">◇ batería ${f(bat, 0)} %</span>` : ''}</div>
        <div class="barra mt" style="margin-top:6px"><i style="width:${r.colocados ? hechos / r.colocados * 100 : 0}%"></i></div>
        ${pieza ? `<div class="faint mono" style="font-size:11px;margin-top:4px">→ ${pieza.p.tipo} · ${pieza.p.muro} · hilada ${pieza.hilada + 1}${ac.tries > 1 ? ` · <span class="sim">${ac.tries} intentos</span>` : ''}</div>` : ''}</div>`;
    }).join('');
  }

  function obra(el) {
    if (!A.estado.sim || A.estado.sim.ver !== A.estado.version || A.estado.sim.opc.soloMuros) simular();
    const sim = A.estado.sim;
    el.innerHTML = `<div class="split" style="min-height:auto"><div>
        <div class="esc" id="escObra" style="height:calc(100vh - 210px);min-height:520px">
          <div class="hud"><div class="vidrio"><div class="ceja">Tiempo de obra simulado</div><b class="num" id="tObra" style="font-size:24px">0:00:00</b><div class="muted" id="cuentaObra" style="font-size:12px"></div><div id="estadoObra" style="font-size:11.5px;max-width:330px;margin-top:4px;color:var(--real)"></div></div>
            <div class="vidrio leyenda mt" style="margin-top:8px"><span><i style="background:#56dce6"></i>Ruta A* de robot</span><span><i style="background:#F59E0B"></i>Transpaleta G4</span><span><i style="background:#8fbf9a"></i>Bloque colocado</span><span><i style="background:none;border:1px solid #56dce6"></i>Estación (postura)</span></div></div>
          <div class="hud-b"><div class="vidrio fila" style="flex:1">
            <button class="btn peq" id="playObra">${play ? '❚❚' : '▶'}</button>
            <input type="range" id="rngObra" min="0" max="${sim.makespan}" step="1" value="${tSim}" style="flex:1">
            <div class="seg" data-seg="vel" style="border:0">${[200, 1000, 5000, 20000].map(v => `<button data-v="${v}" class="${v === velocidad ? 'on' : ''}">×${v}</button>`).join('')}</div>
            <label class="chk" style="margin:0"><input type="checkbox" id="chkRutas" ${rutasVis ? 'checked' : ''}>Rutas</label>
            <label class="chk" style="margin:0"><input type="checkbox" id="chkMapa" ${mapaVis ? 'checked' : ''}>Mapa de holgura</label>
          </div></div>
        </div></div><div class="lado" id="panelObra"></div></div>`;
    panelObra(el.querySelector('#panelObra'));
    if (A.sin3D) return;
    construirEscena(el.querySelector('#escObra'));
    const rng = el.querySelector('#rngObra'), tl = el.querySelector('#tObra'), cuenta = el.querySelector('#cuentaObra'), gem = el.querySelector('#gemelosRob');
    let ultimoPanel = 0;
    const pintar = (t) => {
      tSim = t; fotograma(t);
      const dd = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60), s = Math.floor(t % 60);
      const es = estadoEn(sim, t), hh = Math.floor(es.hora), mm = Math.floor((es.hora % 1) * 60);
      tl.textContent = `día ${dd + 1} · ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
      const eo = el.querySelector('#estadoObra'); if (eo) eo.innerHTML = `${es.enTurno ? '☀ turno de obra' : '☾ noche: cuadrilla y grúa fuera de turno'} · ${es.act.length ? 'trabajan ' + es.act.join(', ') : 'nadie coloca'}${Object.keys(es.esp).length ? ' · esperan: ' + Object.entries(es.esp).map(([k, n]) => `${n} ${k}`).join(', ') : ''}`;
      const ca = el.querySelector('#cabezal'); if (ca) { const x0 = 92, k = (560 - 92 - 6) / Math.max(1, sim.makespan); ca.setAttribute('x1', x0 + t * k); ca.setAttribute('x2', x0 + t * k); }
      if (visor && visor.sol) { const luz = Math.max(0, Math.sin(Math.PI * (es.hora - 6) / 14)), dia = es.hora > 6 && es.hora < 20 ? luz : 0; visor.sol.intensity = 0.25 + 1.9 * dia; visor.renderer.toneMappingExposure = 0.42 + 0.65 * dia; }
      const n = sim.eventos.filter(e => e.t1 <= t).length; cuenta.textContent = `${n} / ${sim.eventos.length} piezas colocadas`;
      if (performance.now() - ultimoPanel > 250) { gemelosRobots(gem, t); ultimoPanel = performance.now(); }
    };
    let last = null;
    visor.animar = (now) => { if (!play) { last = null; return; } if (last == null) last = now; const dt = (now - last) / 1000; last = now; let t = tSim + dt * velocidad; if (t >= sim.makespan) { t = sim.makespan; play = false; el.querySelector('#playObra').textContent = '▶'; } rng.value = t; pintar(t); };
    rng.oninput = () => { pintar(+rng.value); };
    el.querySelector('#playObra').onclick = (e) => { play = !play; if (play && tSim >= sim.makespan) tSim = 0; e.target.textContent = play ? '❚❚' : '▶'; };
    A.onSeg(el.querySelector('.hud-b'), (k, v2) => { if (k === 'vel') velocidad = +v2; });
    el.querySelector('#chkRutas').onchange = (e) => { rutasVis = e.target.checked; pintar(tSim); };
    el.querySelector('#chkMapa').onchange = (e) => { mapaVis = e.target.checked; escena.mapa.visible = mapaVis; visor.necesita = true; };
    pintar(tSim);
  }

  /* ---------- U01 y pinza ---------- */
  function dibujoU01(r) {
    const W = 640, H = 300, doble = u01.pinza === 'doble', sx = doble ? 0.55 : 0.26, ox = doble ? 330 : 470, oy = doble ? 165 : 230, X = v => ox + v * sx, Y = v => oy - v * sx;
    const alto = r.alto;
    let s = `<svg class="graf" viewBox="0 0 ${W} ${H}">`;
    s += `<rect x="${X(-253.2)}" y="${Y(0)}" width="${506.4 * sx}" height="${80 * sx}" fill="#9aa0ab" opacity=".7"/><text x="${X(-253.2)}" y="${Y(-95)}">apoyo cerrado (junta + carril)</text>`;
    s += `<rect x="${X(-203.2)}" y="${Y(alto)}" width="${406.4 * sx}" height="${alto * sx}" fill="#29BC29" opacity=".75"/><text x="${X(210)}" y="${Y(alto / 2)}">${u01.bloque}</text>`;
    s += `<rect x="${X(-1500)}" y="${Y(-20)}" width="${1700 * sx}" height="${20 * sx}" fill="#5d7f88" opacity=".5"/>`;
    if (u01.pinza !== 'doble') { s += `<rect x="${X(-810)}" y="${Y(u01.obstaculo)}" width="${220 * sx}" height="${u01.obstaculo * sx}" fill="var(--alert)" opacity=".35"/><text x="${X(-810)}" y="${Y(u01.obstaculo) - 4}">barrera ${u01.obstaculo}</text>`; s += `<line x1="${X(-1500)}" x2="${X(300)}" y1="${Y(u01.techo)}" y2="${Y(u01.techo)}" stroke="var(--alert)" stroke-dasharray="6 4"/><text x="${X(-1490)}" y="${Y(u01.techo) - 4}">techo ${u01.techo}</text>`; }
    if (u01.pinza === 'doble') { const pen = u01.cadMedida ? 368.65 : 320; [-101.6, 101.6].forEach(x => { s += `<rect x="${X(x - 38)}" y="${Y(alto + 20)}" width="${76 * sx}" height="${pen * sx}" fill="#b9c2cc" opacity=".85"/>`; }); s += `<rect x="${X(-240)}" y="${Y(alto + 40)}" width="${480 * sx}" height="${20 * sx}" fill="#b9c2cc"/>`; if (!r.ok) s += `<rect x="${X(-140)}" y="${Y(0)}" width="${280 * sx}" height="${(pen - alto) * sx}" fill="var(--alert)" opacity=".45"/><text x="${X(-130)}" y="${Y(-(pen - alto)) + 14}" style="fill:var(--alert)">invade ${f(pen - alto, 1)} mm</text>`; }
    const pts = r.ruta.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');
    s += `<polyline points="${pts}" fill="none" stroke="${r.ok ? 'var(--ok)' : 'var(--alert)'}" stroke-width="2.5" stroke-dasharray="7 4"/>`;
    s += `<text x="10" y="18" style="fill:var(--ink)">Sección U01 · ${A.esc(u01.pinza === 'doble' ? 'pinza doble cilindro (CAD)' : u01.pinza === 'recta' ? 'pinza lateral en recta' : 'pinza lateral, ruta elevada')}</text>`;
    return s + '</svg>';
  }
  function pinza(el) {
    const r = R.u01(u01), mc = R.tasaPinza(pinzaSel, 3000, 7), barr = Object.keys(D.PINZAS).map(k => ({ k, pts: R.barridoSigma(k).map(p => [p.s, p.rate * 100]) }));
    const cols = ['var(--alert)', 'var(--sim)', 'var(--real)', 'var(--ok)', '#A38BFF'];
    el.innerHTML = `<div class="pad"><div class="g2">
      <div class="caja"><h3>Arranque U01 · interferencia del útil <span class="ceja">fórmulas de Astra-02 ${A.ev('doc', 'CC2')}</span></h3>${dibujoU01(r)}
        <div class="aviso ${r.ok ? 'ok' : ''}"><b>${r.ok ? 'Maniobra posible en el modelo' : 'Bloqueo explicable'}:</b> ${A.esc(r.motivo)}</div>
        ${r.corredor ? `<p class="muted" style="font-size:12.5px">Corredor exterior exigido ${f(r.corredor.requerido, 1)} mm · disponible ${f(r.corredor.exterior)} mm · holgura ${f(r.corredor.libre, 1)} mm. ${A.esc(r.apertura.nota)}.</p>` : ''}
        <p class="muted" style="font-size:12.5px">Asiento: borde libre ${f(r.asiento.borde, 1)} mm con desfase ${u01.desfase} mm (umbral didáctico ±3 mm ${A.ev('sim')}).</p></div>
      <div class="caja"><h3>Parámetros de la maniobra</h3>
        <div class="ctl"><div class="lab">Útil y trayectoria</div>${A.seg('u01p', [['doble', 'Doble · descenso'], ['recta', 'Lateral · recta'], ['elevada', 'Lateral · elevada']], u01.pinza)}</div>
        <div class="ctl"><div class="lab">Bloque</div>${A.seg('u01b', [['A1', 'A1 · 101,6'], ['A2', 'A2 · 203,2']], u01.bloque)}</div>
        <label class="chk"><input type="checkbox" id="chkCad" ${u01.cadMedida ? 'checked' : ''}> Medida CAD a la punta (368,65 mm en lugar de 320)</label>
        ${[['obstaculo', 'Barrera', 0, 400, 5], ['techo', 'Techo libre', 250, 1200, 10], ['exterior', 'Reserva exterior al oeste', 300, 2500, 50], ['desfase', 'Desfase de asiento', -20, 20, 1]].map(([k, t, a, b, s2]) => `<div class="ctl"><label>${t} <span class="v">${u01[k]} mm</span></label><input type="range" data-u="${k}" min="${a}" max="${b}" step="${s2}" value="${u01[k]}"></div>`).join('')}
        <table class="t"><thead><tr><th>Ensayo de referencia (Astra-02)</th><th class="r">Resultado</th></tr></thead><tbody>${[['Descenso con pinza doble', R.u01({ pinza: 'doble' })], ['Trayectoria lateral recta', R.u01({ pinza: 'recta' })], ['Elevada · caso base', R.u01({ pinza: 'elevada' })], ['Elevada · techo 300, barrera 240', R.u01({ pinza: 'elevada', obstaculo: 240, techo: 300 })], ['Elevada · reserva exterior 700', R.u01({ pinza: 'elevada', exterior: 700 })]].map(([t, x]) => `<tr><td>${t}</td><td class="r num ${x.ok ? 'okc' : 'alerta'}">${x.corredor && x.corredor.libre < 0 ? 'corredor ' + f(x.corredor.libre, 1) : (x.ok ? '+' : '') + f(x.distancia, 1)} mm ${x.ok ? '' : '· bloqueo'}</td></tr>`).join('')}</tbody></table></div>
      <div class="caja"><h3>Monte Carlo de inserción · 3.000 bajadas <span class="ceja">modelo PLAEX reimplementado ${A.ev('sim')}</span></h3>
        <div class="fila mb">${A.seg('pz', Object.entries(D.PINZAS).map(([k, p]) => [k, p.nombre.split(' (')[0]]), pinzaSel)}</div>
        <div class="g2"><div>${G.dispersion({ pts: mc.muestras.map(b => [b.ex, b.ey, b.ok]), lim: 5 })}</div><div class="kpis" style="align-content:start">${A.kpi(f(mc.rate * 100, 1), '%', 'éxito al primer intento', mc.rate > 0.9 ? 'ok' : 'alert')}${A.kpi(f(mc.skill * 100, 1), '%', 'con recuperación del collarín (75 %)')}${A.kpi('±1,0', 'mm', 'holgura de inserción · 0,6°')}${A.kpi('22', 'mm', 'radio de captura del embocador')}</div></div>
        <p class="faint" style="font-size:12px">Error inicial N(0; 4 mm, 1,5°), corrección por visión con ruido 1,0 mm / 0,35°, actuación según útil; el embocador recentra si el error es &lt; 22 mm; el referenciador fija y y el giro.</p></div>
      <div class="caja"><h3>Robustez frente al error de posicionamiento <span class="ceja">éxito % según σ</span></h3>${G.lineas({ series: barr.map((b, i) => ({ nombre: D.PINZAS[b.k].nombre.split(' (')[0], color: cols[i], pts: b.pts, puntos: true })), xlab: 'σ mm', ylab: '% éxito', W: 600, H: 280, ymax: 100, ymin: 0 })}</div>
    </div></div>`;
    A.onSeg(el, (k, v) => { if (k === 'u01p') u01.pinza = v; if (k === 'u01b') u01.bloque = v; if (k === 'pz') pinzaSel = v; pinza(el); });
    el.querySelector('#chkCad').onchange = (e) => { u01.cadMedida = e.target.checked; pinza(el); };
    el.querySelectorAll('[data-u]').forEach(r2 => r2.onchange = () => { u01[r2.dataset.u] = +r2.value; pinza(el); });
  }

  function tolerancias(el) {
    const c = A.estado.an.casa, res = Math.max(...c.reservas.map(r => r.extremo)) * 1000;
    const bloques = Math.round(c.muros.filter(m => !m.interior)[0].L / 0.4064);
    const mc = R.toleranciaMuro({ ...tol, hiladas: c.nH, bloques, n: 3000 });
    const junta = (2.5 - (0.036 + c.Hmuro + 0.020)) * 1000;
    const pFueraJ = mc.alturas.filter(h => junta - h < 4 || junta - h > 18).length / mc.alturas.length;
    const pFueraL = mc.largos.filter(l => l > res * 2).length / mc.largos.length;
    el.innerHTML = `<div class="pad"><div class="g2">
      <div class="caja"><h3>Altura acumulada de ${c.nH} hiladas <span class="ceja">Monte Carlo 3.000 muros ${A.ev('sim')}</span></h3>${G.histograma({ datos: mc.alturas, color: 'var(--plaex)', marcas: [{ v: junta - 4, color: 'var(--alert)', nombre: 'U02 < 4 mm' }], fmt: v => f(v, 1) + ' mm' })}
        <div class="kpis">${A.kpi(f(mc.sigmaH, 2), 'mm', 'σ de la altura total (√n·σ = ' + f(mc.teoricaH, 2) + ')')}${A.kpi(f(mc.p95H, 2), 'mm', 'P95 de desviación')}${A.kpi(f(junta, 1), 'mm', 'junta superior nominal U02')}${A.kpi(f(pFueraJ * 100, 2), '%', 'muros fuera de la banda 4–18 mm', pFueraJ > 0.05 ? 'alert' : 'ok')}</div></div>
      <div class="caja"><h3>Longitud acumulada de ${bloques} bloques <span class="ceja">frente a la reserva del extremo</span></h3>${G.histograma({ datos: mc.largos, color: 'var(--real)', marcas: [{ v: res * 2, color: 'var(--alert)', nombre: 'reserva 2 extremos' }], fmt: v => f(v, 1) + ' mm' })}
        <div class="kpis">${A.kpi(f(mc.mediaL, 1), 'mm', 'crecimiento medio (juntas abiertas)')}${A.kpi(f(mc.p95L, 1), 'mm', 'P95')}${A.kpi(f(res, 1), 'mm', 'reserva por extremo del diseño')}${A.kpi(f(pFueraL * 100, 2), '%', 'tramos que consumen la reserva', pFueraL > 0.01 ? 'alert' : 'ok')}</div></div>
      <div class="caja"><h3>Hipótesis de lote</h3>${[['sigH', 'σ altura por bloque', 0, 1.5, 0.05], ['sigL', 'σ largo por bloque', 0, 1.5, 0.05], ['sigJunta', 'σ apertura de junta', 0, 2, 0.05]].map(([k, t, a, b, s2]) => `<div class="ctl"><label>${t} <span class="v">${tol[k]} mm</span></label><input type="range" data-t="${k}" min="${a}" max="${b}" step="${s2}" value="${tol[k]}"></div>`).join('')}
        <p class="muted" style="font-size:12.5px">Las tolerancias reales de PLAEX no están publicadas: estos valores son hipótesis de ensayo. La neurona de lote compara cada lote leído con estos límites antes de aceptar la pieza en el gemelo (ensayo 01 del plan).</p></div>
    </div></div>`;
    el.querySelectorAll('[data-t]').forEach(r2 => r2.onchange = () => { tol[r2.dataset.t] = +r2.value; tolerancias(el); });
  }

  A.secciones.robotica = {
    mostrar(el) { this.actualizar(el); },
    actualizar(el) {
      if (visor) { visor.animar = null; }
      el.innerHTML = `<div class="cabsec"><div><div class="ceja"><span class="n">09</span>Robótica civil simulada · no acciona ningún equipo</div><h1>Montaje automatizado</h1><p class="lead">Obra como sitio físico: rejilla de ocupación de 10 cm, campo de holguras, A* con obstáculos dinámicos, fases de cierre, palés y transpaletas, dependencias geométricas entre hiladas y regla de levante. Flota R-COL / R-GRU de la plataforma PLAEX, cinemática inversa y gemelo de cada robot.</p></div>${A.seg('sub', [['obra', 'Obra robotizada'], ['pinza', 'Pinza y U01'], ['tol', 'Tolerancias']], sub)}</div><div id="robCuerpo"></div>`;
      A.onSeg(el.querySelector('.cabsec'), (k, v) => { sub = v; play = false; if (visor) visor.animar = null; this.actualizar(el); });
      const c = el.querySelector('#robCuerpo');
      if (sub === 'obra') obra(c); else if (sub === 'pinza') pinza(c); else tolerancias(c);
    }
  };
})();
