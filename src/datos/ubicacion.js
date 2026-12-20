/* Ubicación de la parcela y distancias de suministro, sin conexión.
   Referencia catastral (RC):
   · urbana (14/20 caracteres, posiciones 8-9 letras): la «hoja» codifica la cuadrícula UTM de 1 km de la manzana:
     letras = cuadrado MGRS de 100 km (columna A–H huso 31, J–R huso 29, S–Z huso 30; fila desde A en husos impares y desde F
     en pares, sin I ni O) y dígitos en el orden X-10 km, Y-10 km, X-1 km, Y-1 km. Regla deducida de las 8 propuestas del
     generador Nanca (todas cumplen); precisión ≈ ±0,7 km. Canarias (huso 28) se distingue del 31 por la coordenada Y.
   · rústica (PPMMM + letra de sector): solo provincia y municipio → centroide aproximado de la provincia (capital).
   Los orígenes de suministro son ubicaciones aproximadas por municipio (◇). Distancia por carretera = ortodrómica × 1,25 (◇).
   Para la posición exacta de la parcela hace falta la consulta en línea al Catastro (no se hace: la plataforma no usa red). */
(function (root) {
  'use strict';
  const CC = root.CC = root.CC || {};
  const UB = CC.ubic = {};

  UB.ORIGENES = {
    PP: { nombre: 'PLASTICPeople · Vinyols i els Arcs (Tarragona)', lat: 41.104, lon: 1.043, ev: 'sim', nota: 'sede declarada; nave en Reus' },
    PLA: { nombre: 'i-Slab · Plasencia (Cáceres)', lat: 40.030, lon: -6.089, ev: 'sim', nota: 'centro de producción indicado por el encargo' },
    MEN: { nombre: 'i-Slab · Menorca', lat: 39.937, lon: 4.140, ev: 'sim', nota: 'gemelo de Menorca (J.10 de fábrica); municipio aproximado' }
  };
  // origen por grupo: todo sale de PLASTICPeople salvo el hormigón i-Slab (planta más cercana entre PP, Plasencia y Menorca)
  UB.ORIGEN_ISLAB = ['PP', 'PLA', 'MEN'];

  UB.REGIONES = [
    { id: 'menorca', lat: [39.79, 40.10], lon: [3.78, 4.35], puerto: 'MAO' },
    { id: 'mallorca', lat: [39.25, 39.98], lon: [2.30, 3.50], puerto: 'PMI' },
    { id: 'ibiza', lat: [38.62, 39.15], lon: [1.15, 1.65], puerto: 'IBZ' },
    { id: 'canarias', lat: [27.5, 29.5], lon: [-18.2, -13.3], puerto: 'LPA' }
  ];
  UB.PUERTOS = { BCN: [41.35, 2.17], VLC: [39.45, -0.32], CAD: [36.53, -6.29], MAO: [39.89, 4.27], PMI: [39.56, 2.63], IBZ: [38.91, 1.44], LPA: [28.14, -15.42], CIU: [40.00, 3.84], ALC: [39.84, 3.13] };
  // trayectos marítimos (km ◇): conexión de cada isla con la península y entre islas
  UB.MAR = { menorca: { BCN: 240, PMI: 75 }, mallorca: { BCN: 210, VLC: 260, menorca: 75, ibiza: 140 }, ibiza: { VLC: 175, BCN: 290, mallorca: 140 }, canarias: { CAD: 1300 } };
  UB.PUERTO_PEN = { menorca: 'BCN', mallorca: 'BCN', ibiza: 'VLC', canarias: 'CAD' };

  const R = 6371.0088, rad = Math.PI / 180;
  UB.orto = (a, b) => { const dLa = (b.lat - a.lat) * rad, dLo = (b.lon - a.lon) * rad, s = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(s)); };
  UB.region = (p) => (UB.REGIONES.find(r => p.lat >= r.lat[0] && p.lat <= r.lat[1] && p.lon >= r.lon[0] && p.lon <= r.lon[1]) || { id: 'peninsula' }).id;
  UB.TORTUOSIDAD = 1.25;
  const carretera = (a, b) => UB.orto(a, b) * UB.TORTUOSIDAD;
  const P_ = (k) => ({ lat: UB.PUERTOS[k][0], lon: UB.PUERTOS[k][1] });
  const puertoIsla = (reg) => P_((UB.REGIONES.find(r => r.id === reg) || {}).puerto);
  /* ruta origen → destino: { km carretera, mar km, tramos } */
  UB.ruta = function (o, dst) {
    const ro = UB.region(o), rd = UB.region(dst);
    if (ro === rd) { const km = carretera(o, dst); return { carretera: km, mar: 0, total: km, tramos: [`carretera ${Math.round(km)} km`] }; }
    if (ro === 'peninsula' || rd === 'peninsula') {
      const isla = ro === 'peninsula' ? rd : ro, pen = ro === 'peninsula' ? o : dst, ext = ro === 'peninsula' ? dst : o;
      const pp = P_(UB.PUERTO_PEN[isla]), mar = UB.MAR[isla][UB.PUERTO_PEN[isla]];
      const k1 = carretera(pen, pp), k2 = carretera(puertoIsla(isla), ext);
      return { carretera: k1 + k2, mar, total: k1 + k2 + mar, tramos: [`carretera ${Math.round(k1)} km`, `barco ${mar} km (${UB.PUERTO_PEN[isla]})`, `carretera ${Math.round(k2)} km`] };
    }
    // isla ↔ isla (por Mallorca si no hay enlace directo)
    const directo = UB.MAR[ro] && UB.MAR[ro][rd];
    if (directo) { const k1 = carretera(o, puertoIsla(ro)), k2 = carretera(puertoIsla(rd), dst); return { carretera: k1 + k2, mar: directo, total: k1 + k2 + directo, tramos: [`carretera ${Math.round(k1)} km`, `barco ${directo} km`, `carretera ${Math.round(k2)} km`] }; }
    const a = UB.ruta(o, { lat: UB.PUERTOS.BCN[0], lon: UB.PUERTOS.BCN[1] }), b = UB.ruta({ lat: UB.PUERTOS.BCN[0], lon: UB.PUERTOS.BCN[1] }, dst);
    return { carretera: a.carretera + b.carretera, mar: a.mar + b.mar, total: a.total + b.total, tramos: a.tramos.concat(b.tramos) };
  };
  UB.suministro = function (sitio) {
    const rutas = {}; Object.entries(UB.ORIGENES).forEach(([k, o]) => rutas[k] = UB.ruta(o, sitio));
    const islab = UB.ORIGEN_ISLAB.slice().sort((a, b) => rutas[a].total - rutas[b].total)[0];
    return { rutas, islab, resto: 'PP' };
  };

  // ---------- UTM (ETRS89 ≈ WGS84, elipsoide GRS80) → geográficas ----------
  UB.utmALatLon = function (E, N, huso) {
    const a = 6378137, f = 1 / 298.257222101, k0 = 0.9996, e2 = f * (2 - f), ep2 = e2 / (1 - e2);
    const x = E - 500000, y = N, M = y / k0, mu = M / (a * (1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256));
    const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
    const p1 = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) + (151 * e1 ** 3 / 96) * Math.sin(6 * mu) + (1097 * e1 ** 4 / 512) * Math.sin(8 * mu);
    const C1 = ep2 * Math.cos(p1) ** 2, T1 = Math.tan(p1) ** 2, N1 = a / Math.sqrt(1 - e2 * Math.sin(p1) ** 2), R1 = a * (1 - e2) / (1 - e2 * Math.sin(p1) ** 2) ** 1.5, D = x / (N1 * k0);
    const lat = p1 - (N1 * Math.tan(p1) / R1) * (D ** 2 / 2 - (5 + 3 * T1 + 10 * C1 - 4 * C1 ** 2 - 9 * ep2) * D ** 4 / 24 + (61 + 90 * T1 + 298 * C1 + 45 * T1 ** 2 - 252 * ep2 - 3 * C1 ** 2) * D ** 6 / 720);
    const lon = (D - (1 + 2 * T1 + C1) * D ** 3 / 6 + (5 - 2 * C1 + 28 * T1 - 3 * C1 ** 2 + 8 * ep2 + 24 * T1 ** 2) * D ** 5 / 120) / Math.cos(p1);
    return { lat: lat / rad, lon: (huso * 6 - 183) + lon / rad };
  };

  // ---------- referencia catastral ----------
  const FILAS = 'ABCDEFGHJKLMNPQRSTUV';
  UB.PROVINCIAS = { // código INE → capital (lat, lon) ◇
    '02': ['Albacete', 38.99, -1.86], '03': ['Alicante', 38.35, -0.48], '04': ['Almería', 36.84, -2.46], '05': ['Ávila', 40.66, -4.70], '06': ['Badajoz', 38.88, -6.97],
    '07': ['Illes Balears', 39.57, 2.65], '08': ['Barcelona', 41.39, 2.17], '09': ['Burgos', 42.34, -3.70], '10': ['Cáceres', 39.47, -6.37], '11': ['Cádiz', 36.53, -6.29],
    '12': ['Castellón', 39.99, -0.05], '13': ['Ciudad Real', 38.99, -3.93], '14': ['Córdoba', 37.89, -4.78], '15': ['A Coruña', 43.36, -8.41], '16': ['Cuenca', 40.07, -2.14],
    '17': ['Girona', 41.98, 2.82], '18': ['Granada', 37.18, -3.60], '19': ['Guadalajara', 40.63, -3.17], '21': ['Huelva', 37.26, -6.94], '22': ['Huesca', 42.14, -0.41],
    '23': ['Jaén', 37.78, -3.79], '24': ['León', 42.60, -5.57], '25': ['Lleida', 41.62, 0.62], '26': ['La Rioja', 42.47, -2.45], '27': ['Lugo', 43.01, -7.56],
    '28': ['Madrid', 40.42, -3.70], '29': ['Málaga', 36.72, -4.42], '30': ['Murcia', 37.99, -1.13], '32': ['Ourense', 42.34, -7.86], '33': ['Asturias', 43.36, -5.85],
    '34': ['Palencia', 42.01, -4.53], '35': ['Las Palmas', 28.12, -15.43], '36': ['Pontevedra', 42.43, -8.64], '37': ['Salamanca', 40.97, -5.66], '38': ['Santa Cruz de Tenerife', 28.46, -16.25],
    '39': ['Cantabria', 43.46, -3.80], '40': ['Segovia', 40.95, -4.12], '41': ['Sevilla', 37.39, -5.98], '42': ['Soria', 41.76, -2.46], '43': ['Tarragona', 41.12, 1.25],
    '44': ['Teruel', 40.34, -1.11], '45': ['Toledo', 39.86, -4.02], '46': ['Valencia', 39.47, -0.38], '47': ['Valladolid', 41.65, -4.72], '49': ['Zamora', 41.50, -5.75],
    '50': ['Zaragoza', 41.65, -0.88], '51': ['Ceuta', 35.89, -5.32], '52': ['Melilla', 35.29, -2.94]
  };
  UB.leerRC = function (txt) {
    const rc = String(txt || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
    if (rc.length < 14) return { ok: false, error: 'La referencia catastral tiene 14 o 20 caracteres.' };
    if (/^\d{7}[A-Z]{2}\d{4}[A-Z]/.test(rc)) {
      const col = rc[7], fila = rc[8], dg = rc.slice(9, 13).split('').map(Number);
      const huso = 'ABCDEFGH'.includes(col) ? 31 : 'JKLMNPQR'.includes(col) ? 29 : 'STUVWXYZ'.includes(col) ? 30 : null;
      if (!huso) return { ok: false, error: 'Letra de cuadrícula no válida.' };
      const setCol = huso === 31 ? 'ABCDEFGH' : huso === 29 ? 'JKLMNPQR' : 'STUVWXYZ';
      const E = (setCol.indexOf(col) + 1) * 100000 + (dg[0] * 10 + dg[2]) * 1000 + 500;
      const opciones = (huso === 31 ? [31, 28] : [huso]).map(h => {
        const idx = FILAS.indexOf(fila), n100 = h % 2 ? idx : (idx - 5 + 20) % 20;
        let N = n100 * 100000 + (dg[1] * 10 + dg[3]) * 1000 + 500; while (N < 3.0e6) N += 2.0e6;
        return { h, N, ok: h === 28 ? N < 3.4e6 : N > 4.0e6 && N < 4.9e6 };
      }).filter(o => o.ok);
      if (!opciones.length) return { ok: false, error: 'La hoja no cae en España.' };
      const { h, N } = opciones[0], g = UB.utmALatLon(E, N, h);
      return { ok: true, tipo: 'urbana', rc: rc.slice(0, 14), huso: h, E, N, lat: g.lat, lon: g.lon, precision: 700, metodo: `hoja ${rc.slice(7, 14)} → cuadrícula UTM 1 km (huso ${h})` };
    }
    if (/^\d{5}[A-Z]\d{8}/.test(rc)) {
      const prov = rc.slice(0, 2), p = UB.PROVINCIAS[prov];
      if (!p) return { ok: false, error: ['01', '20', '31', '48'].includes(prov) ? 'Provincia foral: su catastro es propio y no sigue este formato.' : 'Código de provincia desconocido.' };
      return { ok: true, tipo: 'rústica', rc: rc.slice(0, 14), lat: p[1], lon: p[2], precision: 60000, provincia: p[0], municipio: rc.slice(2, 5), poligono: +rc.slice(6, 9), parcela: +rc.slice(9, 14), metodo: `provincia ${p[0]} (centroide aproximado: la RC rústica no lleva coordenadas)` };
    }
    return { ok: false, error: 'Formato no reconocido (urbana: 7 dígitos + 2 letras + 4 dígitos + letra; rústica: 5 dígitos + letra + 8 dígitos).' };
  };
  // entrada libre: RC, «lat, lon» o «huso E N»
  UB.leer = function (txt) {
    const t = String(txt || '').trim();
    const ll = t.match(/^(-?\d+(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d+(?:[.,]\d+)?)$/);
    if (ll) { const lat = +ll[1].replace(',', '.'), lon = +ll[2].replace(',', '.'); if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return { ok: true, tipo: 'coordenadas', lat, lon, precision: 10, metodo: 'coordenadas introducidas' }; }
    const utm = t.match(/^(2[89]|3[01])\s+(\d{6}(?:[.,]\d+)?)\s+(\d{7}(?:[.,]\d+)?)$/);
    if (utm) { const g = UB.utmALatLon(+utm[2].replace(',', '.'), +utm[3].replace(',', '.'), +utm[1]); return { ok: true, tipo: 'UTM', lat: g.lat, lon: g.lon, precision: 5, metodo: `UTM huso ${utm[1]}` }; }
    return UB.leerRC(t);
  };
  UB.CIUDADES_CLIMA = { malaga: [36.72, -4.42], sevilla: [37.39, -5.98], valencia: [39.47, -0.38], menorca: [40.00, 3.84], barcelona: [41.39, 2.17], bilbao: [43.26, -2.93], madrid: [40.42, -3.70], burgos: [42.34, -3.70] };
  UB.climaCercano = (p) => Object.entries(UB.CIUDADES_CLIMA).map(([k, c]) => ({ k, km: UB.orto(p, { lat: c[0], lon: c[1] }) })).sort((a, b) => a.km - b.km)[0];
  UB.sitioPorDefecto = (d) => { const c = UB.CIUDADES_CLIMA[d.clima] || UB.CIUDADES_CLIMA.madrid; return { lat: c[0], lon: c[1], tipo: 'clima', metodo: 'ciudad del clima de cálculo (sin parcela)' }; };

  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
