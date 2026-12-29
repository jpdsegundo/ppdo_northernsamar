import L from 'leaflet';
import { area } from '@turf/area';
import { centerOfMass } from '@turf/center-of-mass';
import { featureCollection } from '@turf/helpers';
import { intersect } from '@turf/intersect';
import { pointOnFeature } from '@turf/point-on-feature';
import { loadJson } from '@/lib/api';
import { saveFile } from '@/lib/download';
import { esc } from '@/lib/text';
import { addRoads } from './road-network';

/* Land use map engine. It draws into the markup rendered by components/embed/LandUsePage.jsx. */
export async function startLandUseMap() {
  // boundary and summary files, loaded before the map starts
  const [DATA_MUN, DATA_PROVB, DATA_BGY, DATA_SUM] = await Promise.all([
    loadJson('/data/shared/municipalities.json'),
    loadJson('/data/shared/province.json'),
    loadJson('/data/lum/bgy.json'),
    loadJson('/data/lum/elum-summary.json'),
  ]);
  const $ = (id) => document.getElementById(id);
  const fmt = (n, d = 2) =>
    Number(n).toLocaleString('en-PH', { minimumFractionDigits: d, maximumFractionDigits: d });

  /* ---------- Land use classes (HLURB/DHSUD CLUP guidebook codes) ---------- */
  let CATS = [
    ['PTF', 'Protection Forest', '#1f5e2c', 'Protection'],
    ['PTW', 'Protection Water', '#2f8fc9', 'Protection'],
    ['PDF', 'Production Forest', '#55a23f', 'Production'],
    ['PDA', 'Production Agriculture', '#c3e37f', 'Production'],
    ['PDW', 'Production Water', '#86d6e8', 'Production'],
    ['AGI', 'Agri-Industrial', '#c99be0', 'Production'],
    ['ML', 'Mineral Land', '#8d5a2b', 'Production'],
    ['R', 'Residential', '#f5e04a', 'Settlements'],
    ['SH', 'Socialized Housing', '#f0a81c', 'Settlements'],
    ['IS', 'Informal Settlements', '#bf8f1f', 'Settlements'],
    ['C', 'Commercial', '#e2332f', 'Built-up and services'],
    ['IND', 'Industrial', '#7b2c9e', 'Built-up and services'],
    ['INT', 'Institutional', '#1f5fd1', 'Built-up and services'],
    ['UTS', 'Infrastructure/Utilities, Transportation and Services', '#7d7d7d', 'Built-up and services'],
    ['T', 'Tourism', '#ff6fae', 'Built-up and services'],
    ['PR', 'Parks and Recreation', '#3dc35a', 'Built-up and services'],
    ['CM', 'Cemetery', '#6f6f2a', 'Built-up and services'],
  ].map(([c, n, col, g]) => ({ c, n, col, g, subs: [] }));
  let OTHER = { c: 'OTH', n: 'Other / unclassified', col: '#bdbdbd', g: 'Other', subs: [] };
  let CBY = new Map(CATS.map((c) => [c.n.toLowerCase(), c]));
  /* SAFDZ zones (DA–BSWM, RA 8435) */
  const SAFDZ_CATS = [
    ['1', 'Strategic Crop Sub-Development Zone', '#e9c932', 'Strategic zones'],
    ['2', 'Strategic Livestock Sub-Development Zone', '#e07b39', 'Strategic zones'],
    ['3', 'Strategic Fishery Sub-Development Zone', '#2f7fd0', 'Strategic zones'],
    ['8', 'Remaining NPAAAD', '#b5d98b', 'Other protected agricultural land'],
    ['9', 'Agro-Forestry Zone', '#6aa84f', 'Forest and agroforestry'],
    [
      '10',
      'Forest/Watershed areas (critical watersheds including mangroves)',
      '#1d5c31',
      'Forest and agroforestry',
    ],
    ['BU', 'Built-up areas (urban land, airport, roads and bridges)', '#d6363b', 'Non-agricultural'],
    ['WB', 'Waterways', '#7ccbe8', 'Non-agricultural'],
    ['O', 'Quarry, mine pit, barren land, rock land, river wash, landfill', '#a08b77', 'Non-agricultural'],
  ].map(([c, n, col, g]) => ({ c, n, col, g, subs: [] }));
  /* NPAAAD categories (DA AO 20 s. 1992 / RA 8435) */
  const NPAAAD_CATS = [
    ['A', 'Irrigated lands', '#13a89e', 'Protected agricultural areas'],
    ['C', 'Alluvial plain lands, not irrigated', '#93c83e', 'Protected agricultural areas'],
    ['D', 'Agro-industrial croplands', '#e8c22a', 'Protected agricultural areas'],
    ['E', 'Highlands 500 m and above', '#9b6ad0', 'Protected agricultural areas'],
    ['F', 'Ecologically fragile agricultural lands', '#c9783a', 'Protected agricultural areas'],
    ['G', 'Fishery areas', '#2f7fd0', 'Protected agricultural areas'],
    ['H', 'Forest/watershed areas', '#1d5c31', 'Outside NPAAAD'],
    ['BU', 'Built-up areas', '#d6363b', 'Outside NPAAAD'],
    ['WB', 'Waterways', '#7ccbe8', 'Outside NPAAAD'],
    ['O', 'Quarry, barren land, river wash and others', '#a08b77', 'Outside NPAAAD'],
  ].map(([c, n, col, g]) => ({ c, n, col, g, subs: [] }));
  /* Land classification (DENR–NAMRIA, Art. XII Sec. 3 of the Constitution / PD 705) */
  const LC_CATS = [
    ['A&D', 'Alienable and Disposable', '#a9d18e', 'Alienable and disposable land'],
    ['TL', 'Timberland', '#5e9e2e', 'Forest land'],
    ['NA', 'Non-Alienable / Unclassified', '#2e5a1c', 'Forest land'],
  ].map(([c, n, col, g]) => ({ c, n, col, g, subs: [] }));
  /* Economic zones: Catarman Existing Land Use 2025. Economic uses in strong colours, everything else muted for context */
  const ECO_CATS = [
    ['SEZ', 'Special Economic Zone', '#c2185b', 'Economic zones'],
    ['C', 'Commercial', '#e2332f', 'Economic zones'],
    ['IND', 'Industrial', '#7b2c9e', 'Economic zones'],
    ['AR', 'Airport Runway', '#37474f', 'Economic infrastructure'],
    ['RD', 'Roads', '#8a8a8a', 'Economic infrastructure'],
    ['DM', 'Dam', '#3f7cad', 'Economic infrastructure'],
    ['QY', 'Quarry', '#8d5a2b', 'Economic infrastructure'],
    ['LF', 'Landfill', '#6d4c41', 'Economic infrastructure'],
    ['R', 'Residential', '#efe3a0', 'Settlements and services'],
    ['INT', 'Institutional', '#a9bfe6', 'Settlements and services'],
    ['PR', 'Parks and Recreation', '#b7dfbf', 'Settlements and services'],
    ['CM', 'Cemetery', '#cfcfae', 'Settlements and services'],
    ['VL', 'Vacant Lot', '#e6dfd2', 'Settlements and services'],
    ['AG', 'Agricultural', '#e4efc6', 'Agriculture and natural areas'],
    ['FR', 'Forest', '#bcd5b0', 'Agriculture and natural areas'],
    ['MN', 'Mangrove', '#9fc5a5', 'Agriculture and natural areas'],
    ['RC', 'Rivers and Creeks', '#bfe0ee', 'Agriculture and natural areas'],
    ['RF', 'Reef System', '#a8d4e0', 'Agriculture and natural areas'],
    ['FL', 'Foreshore Land', '#e9e1c9', 'Agriculture and natural areas'],
  ].map(([c, n, col, g]) => ({ c, n, col, g, subs: [] }));
  const LCDESC = {
    'Alienable and Disposable':
      'Public land classified as no longer needed for forest purposes; it may be titled, leased or sold under the Public Land Act.',
    Timberland:
      'Forest land kept as public domain for forest production, watershed and protection; it cannot be titled.',
    'Non-Alienable / Unclassified':
      'Public forest land that has not been classified; by law it is treated as forest land and cannot be titled.',
  };
  const NDESC = {
    A: 'All irrigated lands/areas',
    B: 'Irrigable lands covered by irrigation projects with firm funding commitments',
    C: 'All alluvial plain lands highly suitable for agriculture, not irrigated',
    D: 'Agro-industrial croplands or lands presently planted to industrial crops that support existing agricultural infrastructure and agro-based enterprises',
    E: 'Highlands or areas at an elevation of 500 m or above highly suitable for semi-temperate and high-value crops',
    F: 'Agricultural lands that are ecologically fragile, whose conversion would seriously degrade the environment, including mangrove areas and fish sanctuaries',
    G: 'All fishery areas as defined by the Fisheries Code of 1998',
    H: 'Forest/watershed areas (critical watersheds including mangroves)',
    BU: 'Built-up areas (urban land, airport, roads and bridges)',
    WB: 'Waterways',
    Others: 'Quarry, mine pit, barren land, rock land, river wash, beach sand, sand dunes, landfill',
  };
  const catOf = (m) =>
    CBY.get(
      String(m || '')
        .trim()
        .toLowerCase(),
    ) || OTHER;
  let SUM = DATA_SUM; // [main, sub, count, ha]
  function addSub(cat, s) {
    if (!cat.subs.includes(s)) {
      cat.subs.push(s);
      cat.subs.sort();
    }
  }
  SUM.forEach(([m, s]) => addSub(catOf(m), s));

  function shade(hex, i, n) {
    // detailed mode: spread sub-classes around the main colour
    if (n < 2) return hex;
    const r = parseInt(hex.slice(1, 3), 16) / 255,
      g = parseInt(hex.slice(3, 5), 16) / 255,
      b = parseInt(hex.slice(5, 7), 16) / 255;
    const mx = Math.max(r, g, b),
      mn = Math.min(r, g, b);
    let h = 0,
      s = 0,
      l = (mx + mn) / 2;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    const L = Math.min(0.82, Math.max(0.22, l + (-0.22 + (0.44 * i) / (n - 1))));
    return `hsl(${Math.round(h + (i - (n - 1) / 2) * 6)} ${Math.round(s * 100)}% ${Math.round(L * 100)}%)`;
  }
  let MODE = 'main';
  function colorOf(m, s) {
    const c = catOf(m);
    if (MODE === 'main') return c.col;
    const i = c.subs.indexOf(s);
    return shade(c.col, Math.max(0, i), c.subs.length);
  }

  /* ---------- Filter state ---------- */
  let ON = new Set(); // "main|sub" keys switched on
  const key = (m, s) => catOf(m).n + '|' + s;
  function allKeys() {
    const k = [];
    [...CATS, OTHER].forEach((c) => c.subs.forEach((s) => k.push(c.n + '|' + s)));
    return k;
  }
  allKeys().forEach((k) => ON.add(k));

  /* ---------- Boundaries ---------- */
  const MUN = DATA_MUN,
    BGY = DATA_BGY;
  function bboxOf(g) {
    let a = [1e9, 1e9, -1e9, -1e9];
    const w = (c) => {
      if (typeof c[0] === 'number') {
        if (c[0] < a[0]) a[0] = c[0];
        if (c[1] < a[1]) a[1] = c[1];
        if (c[0] > a[2]) a[2] = c[0];
        if (c[1] > a[3]) a[3] = c[1];
      } else c.forEach(w);
    };
    w(g.coordinates);
    return a;
  }
  function inRing(x, y, r) {
    let ins = false;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const xi = r[i][0],
        yi = r[i][1],
        xj = r[j][0],
        yj = r[j][1];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function inPoly(x, y, g) {
    const P = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    for (const p of P) {
      if (inRing(x, y, p[0])) {
        let h = false;
        for (let k = 1; k < p.length; k++)
          if (inRing(x, y, p[k])) {
            h = true;
            break;
          }
        if (!h) return true;
      }
    }
    return false;
  }
  const MUNNAME = new Map(MUN.features.map((f) => [f.properties.m, f.properties.n]));
  BGY.features.forEach((f) => (f.bb = bboxOf(f.geometry)));
  MUN.features.forEach((f) => (f.bb = bboxOf(f.geometry)));
  function bgyAt(x, y) {
    for (const f of BGY.features) {
      const b = f.bb;
      if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && inPoly(x, y, f.geometry)) return f;
    }
    return null;
  }

  /* ---------- Map ---------- */
  const map = L.map('map', { preferCanvas: true, zoomSnap: 0.5, attributionControl: true });
  const canvas = L.canvas({ padding: 0.5, tolerance: 4 });
  const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  });
  const hot = L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors, Humanitarian OSM Team',
  });
  const sat = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { maxZoom: 19, attribution: 'Imagery © Esri, Maxar, Earthstar Geographics' },
  ).addTo(map);
  map.createPane('mask').style.zIndex = 420;
  map.createPane('lines').style.zIndex = 430;
  map.createPane('labels').style.zIndex = 640;
  ['mask', 'lines', 'labels'].forEach((n) => (map.getPane(n).style.pointerEvents = 'none'));
  // OpenStreetMap standard land colour, under the tiles: real tiles cover it once they load
  map.createPane('land').style.zIndex = 150;
  map.getPane('land').style.pointerEvents = 'none';
  L.geoJSON(MUN, {
    renderer: L.canvas({ pane: 'land', padding: 0.5 }),
    pane: 'land',
    interactive: false,
    style: { stroke: false, fillColor: '#f2efe9', fillOpacity: 1 },
  }).addTo(map);
  const lineR = L.canvas({ pane: 'lines' });
  const bgyL = L.geoJSON(BGY, {
    renderer: lineR,
    interactive: false,
    style: { color: '#0F2140', weight: 0.7, opacity: 0.6, fill: false },
  }).addTo(map);
  const munS = (color, weight) =>
    L.geoJSON(MUN, { renderer: lineR, interactive: false, style: { color, weight, fill: false } });
  const provS = (color, weight) =>
    L.geoJSON(DATA_PROVB, { renderer: lineR, interactive: false, style: { color, weight, fill: false } });
  const provL = L.layerGroup([provS('#EEF3FA', 6), provS('#0F2140', 3.6)]).addTo(map);
  const munL = L.layerGroup([munS('#EEF3FA', 3.4), munS('#0F2140', 1.6)]).addTo(map);
  const labL = L.layerGroup(
    MUN.features.map((f) => {
      const c = centerOfMass(f).geometry.coordinates;
      return L.tooltip({ permanent: true, direction: 'center', className: 'mlab', pane: 'labels' })
        .setLatLng([
          c[1] + ({ Pambujan: 0.03, Rosario: -0.035, 'San Jose': 0.012 }[f.properties.n] || 0),
          c[0],
        ])
        .setContent(esc(f.properties.n));
    }),
  ).addTo(map);
  const elumL = L.geoJSON(null, {
    renderer: canvas,
    style: (f) => {
      const c = colorOf(f.properties.M, f.properties.S);
      return { color: c, weight: 0.4, opacity: 0.95, fillColor: c, fillOpacity: 0.85 };
    },
  }).addTo(map);
  const selC = L.geoJSON(null, {
    renderer: lineR,
    interactive: false,
    style: { color: '#0F2140', weight: 7, fill: false },
  }).addTo(map);
  const selL = L.geoJSON(null, {
    renderer: lineR,
    interactive: false,
    style: { color: '#E8B04B', weight: 3.5, fill: false },
  }).addTo(map);
  let maskL = null;
  /* PPDO road network (LRNDP 2025), shared with the hazard map; under the outside-area mask */
  const RN = addRoads(map, { pane: 'roads', z: 415, url: '/data/shared/roads.json' });
  L.control
    .layers(
      { OpenStreetMap: osm, 'OSM Humanitarian': hot, 'Satellite (Esri)': sat },
      {
        [RN.label]: RN.layer,
        'Provincial boundary': provL,
        'Municipal boundaries': munL,
        'Barangay boundaries': bgyL,
        'Municipality names': labL,
      },
      { position: 'topright' },
    )
    .addTo(map);
  L.control.scale({ imperial: false }).addTo(map);
  const PROV = L.geoJSON(MUN).getBounds();
  map.fitBounds(PROV);
  const showLabels = () => {
    const z = map.getZoom();
    z >= 13 || z < 8.75 ? map.removeLayer(labL) : map.hasLayer(labL) || map.addLayer(labL);
  };
  map.on('zoomend', showLabels);
  showLabels();

  map.on('mousemove', (e) => {
    const f = bgyAt(e.latlng.lng, e.latlng.lat);
    $('cursor').textContent =
      (f ? `Brgy. ${f.properties.n}, ${MUNNAME.get(f.properties.m)}  ·  ` : '') +
      `${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`;
  });
  elumL.on('click', (e) => {
    const p = e.layer.feature.properties,
      b = bgyAt(e.latlng.lng, e.latlng.lat),
      c = catOf(p.M),
      L1 = DS[CUR].l1,
      L2 = DS[CUR].l2;
    L.popup()
      .setLatLng(e.latlng)
      .setContent(
        `<div class="pop"><b>${esc(p.D || p.S)}</b><table>
 <tr><td>${L1}</td><td>${esc(c.n)} (${esc(c.c)})</td></tr><tr><td>${L2}</td><td>${esc(p.S)}</td></tr>
 <tr><td>Area</td><td>${fmt(p.A, 4)} ha${p.clip ? ' (part in this area)' : ''}</td></tr>${CUR === 'landclass' && LCDESC[c.n] ? `<tr><td>Meaning</td><td>${esc(LCDESC[c.n])}</td></tr>` : ''}
 <tr><td>Location</td><td>${b ? `Brgy. ${esc(b.properties.n)}, ${esc(MUNNAME.get(b.properties.m))}` : 'outside the barangay boundaries'}</td></tr></table></div>`,
      )
      .openOn(map);
  });

  /* ---------- Legend ---------- */
  function drawLegend() {
    const G = new Map(),
      add = (g, h) => {
        if (!G.has(g)) G.set(g, []);
        G.get(g).push(h);
      },
      dot = (col, n) =>
        `<div class="li"><span class="sw" style="background:${col}"></span><span>${esc(n).replace(/\//g, '/<wbr>')}</span></div>`;
    for (const c of CATS) {
      if (MODE === 'main') add(c.g, dot(c.col, c.n));
      else c.subs.forEach((s, i) => add(c.g, dot(shade(c.col, i, c.subs.length), s)));
    }
    ['Provincial boundary', 'Municipal boundary', 'Barangay boundary', 'Selected area'].forEach((n, i) =>
      add('Boundaries', `<div class="li"><span class="ln ${['p', '', 'b', 's'][i]}"></span>${n}</div>`),
    );
    $('legend').innerHTML = [...G]
      .map(
        ([g, a]) =>
          `<div class="lg" style="--n:${Math.ceil(a.length / 5)};--r:${Math.ceil(a.length / Math.ceil(a.length / 5))}"><h3>${esc(g)}</h3><div>${a.join('')}</div></div>`,
      )
      .join('');
  }
  drawLegend();

  /* ---------- Land use data ---------- */
  let F = []; // {g,M,S,D,A,bb,cx,cy}
  let SCOPE = null; // null = province; else boundary feature
  let CLIP = null; // clipped features for scope

  function toFeature(f, extra) {
    return { type: 'Feature', properties: { M: f.M, S: f.S, D: f.D, A: f.A, ...extra }, geometry: f.g };
  }
  function render() {
    elumL.clearLayers();
    const src = SCOPE ? CLIP : F;
    if (!src) return;
    const arr = [];
    for (const f of src) if (ON.has(key(f.M, f.S))) arr.push(toFeature(f, f.clip ? { clip: 1 } : {}));
    elumL.addData({ type: 'FeatureCollection', features: arr });
  }

  /* ---------- Category filter ---------- */
  function drawCats() {
    const ks = allKeys(),
      on = ks.filter((k) => ON.has(k)).length;
    $('allSel').value = on === ks.length ? 'all' : on ? 'some' : 'none';
    const area = new Map();
    SUMSRC().forEach(([m, s, , ha]) => {
      const k = key(m, s);
      area.set(k, (area.get(k) || 0) + ha);
    });
    $('cats').innerHTML = [...CATS, OTHER]
      .filter((c) => c.subs.length)
      .map((c, ci) => {
        const tot = c.subs.reduce((a, s) => a + (area.get(c.n + '|' + s) || 0), 0);
        const on = c.subs.filter((s) => ON.has(c.n + '|' + s)).length;
        return `<details class="cat"><summary><input type="checkbox" data-c="${ci}" ${on === c.subs.length ? 'checked' : ''} aria-label="${esc(c.n)}"><span class="nm">${esc(c.n)}</span><span class="ha">${fmt(tot, 0)} ha</span></summary>
    <div class="subs">${c.subs.map((s) => `<label><input type="checkbox" data-k="${esc(c.n + '|' + s)}" ${ON.has(c.n + '|' + s) ? 'checked' : ''}>${esc(s)}<span class="ha">${fmt(area.get(c.n + '|' + s) || 0, 1)} ha</span></label>`).join('')}</div></details>`;
      })
      .join('');
    $('cats')
      .querySelectorAll('input[data-c]')
      .forEach((i) => {
        const c = [...CATS, OTHER].filter((c) => c.subs.length)[+i.dataset.c],
          on = c.subs.filter((s) => ON.has(c.n + '|' + s)).length;
        i.indeterminate = on > 0 && on < c.subs.length;
      });
  }
  $('cats').addEventListener(
    'click',
    (e) => {
      if (e.target.matches('summary input')) e.stopPropagation();
    },
    true,
  );
  $('cats').addEventListener('change', (e) => {
    const t = e.target,
      cs = [...CATS, OTHER].filter((c) => c.subs.length);
    if (t.dataset.c !== undefined) {
      const c = cs[+t.dataset.c];
      c.subs.forEach((s) => (t.checked ? ON.add(c.n + '|' + s) : ON.delete(c.n + '|' + s)));
    } else if (t.dataset.k) {
      t.checked ? ON.add(t.dataset.k) : ON.delete(t.dataset.k);
    }
    const open = [...$('cats').querySelectorAll('details')].map((d) => d.open);
    drawCats();
    $('cats')
      .querySelectorAll('details')
      .forEach((d, i) => (d.open = open[i]));
    render();
    drawStats();
  });
  $('allSel').onchange = () => {
    const v = $('allSel').value;
    if (v === 'some') return;
    v === 'all' ? allKeys().forEach((k) => ON.add(k)) : ON.clear();
    drawCats();
    render();
    drawStats();
  };

  /* ---------- Area statistics ---------- */
  function SUMSRC() {
    // rows [main, sub, count, ha] for the current scope
    if (SCOPE && CLIP) {
      const m = new Map();
      CLIP.forEach((f) => {
        const k = f.M + '|' + f.S,
          r = m.get(k) || [f.M, f.S, 0, 0];
        r[2]++;
        r[3] += f.A;
        m.set(k, r);
      });
      return [...m.values()];
    }
    if (F.length) {
      const m = new Map();
      F.forEach((f) => {
        const k = f.M + '|' + f.S,
          r = m.get(k) || [f.M, f.S, 0, 0];
        r[2]++;
        r[3] += f.A;
        m.set(k, r);
      });
      return [...m.values()];
    }
    return SUM;
  }
  function drawStats() {
    const rows = SUMSRC(),
      by = new Map();
    rows.forEach(([m, s, , ha]) => {
      const c = catOf(m),
        k = MODE === 'main' ? c.n : c.n + '|' + s;
      const r = by.get(k) || { c, s, ha: 0, on: false };
      r.ha += ha;
      if (ON.has(key(m, s))) r.on = true;
      by.set(k, r);
    });
    const list = [...by.values()].sort((a, b) => b.ha - a.ha),
      tot = list.reduce((a, r) => a + r.ha, 0),
      shown = list.filter((r) => r.on).reduce((a, r) => a + r.ha, 0),
      mx = list[0]?.ha || 1;
    $('total').textContent = fmt(tot, 2) + ' ha';
    $('statNote').textContent =
      (SCOPE && !CLIP ? 'Load the land use layer to see areas for this place. ' : '') +
      (shown < tot ? `${fmt(shown, 2)} ha in the categories switched on. ` : '') +
      (SCOPE && CLIP
        ? 'Polygons clipped to the boundary of this place.'
        : F.length
          ? 'Sum of polygon areas in the loaded layer.'
          : 'Province totals from the ELUM attribute table.');
    $('stats').innerHTML =
      SCOPE && !CLIP
        ? ''
        : list
            .map((r) => {
              const col = MODE === 'main' ? r.c.col : colorOf(r.c.n, r.s),
                nm = MODE === 'main' ? r.c.n : r.s;
              return `<div class="st${r.on ? '' : ' off'}"><span>${esc(nm)}</span><span>${fmt(r.ha, 2)} ha · ${((100 * r.ha) / tot).toFixed(1)}%</span><div class="b"><i style="width:${((100 * r.ha) / mx).toFixed(2)}%;background:${col}"></i></div></div>`;
            })
            .join('');
    $('stats').scrollTop = 0;
    fitStats();
  }

  // Area list: the 8 largest classes show, the rest scroll
  function fitStats() {
    const e = $('stats'),
      n = e.children[8];
    e.style.maxHeight = '';
    if (n) e.style.maxHeight = n.offsetTop - e.children[0].offsetTop - 4 + 'px';
  }
  addEventListener('resize', fitStats);
  document.fonts?.ready.then(fitStats);

  /* ---------- Municipality / barangay selection ---------- */
  const munSorted = [...MUN.features].sort((a, b) => a.properties.n.localeCompare(b.properties.n));
  $('munSel').insertAdjacentHTML(
    'beforeend',
    munSorted.map((f) => `<option value="${f.properties.m}">${esc(f.properties.n)}</option>`).join(''),
  );
  function fillBgy(m) {
    const groups = m ? [munSorted.find((f) => f.properties.m == m)] : munSorted;
    $('bgySel').innerHTML =
      '<option value="">All barangays</option>' +
      groups
        .map(
          (g) =>
            `<optgroup label="${esc(g.properties.n)}">${BGY.features
              .filter((b) => b.properties.m === g.properties.m)
              .sort((a, b) => a.properties.n.localeCompare(b.properties.n))
              .map((b) => `<option value="${b.properties.b}">${esc(b.properties.n)}</option>`)
              .join('')}</optgroup>`,
        )
        .join('');
  }
  fillBgy('');
  $('munSel').onchange = () => {
    fillBgy($('munSel').value);
    const m = +$('munSel').value;
    setScope(m ? MUN.features.find((f) => f.properties.m === m) : null, 'mun');
  };
  $('bgySel').onchange = () => {
    const b = +$('bgySel').value;
    if (!b) {
      const m = +$('munSel').value;
      setScope(m ? MUN.features.find((f) => f.properties.m === m) : null, 'mun');
      return;
    }
    const f = BGY.features.find((x) => x.properties.b === b);
    if (!$('munSel').value) {
      $('munSel').value = f.properties.m;
      fillBgy(f.properties.m);
      $('bgySel').value = b;
    }
    setScope(f, 'bgy');
  };

  let scopeRun = 0;
  async function setScope(f, kind) {
    const run = ++scopeRun;
    SCOPE = f;
    CLIP = null;
    selL.clearLayers();
    selC.clearLayers();
    if (maskL) {
      map.removeLayer(maskL);
      maskL = null;
    }
    if (!f) {
      if (CUR === 'ecozone') {
        CLIP = null;
        SCOPE = null;
        $('scopeName').textContent = 'Catarman (whole dataset)';
        render();
        drawCats();
        drawStats();
        const b = ECD.reduce(
          (a, f) => [
            Math.min(a[0], f.bb[0]),
            Math.min(a[1], f.bb[1]),
            Math.max(a[2], f.bb[2]),
            Math.max(a[3], f.bb[3]),
          ],
          [180, 90, -180, -90],
        );
        map.fitBounds(
          [
            [b[1], b[0]],
            [b[3], b[2]],
          ],
          { padding: [30, 30] },
        );
        return;
      }
      $('scopeName').textContent = 'Northern Samar';
      map.fitBounds(PROV);
      render();
      drawCats();
      drawStats();
      return;
    }
    const nm = kind === 'bgy' ? `Brgy. ${f.properties.n}, ${MUNNAME.get(f.properties.m)}` : f.properties.n;
    $('scopeName').textContent = nm;
    selC.addData(f);
    selL.addData(f);
    const holes = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map(
      (p) => p[0].map((c) => [c[1], c[0]]),
    );
    maskL = L.polygon(
      [
        [
          [-90, -360],
          [-90, 360],
          [90, 360],
          [90, -360],
        ],
        ...holes,
      ],
      { pane: 'mask', interactive: false, stroke: false, fillColor: '#0F2140', fillOpacity: 0.6 },
    ).addTo(map);
    map.fitBounds(L.geoJSON(f).getBounds(), { padding: [30, 30] });
    if (!F.length) {
      render();
      drawStats();
      return;
    }
    elumL.clearLayers();
    drawStats();
    const out = await clipTo(f, run);
    if (run !== scopeRun) return;
    CLIP = out;
    render();
    drawCats();
    drawStats();
  }

  async function clipTo(scope, run) {
    const sb = scope.bb,
      sg = scope.geometry,
      out = [];
    const cand = F.filter(
      (f) => f.bb[0] <= sb[2] && f.bb[2] >= sb[0] && f.bb[1] <= sb[3] && f.bb[3] >= sb[1],
    );
    showProg(true);
    let t = performance.now();
    for (let i = 0; i < cand.length; i++) {
      const f = cand[i];
      const within = f.bb[0] >= sb[0] && f.bb[2] <= sb[2] && f.bb[1] >= sb[1] && f.bb[3] <= sb[3];
      let state = 'cut';
      if (within) {
        // test a sample of vertices to see if it is wholly in or out
        const ring = f.g.type === 'Polygon' ? f.g.coordinates[0] : f.g.coordinates[0][0],
          step = Math.max(1, Math.floor(ring.length / 24));
        let ins = 0,
          n = 0;
        for (let k = 0; k < ring.length; k += step) {
          n++;
          if (inPoly(ring[k][0], ring[k][1], sg)) ins++;
        }
        const c = inPoly(f.cx, f.cy, sg);
        if (ins === n && c) state = 'in';
        else if (ins === 0 && !c) state = 'out';
      }
      if (state === 'in') out.push(f);
      else if (state === 'cut') {
        try {
          const r = intersect(featureCollection([{ type: 'Feature', properties: {}, geometry: f.g }, scope]));
          if (r) {
            const a = area(r) / 1e4;
            if (a > 1e-6) out.push({ ...f, g: r.geometry, A: a, clip: a < f.A * 0.999 });
          }
        } catch (e) {
          if (inPoly(f.cx, f.cy, sg)) out.push(f);
        }
      }
      if (performance.now() - t > 40) {
        prog(
          i / cand.length,
          `Clipping land use to ${scope.properties.n}… ${i.toLocaleString()} of ${cand.length.toLocaleString()} polygons`,
        );
        await new Promise((r) => setTimeout(r));
        t = performance.now();
        if (run !== scopeRun) {
          showProg(false);
          return out;
        }
      }
    }
    showProg(false);
    return out;
  }

  /* ---------- Land use map selector: ELUM, SAFDZ, NPAAAD ---------- */
  const DS = {
    elum: { t: 'Northern Samar Existing Land Use Map 2025', l1: 'Land use', l2: 'Sub-class' },
    safdz: { t: 'Northern Samar SAFDZ Map', l1: 'SAFDZ zone', l2: 'NPAAAD category', cats: SAFDZ_CATS },
    npaaad: { t: 'Northern Samar NPAAAD Map', l1: 'NPAAAD category', l2: 'SAFDZ zone', cats: NPAAAD_CATS },
    landclass: {
      t: 'Northern Samar Land Classification Map',
      l1: 'Land class',
      l2: 'Municipality',
      cats: LC_CATS,
    },
    ecozone: {
      t: 'Catarman Economic Zones Map · Existing Land Use 2025',
      l1: 'Land use',
      l2: 'Barangay',
      cats: ECO_CATS,
    },
  };
  let CUR = 'elum',
    SZ = null; // SZ: parsed SAFDZ/NPAAAD polygons shared by both views
  function park() {
    Object.assign(DS[CUR], { cats: CATS, other: OTHER, cby: CBY, F, SUM, ON, SEEN });
  }
  function unpark(n) {
    const d = DS[n];
    CATS = d.cats;
    OTHER = d.other;
    CBY = d.cby;
    F = d.F;
    SUM = d.SUM;
    ON = d.ON;
    SEEN = d.SEEN;
    CUR = n;
  }
  function prepSet(n, feats) {
    const d = DS[n];
    d.other = { c: '?', n: 'Unclassified', col: '#bdbdbd', g: 'Other', subs: [] };
    d.cby = new Map(d.cats.map((c) => [c.n.toLowerCase(), c]));
    const cOf = (m) => d.cby.get(String(m).toLowerCase()) || d.other;
    d.F = feats;
    feats.forEach((f) => {
      const c = cOf(f.M);
      if (!c.subs.includes(f.S)) {
        c.subs.push(f.S);
        c.subs.sort();
      }
    });
    const m = new Map();
    feats.forEach((f) => {
      const k = f.M + '|' + f.S,
        r = m.get(k) || [f.M, f.S, 0, 0];
      r[2]++;
      r[3] += f.A;
      m.set(k, r);
    });
    d.SUM = [...m.values()];
    d.ON = new Set();
    [...d.cats, d.other].forEach((c) => c.subs.forEach((s) => d.ON.add(c.n + '|' + s)));
    d.SEEN = new Set(d.ON);
  }
  async function loadSafdz() {
    if (SZ) return true;
    const note = $('dsNote');
    note.hidden = false;
    note.textContent = 'Downloading the SAFDZ / NPAAAD layer…';
    try {
      const r = await fetch('/data/lum/safdz.json');
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const rd = r.body.getReader(),
        parts = [];
      let n = 0;
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        parts.push(value);
        n += value.length;
        note.textContent = `Downloading the SAFDZ / NPAAAD layer… ${(n / 1048576).toFixed(1)} MB`;
      }
      const buf = new Uint8Array(n);
      let o = 0;
      for (const p of parts) {
        buf.set(p, o);
        o += p.length;
      }
      note.textContent = 'Preparing polygons…';
      await yieldUI();
      const j = JSON.parse(new TextDecoder().decode(buf));
      const dec = (a) => {
        const c = [];
        let x = 0,
          y = 0;
        for (let i = 0; i < a.length; i += 2) {
          x += a[i];
          y += a[i + 1];
          c.push([x / 1e6, y / 1e6]);
        }
        return c;
      };
      const cc = (c) => (c === 'Others' ? 'O' : c),
        nName = (c) => (NPAAAD_CATS.find((k) => k.c === cc(c)) || { n: 'Unclassified' }).n,
        zName = (c) => (SAFDZ_CATS.find((k) => k.c === cc(c)) || { n: 'Unclassified' }).n;
      const base = [];
      let t = performance.now();
      for (let i = 0; i < j.f.length; i++) {
        const [ni, zi, A, R] = j.f[i];
        const g = { type: 'Polygon', coordinates: R.map(dec) };
        const nc = j.n[ni],
          zc = j.z[zi],
          bb = bboxOf(g);
        let cx = (bb[0] + bb[2]) / 2,
          cy = (bb[1] + bb[3]) / 2;
        if (!inPoly(cx, cy, g)) {
          const q = g.coordinates[0][Math.floor(g.coordinates[0].length / 2)];
          cx = q[0];
          cy = q[1];
        }
        base.push({ g, A, bb, cx, cy, N: nName(nc), Z: zName(zc), D: NDESC[nc] || '' });
        if (performance.now() - t > 60) {
          note.textContent = `Preparing ${i.toLocaleString()} of ${j.f.length.toLocaleString()} polygons…`;
          await yieldUI();
          t = performance.now();
        }
      }
      SZ = base;
      prepSet(
        'safdz',
        base.map((b) => ({ ...b, M: b.Z, S: b.N })),
      );
      prepSet(
        'npaaad',
        base.map((b) => ({ ...b, M: b.N, S: b.Z })),
      );
      note.textContent = `${base.length.toLocaleString()} polygons, ${fmt(
        base.reduce((a, b) => a + b.A, 0),
        0,
      )} ha. Source: BSWM–ALMED NPAAAD/SAFDZ map.`;
      return true;
    } catch (e) {
      note.textContent = 'The SAFDZ / NPAAAD layer could not be loaded (' + e.message + ').';
      return false;
    }
  }
  let LCD = null;
  async function loadLandclass() {
    if (LCD) return true;
    const note = $('dsNote');
    note.hidden = false;
    note.textContent = 'Downloading the land classification layer…';
    try {
      const r = await fetch('/data/lum/landclass.json');
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      note.textContent = 'Preparing polygons…';
      await yieldUI();
      const dec = (a) => {
        const c = [];
        let x = 0,
          y = 0;
        for (let i = 0; i < a.length; i += 2) {
          x += a[i];
          y += a[i + 1];
          c.push([x / 1e6, y / 1e6]);
        }
        return c;
      };
      const nm = (k) =>
        ({ AnD: 'Alienable and Disposable', TL: 'Timberland', NA: 'Non-Alienable / Unclassified' })[k] ||
        'Unclassified';
      const out = [];
      for (const [ci, A, R] of j.f) {
        const g = { type: 'Polygon', coordinates: R.map(dec) },
          bb = bboxOf(g);
        let cx = (bb[0] + bb[2]) / 2,
          cy = (bb[1] + bb[3]) / 2;
        if (!inPoly(cx, cy, g)) {
          const q = g.coordinates[0][Math.floor(g.coordinates[0].length / 2)];
          cx = q[0];
          cy = q[1];
        }
        const M = nm(j.c[ci]),
          mun = MUN.features.find(
            (f) =>
              cx >= f.bb[0] && cx <= f.bb[2] && cy >= f.bb[1] && cy <= f.bb[3] && inPoly(cx, cy, f.geometry),
          );
        out.push({
          g,
          A,
          bb,
          cx,
          cy,
          M,
          S: mun ? mun.properties.n : 'Outside the municipal boundaries',
          D: M,
        });
      }
      LCD = out;
      prepSet('landclass', out);
      note.textContent = `${out.length.toLocaleString()} polygons, ${fmt(
        out.reduce((a, b) => a + b.A, 0),
        0,
      )} ha. Source: DENR–NAMRIA land classification, as filed with PPDO.`;
      return true;
    } catch (e) {
      note.textContent = 'The land classification layer could not be loaded (' + e.message + ').';
      return false;
    }
  }
  let ECD = null;
  async function loadEco() {
    if (ECD) return true;
    const note = $('dsNote');
    note.hidden = false;
    note.textContent = 'Downloading the Catarman economic zones layer…';
    try {
      const r = await fetch('/data/lum/ecozones.json');
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      note.textContent = 'Preparing polygons…';
      await yieldUI();
      const dec = (a) => {
        const c = [];
        let x = 0,
          y = 0;
        for (let i = 0; i < a.length; i += 2) {
          x += a[i];
          y += a[i + 1];
          c.push([x / 1e6, y / 1e6]);
        }
        return c;
      };
      const out = [];
      for (const [ci, bi, code, A, R] of j.f) {
        const g = { type: 'Polygon', coordinates: R.map(dec) },
          bb = bboxOf(g);
        let cx = (bb[0] + bb[2]) / 2,
          cy = (bb[1] + bb[3]) / 2;
        if (!inPoly(cx, cy, g)) {
          const q = g.coordinates[0][Math.floor(g.coordinates[0].length / 2)];
          cx = q[0];
          cy = q[1];
        }
        const M = j.c[ci];
        out.push({ g, A, bb, cx, cy, M, S: j.b[bi] || 'Unnamed barangay', D: code ? `${M} · ${code}` : M });
      }
      ECD = out;
      prepSet('ecozone', out);
      const ez = (n) => out.filter((f) => f.M === n).reduce((a, b) => a + b.A, 0);
      note.textContent = `Catarman only. Special Economic Zone ${fmt(ez('Special Economic Zone'), 1)} ha, commercial ${fmt(ez('Commercial'), 1)} ha, industrial ${fmt(ez('Industrial'), 1)} ha. Source: Catarman Existing Land Use shapefile, PPDO.`;
      return true;
    } catch (e) {
      note.textContent = 'The economic zones layer could not be loaded (' + e.message + ').';
      return false;
    }
  }
  async function switchMap(v) {
    const n = v === 'safdz' || v === 'npaaad' || v === 'landclass' || v === 'ecozone' ? v : 'elum';
    if ((n === 'safdz' || n === 'npaaad') && !(await loadSafdz())) {
      $('mapSel').value = CUR === 'elum' ? MODE : CUR;
      return;
    }
    if (n === 'landclass' && !(await loadLandclass())) {
      $('mapSel').value = CUR === 'elum' ? MODE : CUR;
      return;
    }
    if (n === 'ecozone' && !(await loadEco())) {
      $('mapSel').value = CUR === 'elum' ? MODE : CUR;
      return;
    }
    if (n === 'elum') $('dsNote').hidden = true;
    else $('dsNote').hidden = false;
    const prev = CUR;
    if (n !== CUR) {
      park();
      unpark(n);
    }
    if (!SCOPE && n !== 'ecozone') {
      $('scopeName').textContent = 'Northern Samar';
      if (prev === 'ecozone') map.fitBounds(PROV);
    }
    MODE = n === 'elum' ? v : 'main';
    $('title').textContent = DS[n].t;
    drawCats();
    drawLegend();
    // the economic zones layer covers Catarman only, and reaches past the provincial Catarman boundary:
    // with no area chosen, show the whole dataset unclipped and zoom to it
    if (n === 'ecozone' && !SCOPE) {
      render();
      drawStats();
      $('scopeName').textContent = 'Catarman (whole dataset)';
      const b = ECD.reduce(
        (a, f) => [
          Math.min(a[0], f.bb[0]),
          Math.min(a[1], f.bb[1]),
          Math.max(a[2], f.bb[2]),
          Math.max(a[3], f.bb[3]),
        ],
        [180, 90, -180, -90],
      );
      map.fitBounds(
        [
          [b[1], b[0]],
          [b[3], b[2]],
        ],
        { padding: [30, 30] },
      );
      return;
    }
    if (SCOPE) await setScope(SCOPE, SCOPE.properties.b ? 'bgy' : 'mun');
    else {
      render();
      drawStats();
    }
  }
  // Re-measure and re-fit when the legend or window changes the map's height
  let fitW = 0;
  new ResizeObserver(() => {
    clearTimeout(fitW);
    fitW = setTimeout(() => {
      map.invalidateSize({ pan: false });
      SCOPE ? map.fitBounds(L.geoJSON(SCOPE).getBounds(), { padding: [30, 30] }) : map.fitBounds(PROV);
    }, 120);
  }).observe($('map'));
  $('mapSel').onchange = () => switchMap($('mapSel').value);

  /* ---------- Loading the ELUM layer ---------- */
  function showProg(v) {
    $('prog').style.display = v ? 'flex' : 'none';
  }
  function prog(p, txt) {
    $('progBar').style.width = (100 * p).toFixed(1) + '%';
    $('progTxt').textContent = txt;
  }
  const yieldUI = () => new Promise((r) => setTimeout(r));

  function mk(geom, M, S, D, A) {
    M = String(M ?? '').trim();
    S = String(S ?? '').trim() || M;
    D = String(D ?? '').trim();
    if (!(A > 0)) A = area({ type: 'Feature', properties: {}, geometry: geom }) / 1e4;
    const bb = bboxOf(geom);
    let cx = (bb[0] + bb[2]) / 2,
      cy = (bb[1] + bb[3]) / 2;
    if (!inPoly(cx, cy, geom)) {
      try {
        const p = pointOnFeature({ type: 'Feature', properties: {}, geometry: geom }).geometry.coordinates;
        cx = p[0];
        cy = p[1];
      } catch (e) {}
    }
    return { g: geom, M, S, D, A, bb, cx, cy };
  }
  async function showLandUse(out) {
    if (CUR !== 'elum') {
      park();
      unpark('elum');
      MODE = 'main';
      $('mapSel').value = 'main';
      $('title').textContent = DS.elum.t;
      $('dsNote').hidden = true;
    }
    F = out;
    F.forEach((f) => addSub(catOf(f.M), f.S));
    allKeys().forEach((k) => {
      if (!SEEN.has(k)) {
        SEEN.add(k);
        ON.add(k);
      }
    });
    prog(0.97, 'Drawing map…');
    await yieldUI();
    $('load').classList.add('done');
    drawCats();
    drawLegend();
    if (SCOPE) await setScope(SCOPE, SCOPE.properties.b ? 'bgy' : 'mun');
    else {
      render();
      drawStats();
    }
    showProg(false);
  }
  let SEEN = new Set(allKeys());

  async function loadEmbedded() {
    showProg(true);
    prog(0.02, 'Downloading the 2025 Existing Land Use layer…');
    try {
      const r = await fetch('/data/lum/elum.json');
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const rd = r.body.getReader(),
        parts = [];
      let n = 0;
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        parts.push(value);
        n += value.length;
        prog(
          Math.min(0.55, 0.02 + (0.53 * n) / 11.8e6),
          `Downloading land use polygons… ${(n / 1048576).toFixed(1)} MB`,
        );
      }
      const buf = new Uint8Array(n);
      let o = 0;
      for (const p of parts) {
        buf.set(p, o);
        o += p.length;
      }
      prog(0.58, 'Reading polygons…');
      await yieldUI();
      const j = JSON.parse(new TextDecoder().decode(buf)),
        out = [];
      let t = performance.now();
      const dec = (a) => {
        const c = [];
        let x = 0,
          y = 0;
        for (let i = 0; i < a.length; i += 2) {
          x += a[i];
          y += a[i + 1];
          c.push([x / 1e6, y / 1e6]);
        }
        return c;
      };
      for (let i = 0; i < j.f.length; i++) {
        const [mi, si, D, A, P] = j.f[i];
        const PP = P.map((p) => p.map(dec));
        const geom =
          PP.length === 1
            ? { type: 'Polygon', coordinates: PP[0] }
            : { type: 'MultiPolygon', coordinates: PP };
        out.push(mk(geom, j.m[mi], j.s[si], D, A));
        if (performance.now() - t > 60) {
          prog(
            0.6 + (0.35 * i) / j.f.length,
            `Preparing ${i.toLocaleString()} of ${j.f.length.toLocaleString()} polygons…`,
          );
          await yieldUI();
          t = performance.now();
        }
      }
      await showLandUse(out);
    } catch (e) {
      prog(0, 'The land use layer could not be loaded. Please reload the page. (' + e.message + ')');
      console.error('Land use layer', e);
    }
  }
  loadEmbedded();

  drawCats();
  drawStats();
  /* ---------- Download Map as: JPEG / PNG image of the current view, or Shapefile of the shown polygons ---------- */
  (() => {
    const note = (t) => {
      const n = $('dlNote');
      if (!n) return;
      n.textContent = t || '';
      n.hidden = !t;
    };
    const slug = (s) =>
      String(s || '')
        .normalize('NFKD')
        .replace(/[^\w\s-]/g, '')
        .trim()
        .replace(/\s+/g, '_') || 'Northern_Samar';
    const scopeName = () => ($('scopeName') && $('scopeName').textContent) || 'Northern Samar';
    const mapName = () => {
      const o = $('mapSel') && $('mapSel').selectedOptions[0];
      return o ? o.textContent.trim() : DS[CUR].t;
    };
    async function saveMap(fn, blob) {
      await saveFile(fn, blob);
      note('Saved ' + fn + '.');
    }
    /* ----- image ----- */
    function legendItems() {
      const out = [];
      for (const c of CATS) {
        if (MODE === 'main') {
          if (c.subs.some((s) => ON.has(c.n + '|' + s))) out.push([c.col, c.n]);
        } else
          c.subs.forEach((s, i) => {
            if (ON.has(c.n + '|' + s)) out.push([shade(c.col, i, c.subs.length), s]);
          });
      }
      return out;
    }
    function paneZ(el) {
      let z = 0,
        p = el.closest('.leaflet-pane');
      while (p) {
        const v = parseInt(p.style.zIndex || getComputedStyle(p).zIndex, 10);
        if (!isNaN(v)) {
          z = v;
          break;
        }
        p = p.parentElement && p.parentElement.closest('.leaflet-pane');
      }
      return z;
    }
    async function makeImage(type) {
      const S = 2,
        mapEl = map.getContainer(),
        mr = mapEl.getBoundingClientRect(),
        W = Math.round(mr.width),
        H = Math.round(mr.height);
      const items = legendItems().concat(RN.legendItems()),
        PAD = 24,
        HEAD = 74;
      const colW = 340,
        cols = Math.max(1, Math.floor((W - 2 * PAD) / colW)),
        rows = Math.ceil(items.length / cols);
      const FOOT = PAD + 22 + rows * 22 + 16 + 20 + PAD;
      const cv = document.createElement('canvas');
      cv.width = W * S;
      cv.height = (HEAD + H + FOOT) * S;
      const g = cv.getContext('2d');
      g.scale(S, S);
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, W, HEAD + H + FOOT);
      // title band
      g.fillStyle = '#0F2140';
      g.fillRect(0, 0, W, HEAD);
      g.fillStyle = '#E8B04B';
      g.fillRect(0, HEAD - 4, W, 4);
      g.fillStyle = '#ffffff';
      g.font = '700 22px "Bricolage Grotesque",Figtree,sans-serif';
      g.textBaseline = 'alphabetic';
      g.fillText(DS[CUR].t, PAD, 34);
      g.fillStyle = '#BBC9DD';
      g.font = '500 14px Figtree,sans-serif';
      g.fillText(`${mapName()}  ·  ${scopeName()}`, PAD, 56);
      // map: sea, then every Leaflet canvas in pane order, then town names
      g.save();
      g.beginPath();
      g.rect(0, HEAD, W, H);
      g.clip();
      g.fillStyle = '#d6e4f2';
      g.fillRect(0, HEAD, W, H);
      const cs = [...mapEl.querySelectorAll('canvas')]
        .filter((c) => c.width && c.height && getComputedStyle(c).display !== 'none')
        .map((c) => ({ c, z: paneZ(c) }))
        .sort((a, b) => a.z - b.z);
      for (const { c } of cs) {
        const r = c.getBoundingClientRect();
        try {
          g.drawImage(c, r.left - mr.left, HEAD + r.top - mr.top, r.width, r.height);
        } catch (e) {}
      }
      if (map.hasLayer(labL)) {
        g.font = '600 12px Figtree,sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineJoin = 'round';
        mapEl.querySelectorAll('.mlab').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (!r.width) return;
          const x = r.left - mr.left + r.width / 2,
            y = HEAD + r.top - mr.top + r.height / 2,
            t = el.textContent.trim();
          g.lineWidth = 3.5;
          g.strokeStyle = 'rgba(255,255,255,.95)';
          g.strokeText(t, x, y);
          g.fillStyle = '#0F2140';
          g.fillText(t, x, y);
        });
        g.textAlign = 'left';
      }
      g.restore();
      g.strokeStyle = '#0F2140';
      g.lineWidth = 1;
      g.strokeRect(0.5, HEAD + 0.5, W - 1, H - 1);
      // north arrow
      const nx = W - 36,
        ny = HEAD + 22;
      g.fillStyle = 'rgba(255,255,255,.92)';
      g.beginPath();
      g.arc(nx, ny + 14, 22, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#0F2140';
      g.beginPath();
      g.moveTo(nx, ny);
      g.lineTo(nx + 8, ny + 24);
      g.lineTo(nx, ny + 19);
      g.lineTo(nx - 8, ny + 24);
      g.closePath();
      g.fill();
      g.font = '700 11px Figtree,sans-serif';
      g.textAlign = 'center';
      g.fillText('N', nx, ny + 33);
      g.textAlign = 'left';
      // scale bar
      try {
        const c = map.getSize().divideBy(2),
          a = map.containerPointToLatLng(c),
          b = map.containerPointToLatLng(c.add([100, 0])),
          mpp = map.distance(a, b) / 100;
        const nice = [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000],
          m = nice.filter((v) => v / mpp <= 160).pop() || 100,
          px = m / mpp,
          sx = 16,
          sy = HEAD + H - 22;
        g.fillStyle = 'rgba(255,255,255,.9)';
        g.fillRect(sx - 8, sy - 18, px + 70, 30);
        g.fillStyle = '#0F2140';
        g.fillRect(sx, sy, px, 4);
        g.fillRect(sx, sy - 5, 2, 9);
        g.fillRect(sx + px - 2, sy - 5, 2, 9);
        g.font = '600 11px Figtree,sans-serif';
        g.fillText(m >= 1000 ? `${m / 1000} km` : `${m} m`, sx + px + 8, sy + 5);
      } catch (e) {}
      // legend + source
      let y = HEAD + H + PAD + 12;
      g.fillStyle = '#0F2140';
      g.font = '700 13px Figtree,sans-serif';
      g.fillText('Legend · ' + (MODE === 'main' ? DS[CUR].l1 : DS[CUR].l1 + ' sub-classes'), PAD, y);
      y += 14;
      g.font = '500 12px Figtree,sans-serif';
      items.forEach(([col, n, kind], i) => {
        const cx = PAD + (i % cols) * colW,
          cy = y + Math.floor(i / cols) * 22;
        if (kind) {
          g.save();
          g.strokeStyle = col;
          g.lineWidth = kind === 'dash' ? 2 : 3;
          g.setLineDash(kind === 'dash' ? [4, 3] : []);
          g.beginPath();
          g.moveTo(cx, cy + 10);
          g.lineTo(cx + 16, cy + 10);
          g.stroke();
          g.restore();
        } else {
          g.fillStyle = col;
          g.fillRect(cx, cy + 3, 14, 14);
          g.strokeStyle = 'rgba(15,33,64,.35)';
          g.strokeRect(cx + 0.5, cy + 3.5, 13, 13);
        }
        g.fillStyle = '#0F2140';
        let t = String(n);
        while (g.measureText(t).width > colW - 30 && t.length > 4) t = t.slice(0, -2);
        if (t !== String(n)) t = t.replace(/.$/, '…');
        g.fillText(t, cx + 22, cy + 15);
      });
      y += rows * 22 + 18;
      g.fillStyle = '#5a6b85';
      g.font = '500 11px Figtree,sans-serif';
      g.fillText(
        `Source: Provincial Government of Northern Samar, PPDO${RN.legendItems().length ? ' · Roads: LRNDP 2025' : ''} · Boundaries: PSA and NAMRIA · WGS 84 · Exported ${new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}`,
        PAD,
        y,
      );
      const mime = type === 'jpg' ? 'image/jpeg' : 'image/png';
      return await new Promise((res, rej) =>
        cv.toBlob((b) => (b ? res(b) : rej(new Error('Could not draw the image'))), mime, 0.92),
      );
    }

    /* ----- shapefile (.shp/.shx/.dbf/.prj/.cpg in a .zip) ----- */
    const ringArea = (r) => {
      let a = 0;
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1];
      return a / 2;
    };
    function shpParts(geom) {
      const polys =
        geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
      const parts = [];
      for (const p of polys)
        p.forEach((ring, k) => {
          if (!ring || ring.length < 3) return;
          let r = ring.map((c) => [+c[0], +c[1]]);
          const f = r[0],
            l = r[r.length - 1];
          if (f[0] !== l[0] || f[1] !== l[1]) r.push([f[0], f[1]]);
          const a = ringArea(r);
          if ((k === 0 && a > 0) || (k > 0 && a < 0)) r = r.reverse();
          parts.push(r);
        });
      return parts;
    }
    function buildShp(recs) {
      let shpLen = 100,
        box = [Infinity, Infinity, -Infinity, -Infinity];
      const geo = recs.map((r) => {
        const parts = shpParts(r.g);
        let n = 0,
          b = [Infinity, Infinity, -Infinity, -Infinity];
        for (const p of parts)
          for (const [x, y] of p) {
            n++;
            if (x < b[0]) b[0] = x;
            if (y < b[1]) b[1] = y;
            if (x > b[2]) b[2] = x;
            if (y > b[3]) b[3] = y;
          }
        if (!n) b = [0, 0, 0, 0];
        for (let i = 0; i < 2; i++) {
          box[i] = Math.min(box[i], b[i]);
          box[i + 2] = Math.max(box[i + 2], b[i + 2]);
        }
        const len = n ? 44 + 4 * parts.length + 16 * n : 4;
        shpLen += 8 + len;
        return { parts, n, b, len };
      });
      if (!isFinite(box[0])) box = [0, 0, 0, 0];
      const shp = new DataView(new ArrayBuffer(shpLen)),
        shx = new DataView(new ArrayBuffer(100 + 8 * recs.length));
      const head = (v, len, type) => {
        v.setInt32(0, 9994);
        v.setInt32(24, len / 2);
        v.setInt32(28, 1000, true);
        v.setInt32(32, type, true);
        box.forEach((x, i) => v.setFloat64(36 + 8 * i, x, true));
      };
      head(shp, shpLen, 5);
      head(shx, 100 + 8 * recs.length, 5);
      let o = 100;
      geo.forEach((q, i) => {
        shx.setInt32(100 + 8 * i, o / 2);
        shx.setInt32(104 + 8 * i, q.len / 2);
        shp.setInt32(o, i + 1);
        shp.setInt32(o + 4, q.len / 2);
        o += 8;
        if (!q.n) {
          shp.setInt32(o, 0, true);
          o += 4;
          return;
        }
        shp.setInt32(o, 5, true);
        q.b.forEach((x, k) => shp.setFloat64(o + 4 + 8 * k, x, true));
        shp.setInt32(o + 36, q.parts.length, true);
        shp.setInt32(o + 40, q.n, true);
        o += 44;
        let s = 0;
        for (const p of q.parts) {
          shp.setInt32(o, s, true);
          o += 4;
          s += p.length;
        }
        for (const p of q.parts)
          for (const [x, y] of p) {
            shp.setFloat64(o, x, true);
            shp.setFloat64(o + 8, y, true);
            o += 16;
          }
      });
      return { shp: new Uint8Array(shp.buffer), shx: new Uint8Array(shx.buffer) };
    }
    function buildDbf(fields, rows) {
      const enc = new TextEncoder(),
        cell = (f, v) => {
          if (f.t === 'N') {
            const s = v == null || !isFinite(v) ? '' : (+v).toFixed(f.d);
            return enc.encode(s.padStart(f.len).slice(-f.len));
          }
          let b = enc.encode(String(v ?? ''));
          if (b.length > f.len) {
            let s = String(v);
            while (enc.encode(s).length > f.len) s = s.slice(0, -1);
            b = enc.encode(s);
          }
          const out = new Uint8Array(f.len).fill(32);
          out.set(b);
          return out;
        };
      fields.forEach((f) => {
        if (f.t === 'C')
          f.len = Math.min(254, Math.max(1, ...rows.map((r) => enc.encode(String(r[f.n] ?? '')).length)));
      });
      const hl = 32 + 32 * fields.length + 1,
        rl = 1 + fields.reduce((a, f) => a + f.len, 0),
        u = new Uint8Array(hl + rl * rows.length + 1),
        v = new DataView(u.buffer),
        d = new Date();
      u[0] = 3;
      u[1] = d.getFullYear() - 1900;
      u[2] = d.getMonth() + 1;
      u[3] = d.getDate();
      v.setInt32(4, rows.length, true);
      v.setInt16(8, hl, true);
      v.setInt16(10, rl, true);
      u[29] = 0;
      fields.forEach((f, i) => {
        const p = 32 + 32 * i;
        u.set(enc.encode(f.n.slice(0, 10)), p);
        u[p + 11] = f.t.charCodeAt(0);
        u[p + 16] = f.len;
        u[p + 17] = f.d || 0;
      });
      u[hl - 1] = 13;
      let o = hl;
      for (const r of rows) {
        u[o++] = 32;
        for (const f of fields) {
          u.set(cell(f, r[f.n]), o);
          o += f.len;
        }
      }
      u[o] = 26;
      return u;
    }
    const CRC = (() => {
      const t = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        t[n] = c >>> 0;
      }
      return t;
    })();
    const crc32 = (u) => {
      let c = 0xffffffff;
      for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8);
      return (c ^ 0xffffffff) >>> 0;
    };
    function zip(files) {
      // stored (no compression) zip
      const enc = new TextEncoder(),
        parts = [],
        cen = [];
      let off = 0;
      const d = new Date(),
        dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
        tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
      for (const [name, data] of files) {
        const nb = enc.encode(name),
          c = crc32(data),
          h = new DataView(new ArrayBuffer(30));
        h.setUint32(0, 0x04034b50, true);
        h.setUint16(4, 20, true);
        h.setUint16(6, 0x0800, true);
        h.setUint16(10, tm, true);
        h.setUint16(12, dt, true);
        h.setUint32(14, c, true);
        h.setUint32(18, data.length, true);
        h.setUint32(22, data.length, true);
        h.setUint16(26, nb.length, true);
        parts.push(new Uint8Array(h.buffer), nb, data);
        const e = new DataView(new ArrayBuffer(46));
        e.setUint32(0, 0x02014b50, true);
        e.setUint16(4, 20, true);
        e.setUint16(6, 20, true);
        e.setUint16(8, 0x0800, true);
        e.setUint16(12, tm, true);
        e.setUint16(14, dt, true);
        e.setUint32(16, c, true);
        e.setUint32(20, data.length, true);
        e.setUint32(24, data.length, true);
        e.setUint16(28, nb.length, true);
        e.setUint32(42, off, true);
        cen.push(new Uint8Array(e.buffer), nb);
        off += 30 + nb.length + data.length;
      }
      const cl = cen.reduce((a, b) => a + b.length, 0),
        end = new DataView(new ArrayBuffer(22));
      end.setUint32(0, 0x06054b50, true);
      end.setUint16(8, files.length, true);
      end.setUint16(10, files.length, true);
      end.setUint32(12, cl, true);
      end.setUint32(16, off, true);
      return new Blob([...parts, ...cen, new Uint8Array(end.buffer)], { type: 'application/zip' });
    }
    function makeShapefile(base) {
      const src = SCOPE ? CLIP : F;
      if (!src || !src.length) throw new Error('The map layer is still loading. Try again in a moment.');
      const shown = src.filter((f) => ON.has(key(f.M, f.S)));
      if (!shown.length) throw new Error('No polygons are switched on. Tick at least one class.');
      const rows = shown.map((f) => ({
        CLASS: catOf(f.M).n,
        SUBCLASS: f.S,
        NAME_DESC: f.D || '',
        AREA_HA: f.A,
        PART: f.clip ? 'Y' : 'N',
      }));
      const { shp, shx } = buildShp(shown);
      const dbf = buildDbf(
        [
          { n: 'CLASS', t: 'C' },
          { n: 'SUBCLASS', t: 'C' },
          { n: 'NAME_DESC', t: 'C' },
          { n: 'AREA_HA', t: 'N', len: 19, d: 6 },
          { n: 'PART', t: 'C' },
        ],
        rows,
      );
      const enc = new TextEncoder(),
        prj = enc.encode(
          'GEOGCS["GCS_WGS_1984",DATUM["D_WGS_1984",SPHEROID["WGS_1984",6378137.0,298.257223563]],PRIMEM["Greenwich",0.0],UNIT["Degree",0.0174532925199433]]',
        );
      return zip([
        [base + '.shp', shp],
        [base + '.shx', shx],
        [base + '.dbf', dbf],
        [base + '.prj', prj],
        [base + '.cpg', enc.encode('UTF-8')],
      ]);
    }

    let busy = false;
    $('dlBtn').onclick = async () => {
      if (busy) return;
      busy = true;
      const b = $('dlBtn'),
        lbl = b.textContent;
      b.disabled = true;
      b.textContent = 'Preparing…';
      const fmtv = $('dlSel').value,
        base = `${slug(DS[CUR].t)}_${slug(scopeName())}`;
      try {
        if (fmtv === 'shp') {
          note('Building the shapefile…');
          await new Promise((r) => setTimeout(r, 30));
          await saveMap(base + '_shapefile.zip', makeShapefile(base));
        } else {
          note('Drawing the map…');
          await new Promise((r) => setTimeout(r, 30));
          await saveMap(`${base}.${fmtv}`, await makeImage(fmtv));
        }
      } catch (err) {
        note(err && err.message ? err.message : 'The download could not be prepared.');
      } finally {
        busy = false;
        b.disabled = false;
        b.textContent = lbl;
      }
    };
  })();
}
