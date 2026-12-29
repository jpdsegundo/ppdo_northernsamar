import L from 'leaflet';
import { esc } from '@/lib/text';
import { addRoads } from './road-network';

/* Map engine shared by the hazard and environmental maps. Each page passes its own layer list
   (hazard-layers.js or env-layers.js). It draws into the markup rendered by components/embed/LayerMapPage.jsx. */
export async function startLayerMap(CFG) {
  const $ = (id) => document.getElementById(id);
  const fmt = (n, d = 2) =>
    Number(n).toLocaleString('en-PH', { minimumFractionDigits: d, maximumFractionDigits: d });
  if (window.parent !== window) document.body.classList.add('embed');

  const HZ = CFG.layers,
    T = CFG.text;
  const NODATA = '#d9d9d9';
  for (const k in HZ) {
    HZ[k].by = new Map(HZ[k].classes.map(([c, n, col, df]) => [c, { c, n, col, df }]));
  }

  /* ---------- Data ---------- */
  const getJSON = async (u) => {
    const r = await fetch(u);
    if (!r.ok) throw new Error(u + ' HTTP ' + r.status);
    return r.json();
  };
  const [MUN, PROVB, BGY] = await Promise.all([
    getJSON('/data/shared/municipalities.json'),
    getJSON('/data/shared/province.json'),
    getJSON('/data/lum/bgy.json').catch(() => ({ features: [] })),
  ]);
  const STATS = {};
  await Promise.all(
    Object.keys(HZ)
      .filter((k) => !HZ[k].pending)
      .map(async (k) => {
        STATS[k] = await getJSON(HZ[k].stats);
      }),
  );
  const GEO = {};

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
  function inPart(x, y, p) {
    if (!inRing(x, y, p[0])) return false;
    for (let k = 1; k < p.length; k++) if (inRing(x, y, p[k])) return false;
    return true;
  }
  const partsOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
  MUN.features.forEach((f) => (f.bb = bboxOf(f.geometry)));
  BGY.features.forEach((f) => (f.bb = bboxOf(f.geometry)));
  const munAt = (x, y) =>
    MUN.features.find((f) => {
      const b = f.bb;
      return (
        x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && partsOf(f.geometry).some((p) => inPart(x, y, p))
      );
    });
  function indexParts(fc) {
    // per-part bboxes for fast hover lookup
    const idx = [];
    fc.features.forEach((f) =>
      partsOf(f.geometry).forEach((p) => idx.push({ c: f.properties.c, p, bb: bboxOf({ coordinates: p }) })),
    );
    return idx;
  }
  const classAt = (k, x, y) => {
    const ix = GEO[k] && GEO[k].idx;
    if (!ix) return null;
    for (const o of ix) {
      const b = o.bb;
      if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && inPart(x, y, o.p)) return o.c;
    }
    return null;
  };

  /* ---------- Map ---------- */
  const map = L.map('map', { preferCanvas: true, zoomSnap: 0.5 });
  const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  });
  const sat = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { maxZoom: 19, attribution: 'Imagery © Esri, Maxar, Earthstar Geographics' },
  ).addTo(map);
  const light = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png', {
    maxZoom: 19,
    subdomains: 'abcd',
    attribution: '© OpenStreetMap contributors © CARTO',
  });
  [
    ['haz', 410],
    ['munfill', 415],
    ['mask', 420],
    ['lines', 430],
    ['roads', 418],
    ['focus', 450],
    ['labels', 640],
  ].forEach(([n, z]) => {
    map.createPane(n).style.zIndex = z;
  });
  ['haz', 'mask', 'lines', 'focus', 'labels', 'roads'].forEach(
    (n) => (map.getPane(n).style.pointerEvents = 'none'),
  );
  /* PPDO road network (LRNDP 2025), shared with the land use map */
  const RN = addRoads(map, {
    pane: 'roads',
    z: 418,
    url: '/data/shared/roads.json',
    onChange: () => {
      try {
        drawLegend();
      } catch (e) {}
    },
  });
  const roads = RN.layer;

  const hazR = L.canvas({ pane: 'haz', padding: 0.5 });
  const hazL = L.geoJSON(null, {
    renderer: hazR,
    interactive: false,
    style: (f) => {
      const c = HZ[CUR].by.get(f.properties.c) || { col: NODATA };
      return c.df
        ? { color: '#3f1d66', weight: 1.1, dashArray: '3 3', fillColor: c.col, fillOpacity: 0.8 }
        : { color: c.col, weight: 0.3, opacity: 0.9, fillColor: c.col, fillOpacity: 0.72 };
    },
  }).addTo(map);

  // municipality polygons: click target for every hazard; also the coloured layer for sea level rise
  const munR = L.canvas({ pane: 'munfill', padding: 0.5, tolerance: 0 });
  const munL = L.geoJSON(MUN, {
    renderer: munR,
    style: () => ({ stroke: false, fill: true, fillColor: '#000', fillOpacity: 0 }),
  }).addTo(map);
  const lineR = L.canvas({ pane: 'lines' });
  const munS = (color, weight) =>
    L.geoJSON(MUN, { renderer: lineR, interactive: false, style: { color, weight, fill: false } });
  const provS = (color, weight) =>
    L.geoJSON(PROVB, { renderer: lineR, interactive: false, style: { color, weight, fill: false } });
  // boundary layers, each switchable from the Basemap menu (as on the land use map)
  const provL = L.layerGroup([provS('#ffffff', 6), provS('#0F2140', 3.2)]).addTo(map);
  const munBL = L.layerGroup([munS('#ffffff', 3), munS('#0F2140', 1.3)]).addTo(map);
  const bgyAllL = L.geoJSON(BGY, {
    renderer: lineR,
    interactive: false,
    style: { color: '#0F2140', weight: 0.7, opacity: 0.55, fill: false },
  });
  const turfLike = (f) => {
    // label point: centre of the largest part's bbox, nudged into the polygon
    const P = partsOf(f.geometry);
    let best = P[0],
      ba = 0;
    P.forEach((p) => {
      const b = bboxOf({ coordinates: p }),
        a = (b[2] - b[0]) * (b[3] - b[1]);
      if (a > ba) {
        ba = a;
        best = p;
      }
    });
    const b = bboxOf({ coordinates: best });
    let x = (b[0] + b[2]) / 2,
      y = (b[1] + b[3]) / 2;
    if (!inPart(x, y, best)) {
      let s = 0,
        sx = 0,
        sy = 0;
      best[0].forEach((c) => {
        sx += c[0];
        sy += c[1];
        s++;
      });
      x = sx / s;
      y = sy / s;
    }
    return [y, x];
  };
  const labL = L.layerGroup(
    MUN.features.map((f) =>
      L.tooltip({ permanent: true, direction: 'center', className: 'mlab', pane: 'labels' })
        .setLatLng(turfLike(f))
        .setContent(esc(f.properties.n)),
    ),
  ).addTo(map);
  const focusR = L.canvas({ pane: 'focus' });
  const selC = L.geoJSON(null, {
    renderer: focusR,
    interactive: false,
    style: { color: '#0F2140', weight: 7, fill: false },
  }).addTo(map);
  const selL = L.geoJSON(null, {
    renderer: focusR,
    interactive: false,
    style: { color: '#E8B04B', weight: 3.5, fill: false },
  }).addTo(map);
  let maskL = null;
  const bgyLines = L.geoJSON(null, {
    renderer: L.canvas({ pane: 'lines' }),
    interactive: false,
    style: { color: '#0F2140', weight: 0.8, opacity: 0.7, dashArray: '3 3', fill: false },
  }).addTo(map);

  L.control
    .layers(
      { OpenStreetMap: osm, 'Light (no labels)': light, 'Satellite (Esri)': sat },
      {
        [RN.label]: roads,
        'Provincial boundary': provL,
        'Municipal boundaries': munBL,
        'Barangay boundaries': bgyAllL,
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
  map.on('overlayadd overlayremove', drawLegend);

  /* ---------- Focus animation (same feel as the MPI dashboard) ---------- */
  let pulseRun = 0;
  function pulseArea(f) {
    const run = ++pulseRun,
      t0 = performance.now(),
      D = 1600;
    selL.clearLayers();
    selC.clearLayers();
    selC.addData(f);
    selL.addData(f);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const step = (t) => {
      if (run !== pulseRun) return;
      const u = Math.min(1, (t - t0) / D),
        w = 3.5 + 5 * Math.sin(u * Math.PI * 3) ** 2 * (1 - u);
      selL.setStyle({ weight: w, opacity: 0.65 + 0.35 * (1 - Math.abs(Math.sin(u * Math.PI * 3))) });
      selC.setStyle({ weight: w + 3.5 });
      if (u < 1) requestAnimationFrame(step);
      else {
        selL.setStyle({ weight: 3.5, opacity: 1 });
        selC.setStyle({ weight: 7 });
      }
    };
    requestAnimationFrame(step);
  }
  function animateAreaFocus(f) {
    if (maskL) {
      map.removeLayer(maskL);
      maskL = null;
    }
    if (!f) {
      selL.clearLayers();
      selC.clearLayers();
      map.flyToBounds(PROV, { duration: 0.8 });
      return;
    }
    const holes = partsOf(f.geometry).map((p) => p[0].map((c) => [c[1], c[0]]));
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
      { pane: 'mask', interactive: false, stroke: false, fillColor: '#0F2140', fillOpacity: 0 },
    ).addTo(map);
    const t0 = performance.now(),
      fade = (t) => {
        const u = Math.min(1, (t - t0) / 600);
        if (maskL) maskL.setStyle({ fillOpacity: 0.45 * u });
        if (u < 1) requestAnimationFrame(fade);
      };
    requestAnimationFrame(fade);
    map.flyToBounds(L.geoJSON(f).getBounds(), { padding: [40, 40], duration: 0.9 });
    map.once('moveend', () => pulseArea(f));
    pulseArea(f);
  }

  /* ---------- State ---------- */
  let CUR = CFG.start,
    SEL = null,
    SELB = null,
    SLRMODE = 'max';
  const munByName = new Map(MUN.features.map((f) => [f.properties.n, f]));

  function slrClass(name) {
    const d = STATS.sea_level_rise[name];
    if (!d) return null;
    const cls = HZ.sea_level_rise.classes.map((c) => c[0]);
    if (SLRMODE === 'max') {
      for (const c of cls) if ((d.ha[c] || 0) > 0) return c;
      return null;
    }
    const flooded = cls
      .slice(0, 2)
      .filter((c) => (d.ha[c] || 0) > 0)
      .sort((a, b) => d.ha[b] - d.ha[a]);
    return flooded[0] || (d.ha[cls[2]] > 0 ? cls[2] : null);
  }
  function styleMun() {
    const slr = CUR === 'sea_level_rise';
    munL.setStyle((f) => {
      if (!slr) return { stroke: false, fill: true, fillColor: '#000', fillOpacity: 0 };
      const c = slrClass(f.properties.n),
        col = c ? HZ.sea_level_rise.by.get(c).col : NODATA;
      return { stroke: false, fill: true, fillColor: col, fillOpacity: 0.8 };
    });
  }

  async function loadHazard(k) {
    if (HZ[k].muni || HZ[k].pending || GEO[k]) return true;
    $('loading').style.display = 'block';
    try {
      const fc = await getJSON(HZ[k].file);
      GEO[k] = { fc, idx: indexParts(fc) };
      return true;
    } catch (e) {
      $('detail').insertAdjacentHTML(
        'afterbegin',
        `<p class="empty">The ${esc(HZ[k].n)} layer could not be loaded (${esc(e.message)}).</p>`,
      );
      return false;
    } finally {
      $('loading').style.display = 'none';
    }
  }
  let swRun = 0;
  async function setHazard(k) {
    const run = ++swRun;
    CUR = k;
    $('hzSel').value = k;
    if ($('slrNote')) $('slrNote').hidden = $('slrMode').hidden = k !== 'sea_level_rise';
    hazL.clearLayers();
    styleMun();
    drawLegend();
    drawDetail();
    if (!(await loadHazard(k)) || run !== swRun) return;
    if (!HZ[k].muni && !HZ[k].pending) hazL.addData(GEO[k].fc);
    if (SELB) drawDetail();
    try {
      history.replaceState(null, '', '#' + k);
    } catch (e) {}
  }

  /* ---------- Sidebar ---------- */

  const GROUPS = CFG.groups;
  $('hzSel').innerHTML = GROUPS.map(
    ([g, ks]) =>
      `<optgroup label="${esc(g)}">${ks.map((k) => `<option value="${k}">${esc(HZ[k].n)}${HZ[k].pending ? ' (data not yet loaded)' : ''}</option>`).join('')}</optgroup>`,
  ).join('');
  $('hzSel').onchange = () => setHazard($('hzSel').value);
  if ($('slrMode'))
    $('slrMode').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      SLRMODE = b.dataset.m;
      $('slrMode')
        .querySelectorAll('button')
        .forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      styleMun();
      drawDetail();
    });

  const munSorted = [...MUN.features].sort((a, b) => a.properties.n.localeCompare(b.properties.n));
  $('munSel').insertAdjacentHTML(
    'beforeend',
    munSorted.map((f) => `<option>${esc(f.properties.n)}</option>`).join(''),
  );
  $('munSel').onchange = () => selectMun($('munSel').value || null);
  function selectMun(name) {
    SEL = name;
    SELB = null;
    $('munSel').value = name || '';
    const mf = name ? munByName.get(name) : null,
      code = mf && mf.properties.m,
      bs = code
        ? BGY.features
            .filter((f) => f.properties.m === code)
            .sort((a, b) => a.properties.n.localeCompare(b.properties.n))
        : [];
    $('bgySel').innerHTML =
      '<option value="">All barangays</option>' +
      bs.map((f) => `<option value="${f.properties.b}">${esc(f.properties.n)}</option>`).join('');
    $('bgySel').disabled = !bs.length;
    bgyLines.clearLayers();
    if (bs.length) bgyLines.addData({ type: 'FeatureCollection', features: bs });
    animateAreaFocus(mf);
    drawDetail();
  }
  const bgyByCode = new Map(BGY.features.map((f) => [String(f.properties.b), f]));
  function selectBgy(code) {
    const f = code ? bgyByCode.get(String(code)) : null;
    SELB = f || null;
    $('bgySel').value = f ? String(f.properties.b) : '';
    animateAreaFocus(f || (SEL ? munByName.get(SEL) : null));
    drawDetail();
  }
  $('bgySel').onchange = () => selectBgy($('bgySel').value || null);
  // estimated hectares by class inside a barangay: sample a fine grid of points
  const EST = new Map();
  function ringHa(r) {
    let a = 0;
    const lat0 = (r[0][1] * Math.PI) / 180,
      kx = 111.32 * Math.cos(lat0),
      ky = 110.57;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++)
      a += r[j][0] * kx * (r[i][1] * ky) - r[i][0] * kx * (r[j][1] * ky);
    return Math.abs(a / 2) * 100;
  }
  function areaHa(g) {
    return partsOf(g).reduce((s, p) => s + ringHa(p[0]) - p.slice(1).reduce((h, q) => h + ringHa(q), 0), 0);
  }
  function estBgy(k, f) {
    const key = k + '|' + f.properties.b;
    if (EST.has(key)) return EST.get(key);
    if (!GEO[k]) return { ha: {}, area: areaHa(f.geometry) };
    const b = f.bb,
      N = 70,
      dx = (b[2] - b[0]) / N,
      dy = (b[3] - b[1]) / N,
      cnt = {};
    let inside = 0;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const x = b[0] + (i + 0.5) * dx,
          y = b[1] + (j + 0.5) * dy;
        if (!partsOf(f.geometry).some((p) => inPart(x, y, p))) continue;
        inside++;
        const c = classAt(k, x, y);
        if (c) cnt[c] = (cnt[c] || 0) + 1;
      }
    const A = areaHa(f.geometry),
      ha = {};
    for (const c in cnt) ha[c] = inside ? (A * cnt[c]) / inside : 0;
    const out = { ha, area: A };
    EST.set(key, out);
    return out;
  }
  munL.on('click', (e) => selectMun(e.layer.feature.properties.n));
  $('detail').addEventListener('click', (e) => {
    if (e.target.matches('[data-clear]')) selectMun(null);
    if (e.target.matches('[data-clearb]')) selectBgy(null);
  });

  function provinceTotals(k) {
    const S = STATS[k],
      ha = {};
    let pop = 0;
    for (const n in S) {
      pop += S[n].pop || 0;
      for (const c in S[n].ha) ha[c] = (ha[c] || 0) + S[n].ha[c];
    }
    return { ha, pop };
  }
  function drawDetail() {
    const h = HZ[CUR],
      S = STATS[CUR];
    let title, kpis, d;
    if (h.pending) {
      $('detail').innerHTML =
        `<h3>${esc(h.n)}</h3><p class="empty">No ${esc(h.n.toLowerCase())} layer has been loaded for Northern Samar yet, so nothing is drawn on the map. The current hazard dataset (MGB flood and landslide, storm surge and the PPDO sea level rise tables) does not cover this hazard.</p><p class="note">Source to add: ${esc(h.src)} (GeoRiskPH / HazardHunterPH). Once the shapefile is provided, it will appear here with hectares by class per municipality.</p>`;
      return;
    }
    if (SELB) {
      const bn = SELB.properties.n;
      title = bn;
      kpis = `<p class="note" style="margin-top:-6px">Barangay in ${esc(SEL || '')}</p>`;
      if (h.muni) {
        d = S[SEL];
        kpis += `<p class="note">Sea level rise is only available per municipality, so the figures below are for all of ${esc(SEL)}.</p>`;
      } else {
        const e = estBgy(CUR, SELB);
        d = { ha: e.ha };
        kpis += `<div class="kpis"><div class="kpi"><b>${fmt(e.area, 1)}</b><span>Barangay area, ha (approx.)</span></div><div class="kpi"><b>${fmt(
          Object.values(e.ha).reduce((a, v) => a + v, 0),
          1,
        )}</b><span>${T.bgyHa(h)}</span></div><div class="kpi"><b>${e.area ? ((100 * Object.values(e.ha).reduce((a, v) => a + v, 0)) / e.area).toFixed(1) + '%' : '—'}</b><span>Share of barangay</span></div></div><p class="note">${T.bgyNote}</p>`;
      }
    } else if (SEL) {
      d = S[SEL];
      const any =
        Object.values(STATS)
          .map((s) => s[SEL])
          .find(Boolean) || {};
      title = SEL;
      kpis = `<div class="kpis"><div class="kpi"><b>${any.pop != null ? fmt(any.pop, 0) : '—'}</b><span>Population, 2024</span></div><div class="kpi"><b>${any.density != null ? fmt(any.density, 0) : '—'}</b><span>Persons per km²</span></div><div class="kpi"><b>${any.pgr != null ? (any.pgr > 0 ? '+' : '') + fmt(any.pgr, 2) + '%' : '—'}</b><span>Growth rate, 2020–24</span></div></div>`;
    } else {
      const t = provinceTotals(CUR);
      d = { ha: t.ha };
      title = 'Northern Samar';
      const P = provinceTotals(CFG.popKey || CUR).pop;
      kpis =
        `<div class="kpis"><div class="kpi"><b>${fmt(P, 0)}</b><span>Population, 2024</span></div><div class="kpi"><b>24</b><span>Municipalities</span></div><div class="kpi">${T.withKpi(S, h)}</div></div>` +
        T.afterKpis(h);
    }
    let body;
    if (!d || !Object.keys(d.ha).length) {
      body = `<p class="empty">${T.empty(h, SELB)}</p>`;
    } else {
      const tot = h.classes.reduce((a, [c]) => a + (d.ha[c] || 0), 0),
        mx = Math.max(...h.classes.map(([c]) => d.ha[c] || 0)) || 1;
      const dom = CUR === 'sea_level_rise' && SEL ? slrClass(SEL) : null;
      body =
        h.classes
          .map(([c, n, col, df]) => {
            const v = d.ha[c] || 0;
            return `<div class="st${c === dom ? ' dom' : ''}"><span class="sw${df ? ' df' : ''}" style="background:${col}"></span><span class="nm">${esc(n)}${c === dom ? ' <small>(map colour)</small>' : ''}</span><span class="v">${fmt(v, 2)} ha <small>${tot ? ((100 * v) / tot).toFixed(1) : '0.0'}%</small></span><span class="b"><i style="width:${((100 * v) / mx).toFixed(1)}%;background:${col}"></i></span></div>`;
          })
          .join('') + `<div class="tot"><span>${T.tot(h, CUR)}</span><b>${fmt(tot, 2)} ha</b></div>`;
    }
    $('detail').innerHTML =
      `<h3>${esc(title)}</h3>${kpis}<div><span class="lbl">${esc(h.n)} · hectares by class${h.muni ? ' (municipality level)' : ''}</span></div>${body}${SELB ? '<button type="button" class="btnlink" data-clearb>Back to ' + esc(SEL) + '</button>' : SEL ? '<button type="button" class="btnlink" data-clear>Back to whole province</button>' : '<p class="note">Click a municipality on the map, or pick one above, to see its breakdown.</p>'}`;
  }

  function bndLegend() {
    return (
      (map.hasLayer(provL)
        ? `<span class="li"><span class="ln" style="border-top-width:3px"></span>Provincial boundary</span>`
        : '') +
      (map.hasLayer(munBL) ? `<span class="li"><span class="ln"></span>Municipal boundary</span>` : '') +
      (map.hasLayer(bgyAllL)
        ? `<span class="li"><span class="ln" style="border-top-width:1px;opacity:.7"></span>Barangay boundary</span>`
        : '')
    );
  }
  function drawLegend() {
    const h = HZ[CUR];
    if (h.pending) {
      $('lgd').innerHTML = `<h2>${esc(h.n)}</h2><span class="li">No layer loaded yet</span>` + bndLegend();
      return;
    }
    $('lgd').innerHTML =
      `<h2>${esc(h.n)}${h.muni ? ' <small style="font:500 12px var(--f-body);color:var(--mist)">by municipality</small>' : ''}</h2>` +
      h.classes
        .map(
          ([, n, col, df]) =>
            `<span class="li"><span class="sw${df ? ' df' : ''}" style="background:${col}"></span>${esc(n)}</span>`,
        )
        .join('') +
      (h.muni ? `<span class="li"><span class="sw" style="background:${NODATA}"></span>No data</span>` : '') +
      bndLegend() +
      RN.legendItems()
        .map(
          ([c, n, t]) =>
            `<span class="li"><span class="ln" style="border-top:${t === 'dash' ? '2px dashed' : '3px solid'} ${c}"></span>${esc(n)}</span>`,
        )
        .join('');
  }

  /* ---------- Pointer readout ---------- */
  let mmT = 0;
  map.on('mousemove', (e) => {
    const now = performance.now();
    if (now - mmT < 40) return;
    mmT = now;
    const x = e.latlng.lng,
      y = e.latlng.lat,
      m = munAt(x, y),
      h = HZ[CUR];
    let z = '';
    if (m) {
      if (h.pending) {
        z = 'no layer loaded yet';
      } else if (h.muni) {
        const c = slrClass(m.properties.n);
        z = c ? h.by.get(c).n : 'no data';
      } else {
        const c = classAt(CUR, x, y);
        z = c ? h.by.get(c).n : T.outside;
      }
    }
    $('cursor').textContent =
      (m ? `${m.properties.n} · ${h.n}: ${z}  ·  ` : '') + `${y.toFixed(5)}, ${x.toFixed(5)}`;
    map.getContainer().style.cursor = m ? 'pointer' : '';
  });

  new ResizeObserver(() => map.invalidateSize({ pan: false })).observe($('map'));
  const start = (location.hash || '').slice(1);
  await setHazard(HZ[start] ? start : CFG.start);
}
