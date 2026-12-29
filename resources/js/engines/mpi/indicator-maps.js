import L from 'leaflet';
import { saveFile } from '@/lib/download';
import { esc } from '@/lib/text';

/* Provincial MPI Indicator Maps
   - Choropleth: deprivation rate by indicator (2024 CBMS Local MPI, PSA 17 indicators, k=0.25),
     from the PPDO "Provincial Tables" (Barangay / Municipality MPI Rank tables), joined to
     PSA/NAMRIA PSGC boundaries.
   - Points: CBMS 2024 Service Facilities (SF) layer, plotted from their X/Y coordinates.
*/
export function startIndicatorMaps() {
  // Same five-step severity scale as the main map (pale yellow = low, dark red = high)
  // Deprivation-rate classes for the indicator maps (PPDO legend reference), same for every indicator
  const RATE_CLASSES = [
    // PPDO deprivation-rate legend (households, %); the last class collects areas with no data
    { label: 'Very Low 0–15%', color: '#fff4da', test: (v) => v <= 15 },
    { label: 'Low >15–30%', color: '#fecc8a', test: (v) => v <= 30 },
    { label: 'Moderate >30–45%', color: '#fc8d59', test: (v) => v <= 45 },
    { label: 'High >45–60%', color: '#e34a33', test: (v) => v <= 60 },
    { label: 'Very High >60–100%', color: '#b30000', test: () => true },
    { label: 'No data', color: '#d9d9d9', test: () => false, noData: true },
  ];
  const NO_DATA = RATE_CLASSES[RATE_CLASSES.length - 1];

  // Indicator -> facility groups most relevant to it (by CBMS SF type code prefix)
  const RELATED = {
    'School Attendance': ['02'],
    'Educational Attainment': ['02'],
    'Working Children not in school': ['02'],
    'Food Insecurity': ['05'],
    Illness: ['01'],
    'Proximity to Health Facilities': ['01'],
    'Sanitation/Toilet Facility': ['08'],
    'Water Source': ['W'],
    'Access to Public Transportation': ['09'],
    'Employment Deprivation': ['05', '07'],
    'Labor Underutilization': ['05', '07'],
  };

  // Facility groups. "W" (water) is split out of Utility Service so it can pair with Water Source.
  const GROUPS = {
    '01': { label: 'Healthcare', color: '#1f6fb2' },
    '02': { label: 'Education and literacy', color: '#6a3d9a' },
    '03': { label: 'Public building and open space', color: '#6b6b6b' },
    '04': { label: 'Public safety', color: '#1c1c1c' },
    '05': { label: 'Agriculture and public enterprise', color: '#2e8b3a' },
    W: { label: 'Water supply (Level I–III, impounding)', color: '#17a8c4' },
    '06': { label: 'Other utility service', color: '#7fb9c9' },
    '07': { label: 'Financial and credit institution', color: '#a0522d' },
    '08': { label: 'Garbage and waste disposal', color: '#8a7a2c' },
    '09': { label: 'Transport', color: '#d6338a' },
  };
  const GROUP_ORDER = ['01', '02', 'W', '05', '07', '08', '09', '04', '03', '06'];
  const WATER_TYPES = ['0601', '0602', '0603', '0604', '0605'];

  const st = {
    map: null,
    ready: false,
    mun: null,
    bgy: null,
    fac: null,
    level: 'mun',
    indicator: 'Proximity to Health Facilities',
    facMode: 'related', // "related" | "all" | "none"
    groupsOn: new Set(GROUP_ORDER),
    typesOff: new Set(), // spec-type indexes switched off
    openGroups: new Set(), // groups whose type list is expanded
    typesByGroup: {},
    polyLayer: null,
    outlineLayer: null,
    pointLayer: null,
    prov: null,
    gp: [],
    gpMode: 'related',
    valueMode: 'pct',
    gpStatus: 'all',
    gpSectorsOn: new Set(['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '99']),
    gpLayer: null,
    roadLayer: null,
    roadsOn: true,
    roads: null,
    roadClassesOn: new Set([0, 1, 2, 3]),
    roadProposedOn: true,
    roadSurfacesOff: new Set(),
  };
  const $ = (id) => document.getElementById(id);
  const fmt = (v, d) => (v == null || isNaN(v) ? '–' : v.toFixed(d == null ? 1 : d) + '%');

  const IND_DEFAULT_ZOOM = 5 + 0.53 * (14 - 5);

  // default view: 53% zoom, centred on the province
  // ---------- Government projects (CBMS 2024 GP layer) ----------
  const GP_SECTORS = {
    '01': { label: 'Physical Connectivity', color: '#1e88e5' },
    '02': { label: 'Healthcare', color: '#d81b60' },
    '03': { label: 'Education', color: '#6a3d9a' },
    '04': { label: 'Water and Sanitation', color: '#00acc1' },
    '05': { label: 'Agriculture/Food Security', color: '#2e7d32' },
    '06': { label: 'Energy and Power', color: '#c0ca33' },
    '07': { label: 'Solid Waste Management', color: '#6d4c41' },
    '08': { label: 'Safety and Security', color: '#212121' },
    '09': { label: 'Tourism', color: '#26a69a' },
    10: { label: 'Housing and Settlement', color: '#90a4ae' },
    11: { label: 'ICT/Digital Connectivity', color: '#3949ab' },
    12: { label: 'Property Development', color: '#9e9e9e' },
    99: { label: 'Other Infrastructure', color: '#cfd8dc' },
  };
  const GP_ORDER = ['01', '04', '03', '02', '06', '11', '05', '07', '10', '09', '08', '12', '99'];
  // deprivation indicator -> government project sectors that address it
  const GP_RELATED = {
    'Access to Public Transportation': ['01'],
    'Water Source': ['04'],
    'Sanitation/Toilet Facility': ['04', '07'],
    'School Attendance': ['03'],
    'Educational Attainment': ['03'],
    'Working Children not in school': ['03'],
    Illness: ['02'],
    'Proximity to Health Facilities': ['02'],
    Electricity: ['06'],
    'Internet Access': ['11'],
    'Housing Materials': ['10'],
    'Housing Tenure': ['10'],
    Overcrowding: ['10'],
    'Food Insecurity': ['05'],
    'Employment Deprivation': ['05', '09'],
    'Labor Underutilization': ['05', '09'],
  };
  const peso = (v) =>
    v == null || isNaN(v) ? '–' : '₱' + Number(v).toLocaleString('en-PH', { maximumFractionDigits: 0 });
  const pesoShort = (v) =>
    v >= 1e9 ? '₱' + (v / 1e9).toFixed(2) + 'B' : v >= 1e6 ? '₱' + (v / 1e6).toFixed(1) + 'M' : peso(v);

  function resetIndView() {
    if (!st.ready) return;
    const bounds = st.mun ? L.geoJSON(st.mun).getBounds() : null;
    const center = bounds ? bounds.getCenter() : L.latLng(12.4176, 124.6727);
    // on narrow screens zoom out just enough for the whole province to fit
    let z = IND_DEFAULT_ZOOM;
    if (bounds && st.map.getSize().x < 700)
      z = Math.min(IND_DEFAULT_ZOOM, st.map.getBoundsZoom(bounds, false, L.point(16, 16)));
    st.map.setView(center, z);
  }

  function init() {
    if (!$('indMap')) return;
    try {
      // default zoom 9.77 = 53% on the main map's zoom scale (levels 5-14), so both maps open the same way
      st.map = L.map('indMap', {
        zoomControl: false,
        minZoom: 8,
        maxZoom: 17,
        zoomSnap: 0.05,
        preferCanvas: true,
      }).setView([12.4176, 124.6727], IND_DEFAULT_ZOOM);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · Boundaries: PSA/NAMRIA PSGC via <a href="https://github.com/faeldon/philippines-json-maps" target="_blank" rel="noopener">faeldon/philippines-json-maps</a>',
        maxZoom: 19,
        crossOrigin: 'anonymous', // lets the basemap be drawn into an exported image
      }).addTo(st.map);
      L.control.zoom({ position: 'topright' }).addTo(st.map);
      // fixed zoom % under the +/- buttons, on the same scale as the main map (zoom 5-14 = 0-100%);
      // this map can zoom in further (to level 17), so its slider runs from 33% to 133%.
      const pctOf = (z) => Math.round(((z - 5) / (14 - 5)) * 100);
      const zoomOf = (p) => 5 + (p / 100) * (14 - 5);
      const IndZoomPct = L.Control.extend({
        options: { position: 'topright' },
        onAdd: function () {
          const map = st.map;
          const wrap = L.DomUtil.create('div', 'zoom-pct-wrap');
          const el = L.DomUtil.create('div', 'zoom-pct leaflet-bar', wrap);
          el.title = 'Current zoom · click for a zoom slider';
          const panel = L.DomUtil.create('div', 'zoom-slider leaflet-bar', wrap);
          panel.hidden = true;
          panel.innerHTML =
            '<input type="range" step="1" aria-label="Zoom level (%)" min="' +
            pctOf(map.getMinZoom()) +
            '" max="' +
            pctOf(map.getMaxZoom()) +
            '">' +
            '<div class="zoom-slider-row"><span class="zs-val"></span><button type="button" class="zs-default">Default</button></div>';
          const range = panel.querySelector('input'),
            val = panel.querySelector('.zs-val');
          L.DomEvent.disableClickPropagation(wrap);
          L.DomEvent.disableScrollPropagation(wrap);
          L.DomEvent.on(el, 'click', () => {
            panel.hidden = !panel.hidden;
            el.classList.toggle('open', !panel.hidden);
          });
          L.DomEvent.on(range, 'input', () => {
            val.textContent = range.value + '%';
            map.setZoom(zoomOf(+range.value));
          });
          L.DomEvent.on(panel.querySelector('.zs-default'), 'click', () => resetIndView());
          document.addEventListener('click', (e) => {
            if (!panel.hidden && !wrap.contains(e.target)) {
              panel.hidden = true;
              el.classList.remove('open');
            }
          });
          const update = () => {
            const p = pctOf(map.getZoom());
            el.textContent = p + '%';
            if (document.activeElement !== range) range.value = p;
            val.textContent = p + '%';
          };
          map.on('zoomend', update);
          update();
          return wrap;
        },
      });
      new IndZoomPct().addTo(st.map);

      // road network: PGNS LRND Road Network 2025 shapefile, drawn as vector lines (see buildRoadLayer)
      st.map.attributionControl.addAttribution('Roads: PGNS LRND Road Network 2025');
      const RoadToggle = L.Control.extend({
        options: { position: 'topleft' },
        onAdd: function () {
          const el = L.DomUtil.create('label', 'road-toggle leaflet-bar');
          el.innerHTML = '<input type="checkbox" checked> Road network';
          L.DomEvent.disableClickPropagation(el);
          el.querySelector('input').addEventListener('change', (e) => {
            st.roadsOn = e.target.checked;
            buildRoadLayer();
            renderRoadLegend();
          });
          return el;
        },
      });
      new RoadToggle().addTo(st.map);
      L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(st.map);
      st.ready = true;
    } catch (e) {
      $('indMap').innerHTML =
        '<div class="ind-error">The map library could not start, so the indicator map cannot be drawn here.</div>';
      console.error(e);
    }

    Promise.all([
      fetch('/data/mpi/municipalities.json').then((r) => r.json()),
      fetch('/data/mpi/barangays.json').then((r) => r.json()),
      fetch('/data/mpi/facilities.json')
        .then((r) => r.json())
        .catch(() => null),
      fetch('/data/mpi/labels.json')
        .then((r) => r.json())
        .catch(() => null),
      fetch('/data/mpi/gov-projects.json')
        .then((r) => r.json())
        .catch(() => null),
      fetch('/data/mpi/roads.json')
        .then((r) => r.json())
        .catch(() => null),
    ])
      .then(([mun, bgy, fac, labels, gp, roads]) => {
        st.roads = roads;
        st.mun = mun;
        st.bgy = bgy;
        st.fac = fac ? decodeFacilities(fac) : [];
        st.gp = gp ? decodeProjects(gp) : [];
        st.labelPts = labels;
        if (st.ready) {
          st.labelLayer = L.layerGroup().addTo(st.map);
          st.map.on('zoomend moveend', renderLabels);
        }
        buildTypeIndex();
        buildIndicatorChips();
        bindControls();
        render();
        resetIndView();
      })
      .catch((err) => {
        if (st.ready)
          $('indMap').innerHTML = '<div class="ind-error">Could not load map data: ' + esc(err) + '</div>';
        console.error(err);
      });
  }

  function decodeProjects(d) {
    const L_ = d.lookups;
    return d.rows.map((r) => {
      const sc = L_.sector_code[r[3]];
      return {
        lon: r[0],
        lat: r[1],
        name: r[2],
        sector: GP_SECTORS[sc] ? sc : '99',
        status: L_.status[r[4]],
        statusCode: L_.status_code[r[4]],
        instype: L_.instype[r[5]],
        fund: L_.fund[r[6]],
        mun: L_.mun[r[7]],
        bgy: r[8],
        start: r[9],
        end: r[10],
        budget: r[11],
        struct: L_.struct[r[12]],
      };
    });
  }

  function decodeFacilities(d) {
    const L_ = d.lookups;
    return d.rows.map((r) => {
      const type = L_.spectype_code[r[3]] || '';
      let grp = type.slice(0, 2) || L_.sector_code[r[4]];
      if (WATER_TYPES.indexOf(type) >= 0) grp = 'W';
      if (!GROUPS[grp]) grp = '03';
      return {
        lon: r[0],
        lat: r[1],
        name: r[2],
        type: L_.spectype[r[3]],
        ti: String(r[3]),
        group: grp,
        owner: L_.instype[r[5]],
        mun: L_.mun[r[6]],
        bgy: r[7],
        struct: L_.struct[r[8]],
      };
    });
  }

  // spec types within each facility group, most common first
  function buildTypeIndex() {
    const m = {};
    st.fac.forEach((f) => {
      const g = m[f.group] || (m[f.group] = {});
      if (!g[f.ti]) g[f.ti] = { ti: f.ti, name: f.type || 'Unspecified', n: 0 };
      g[f.ti].n++;
    });
    Object.keys(m).forEach((g) => {
      st.typesByGroup[g] = Object.values(m[g]).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
    });
  }

  // ---------- Controls ----------
  function indicatorNames() {
    const f = st.mun.features.find((x) => x.properties.indicators);
    return f ? Object.keys(f.properties.indicators) : [];
  }

  function buildIndicatorChips() {
    $('indSelect').innerHTML = indicatorNames()
      .map(
        (n) =>
          '<option value="' +
          esc(n) +
          '"' +
          (n === st.indicator ? ' selected' : '') +
          '>' +
          esc(n) +
          '</option>',
      )
      .join('');
  }

  function bindControls() {
    $('indValueSel').addEventListener('change', (e) => {
      st.valueMode = e.target.value;
      render();
    });
    $('indSelect').addEventListener('change', (e) => {
      st.indicator = e.target.value;
      render();
    });
    document.querySelectorAll('#indLevelSeg .seg-btn').forEach((btn) =>
      btn.addEventListener('click', () => {
        document
          .querySelectorAll('#indLevelSeg .seg-btn')
          .forEach((b) => b.classList.toggle('active', b === btn));
        st.level = btn.dataset.level;
        render();
      }),
    );
    $('indFacSel').addEventListener('change', (e) => {
      st.facMode = e.target.value;
      renderPoints();
      renderFacLegend();
    });
    $('indFacLegend').addEventListener('change', (e) => {
      const tc = e.target.closest('input[data-type]');
      if (tc) {
        if (tc.checked) st.typesOff.delete(tc.dataset.type);
        else st.typesOff.add(tc.dataset.type);
        renderPoints();
        const det = tc.closest('details');
        if (det) {
          const all = det.querySelectorAll('input[data-type]'),
            onN = det.querySelectorAll('input[data-type]:checked').length;
          det.querySelector('summary').textContent =
            'Specific types (' + onN + ' of ' + all.length + ' shown)';
        }
        return;
      }
      const cb = e.target.closest('input[data-grp]');
      if (!cb) return;
      if (cb.checked) st.groupsOn.add(cb.dataset.grp);
      else st.groupsOn.delete(cb.dataset.grp);
      renderPoints();
    });
    $('indFacLegend').addEventListener(
      'toggle',
      (e) => {
        const d = e.target;
        if (!d.dataset || !d.dataset.sub) return;
        if (d.open) st.openGroups.add(d.dataset.sub);
        else st.openGroups.delete(d.dataset.sub);
      },
      true,
    );
    $('indResetBtn').addEventListener('click', () => {
      resetIndView();
      clearSelectedArea();
    });
    $('indGpSel').addEventListener('change', (e) => {
      st.gpMode = e.target.value;
      renderProjects();
      renderGpLegend();
    });
    $('indRoadLegend').addEventListener('change', (e) => {
      const cb = e.target.closest('input[data-road]');
      if (!cb) return;
      if (cb.dataset.surface != null) {
        if (cb.checked) st.roadSurfacesOff.delete(+cb.dataset.surface);
        else st.roadSurfacesOff.add(+cb.dataset.surface);
      } else if (cb.dataset.road === 'proposed') st.roadProposedOn = cb.checked;
      else if (cb.checked) st.roadClassesOn.add(+cb.dataset.road);
      else st.roadClassesOn.delete(+cb.dataset.road);
      buildRoadLayer();
    });
    $('indGpStatus').addEventListener('change', (e) => {
      st.gpStatus = e.target.value;
      renderProjects();
      renderGpLegend();
    });
    $('indGpLegend').addEventListener('change', (e) => {
      const cb = e.target.closest('input[data-gps]');
      if (!cb) return;
      if (cb.checked) st.gpSectorsOn.add(cb.dataset.gps);
      else st.gpSectorsOn.delete(cb.dataset.gps);
      renderProjects();
      renderGpLegend();
    });
  }

  // ---------- Classification (fixed deprivation-rate classes) ----------
  function rate(p) {
    return p.indicators ? p.indicators[st.indicator] : null;
  }
  // "Show data as": percentage (default) or real values = households deprived (rate x households)
  function isReal() {
    return st.valueMode === 'real';
  }
  function hhDep(p) {
    const v = rate(p);
    return v == null || !p.hh_total ? null : Math.round((v / 100) * p.hh_total);
  }
  function valText(p) {
    if (!isReal()) return '<b>' + fmt(rate(p)) + '</b> of households deprived';
    const n = hhDep(p);
    return n == null
      ? '<b>–</b>'
      : '<b>' +
          n.toLocaleString() +
          '</b> of ' +
          Number(p.hh_total).toLocaleString() +
          ' households deprived';
  }

  function rateClass(v) {
    if (v == null || isNaN(v)) return NO_DATA;
    return RATE_CLASSES.find((c) => c.test(v));
  }

  function colorFor(v) {
    const c = rateClass(v);
    return c ? c.color : '#d9d9d9';
  }

  // ---------- Rendering ----------
  function render() {
    const fc = st.level === 'mun' ? st.mun : st.bgy;
    st.prov = provRate();
    renderPolygons(fc);
    // keep a selected municipality's barangays shown (recoloured for the current indicator)
    if (st.level === 'mun' && st.selected && st.selected.level === 'mun') showCovered(st.selected.props);
    else clearCovered();
    if (!st.roadLayer) buildRoadLayer();
    renderPoints();
    renderProjects();
    renderGpLegend();
    renderRoadLegend();
    orderLayers();
    renderLabels();
    renderLegend();
    renderFacLegend();
    renderSummary(fc);
  }

  function renderPolygons(fc) {
    if (!st.ready) return;
    if (st.polyLayer) st.map.removeLayer(st.polyLayer);
    if (st.outlineLayer) {
      st.map.removeLayer(st.outlineLayer);
      st.outlineLayer = null;
    }
    const isMun = st.level === 'mun';
    const ranked = fc.features
      .filter((f) => rate(f.properties) != null)
      .sort((a, b) => rate(b.properties) - rate(a.properties));
    const rankOf = new Map();
    ranked.forEach((f, i) => rankOf.set(f, i + 1));
    const quickTip = (f) => {
      const p = f.properties,
        v = rate(p);
      let cmp = '';
      if (v != null && st.prov != null) {
        const d = v - st.prov;
        cmp =
          '<br><span style="color:#6b7686">' +
          Math.abs(d).toFixed(1) +
          ' pts ' +
          (d >= 0 ? 'above' : 'below') +
          ' provincial rate (' +
          fmt(st.prov) +
          ')</span>';
      }
      const m0 =
        p.mpi_headcount_hh != null && p.mpi_intensity_hh != null
          ? (((p.mpi_headcount_hh / 100) * p.mpi_intensity_hh) / 100).toFixed(3)
          : '–';
      return (
        '<div><b>' +
        esc(p.mpi_name) +
        '</b>' +
        (isMun ? '' : ' &middot; ' + esc(p.mun_name)) +
        '<br>' +
        '<span class="legend-swatch" style="display:inline-block;vertical-align:middle;margin-right:5px;background:' +
        colorFor(v) +
        '"></span>' +
        esc(st.indicator) +
        ': ' +
        valText(p) +
        cmp +
        '<br>Rank ' +
        (rankOf.get(f) || '–') +
        ' of ' +
        ranked.length +
        ' ' +
        (isMun ? 'municipalities' : 'barangays') +
        ' (1 = most deprived)' +
        '<br>MPI (M0): ' +
        m0 +
        (p.hh_total ? ' &middot; ' + Number(p.hh_total).toLocaleString() + ' households' : '') +
        '</div>'
      );
    };
    st.polyLayer = L.geoJSON(fc, {
      style: (f) => polyStyle(f.properties),
      onEachFeature: (f, layer) => {
        const p = f.properties;
        layer.bindTooltip(quickTip(f), { sticky: true, className: 'mpi-tip' });
        layer.on('mouseover', () => layer.setStyle({ weight: isMun ? 3 : 2 }));
        layer.on('mouseout', () => st.polyLayer.resetStyle(layer));
        layer.on('click', () => {
          st.map.fitBounds(layer.getBounds(), { maxZoom: 13, padding: [20, 20] });
          selectArea(p);
        });
      },
    }).addTo(st.map);
    if (!isMun) {
      // keep municipal boundaries visible over the barangay choropleth for orientation
      st.outlineLayer = L.geoJSON(st.mun, {
        style: { fill: false, color: '#2b2f33', weight: 1.3 },
        interactive: false,
      }).addTo(st.map);
    }
    if (st.pointLayer) st.pointLayer.bringToFront();
  }

  function visibleGroups() {
    if (st.facMode === 'none') return [];
    const base = st.facMode === 'related' ? RELATED[st.indicator] || [] : GROUP_ORDER;
    return base.filter((g) => st.groupsOn.has(g));
  }

  // ---------- Selected-area filter: points and roads show only inside the selected area ----------
  function prepGeom(geom) {
    const polys =
      geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
    return polys.map((rings) => {
      let x1 = Infinity,
        y1 = Infinity,
        x2 = -Infinity,
        y2 = -Infinity;
      rings[0].forEach(([x, y]) => {
        if (x < x1) x1 = x;
        if (x > x2) x2 = x;
        if (y < y1) y1 = y;
        if (y > y2) y2 = y;
      });
      return { rings, x1, y1, x2, y2 };
    });
  }
  function inRing(x, y, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0],
        yi = ring[i][1],
        xj = ring[j][0],
        yj = ring[j][1];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function inGeom(lat, lon, g) {
    return g.some(
      (p) =>
        lon >= p.x1 &&
        lon <= p.x2 &&
        lat >= p.y1 &&
        lat <= p.y2 &&
        inRing(lon, lat, p.rings[0]) &&
        !p.rings.slice(1).some((h) => inRing(lon, lat, h)),
    );
  }
  // prepared geometry of the selected municipality or barangay, or null when nothing is selected
  function selGeom() {
    if (!st.selected) return null;
    const fc = st.selected.level === 'mun' ? st.mun : st.bgy;
    const f = fc && fc.features.find((x) => x.properties === st.selected.props);
    if (!f) return null;
    if (!f._prep) f._prep = prepGeom(f.geometry);
    return f._prep;
  }
  // keep the parts of each road line inside the area; crossings are cut at the boundary
  function clipLines(lines, g) {
    const out = [];
    const edge = (a, b) => {
      // point on segment a(in) -> b(out) closest to the boundary
      let lo = 0,
        hi = 1;
      for (let k = 0; k < 14; k++) {
        const m = (lo + hi) / 2,
          la = a[0] + (b[0] - a[0]) * m,
          lo2 = a[1] + (b[1] - a[1]) * m;
        if (inGeom(la, lo2, g)) lo = m;
        else hi = m;
      }
      return [a[0] + (b[0] - a[0]) * lo, a[1] + (b[1] - a[1]) * lo];
    };
    lines.forEach((line) => {
      let run = null,
        prevIn = false;
      line.forEach((pt, i) => {
        const inside = inGeom(pt[0], pt[1], g);
        if (inside) {
          if (!run) {
            run = [];
            if (i > 0) run.push(edge(pt, line[i - 1]));
          }
          run.push(pt);
        } else if (prevIn) {
          run.push(edge(line[i - 1], pt));
          out.push(run);
          run = null;
        }
        prevIn = inside;
      });
      if (run && run.length > 1) out.push(run);
    });
    return out;
  }
  function refreshSelectionLayers() {
    renderPoints();
    renderProjects();
    buildRoadLayer();
    orderLayers();
  }

  function renderPoints() {
    if (!st.ready) return;
    if (st.pointLayer) {
      st.map.removeLayer(st.pointLayer);
      st.pointLayer = null;
    }
    const groups = visibleGroups();
    const g = selGeom();
    const pts = st.fac.filter(
      (f) => groups.indexOf(f.group) >= 0 && !st.typesOff.has(f.ti) && (!g || inGeom(f.lat, f.lon, g)),
    );
    st.pointLayer = L.featureGroup(
      pts.map((f) =>
        L.circleMarker([f.lat, f.lon], {
          radius: 4.2,
          weight: 1,
          color: '#ffffff',
          fillColor: GROUPS[f.group].color,
          fillOpacity: 0.95,
        })
          .bindTooltip(
            '<div><b>' +
              esc(f.name) +
              '</b><br>' +
              esc(f.type) +
              '<br><span style="color:#6b7686">Brgy. ' +
              esc(f.bgy) +
              ', ' +
              esc(f.mun) +
              '</span></div>',
            { direction: 'top', offset: [0, -4], className: 'mpi-tip' },
          )
          .bindPopup(
            '<div class="fac-pop"><b>' +
              esc(f.name) +
              '</b><br>' +
              esc(f.type) +
              '<br><span>' +
              esc(GROUPS[f.group].label) +
              ' &middot; ' +
              esc(f.struct) +
              '</span>' +
              '<br><span>' +
              esc(f.owner) +
              '</span>' +
              '<br><span>Brgy. ' +
              esc(f.bgy) +
              ', ' +
              esc(f.mun) +
              '</span>' +
              '<br><span class="coord">' +
              f.lat.toFixed(5) +
              ', ' +
              f.lon.toFixed(5) +
              '</span></div>',
          ),
      ),
    ).addTo(st.map);
    orderLayers();
    $('indFacCount').textContent =
      st.facMode === 'none'
        ? 'Facilities hidden'
        : pts.length.toLocaleString() + ' of ' + st.fac.length.toLocaleString() + ' service facilities shown';
  }

  function renderLegend() {
    const fc = st.level === 'mun' ? st.mun : st.bgy;
    const counts = RATE_CLASSES.map(() => 0);
    fc.features.forEach((f) => {
      const c = rateClass(rate(f.properties));
      if (c) counts[RATE_CLASSES.indexOf(c)]++;
    });
    const short = st.level === 'mun' ? 'Muns' : 'BGYs';
    const unit = st.level === 'mun' ? 'municipalities' : 'barangays';
    let html =
      '<h4>' + esc(st.indicator) + '</h4><div class="ind-leg-sub">Deprivation rate · Households (%)</div>';
    RATE_CLASSES.forEach((c, i) => {
      html +=
        '<div class="legend-row" title="' +
        counts[i] +
        ' ' +
        unit +
        '"><span class="legend-swatch" style="background:' +
        c.color +
        '"></span>' +
        c.label +
        ' <span class="ind-leg-n">' +
        counts[i] +
        '</span></div>';
    });
    html +=
      '<div class="ind-leg-note">Number after each class = ' + short + ' (' + unit + ') in that class</div>';
    $('indLegend').innerHTML = html;
  }

  function renderFacLegend() {
    const related = RELATED[st.indicator] || [];
    const list = st.facMode === 'related' ? related : st.facMode === 'all' ? GROUP_ORDER : [];
    let html;
    if (st.facMode === 'related' && !related.length) {
      html =
        '<p class="muted-sm">No facility type in the SF layer maps directly to this indicator. Choose <b>All facilities</b> to show every facility.</p>';
    } else if (st.facMode === 'none') {
      html = '<p class="muted-sm">Facility points are hidden.</p>';
    } else {
      const counts = {};
      st.fac.forEach((f) => {
        counts[f.group] = (counts[f.group] || 0) + 1;
      });
      html = list
        .map((g) => {
          const types = st.typesByGroup[g] || [];
          const on = types.filter((t) => !st.typesOff.has(t.ti)).length;
          return (
            '<div class="fac-grp"><label class="fac-row"><input type="checkbox" data-grp="' +
            g +
            '"' +
            (st.groupsOn.has(g) ? ' checked' : '') +
            '>' +
            '<span class="fac-dot" style="background:' +
            GROUPS[g].color +
            '"></span>' +
            esc(GROUPS[g].label) +
            ' <span class="muted-sm">(' +
            (counts[g] || 0).toLocaleString() +
            ')</span></label>' +
            (types.length
              ? '<details class="fac-sub" data-sub="' +
                g +
                '"' +
                (st.openGroups.has(g) ? ' open' : '') +
                '><summary>Specific types (' +
                on +
                ' of ' +
                types.length +
                ' shown)</summary>' +
                types
                  .map(
                    (t) =>
                      '<label class="fac-subrow"><input type="checkbox" data-type="' +
                      t.ti +
                      '"' +
                      (st.typesOff.has(t.ti) ? '' : ' checked') +
                      '>' +
                      '<span>' +
                      esc(t.name) +
                      ' <span class="muted-sm">(' +
                      t.n.toLocaleString() +
                      ')</span></span></label>',
                  )
                  .join('') +
                '</details>'
              : '') +
            '</div>'
          );
        })
        .join('');
    }
    $('indFacLegend').innerHTML = html;
  }

  function provRate() {
    let num = 0,
      den = 0;
    st.mun.features.forEach((f) => {
      const v = rate(f.properties),
        h = f.properties.hh_total;
      if (v != null && h) {
        num += v * h;
        den += h;
      }
    });
    return den ? num / den : null;
  }

  function renderSummary() {
    // household-weighted provincial rate for the selected indicator
    let num = 0,
      den = 0;
    st.mun.features.forEach((f) => {
      const v = rate(f.properties),
        h = f.properties.hh_total;
      if (v != null && h) {
        num += v * h;
        den += h;
      }
    });
    const prov = den ? num / den : null;
    let dep = 0,
      tot = 0;
    st.mun.features.forEach((f) => {
      const n = hhDep(f.properties);
      if (n != null) {
        dep += n;
        tot += f.properties.hh_total;
      }
    });
    $('indSummary').innerHTML = isReal()
      ? '<div class="ind-stat"><div class="v">' +
        dep.toLocaleString() +
        '</div><div class="l">Households deprived province-wide, of ' +
        tot.toLocaleString() +
        ' (' +
        fmt(prov) +
        ')</div></div>'
      : '<div class="ind-stat"><div class="v">' +
        fmt(prov) +
        '</div><div class="l">Provincial deprivation rate (household-weighted)</div></div>';
  }

  // ---------- Government project points ----------
  function gpVisibleSectors() {
    if (st.gpMode === 'none') return [];
    const base = st.gpMode === 'related' ? GP_RELATED[st.indicator] || [] : GP_ORDER;
    return base.filter((c) => st.gpSectorsOn.has(c));
  }

  function gpStatusOk(p) {
    return st.gpStatus === 'all' || p.statusCode === st.gpStatus;
  }

  function renderProjects() {
    if (!st.ready) return;
    if (st.gpLayer) {
      st.map.removeLayer(st.gpLayer);
      st.gpLayer = null;
    }
    const secs = gpVisibleSectors();
    const g = selGeom();
    const pts = st.gp.filter(
      (p) => secs.indexOf(p.sector) >= 0 && gpStatusOk(p) && (!g || inGeom(p.lat, p.lon, g)),
    );
    st.gpShown = pts;
    st.gpLayer = L.featureGroup(
      pts.map((p) =>
        L.circleMarker([p.lat, p.lon], {
          radius: 4.6,
          weight: 2,
          color: '#0b2e4f',
          dashArray: p.statusCode === '2' ? '2,2' : null,
          fillColor: GP_SECTORS[p.sector].color,
          fillOpacity: 0.95,
        })
          .bindTooltip(
            '<div><b>' +
              esc(p.name) +
              '</b><br>' +
              esc(GP_SECTORS[p.sector].label) +
              ' &middot; ' +
              esc(p.status) +
              ' &middot; ' +
              peso(p.budget) +
              '<br><span style="color:#6b7686">Brgy. ' +
              esc(p.bgy) +
              ', ' +
              esc(p.mun) +
              '</span></div>',
            { direction: 'top', offset: [0, -4], className: 'mpi-tip' },
          )
          .bindPopup(
            '<div class="fac-pop gp-pop"><b>' +
              esc(p.name) +
              '</b>' +
              '<br><span class="gp-tag" style="background:' +
              GP_SECTORS[p.sector].color +
              '"></span>' +
              esc(GP_SECTORS[p.sector].label) +
              ' &middot; <b class="gp-status s' +
              esc(p.statusCode) +
              '">' +
              esc(p.status) +
              '</b>' +
              '<br><span>Budget: <b>' +
              peso(p.budget) +
              '</b></span>' +
              '<br><span>Start: ' +
              esc(p.start || '–') +
              ' &middot; Completion: ' +
              esc(p.end || '–') +
              '</span>' +
              '<br><span>Implemented by: ' +
              esc(p.instype) +
              '</span>' +
              '<br><span>Fund source: ' +
              esc(p.fund) +
              '</span>' +
              '<br><span>' +
              esc(p.struct) +
              '</span>' +
              '<br><span>Brgy. ' +
              esc(p.bgy) +
              ', ' +
              esc(p.mun) +
              '</span>' +
              '<br><span class="coord">' +
              p.lat.toFixed(5) +
              ', ' +
              p.lon.toFixed(5) +
              '</span></div>',
          ),
      ),
    ).addTo(st.map);
    orderLayers();
    const total = pts.reduce((a, p) => a + (p.budget || 0), 0);
    $('indGpCount').textContent =
      st.gpMode === 'none'
        ? 'Projects hidden'
        : pts.length.toLocaleString() +
          ' of ' +
          st.gp.length.toLocaleString() +
          ' government projects (' +
          pesoShort(total) +
          ')';
  }

  // ---------- Road network (PGNS LRND Road Network 2025 shapefile) ----------
  // Drawn on the same canvas as the areas, above the area colours and below the facility/project points.
  const ROAD_STYLE = [
    { color: '#6a1b9a', w: 3.6, casing: true }, // National Road
    { color: '#0039a6', w: 3.0, casing: true }, // Provincial Road
    { color: '#37474f', w: 1.5 }, // Municipal Road
    { color: '#78909c', w: 0.8 }, // Barangay Road
  ];
  function buildRoadLayer() {
    if (!st.ready) return;
    if (st.roadLayer) {
      st.map.removeLayer(st.roadLayer);
      st.roadLayer = null;
    }
    if (!st.roadsOn || !st.roads) return;
    const gs = st.roads.groups
      .filter((g) => st.roadClassesOn.has(g.c) && (!g.p || st.roadProposedOn) && !st.roadSurfacesOff.has(g.s))
      .sort((a, b) => b.c - a.c || a.p - b.p); // minor roads first, so major roads draw on top
    const area = selGeom();
    const layers = [];
    gs.forEach((g0) => {
      const g = area ? { c: g0.c, p: g0.p, lines: clipLines(g0.lines, area) } : g0;
      if (!g.lines.length) return;
      const s = ROAD_STYLE[g.c];
      if (s.casing && !g.p)
        layers.push(
          L.polyline(g.lines, {
            color: '#ffffff',
            weight: s.w + 2.2,
            opacity: 0.9,
            interactive: false,
            lineCap: 'round',
            lineJoin: 'round',
          }),
        );
      layers.push(
        L.polyline(g.lines, {
          color: s.color,
          weight: s.w,
          opacity: g.p ? 0.85 : 0.95,
          interactive: false,
          dashArray: g.p ? '5 4' : null,
          lineCap: g.p ? 'butt' : 'round',
          lineJoin: 'round',
        }),
      );
    });
    st.roadLayer = L.featureGroup(layers).addTo(st.map);
    orderLayers();
  }
  // canvas draw order: areas < roads < facility points < project points
  function orderLayers() {
    if (st.roadLayer) st.roadLayer.bringToFront();
    if (st.pointLayer) st.pointLayer.bringToFront();
    if (st.gpLayer) st.gpLayer.bringToFront();
  }
  function roadClassesShown() {
    return st.roadsOn && st.roads ? [0, 1, 2, 3].filter((c) => st.roadClassesOn.has(c)) : [];
  }
  function renderRoadLegend() {
    const box = $('indRoadLegend');
    if (!box) return;
    if (!st.roads) {
      box.innerHTML = '<p class="muted-sm">Road data could not be loaded.</p>';
      return;
    }
    if (!st.roadsOn) {
      box.innerHTML =
        '<p class="muted-sm">Road network is hidden. Tick <b>Road network</b> on the map to show it.</p>';
      return;
    }
    const km = (v) => Number(v).toLocaleString('en-PH', { maximumFractionDigits: 1 }) + ' km';
    const propKm = st.roads.stats.reduce((a, s) => a + s.pkm, 0),
      propN = st.roads.stats.reduce((a, s) => a + s.pn, 0);
    box.innerHTML =
      st.roads.classes
        .map((name, c) => {
          const s = ROAD_STYLE[c],
            t = st.roads.stats[c];
          return (
            '<label class="fac-row"><input type="checkbox" data-road="' +
            c +
            '"' +
            (st.roadClassesOn.has(c) ? ' checked' : '') +
            '>' +
            '<span class="road-swatch" style="border-top:' +
            Math.max(2, s.w) +
            'px solid ' +
            s.color +
            '"></span>' +
            esc(name) +
            ' <span class="muted-sm">(' +
            km(t.km) +
            ')</span></label>'
          );
        })
        .join('') +
      '<label class="fac-row"><input type="checkbox" data-road="proposed"' +
      (st.roadProposedOn ? ' checked' : '') +
      '>' +
      '<span class="road-swatch dashed"></span>Proposed roads <span class="muted-sm">(' +
      propN.toLocaleString() +
      ' segments, ' +
      km(propKm) +
      ')</span></label>' +
      '<p class="muted-sm gp-note">Solid = existing; dashed = proposed. Lengths are from the LRND road inventory.</p>' +
      (st.roads.surfaces
        ? '<h5 class="road-sub">Surface type</h5>' +
          st.roads.surfaces
            .map((name, i) => {
              const t = st.roads.surface_stats[i];
              return (
                '<label class="fac-row"><input type="checkbox" data-road="surface" data-surface="' +
                i +
                '"' +
                (st.roadSurfacesOff.has(i) ? '' : ' checked') +
                '>' +
                esc(name) +
                ' <span class="muted-sm">(' +
                t.n.toLocaleString() +
                ' segments, ' +
                km(t.km) +
                ')</span></label>'
              );
            })
            .join('')
        : '');
  }
  function roadSurfaceNote() {
    if (!st.roads || !st.roads.surfaces || !st.roadSurfacesOff.size) return '';
    return ' · surface: ' + st.roads.surfaces.filter((n, i) => !st.roadSurfacesOff.has(i)).join(', ');
  }

  function renderGpLegend() {
    const box = $('indGpLegend');
    if (!box) return;
    const related = GP_RELATED[st.indicator] || [];
    if (st.gpMode === 'none') {
      box.innerHTML = '<p class="muted-sm">Government project points are hidden.</p>';
      return;
    }
    if (st.gpMode === 'related' && !related.length) {
      box.innerHTML =
        '<p class="muted-sm">No government project sector maps directly to this indicator. Choose <b>All projects</b> to show every project.</p>';
      return;
    }
    const list = st.gpMode === 'related' ? related : GP_ORDER;
    const cnt = {},
      bud = {};
    st.gp.forEach((p) => {
      if (gpStatusOk(p)) {
        cnt[p.sector] = (cnt[p.sector] || 0) + 1;
        bud[p.sector] = (bud[p.sector] || 0) + (p.budget || 0);
      }
    });
    box.innerHTML =
      list
        .map(
          (c) =>
            '<label class="fac-row"><input type="checkbox" data-gps="' +
            c +
            '"' +
            (st.gpSectorsOn.has(c) ? ' checked' : '') +
            '>' +
            '<span class="fac-dot gp-dot" style="background:' +
            GP_SECTORS[c].color +
            '"></span>' +
            esc(GP_SECTORS[c].label) +
            ' <span class="muted-sm">(' +
            (cnt[c] || 0).toLocaleString() +
            ' &middot; ' +
            pesoShort(bud[c] || 0) +
            ')</span></label>',
        )
        .join('') +
      '<p class="muted-sm gp-note">Navy ring = government project; dashed ring = ongoing. Budget is the total allotted budget.</p>';
  }

  // ---------- Selected-area focus: the clicked area stays solid (and pulses) while the others fade ----------
  function polyStyle(p) {
    const isMun = st.level === 'mun';
    const s = {
      fillColor: colorFor(rate(p)),
      fillOpacity: 0.75,
      color: '#5a5f66',
      weight: isMun ? 1.1 : 0.4,
      opacity: 1,
    };
    const t = st.focusT || 0,
      sel = st.selected;
    if (!sel || sel.level !== st.level || t === 0) return s;
    if (sel.props === p) {
      s.fillOpacity = Math.min(1, 0.75 + 0.15 * t) * (st.pulse == null ? 1 : st.pulse);
      s.weight = (isMun ? 1.1 : 0.4) + 2.4 * t;
      s.color = '#0b2e4f';
    } else {
      s.fillOpacity = 0.75 * (1 - 0.65 * t);
      s.opacity = 1 - 0.5 * t;
    }
    return s;
  }

  function restylePolys() {
    if (st.polyLayer) st.polyLayer.setStyle((f) => polyStyle(f.properties));
  }
  const easeIO = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  let focusRun = 0;

  function animateAreaFocus(to, then) {
    const from = st.focusT || 0,
      dur = 450,
      start = performance.now(),
      id = ++focusRun;
    st.pulse = null;
    (function step(now) {
      if (id !== focusRun) return;
      const x = Math.min(1, ((now || performance.now()) - start) / dur);
      st.focusT = from + (to - from) * easeIO(x);
      restylePolys();
      if (x < 1) requestAnimationFrame(step);
      else if (then) then(id);
    })(start);
  }

  function pulseArea(id) {
    const dur = 1200,
      start = performance.now();
    (function step(now) {
      if (id !== focusRun) return;
      const x = Math.min(1, ((now || performance.now()) - start) / dur);
      st.pulse = 1 - 0.4 * Math.sin(x * Math.PI * 2) ** 2;
      restylePolys();
      if (x < 1) requestAnimationFrame(step);
      else {
        st.pulse = null;
        restylePolys();
      }
    })(start);
  }

  function selectArea(props) {
    st.selected = { level: st.level, props };
    if (st.level === 'mun') showCovered(props);
    else clearCovered();
    refreshSelectionLayers();
    st.focusT = 0;
    animateAreaFocus(1, pulseArea);
    renderLabels();
  }

  function clearSelectedArea() {
    if (!st.selected) return;
    clearCovered();
    animateAreaFocus(0, () => {
      st.selected = null;
      restylePolys();
      renderLabels();
      refreshSelectionLayers();
    });
  }

  // ---------- Covered barangays: a selected municipality shows its barangays, coloured by the indicator ----------
  function coveredIdxFor(munProps) {
    const code = Number(munProps.adm3_psgc),
      out = [];
    st.bgy.features.forEach((f, i) => {
      const p = f.properties;
      if (
        (p.mun_psgc != null && Number(p.mun_psgc) === code) ||
        (p.mun_psgc == null && p.mun_name === munProps.mpi_name)
      )
        out.push(i);
    });
    return out;
  }

  function clearCovered() {
    if (st.coveredLayer) {
      st.map.removeLayer(st.coveredLayer);
      st.coveredLayer = null;
    }
    st.coveredIdx = [];
    renderCoveredList(null);
  }

  function showCovered(munProps) {
    clearCovered();
    if (!st.ready || !munProps) return;
    const idx = coveredIdxFor(munProps);
    st.coveredIdx = idx;
    const fc = { type: 'FeatureCollection', features: idx.map((i) => st.bgy.features[i]) };
    const tip = (p) =>
      '<div><b>' +
      esc(p.mpi_name) +
      '</b> &middot; ' +
      esc(p.mun_name) +
      '<br>' +
      '<span class="legend-swatch" style="display:inline-block;vertical-align:middle;margin-right:5px;background:' +
      colorFor(rate(p)) +
      '"></span>' +
      esc(st.indicator) +
      ': ' +
      valText(p) +
      '<br><span style="color:#6b7686">Click for this barangay\'s map</span></div>';
    const polys = L.geoJSON(fc, {
      style: (f) => ({
        fillColor: colorFor(rate(f.properties)),
        fillOpacity: 0.9,
        color: '#ffffff',
        weight: 1,
      }),
      onEachFeature: (f, layer) => {
        layer.bindTooltip(tip(f.properties), { sticky: true, className: 'mpi-tip' });
        layer.on('mouseover', () => layer.setStyle({ weight: 2.5, color: '#0b2e4f' }));
        layer.on('mouseout', () => polys.resetStyle(layer));
        layer.on('click', () => openIndBarangay(f));
      },
    });
    const munFeat = st.mun.features.find((f) => f.properties === munProps);
    const outline = munFeat
      ? L.geoJSON(munFeat, { style: { fill: false, color: '#0b2e4f', weight: 3 }, interactive: false })
      : null;
    st.coveredLayer = L.featureGroup(outline ? [polys, outline] : [polys]).addTo(st.map);
    orderLayers();
    if (st.pointLayer) st.pointLayer.bringToFront();
    renderCoveredList(munProps, idx);
  }

  // switch to barangay level and select that barangay
  function openIndBarangay(f) {
    if (st.level !== 'bgy') {
      document
        .querySelectorAll('#indLevelSeg .seg-btn')
        .forEach((b) => b.classList.toggle('active', b.dataset.level === 'bgy'));
      st.level = 'bgy';
      st.selected = null;
      st.focusT = 0;
      render();
    }
    let target = null;
    if (st.polyLayer)
      st.polyLayer.eachLayer((l) => {
        if (l.feature === f) target = l;
      });
    if (target) st.map.fitBounds(target.getBounds(), { maxZoom: 14, padding: [20, 20] });
    selectArea(f.properties);
  }

  function renderCoveredList(munProps, idx) {
    const box = $('indCovered');
    if (!box) return;
    if (!munProps || !idx || !idx.length) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    const key = (p) => (isReal() ? hhDep(p) : rate(p)) || 0;
    const feats = idx.map((i) => st.bgy.features[i]).sort((a, b) => key(b.properties) - key(a.properties));
    box.hidden = false;
    box.innerHTML =
      '<h4>Covered barangays &mdash; ' +
      esc(munProps.mpi_name) +
      ' <span class="muted-sm">(' +
      feats.length +
      ', highest ' +
      esc(st.indicator) +
      ' first; value = ' +
      (isReal() ? 'households deprived' : 'share of households deprived, 0 to 1') +
      ')</span></h4><div class="cov-list">' +
      feats
        .map((f, k) => {
          const p = f.properties,
            v = rate(p);
          const real =
            v == null || isNaN(v)
              ? '–'
              : isReal()
                ? hhDep(p) == null
                  ? '–'
                  : hhDep(p).toLocaleString()
                : (v / 100).toFixed(3);
          const hh =
            v != null && p.hh_total
              ? ' · about ' +
                Math.round((v / 100) * p.hh_total).toLocaleString() +
                ' of ' +
                Number(p.hh_total).toLocaleString() +
                ' households'
              : '';
          return (
            '<button type="button" class="cov-chip" data-k="' +
            k +
            '" title="' +
            esc(fmt(v) + hh) +
            '">' +
            '<span class="cov-sw" style="background:' +
            colorFor(v) +
            '"></span>' +
            esc(p.mpi_name) +
            ' <b>' +
            real +
            '</b></button>'
          );
        })
        .join('') +
      '</div>';
    box
      .querySelectorAll('.cov-chip')
      .forEach((b) => b.addEventListener('click', () => openIndBarangay(feats[+b.dataset.k])));
  }

  // ---------- Area name labels (municipality or barangay, following the level toggle) ----------
  // Labels that would overlap are skipped (larger areas first), so more names appear as you zoom in.
  const labelMeasure = document.createElement('canvas').getContext('2d');
  const LABEL_FONT = {
    mun: 'bold 12px Arial, Helvetica, sans-serif',
    bgy: '10.5px Arial, Helvetica, sans-serif',
  };

  // Label layout shared by the map and the exported image.
  // Order: selected area, the selected municipality's barangays, then everything else (larger areas first).
  // Each label tries its own spot, then small nudges up/down/left/right; municipality names, the selected
  // area and a selected municipality's barangays are always kept (placed at their own spot if nothing is free),
  // other barangay names are skipped only when every nudge would overlap (zoom in to see more of them).
  // withValue adds a second line with the area's deprivation rate (used for the export).
  // valuesOnSelected: when an area is selected, values are shown only for it (and a selected municipality's
  // barangays); every other area keeps its name without a value.
  function layoutLabels(withValue, valuesOnSelected) {
    const out = [];
    const isMun = st.level === 'mun';
    const fc = isMun ? st.mun : st.bgy;
    const pts = st.labelPts && st.labelPts[isMun ? 'mun' : 'bgy'];
    if (!fc || !pts || pts.length !== fc.features.length) return out;
    const size = st.map.getSize();
    const FONTS = {
      mun: LABEL_FONT.mun,
      bgy: LABEL_FONT.bgy,
      munSel: 'bold 14px Arial, Helvetica, sans-serif',
      bgySel: 'bold 12.5px Arial, Helvetica, sans-serif',
    };
    const VFONT = {
      mun: 'bold 11.5px Arial, Helvetica, sans-serif',
      bgy: 'bold 10px Arial, Helvetica, sans-serif',
    };
    const boxes = [];
    const hit = (bx) => boxes.some((b) => bx.x1 < b.x2 && bx.x2 > b.x1 && bx.y1 < b.y2 && bx.y2 > b.y1);
    const mv = (bx, dx, dy) => ({ x1: bx.x1 + dx, x2: bx.x2 + dx, y1: bx.y1 + dy, y2: bx.y2 + dy });
    const done = new Set();

    let hasSel = false,
      ownPhase = true; // ownPhase: placing the selected area and its barangays
    function place(i, feat, pt, kind, isSel, keep) {
      if (done.has(kind + i)) return;
      const name = feat.properties.mpi_name;
      if (!name || !pt) return;
      done.add(kind + i);
      const font = FONTS[kind + (isSel ? 'Sel' : '')];
      const lh = (kind === 'mun' ? 15 : 13) + (isSel ? 3 : 0);
      labelMeasure.font = font;
      let w = Math.ceil(labelMeasure.measureText(name).width) + 6;
      let value = null,
        vfont = null,
        vh = 0;
      if (withValue && !(valuesOnSelected && hasSel && !ownPhase)) {
        const v = rate(feat.properties);
        value = v == null || isNaN(v) ? 'No data' : fmt(v);
        vfont = VFONT[kind];
        vh = kind === 'mun' ? 13 : 11;
        labelMeasure.font = vfont;
        w = Math.max(w, Math.ceil(labelMeasure.measureText(value).width) + 6);
      }
      const h = lh + vh;
      const ll = L.latLng(pt[0], pt[1]);
      const c = st.map.latLngToContainerPoint(ll);
      const box = { x1: c.x - w / 2 - 2, y1: c.y - h / 2 - 1, x2: c.x + w / 2 + 2, y2: c.y + h / 2 + 1 };
      if (box.x2 < 0 || box.y2 < 0 || box.x1 > size.x || box.y1 > size.y) return;
      const sy = h + 2,
        sx = Math.round(w * 0.6);
      const tries = [
        [0, 0],
        [0, -sy],
        [0, sy],
        [sx, 0],
        [-sx, 0],
        [sx, -sy],
        [-sx, -sy],
        [sx, sy],
        [-sx, sy],
        [0, -2 * sy],
        [0, 2 * sy],
        [0, -3 * sy],
        [0, 3 * sy],
      ];
      let t = tries.find(([dx, dy]) => !hit(mv(box, dx, dy)));
      if (!t && (keep || isSel || kind === 'mun')) {
        // names that must stay: search a wider ring of spots, nearest first
        const ring = [];
        for (let gy = -6; gy <= 6; gy++) for (let gx = -4; gx <= 4; gx++) ring.push([gx * sx, gy * sy]);
        ring.sort((a, b) => Math.hypot(a[0], a[1] * 1.6) - Math.hypot(b[0], b[1] * 1.6));
        const inView = (bx) => bx.x1 >= 0 && bx.y1 >= 0 && bx.x2 <= size.x && bx.y2 <= size.y;
        t = ring.find(([dx, dy]) => {
          const m = mv(box, dx, dy);
          return inView(m) && !hit(m);
        });
      }
      if (!t) {
        if (!keep) return;
        t = [0, 0];
      }
      boxes.push(mv(box, t[0], t[1]));
      out.push({ name, ll, font, kind, isSel, w, h, lh, dx: t[0], dy: t[1], value, vfont, vh });
    }

    const byArea = (feats) => (a, b) =>
      (feats[b].properties.area_crs || 0) - (feats[a].properties.area_crs || 0);
    const kind = isMun ? 'mun' : 'bgy';
    const selIdx =
      st.selected && st.selected.level === st.level
        ? fc.features.findIndex((f) => f.properties === st.selected.props)
        : -1;
    hasSel = selIdx >= 0;
    if (selIdx >= 0) place(selIdx, fc.features[selIdx], pts[selIdx], kind, true, true);
    if (st.coveredIdx && st.coveredIdx.length && st.labelPts.bgy) {
      st.coveredIdx
        .slice()
        .sort(byArea(st.bgy.features))
        .forEach((i) => place(i, st.bgy.features[i], st.labelPts.bgy[i], 'bgy', false, true));
    }
    ownPhase = false;
    fc.features
      .map((f, i) => i)
      .filter((i) => i !== selIdx)
      .sort(byArea(fc.features))
      .forEach((i) => place(i, fc.features[i], pts[i], kind, false, kind === 'mun'));
    return out;
  }

  function renderLabels() {
    if (!st.ready || !st.labelLayer) return;
    st.labelLayer.clearLayers();
    st.placedLabels = layoutLabels(false);
    st.placedLabels.forEach((lb) => {
      L.marker(lb.ll, {
        interactive: false,
        keyboard: false,
        zIndexOffset: lb.isSel ? 1000 : 0,
        icon: L.divIcon({
          className: 'ind-label ' + lb.kind + (lb.isSel ? ' sel' : ''),
          html: esc(lb.name),
          iconSize: [lb.w, lb.h],
          iconAnchor: [lb.w / 2 - lb.dx, lb.h / 2 - lb.dy],
        }),
      }).addTo(st.labelLayer);
    });
  }

  // Municipal Summary for the export: totals for the selected municipality only (none when nothing is selected).
  // A selected barangay counts as its municipality.
  function municipalSummary() {
    if (!st.selected) return null;
    let mp = st.selected.props;
    if (st.selected.level === 'bgy') {
      const m = st.mun.features.find(
        (f) =>
          Number(f.properties.adm3_psgc) === Number(mp.mun_psgc) || f.properties.mpi_name === mp.mun_name,
      );
      if (!m) return null;
      mp = m.properties;
    }
    const idx = coveredIdxFor(mp);
    let top = null,
      ties = 0,
      hv = 0,
      nd = 0;
    idx.forEach((i) => {
      const q = st.bgy.features[i].properties,
        v = rate(q);
      if (v == null || isNaN(v)) {
        nd++;
        return;
      }
      if (v > 45) hv++;
      if (!top || v > top.v) {
        top = { v, name: q.mpi_name };
        ties = 1;
      } else if (v === top.v) ties++;
    });
    return { name: mp.mpi_name, rate: rate(mp), n: idx.length, top, ties, hv, nd };
  }

  // ---------- Export the visualised map as PNG / JPG / JPEG ----------

  function setupExport() {
    const btn = $('indExportBtn');
    if (!btn) return;
    btn.addEventListener('click', exportMap);
  }

  function setExportStatus(msg, isError) {
    const el = $('indExportStatus');
    if (!el) return;
    el.textContent = msg || '';
    el.classList.toggle('err', !!isError);
  }

  function slug(s) {
    return String(s)
      .replace(/[^A-Za-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  function wrapText(ctx, text, maxW) {
    const words = String(text).split(' '),
      lines = [];
    let line = '';
    words.forEach((w) => {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) {
        lines.push(line);
        line = w;
      } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }

  // Draws the map as currently shown (tiles + choropleth + points), plus title, legend and sources.
  function composeMapCanvas(withTiles) {
    const mapEl = $('indMap');
    const box = mapEl.getBoundingClientRect();
    const W = Math.round(box.width),
      MH = Math.round(box.height);
    const S = 2; // export at 2x for print quality
    const PAD = 24,
      HEAD = 78;
    const fc = st.level === 'mun' ? st.mun : st.bgy;
    const groups = visibleGroups();

    // legend rows: rate classes, then visible facility groups
    const counts = RATE_CLASSES.map(() => 0);
    fc.features.forEach((f) => {
      const c = rateClass(rate(f.properties));
      if (c) counts[RATE_CLASSES.indexOf(c)]++;
    });
    const gpSecs = gpVisibleSectors();
    const roadItems = roadClassesShown()
      .map((c) => ({ label: st.roads.classes[c], s: ROAD_STYLE[c] }))
      .concat(
        roadClassesShown().length && st.roadProposedOn
          ? [{ label: 'Proposed road', s: { color: '#37474f', w: 2 }, dash: true }]
          : [],
      );
    const legRows =
      Math.ceil(RATE_CLASSES.length / 3) +
      (groups.length ? 1 + Math.ceil(groups.length / 3) : 0) +
      (gpSecs.length ? 1 + Math.ceil(gpSecs.length / 3) : 0) +
      (roadItems.length ? 1 + Math.ceil(roadItems.length / 3) : 0);
    const summary = municipalSummary();
    const SUM_H = summary ? 34 + 76 + 12 : 0;
    const FOOT = 40 + legRows * 22 + SUM_H + 44;

    const cv = document.createElement('canvas');
    cv.width = (W + PAD * 2) * S;
    cv.height = (HEAD + MH + FOOT) * S;
    const ctx = cv.getContext('2d');
    ctx.scale(S, S);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W + PAD * 2, HEAD + MH + FOOT);

    // title
    ctx.fillStyle = '#0b2e4f';
    ctx.font = 'bold 20px Arial, Helvetica, sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText('Provincial MPI Indicator Map: ' + st.indicator, PAD, 18);
    ctx.fillStyle = '#4a5563';
    ctx.font = '13px Arial, Helvetica, sans-serif';
    ctx.fillText(
      'Northern Samar · Deprivation rate (% of households) by ' +
        (st.level === 'mun' ? 'municipality' : 'barangay') +
        ' · 2024 CBMS Local MPI (PSA methodology, k = 0.25)',
      PAD,
      46,
    );

    // map frame
    const ox = PAD,
      oy = HEAD;
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, W, MH);
    ctx.clip();
    ctx.fillStyle = '#dfe7ee';
    ctx.fillRect(ox, oy, W, MH);
    if (withTiles) {
      mapEl.querySelectorAll('.leaflet-tile-pane img.leaflet-tile-loaded').forEach((img) => {
        const r = img.getBoundingClientRect();
        ctx.drawImage(img, ox + r.left - box.left, oy + r.top - box.top, r.width, r.height);
      });
    }
    mapEl.querySelectorAll('.leaflet-pane canvas').forEach((c) => {
      const r = c.getBoundingClientRect();
      ctx.drawImage(c, ox + r.left - box.left, oy + r.top - box.top, r.width, r.height);
    });
    ctx.restore();
    ctx.strokeStyle = '#c9d0d8';
    ctx.lineWidth = 1;
    ctx.strokeRect(ox + 0.5, oy + 0.5, W - 1, MH - 1);

    // area name labels, as placed on the map (white halo for legibility)
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, W, MH);
    ctx.clip();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    layoutLabels(true, true).forEach((lb) => {
      const c = st.map.latLngToContainerPoint(lb.ll);
      const x = ox + c.x + lb.dx,
        top = oy + c.y + lb.dy - lb.h / 2;
      ctx.font = lb.font;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3;
      ctx.strokeText(lb.name, x, top + lb.lh / 2);
      ctx.fillStyle = '#1c2733';
      ctx.fillText(lb.name, x, top + lb.lh / 2);
      if (lb.value) {
        ctx.font = lb.vfont;
        ctx.strokeText(lb.value, x, top + lb.lh + lb.vh / 2 - 1);
        ctx.fillStyle = '#7a1010';
        ctx.fillText(lb.value, x, top + lb.lh + lb.vh / 2 - 1);
      }
    });
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    // north arrow
    const nx = ox + 26,
      ny = oy + 18;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(nx - 14, ny - 6, 28, 46);
    ctx.fillStyle = '#1c2733';
    ctx.beginPath();
    ctx.moveTo(nx, ny);
    ctx.lineTo(nx + 8, ny + 22);
    ctx.lineTo(nx, ny + 17);
    ctx.lineTo(nx - 8, ny + 22);
    ctx.closePath();
    ctx.fill();
    ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('N', nx, ny + 25);
    ctx.textAlign = 'left';

    // scale bar, copied from the map's own scale control
    const sl = mapEl.querySelector('.leaflet-control-scale-line');
    if (sl) {
      const sw = sl.getBoundingClientRect().width,
        sx = ox + 12,
        sy = oy + MH - 22;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(sx - 4, sy - 16, sw + 8, 24);
      ctx.strokeStyle = '#1c2733';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 6);
      ctx.lineTo(sx, sy);
      ctx.lineTo(sx + sw, sy);
      ctx.lineTo(sx + sw, sy - 6);
      ctx.stroke();
      ctx.fillStyle = '#1c2733';
      ctx.font = '11px Arial, Helvetica, sans-serif';
      ctx.fillText(sl.textContent, sx + 3, sy - 15);
    }

    // attribution (required by the OpenStreetMap licence)
    const attr =
      (withTiles ? '© OpenStreetMap contributors · ' : '') +
      'Boundaries: PSA/NAMRIA PSGC via faeldon/philippines-json-maps' +
      (roadItems.length ? ' · Roads: PGNS LRND 2025' : '');
    ctx.font = '11px Arial, Helvetica, sans-serif';
    const aw = ctx.measureText(attr).width;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(ox + W - aw - 12, oy + MH - 18, aw + 12, 18);
    ctx.fillStyle = '#333';
    ctx.fillText(attr, ox + W - aw - 6, oy + MH - 15);

    // legend
    let y = oy + MH + 16;
    ctx.fillStyle = '#0b2e4f';
    ctx.font = 'bold 13px Arial, Helvetica, sans-serif';
    ctx.fillText(
      'Deprivation rate · Households (%)  (number of ' +
        (st.level === 'mun' ? 'municipalities' : 'BGYs') +
        ')',
      PAD,
      y,
    );
    y += 22;
    const colW = W / 3;
    ctx.font = '12.5px Arial, Helvetica, sans-serif';
    RATE_CLASSES.forEach((c, i) => {
      const cx = PAD + (i % 3) * colW,
        cy = y + Math.floor(i / 3) * 22;
      ctx.fillStyle = c.color;
      ctx.fillRect(cx, cy, 16, 14);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.strokeRect(cx + 0.5, cy + 0.5, 15, 13);
      ctx.fillStyle = '#1c2733';
      ctx.fillText(c.label + '  (' + counts[i] + ')', cx + 22, cy + 1);
    });
    y += Math.ceil(RATE_CLASSES.length / 3) * 22;
    if (groups.length) {
      ctx.fillStyle = '#0b2e4f';
      ctx.font = 'bold 13px Arial, Helvetica, sans-serif';
      ctx.fillText('Service facilities (CBMS 2024 SF layer)', PAD, y + 4);
      y += 24;
      ctx.font = '12.5px Arial, Helvetica, sans-serif';
      groups.forEach((g, i) => {
        const cx = PAD + (i % 3) * colW,
          cy = y + Math.floor(i / 3) * 22;
        ctx.fillStyle = GROUPS[g].color;
        ctx.beginPath();
        ctx.arc(cx + 7, cy + 7, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#1c2733';
        ctx.fillText(GROUPS[g].label, cx + 20, cy + 1);
      });
      y += Math.ceil(groups.length / 3) * 22;
    }
    if (gpSecs.length) {
      ctx.fillStyle = '#0b2e4f';
      ctx.font = 'bold 13px Arial, Helvetica, sans-serif';
      ctx.fillText('Government projects (CBMS 2024 GP layer; dashed ring = ongoing)', PAD, y + 4);
      y += 24;
      ctx.font = '12.5px Arial, Helvetica, sans-serif';
      gpSecs.forEach((c, i) => {
        const cx = PAD + (i % 3) * colW,
          cy = y + Math.floor(i / 3) * 22;
        ctx.fillStyle = GP_SECTORS[c].color;
        ctx.beginPath();
        ctx.arc(cx + 7, cy + 7, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0b2e4f';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#1c2733';
        ctx.fillText(GP_SECTORS[c].label, cx + 20, cy + 1);
      });
      y += Math.ceil(gpSecs.length / 3) * 22;
    }
    if (roadItems.length) {
      ctx.fillStyle = '#0b2e4f';
      ctx.font = 'bold 13px Arial, Helvetica, sans-serif';
      ctx.fillText('Road network (PGNS LRND Road Network 2025)' + roadSurfaceNote(), PAD, y + 4);
      y += 24;
      ctx.font = '12.5px Arial, Helvetica, sans-serif';
      roadItems.forEach((it, i) => {
        const cx = PAD + (i % 3) * colW,
          cy = y + Math.floor(i / 3) * 22;
        ctx.setLineDash(it.dash ? [5, 4] : []);
        ctx.strokeStyle = it.s.color;
        ctx.lineWidth = Math.max(1.5, it.s.w);
        ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.moveTo(cx, cy + 7);
        ctx.lineTo(cx + 18, cy + 7);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#1c2733';
        ctx.fillText(it.label, cx + 24, cy + 1);
      });
      y += Math.ceil(roadItems.length / 3) * 22;
    }

    // Municipal Summary: one row of totals for the selected municipality
    if (summary) {
      y += 10;
      ctx.fillStyle = '#0b2e4f';
      ctx.font = 'bold 14px Arial, Helvetica, sans-serif';
      ctx.fillText('Municipal Summary: ' + summary.name + ' · ' + st.indicator, PAD, y);
      y += 24;
      const topNote = !summary.top
        ? ''
        : summary.ties > 1
          ? summary.ties + ' barangays at this rate'
          : summary.top.name;
      const cells = [
        ['Household-weighted rate', fmt(summary.rate), ''],
        ['Barangays', summary.n.toLocaleString(), ''],
        ['Highest barangay (%)', summary.top ? fmt(summary.top.v) : '–', topNote],
        ['High / Very High BGYs (>45%)', summary.hv.toLocaleString(), ''],
        ['No data', summary.nd.toLocaleString(), ''],
      ];
      const cw = W / cells.length,
        fit = (t, max) => {
          let v = t;
          while (v.length > 2 && ctx.measureText(v).width > max) v = v.slice(0, -2) + '…';
          return v;
        };
      ctx.strokeStyle = '#c9d0d8';
      ctx.lineWidth = 1;
      cells.forEach(([lab, val, note], k) => {
        const x = PAD + k * cw;
        ctx.fillStyle = '#f3f5f8';
        ctx.fillRect(x + 2, y, cw - 4, 72);
        ctx.strokeRect(x + 2.5, y + 0.5, cw - 5, 71);
        ctx.fillStyle = '#0b2e4f';
        ctx.font = 'bold 20px Arial, Helvetica, sans-serif';
        ctx.fillText(fit(val, cw - 24), x + 12, y + 8);
        ctx.fillStyle = '#4a5563';
        ctx.font = '11.5px Arial, Helvetica, sans-serif';
        ctx.fillText(fit(lab, cw - 24), x + 12, y + 36);
        if (note) {
          ctx.fillStyle = '#1c2733';
          ctx.font = 'italic 11.5px Arial, Helvetica, sans-serif';
          ctx.fillText(fit(note, cw - 24), x + 12, y + 52);
        }
      });
      y += 76 + 8;
    }

    // sources
    ctx.fillStyle = '#6b7686';
    ctx.font = '11px Arial, Helvetica, sans-serif';
    const today = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
    const src =
      'Source: PPDO Northern Samar, 2024 CBMS Local MPI Provincial Tables; CBMS 2024 Service Facilities (SF) and Government Projects (GP) layers; PGNS LRND Road Network 2025. ' +
      'Boundaries: PSA/NAMRIA PSGC via faeldon/philippines-json-maps (high resolution, v1.1.1). Exported ' +
      today +
      (withTiles ? '.' : '. Basemap omitted (tiles could not be copied).');
    wrapText(ctx, src, W).forEach((ln, i) => ctx.fillText(ln, PAD, y + 10 + i * 14));
    return cv;
  }

  function canvasToBlob(cv, mime) {
    return new Promise((resolve, reject) => {
      try {
        cv.toBlob((b) => (b ? resolve(b) : reject(new Error('empty image'))), mime, 0.92);
      } catch (e) {
        reject(e);
      }
    });
  }

  async function exportMap() {
    if (!st.ready || !st.mun) {
      setExportStatus('The map is still loading.', true);
      return;
    }
    const ext = $('indExportFmt').value; // png | jpg | jpeg
    const mime = ext === 'png' ? 'image/png' : 'image/jpeg';
    const btn = $('indExportBtn');
    btn.disabled = true;
    setExportStatus('Preparing image…');
    try {
      let blob;
      try {
        blob = await canvasToBlob(composeMapCanvas(true), mime);
      } catch (e) {
        blob = await canvasToBlob(composeMapCanvas(false), mime);
      } // basemap tiles not copyable
      const filename =
        'NS_MPI_Indicator_Map_' +
        slug(st.indicator) +
        '_' +
        (st.level === 'mun' ? 'Municipal' : 'Barangay') +
        '.' +
        ext;
      await saveFile(filename, blob);
      setExportStatus('Saved ' + filename);
    } catch (e) {
      setExportStatus("Couldn't export the map" + (e && e.message ? ': ' + e.message : '.'), true);
    } finally {
      btn.disabled = false;
    }
  }
  setupExport();
  init();
}
