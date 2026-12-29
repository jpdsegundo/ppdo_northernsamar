import L from 'leaflet';
import { saveFile } from '@/lib/download';
import { esc } from '@/lib/text';

/* Northern Samar Provincial MPI Dashboard
   Data: 2024 CBMS Local MPI, Revised V2 Dec 2026 (PSA methodology, k=0.25), Provincial Planning and
   Development Office (PPDO), Northern Samar.
   Boundaries: PSA/NAMRIA PSGC (3Q 2026), philippines-json-maps dataset.
*/

export function startDashboard() {
  // ---------- Province-wide reference figures (Province_MPI_Summary, Revised Local MPI V2, Dec 2026) ----------
  const PROVINCE = {
    name: 'Northern Samar',
    hh_total: 147533,
    pop_total: 630606,
    hh_mpi_poor: 31252,
    pop_mpi_poor: 134701,
    H_hh: 0.211830573,
    H_pop: 0.213605643,
    A_hh: 0.341777682,
    A_pop: 0.35026631,
    MPI_hh: 0.072398962, // M0 = H x A, household-weighted
    MPI_pop: 0.07481886, // M0 = H x A, population-weighted
    avg_mpi_pct: 15.20636249,
    severe_hh: 1751,
    severe_rate: 0.011868531,
    avg_sc_educ: 0.05383626,
    avg_sc_healthnut: 0.026829591,
    avg_sc_hws: 0.05742011,
    avg_sc_employ: 0.013977664,
    indicators: {
      'School Attendance': 6.07,
      'Educational Attainment': 37.0,
      'Food Insecurity': 18.74,
      Illness: 4.35,
      'Proximity to Health Facilities': 9.11,
      'Sanitation/Toilet Facility': 25.55,
      'Water Source': 10.21,
      'Ownership of Assets': 47.82,
      'Housing Tenure': 2.38,
      'Housing Materials': 58.13,
      Electricity: 4.75,
      'Internet Access': 23.06,
      Overcrowding: 18.71,
      'Access to Public Transportation': 16.13,
      'Employment Deprivation': 2.17,
      'Labor Underutilization': 13.15,
      'Working Children not in school': 1.46,
    },
  };

  // Percentage contribution to overall MPI, household-weighted (Indicator_Table_HH, Revised Local MPI V2)
  const CONTRIB_HH = [
    ['Educational Attainment', 33.25],
    ['Food Insecurity', 11.43],
    ['School Attendance', 8.03],
    ['Housing Materials', 7.18],
    ['Proximity to Health Facilities', 7.12],
    ['Ownership of Assets', 6.53],
    ['Labor Underutilization', 6.42],
    ['Sanitation/Toilet Facility', 3.71],
    ['Internet Access', 3.55],
    ['Overcrowding', 2.68],
    ['Illness', 2.32],
    ['Access to Public Transportation', 2.29],
    ['Water Source', 1.61],
    ['Working Children not in school', 1.6],
    ['Electricity', 1.22],
    ['Employment Deprivation', 0.77],
    ['Housing Tenure', 0.3],
  ];

  const DATA_QUALITY = {
    hh_total: 147533,
    pop_total: 630606,
    mun_count: 24,
    bgy_count: 569,
    note:
      'All household/population/geography reconciliation checks passed against the raw CBMS extract; ' +
      '5 disputed household UUID groups (32 persons) were quarantined and excluded before analysis.',
  };

  // Severity colour scale (pale yellow = least poor -> dark red = most poor), PPDO legend reference
  const CLASS_COLORS = {
    'Very Low MPI': '#fff7bc',
    'Low MPI': '#fec44f',
    'Moderate MPI': '#fe9929',
    'High MPI': '#e34a33',
    'Very High MPI': '#99000d',
  };
  const CLASS_ORDER = ['Very High MPI', 'High MPI', 'Moderate MPI', 'Low MPI', 'Very Low MPI'];
  // MPI value (M0 = H x A) thresholds for each classification
  const CLASS_RANGES = {
    'Very Low MPI': '<0.05',
    'Low MPI': '0.05–<0.10',
    'Moderate MPI': '0.10–<0.15',
    'High MPI': '0.15–<0.20',
    'Very High MPI': '>=0.20',
  };

  // same five-step severity scale, used for MPI incidence (%) and indicator colouring
  const SEQ_SCALE = ['#fff7bc', '#fec44f', '#fe9929', '#e34a33', '#99000d'];

  function seqColor(pct, min, max) {
    if (pct == null || isNaN(pct)) return '#cccccc';
    const t = Math.max(0, Math.min(1, (pct - min) / (max - min || 1)));
    const idx = Math.min(SEQ_SCALE.length - 1, Math.floor(t * SEQ_SCALE.length));
    return SEQ_SCALE[idx];
  }

  // MPI value (M0) = headcount ratio (H) x intensity (A), household-weighted
  function mpiValue(props) {
    if (!props || props.mpi_headcount_hh == null || props.mpi_intensity_hh == null) return null;
    return (props.mpi_headcount_hh / 100) * (props.mpi_intensity_hh / 100);
  }

  function classifyValue(v) {
    if (v == null || isNaN(v)) return null;
    if (v < 0.05) return 'Very Low MPI';
    if (v < 0.1) return 'Low MPI';
    if (v < 0.15) return 'Moderate MPI';
    if (v < 0.2) return 'High MPI';
    return 'Very High MPI';
  }

  function mpiClass(props) {
    return classifyValue(mpiValue(props)) || 'Unclassified';
  }

  // dark text on the light swatches, white on the dark ones
  function classTextColor(cls) {
    return cls === 'Very Low MPI' || cls === 'Low MPI' || cls === 'Moderate MPI' ? '#1c2733' : '#fff';
  }

  function fmtMpi(v) {
    return v == null || isNaN(v) ? '–' : v.toFixed(3);
  }

  function fmtPct(v, d) {
    return v == null || isNaN(v) ? '–' : v.toFixed(d == null ? 1 : d) + '%';
  }
  function fmtNum(v) {
    return v == null || isNaN(v) ? '–' : Number(v).toLocaleString();
  }

  // ---------- State ----------
  const state = {
    level: 'mun', // "mun" | "bgy"
    colorMode: 'class', // "class" | "pct"
    indicator: '', // indicator name or "" for overall MPI
    mun: null, // geojson
    bgy: null,
    munResults: null, // municipality name -> Section 3 markdown text
    munDocx: null, // municipality name -> Google Drive file ID of its technical report docx
    munLayer: null,
    bgyLayer: null,
    selected: null, // {level, props}
    rankMode: 'worst',
    valueMode: 'pct', // "pct" = percentages / rates, "real" = counts (households, persons)
  };
  const isReal = () => state.valueMode === 'real';
  // households implied by a rate (%) over a household total
  function hhFromRate(rate, hh) {
    return rate == null || hh == null ? null : Math.round((rate / 100) * hh);
  }

  const DEFAULT_ZOOM = 5 + 0.52 * (14 - 5); // 52% of the 5-14 zoom range = zoom 9.68
  let map = null;
  let mapReady = false;

  function init() {
    // Render everything that does not depend on Leaflet or the map first, so the
    // dashboard is still useful even if the map library or tile/boundary data
    // cannot load (e.g. no internet access to the CDN).
    renderKPIs();
    populateIndicatorSelect();
    renderDetail(null);

    try {
      // default zoom = 52% of the 5-14 zoom range (zoom 9.68); zoomSnap allows that fractional level
      map = L.map('map', {
        zoomControl: false,
        minZoom: 5,
        maxZoom: 14,
        zoomSnap: 0.05,
        preferCanvas: true,
      }).setView([12.4176, 124.6727], DEFAULT_ZOOM);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · Boundaries: PSA/NAMRIA PSGC via <a href="https://github.com/faeldon/philippines-json-maps" target="_blank" rel="noopener">faeldon/philippines-json-maps</a>',
        maxZoom: 19,
        crossOrigin: 'anonymous', // lets the basemap be drawn into an exported image
      }).addTo(map);
      L.control.zoom({ position: 'topright' }).addTo(map);
      // fixed zoom % readout under the +/- buttons (same 5-14 scale as the default zoom).
      // Clicking it opens a slider to set the zoom; "Default" returns to the default view.
      const pctOf = (z) => Math.round(((z - 5) / (14 - 5)) * 100);
      const ZoomPct = L.Control.extend({
        options: { position: 'topright' },
        onAdd: function () {
          const wrap = L.DomUtil.create('div', 'zoom-pct-wrap');
          const el = L.DomUtil.create('div', 'zoom-pct leaflet-bar', wrap);
          el.title = 'Current zoom · click for a zoom slider';
          const panel = L.DomUtil.create('div', 'zoom-slider leaflet-bar', wrap);
          panel.hidden = true;
          panel.innerHTML =
            '<input type="range" min="0" max="100" step="1" aria-label="Zoom level (%)">' +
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
            map.setZoom(5 + (range.value / 100) * (14 - 5));
          });
          L.DomEvent.on(panel.querySelector('.zs-default'), 'click', () => fitProvince());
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
      new ZoomPct().addTo(map);

      mapReady = true;
    } catch (err) {
      mapReady = false;
      const mapEl = document.getElementById('map');
      if (mapEl) {
        mapEl.innerHTML =
          '<div style="padding:30px;color:#a33;font-size:13px;">' +
          'The map library (Leaflet, loaded from a CDN) could not start, so the choropleth map cannot be drawn here. ' +
          'The rest of the dashboard (KPIs, rankings, indicator profile) still works from the same data.</div>';
      }
      console.error(err);
    }

    Promise.all([
      fetch('/data/mpi/municipalities.json').then((r) => r.json()),
      fetch('/data/mpi/barangays.json').then((r) => r.json()),
      fetch('/data/mpi/municipal-results.json')
        .then((r) => r.json())
        .catch(() => null),
      fetch('/data/mpi/mun-docx.json')
        .then((r) => r.json())
        .catch(() => null),
      fetch('/data/mpi/labels.json')
        .then((r) => r.json())
        .catch(() => null),
    ])
      .then(([mun, bgy, munResults, munDocx, labels]) => {
        state.mun = mun;
        state.bgy = bgy;
        state.munResults = munResults;
        state.munDocx = munDocx;
        state.labelPts = labels;
        if (mapReady) {
          buildLayers();
          fitProvince();
          state.labelLayer = L.layerGroup().addTo(map);
          map.on('zoomend moveend', renderMapLabels);
          renderMapLabels();
        }
        renderAbout();
        initDataDictionary();
        renderRankList();
      })
      .catch((err) => {
        const mapEl = document.getElementById('map');
        if (mapEl && mapReady) {
          mapEl.innerHTML =
            '<div style="padding:30px;color:#a33;font-size:13px;">Could not load boundary data: ' +
            err +
            '</div>';
        }
        console.error(err);
      });

    document.getElementById('levelSelect').addEventListener('change', (e) => {
      state.level = e.target.value;
      toggleLevel();
      renderRankList();
    });

    document.getElementById('valueSelect').addEventListener('change', (e) => {
      state.valueMode = e.target.value;
      renderKPIs();
      renderDetail(state.selected);
      renderRankList();
      renderLegend();
    });

    document.getElementById('colorSelect').addEventListener('change', (e) => {
      state.colorMode = e.target.value;
      restyleAll();
    });

    document.getElementById('indicatorSelect').addEventListener('change', (e) => {
      state.indicator = e.target.value;
      restyleAll();
    });

    document.getElementById('resetBtn').addEventListener('click', () => {
      fitProvince();
      clearSelection();
    });

    document.querySelectorAll('#rankPanel .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#rankPanel .tab-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.rankMode = btn.dataset.rank;
        renderRankList();
      });
    });

    setupSearch();
  }

  function populateIndicatorSelect() {
    const sel = document.getElementById('indicatorSelect');
    Object.keys(PROVINCE.indicators).forEach((name) => {
      const opt = document.createElement('option');
      opt.value = name;
      opt.textContent = 'Colour by: ' + name;
      sel.appendChild(opt);
    });
  }

  // ---------- Layer building ----------
  // Selected-area focus: the selected area stays solid (and pulses briefly) while the others fade out.
  // state.focusT animates 0 -> 1 on selection and back to 0 when the selection is cleared.
  function styleFor(level, props) {
    const s = baseStyle(level, props);
    const t = state.focusT || 0;
    const sel = state.selected;
    if (!sel || sel.level !== level || t === 0) return s;
    if (sel.props === props) {
      s.fillOpacity = Math.min(1, 0.75 + 0.15 * t) * (state.pulse == null ? 1 : state.pulse);
      s.weight = (level === 'mun' ? 1.2 : 0.5) + 2.3 * t;
      s.color = '#0b2e4f';
    } else {
      s.fillOpacity = 0.75 * (1 - 0.65 * t);
      s.opacity = 1 - 0.5 * t;
    }
    return s;
  }

  function easeInOut(x) {
    return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  }

  function restyleCurrent() {
    const lg = state.level === 'mun' ? state.munLayer : state.bgyLayer;
    if (mapReady && lg) lg.setStyle((f) => styleFor(state.level, f.properties));
  }

  let focusAnim = 0;
  function animateFocus(to, then) {
    const from = state.focusT || 0,
      dur = 450,
      start = performance.now(),
      id = ++focusAnim;
    state.pulse = null;
    function step(now) {
      if (id !== focusAnim) return; // a newer animation took over
      const x = Math.min(1, (now - start) / dur);
      state.focusT = from + (to - from) * easeInOut(x);
      restyleCurrent();
      if (x < 1) requestAnimationFrame(step);
      else if (then) then(id);
    }
    requestAnimationFrame(step);
  }

  // two soft pulses of the selected area's fill once the fade has finished
  function pulseSelected(id) {
    const dur = 1200,
      start = performance.now();
    function step(now) {
      if (id !== focusAnim) return;
      const x = Math.min(1, (now - start) / dur);
      state.pulse = 1 - 0.4 * Math.sin(x * Math.PI * 2) ** 2;
      restyleCurrent();
      if (x < 1) requestAnimationFrame(step);
      else {
        state.pulse = null;
        restyleCurrent();
      }
    }
    requestAnimationFrame(step);
  }

  function clearSelection() {
    if (!state.selected) return;
    clearCoveredBarangays();
    animateFocus(0, () => {
      state.selected = null;
      restyleCurrent();
      renderMapLabels();
    });
    renderDetail(null);
  }

  function baseStyle(level, props) {
    if (state.indicator) {
      const v = props.indicators ? props.indicators[state.indicator] : null;
      return {
        fillColor: seqColor(v, 0, 60),
        color: '#5a5f66',
        weight: level === 'mun' ? 1.2 : 0.5,
        fillOpacity: 0.75,
      };
    }
    if (state.colorMode === 'class') {
      const cls = mpiClass(props);
      return {
        fillColor: CLASS_COLORS[cls] || '#ccc',
        color: '#5a5f66',
        weight: level === 'mun' ? 1.2 : 0.4,
        fillOpacity: 0.75,
      };
    }
    return {
      fillColor: seqColor(props.mpi_pct_hh, 10, 35),
      color: '#5a5f66',
      weight: level === 'mun' ? 1.2 : 0.4,
      fillOpacity: 0.75,
    };
  }

  function tooltipHtml(level, props) {
    const total = level === 'mun' ? 24 : 569;
    const cls = mpiClass(props);
    const parent = level === 'bgy' ? ' &middot; ' + props.mun_name : '';
    let valueLine;
    if (state.indicator) {
      const r = props.indicators ? props.indicators[state.indicator] : null;
      valueLine =
        state.indicator +
        ': ' +
        (isReal()
          ? fmtNum(hhFromRate(r, props.hh_total)) + ' of ' + fmtNum(props.hh_total) + ' households'
          : fmtPct(r, 1));
    } else if (isReal()) {
      valueLine =
        'MPI-poor: ' +
        fmtNum(props.hh_mpi_poor) +
        ' of ' +
        fmtNum(props.hh_total) +
        ' households<br>' +
        'MPI-poor population: ' +
        fmtNum(props.pop_mpi_poor) +
        ' of ' +
        fmtNum(props.pop_total);
    } else {
      valueLine =
        state.colorMode === 'pct'
          ? 'MPI incidence: ' + fmtPct(props.mpi_pct_hh, 1)
          : 'MPI (M0): ' + fmtMpi(mpiValue(props));
    }
    return (
      '<div><b>' +
      props.mpi_name +
      '</b>' +
      parent +
      '<br>' +
      valueLine +
      '<br>' +
      'Rank: ' +
      props.mpi_rank +
      ' of ' +
      total +
      '<br>' +
      '<span class="cls" style="background:' +
      (CLASS_COLORS[cls] || '#888') +
      ';color:' +
      classTextColor(cls) +
      '">' +
      cls +
      '</span></div>'
    );
  }

  function buildLayers() {
    state.munLayer = L.geoJSON(state.mun, {
      style: (f) => styleFor('mun', f.properties),
      onEachFeature: (f, layer) => {
        layer.bindTooltip(tooltipHtml('mun', f.properties), { sticky: true, className: 'mpi-tip' });
        layer.on('click', () => selectFeature('mun', f.properties, layer));
        layer.on('mouseover', () => layer.setStyle({ weight: 3 }));
        layer.on('mouseout', () => state.munLayer.resetStyle(layer));
      },
    });

    state.bgyLayer = L.geoJSON(state.bgy, {
      style: (f) => styleFor('bgy', f.properties),
      onEachFeature: (f, layer) => {
        layer.bindTooltip(tooltipHtml('bgy', f.properties), { sticky: true, className: 'mpi-tip' });
        layer.on('click', () => selectFeature('bgy', f.properties, layer));
        layer.on('mouseover', () => layer.setStyle({ weight: 2 }));
        layer.on('mouseout', () => state.bgyLayer.resetStyle(layer));
      },
    });

    state.munLayer.addTo(map);
    renderLegend();
  }

  function toggleLevel() {
    if (!mapReady || !state.munLayer || !state.bgyLayer) return;
    if (state.level !== 'mun') clearCoveredBarangays();
    else if (state.selected && state.selected.level === 'mun') showCoveredBarangays(state.selected.props);
    if (state.level === 'mun') {
      map.removeLayer(state.bgyLayer);
      state.munLayer.addTo(map);
    } else {
      map.removeLayer(state.munLayer);
      state.bgyLayer.addTo(map);
    }
    renderLegend();
    renderMapLabels();
  }

  // ---------- Covered barangays: when a municipality is selected, its barangays are drawn inside it ----------
  function coveredBarangayIdx(munProps) {
    if (!state.bgy || !munProps) return [];
    const code = Number(munProps.adm3_psgc);
    const out = [];
    state.bgy.features.forEach((f, i) => {
      const p = f.properties;
      if (
        (p.mun_psgc != null && Number(p.mun_psgc) === code) ||
        (p.mun_psgc == null && p.mun_name === munProps.mpi_name)
      )
        out.push(i);
    });
    return out;
  }

  function clearCoveredBarangays() {
    if (state.coveredLayer) {
      map.removeLayer(state.coveredLayer);
      state.coveredLayer = null;
    }
    state.coveredIdx = [];
    renderCoveredList(null);
  }

  function showCoveredBarangays(munProps) {
    clearCoveredBarangays();
    if (!mapReady || !munProps) return;
    const idx = coveredBarangayIdx(munProps);
    state.coveredIdx = idx;
    const fc = { type: 'FeatureCollection', features: idx.map((i) => state.bgy.features[i]) };
    const polys = L.geoJSON(fc, {
      style: (f) =>
        Object.assign(baseStyle('bgy', f.properties), { color: '#ffffff', weight: 1, fillOpacity: 0.9 }),
      onEachFeature: (f, layer) => {
        layer.bindTooltip(tooltipHtml('bgy', f.properties), { sticky: true, className: 'mpi-tip' });
        layer.on('mouseover', () => layer.setStyle({ weight: 2.5, color: '#0b2e4f' }));
        layer.on('mouseout', () => polys.resetStyle(layer));
        layer.on('click', () => openBarangay(f));
      },
    });
    // keep the municipality's own outline visible on top of its barangays
    const munFeat = state.mun.features.find((f) => f.properties === munProps);
    const outline = munFeat
      ? L.geoJSON(munFeat, { style: { fill: false, color: '#0b2e4f', weight: 3 }, interactive: false })
      : null;
    state.coveredLayer = L.featureGroup(outline ? [polys, outline] : [polys]).addTo(map);
    state.coveredPolys = polys;
    renderCoveredList(munProps, idx);
  }

  // jump from the covered-barangay overlay or list to that barangay's own profile
  function openBarangay(f) {
    switchToLevel('bgy');
    const layerGroup = state.bgyLayer;
    let target = null;
    if (layerGroup)
      layerGroup.eachLayer((l) => {
        if (l.feature === f) target = l;
      });
    selectFeature('bgy', f.properties, target);
  }

  function renderCoveredList(munProps, idx) {
    const box = document.getElementById('coveredBgys');
    if (!box) return;
    if (!munProps || !idx || !idx.length) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    const feats = idx
      .map((i) => state.bgy.features[i])
      .sort((a, b) => (mpiValue(b.properties) || 0) - (mpiValue(a.properties) || 0));
    box.hidden = false;
    box.innerHTML =
      '<h3>Covered barangays <span class="muted-sm">(' +
      feats.length +
      ' in ' +
      esc(munProps.mpi_name) +
      ', highest MPI first)</span></h3><div class="cov-list">' +
      feats
        .map((f, k) => {
          const p = f.properties,
            cls = mpiClass(p);
          return (
            '<button type="button" class="cov-chip" data-k="' +
            k +
            '" title="' +
            esc(cls) +
            '">' +
            '<span class="cov-sw" style="background:' +
            (CLASS_COLORS[cls] || '#ccc') +
            '"></span>' +
            esc(p.mpi_name) +
            ' <b>' +
            fmtMpi(mpiValue(p)) +
            '</b></button>'
          );
        })
        .join('') +
      '</div>';
    box
      .querySelectorAll('.cov-chip')
      .forEach((btn) => btn.addEventListener('click', () => openBarangay(feats[+btn.dataset.k])));
  }

  // ---------- Area name labels (municipality or barangay, following the level toggle) ----------
  // Overlapping labels are skipped (larger areas first), so more names appear as you zoom in.
  const labelMeasure = document.createElement('canvas').getContext('2d');
  function renderMapLabels() {
    if (!mapReady || !state.labelLayer) return;
    state.labelLayer.clearLayers();
    state.placedLabels = [];
    const isMun = state.level === 'mun';
    const fc = isMun ? state.mun : state.bgy;
    const pts = state.labelPts && state.labelPts[isMun ? 'mun' : 'bgy'];
    if (!fc || !pts || pts.length !== fc.features.length) return;
    const size = map.getSize();
    const FONTS = {
      mun: 'bold 12px Arial, Helvetica, sans-serif',
      bgy: '10.5px Arial, Helvetica, sans-serif',
      munSel: 'bold 14px Arial, Helvetica, sans-serif',
      bgySel: 'bold 12.5px Arial, Helvetica, sans-serif',
    };
    const boxes = [];
    const hit = (bx) => boxes.some((b) => bx.x1 < b.x2 && bx.x2 > b.x1 && bx.y1 < b.y2 && bx.y2 > b.y1);
    const mv = (bx, dx, dy) => ({ x1: bx.x1 + dx, x2: bx.x2 + dx, y1: bx.y1 + dy, y2: bx.y2 + dy });

    // kind: "mun" | "bgy". Each name tries its own spot, then small nudges up/down/left/right.
    // Municipality names, the selected area and a selected municipality's barangays are always kept;
    // other barangay names are skipped only when every nudge would overlap (zoom in to see more).
    function place(name, pt, kind, isSel, keep) {
      if (!name || !pt) return;
      const font = FONTS[kind + (isSel ? 'Sel' : '')];
      const h = (kind === 'mun' ? 15 : 13) + (isSel ? 3 : 0);
      labelMeasure.font = font;
      const ll = L.latLng(pt[0], pt[1]);
      const c = map.latLngToContainerPoint(ll);
      const w = Math.ceil(labelMeasure.measureText(name).width) + 6;
      let box = { x1: c.x - w / 2 - 2, y1: c.y - h / 2 - 1, x2: c.x + w / 2 + 2, y2: c.y + h / 2 + 1 };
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
        if (!(keep || isSel || kind === 'mun')) return;
        t = [0, 0];
      }
      const dx = t[0],
        dy = t[1];
      boxes.push(mv(box, dx, dy));
      state.placedLabels.push({ name, ll, font, dx, dy, isSel: !!isSel, covered: !!keep });
      L.marker(ll, {
        interactive: false,
        keyboard: false,
        zIndexOffset: isSel ? 1000 : 0,
        icon: L.divIcon({
          className: 'ind-label ' + kind + (isSel ? ' sel' : ''),
          html: esc(name),
          iconSize: [w, h],
          iconAnchor: [w / 2 - dx, h / 2 - dy],
        }),
      }).addTo(state.labelLayer);
    }

    const byArea = (feats) => (a, b) =>
      (feats[b].properties.area_crs || 0) - (feats[a].properties.area_crs || 0);
    const selIdx =
      state.selected && state.selected.level === state.level
        ? fc.features.findIndex((f) => f.properties === state.selected.props)
        : -1;
    const kind = isMun ? 'mun' : 'bgy';

    // 1. the selected area's name first, so it is always kept
    if (selIdx >= 0) place(fc.features[selIdx].properties.mpi_name, pts[selIdx], kind, true);
    // 2. barangays of the selected municipality (covered-barangay overlay)
    if (state.coveredIdx && state.coveredIdx.length && state.labelPts.bgy) {
      state.coveredIdx
        .slice()
        .sort(byArea(state.bgy.features))
        .forEach((i) =>
          place(state.bgy.features[i].properties.mpi_name, state.labelPts.bgy[i], 'bgy', false, true),
        );
    }
    // 3. everything else, larger areas first
    fc.features
      .map((f, i) => i)
      .filter((i) => i !== selIdx)
      .sort(byArea(fc.features))
      .forEach((i) => place(fc.features[i].properties.mpi_name, pts[i], kind, false));
  }

  function restyleAll() {
    if (mapReady && state.munLayer && state.bgyLayer) {
      state.munLayer.setStyle((f) => styleFor('mun', f.properties));
      state.bgyLayer.setStyle((f) => styleFor('bgy', f.properties));
      state.munLayer.eachLayer((l) => l.setTooltipContent(tooltipHtml('mun', l.feature.properties)));
      state.bgyLayer.eachLayer((l) => l.setTooltipContent(tooltipHtml('bgy', l.feature.properties)));
      if (state.coveredPolys)
        state.coveredPolys.eachLayer((l) => {
          state.coveredPolys.resetStyle(l);
          l.setTooltipContent(tooltipHtml('bgy', l.feature.properties));
        });
    }
    renderLegend();
  }

  // default view: 52% zoom, centred on the province
  function fitProvince() {
    if (!mapReady || !map) return;
    const bounds = state.munLayer ? state.munLayer.getBounds() : null;
    const center = bounds ? bounds.getCenter() : L.latLng(12.4176, 124.6727);
    // on narrow screens (phones, small tablets) zoom out just enough for the whole province to fit
    let z = DEFAULT_ZOOM;
    if (bounds && map.getSize().x < 700)
      z = Math.min(DEFAULT_ZOOM, map.getBoundsZoom(bounds, false, L.point(16, 16)));
    map.setView(center, z);
  }

  function fitToLayer(layer) {
    if (mapReady && map && layer && layer.getBounds) {
      map.fitBounds(layer.getBounds(), { maxZoom: 12, padding: [30, 30] });
    }
  }

  function selectFeature(level, props, layer) {
    state.selected = { level, props };
    if (level === 'mun') showCoveredBarangays(props);
    else clearCoveredBarangays();
    renderDetail({ level, props });
    fitToLayer(layer);
    state.focusT = 0;
    animateFocus(1, pulseSelected);
    renderMapLabels();
  }

  // ---------- Legend ----------
  function renderLegend() {
    const el = document.getElementById('legend');
    let html = '';
    if (state.indicator) {
      html += '<h4>' + state.indicator + ' (% of households)</h4>';
      html += gradientLegendRows(0, 60);
    } else if (state.colorMode === 'class') {
      html +=
        '<h4>MPI Classification</h4><div style="color:#6b7686;font-size:13px;margin-bottom:4px;">Household MPI (index)</div>';
      CLASS_ORDER.forEach((c) => {
        html +=
          '<div class="legend-row"><span class="legend-swatch" style="background:' +
          CLASS_COLORS[c] +
          '"></span>' +
          c.replace(' MPI', '') +
          ': ' +
          CLASS_RANGES[c] +
          '</div>';
      });
    } else {
      html += '<h4>MPI Incidence (avg. score, %)</h4>';
      html += gradientLegendRows(10, 35);
    }
    if ((isReal() && state.colorMode !== 'class') || (isReal() && state.indicator)) {
      html +=
        '<div class="legend-note">Map colours use the percentage; values elsewhere show real counts.</div>';
    }
    el.innerHTML = html;
  }

  function gradientLegendRows(min, max) {
    let html = '';
    const steps = SEQ_SCALE.length;
    // highest first, open-ended at both ends (matches the classification legend layout)
    for (let i = steps - 1; i >= 0; i--) {
      const lo = Math.round(min + (i / steps) * (max - min));
      const hi = Math.round(min + ((i + 1) / steps) * (max - min));
      const label = i === 0 ? '<' + hi + '%' : i === steps - 1 ? '>=' + lo + '%' : lo + '–<' + hi + '%';
      html +=
        '<div class="legend-row"><span class="legend-swatch" style="background:' +
        SEQ_SCALE[i] +
        '"></span>' +
        label +
        '</div>';
    }
    return html;
  }

  // ---------- KPI row ----------
  function renderKPIs() {
    const items = [
      { v: fmtNum(PROVINCE.pop_mpi_poor), l: 'MPI-poor population', sub: 'of ' + fmtNum(PROVINCE.pop_total) },
      { v: fmtNum(PROVINCE.hh_mpi_poor), l: 'MPI-poor households', sub: 'of ' + fmtNum(PROVINCE.hh_total) },
      {
        v: fmtPct(PROVINCE.A_pop * 100, 1),
        l: 'Intensity of poverty (A)',
        sub: 'avg. share of deprivations among the poor',
      },
      {
        v: fmtPct(PROVINCE.H_pop * 100, 1),
        l: 'Headcount ratio (H)',
        sub: 'share of population that is MPI-poor',
      },
      isReal()
        ? {
            v: fmtNum(PROVINCE.severe_hh),
            l: 'Severely poor households',
            sub: fmtPct(PROVINCE.severe_rate * 100, 2) + ' of households, score > 0.5',
          }
        : {
            v: fmtPct(PROVINCE.severe_rate * 100, 2),
            l: 'Severe poverty rate',
            sub: fmtNum(PROVINCE.severe_hh) + ' households, score > 0.5',
          },
      {
        v: PROVINCE.MPI_pop.toFixed(3),
        l: 'Provincial MPI (M0, population)',
        sub: 'H × A, among population',
      },
    ];
    document.getElementById('kpirow').innerHTML = items
      .map(
        (it) =>
          '<div class="kpi"><div class="v">' +
          it.v +
          '</div><div class="l">' +
          it.l +
          '</div><div class="sub">' +
          it.sub +
          '</div></div>',
      )
      .join('');
  }

  // ---------- Detail panel ----------
  function renderDetail(sel) {
    const titleEl = document.getElementById('detailTitle');
    const subEl = document.getElementById('detailSub');
    const statsEl = document.getElementById('detailStats');
    const barsEl = document.getElementById('indicatorBars');

    if (!sel) {
      titleEl.textContent = PROVINCE.name + ' (Province)';
      subEl.textContent = '24 municipalities, 569 barangays. Click an area on the map for its profile.';
      statsEl.innerHTML = statBlock(
        isReal()
          ? {
              'Provincial MPI (M0)': PROVINCE.MPI_pop.toFixed(3),
              'MPI-poor households': fmtNum(PROVINCE.hh_mpi_poor),
              'MPI-poor population': fmtNum(PROVINCE.pop_mpi_poor),
              'Severely poor households': fmtNum(PROVINCE.severe_hh),
              Households: fmtNum(PROVINCE.hh_total),
              Population: fmtNum(PROVINCE.pop_total),
            }
          : {
              'Provincial MPI (M0)': PROVINCE.MPI_pop.toFixed(3),
              'Headcount (H)': fmtPct(PROVINCE.H_pop * 100),
              'Intensity (A)': fmtPct(PROVINCE.A_pop * 100),
              'MPI incidence (avg. score)': fmtPct(PROVINCE.avg_mpi_pct),
              Households: fmtNum(PROVINCE.hh_total),
              Population: fmtNum(PROVINCE.pop_total),
            },
      );
      barsEl.innerHTML = indicatorBars(PROVINCE.indicators, PROVINCE.hh_total);
      limitBarsToFive(barsEl);
      renderMunResults(null);
      renderDownloadBtn(null);
      return;
    }

    const p = sel.props;
    const total = sel.level === 'mun' ? 24 : 569;
    const cls = mpiClass(p);
    titleEl.innerHTML =
      p.mpi_name +
      (sel.level === 'bgy'
        ? ' <span style="font-weight:400;font-size:13px;color:#6b7686;">&middot; ' + p.mun_name + '</span>'
        : '');
    subEl.innerHTML =
      'MPI (M0) <b>' +
      fmtMpi(mpiValue(p)) +
      '</b> &middot; <span style="display:inline-block;width:10px;height:10px;border-radius:0;border:1px solid rgba(0,0,0,0.25);vertical-align:middle;background:' +
      (CLASS_COLORS[cls] || '#888') +
      '"></span> ' +
      cls +
      ' &middot; Rank <b>' +
      p.mpi_rank +
      '</b> of ' +
      total +
      (p.top_dimension ? ' &middot; largest contributor: ' + p.top_dimension : '');

    statsEl.innerHTML = statBlock(
      isReal()
        ? {
            'MPI (M0)': fmtMpi(mpiValue(p)),
            'MPI-poor households': fmtNum(p.hh_mpi_poor),
            'MPI-poor population': fmtNum(p.pop_mpi_poor),
            'Severely poor households': fmtNum(hhFromRate(p.mpi_severe_rate, p.hh_total)),
            Households: fmtNum(p.hh_total),
            Population: fmtNum(p.pop_total),
          }
        : {
            'MPI incidence (avg. score)': fmtPct(p.mpi_pct_hh),
            'Headcount (H, hh)': fmtPct(p.mpi_headcount_hh),
            'Intensity (A, hh)': fmtPct(p.mpi_intensity_hh),
            'Severe poverty rate': fmtPct(p.mpi_severe_rate, 2),
            Households: fmtNum(p.hh_total) + ' (' + fmtNum(p.hh_mpi_poor) + ' poor)',
            Population: fmtNum(p.pop_total) + ' (' + fmtNum(p.pop_mpi_poor) + ' poor)',
          },
    );
    barsEl.innerHTML = indicatorBars(p.indicators, p.hh_total);
    limitBarsToFive(barsEl);
    const munName = sel.level === 'mun' ? p.mpi_name : p.mun_name;
    renderMunResults(sel.level === 'mun' ? p.mpi_name : null);
    renderDownloadBtn(munName);
  }

  // ---------- Download Report button ----------
  function renderDownloadBtn(munName) {
    const btn = document.getElementById('downloadReportBtn');
    if (!btn) return;
    const fileId = munName && state.munDocx ? state.munDocx[munName] : null;
    if (!fileId) {
      btn.hidden = true;
      btn.removeAttribute('href');
      return;
    }
    btn.hidden = false;
    btn.href = 'https://drive.google.com/uc?export=download&id=' + fileId;
    btn.textContent = 'Download Report';
    btn.title = munName + ' 2024 Local MPI report (.docx)';
  }

  // ---------- Municipal MPI Results (Section 3 of each municipality's technical report) ----------
  function renderMunResults(munName) {
    const panel = document.getElementById('munResultsPanel');
    const body = document.getElementById('munResultsBody');
    const title = document.getElementById('munResultsTitle');
    const sub = document.getElementById('munResultsSub');
    if (!munName || !state.munResults || !state.munResults[munName]) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
    title.textContent = 'Municipal MPI Results — ' + munName;
    sub.textContent =
      'Section 3 analysis (incidence, intensity, severity, dimension scores, barangay priorities), recomputed from the Revised Local MPI (V2, December 2026) workbook.';
    body.innerHTML = miniMarkdownToHtml(state.munResults[munName]);
  }

  // Tiny renderer for the subset of markdown used in the source reports:
  // paragraphs, "## " subheadings, and GitHub-style pipe tables.
  function miniMarkdownToHtml(md) {
    const lines = md.split('\n');
    let html = '';
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) {
        i++;
        continue;
      }
      if (line.startsWith('## ')) {
        html += '<h4>' + esc(line.slice(3).trim()) + '</h4>';
        i++;
        continue;
      }
      if (line.trim().startsWith('|')) {
        const tableLines = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          tableLines.push(lines[i]);
          i++;
        }
        html += pipeTableToHtml(tableLines);
        continue;
      }
      // paragraph: collect until blank line or next special line
      const para = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].startsWith('## ') &&
        !lines[i].trim().startsWith('|')
      ) {
        para.push(lines[i]);
        i++;
      }
      html += '<p>' + esc(para.join(' ').trim()) + '</p>';
    }
    return html;
  }

  function pipeTableToHtml(tableLines) {
    const rows = tableLines
      .map((l) =>
        l
          .trim()
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim()),
      )
      .filter((cells) => !cells.every((c) => /^:?-{1,}:?$/.test(c))); // drop the "| :-: | :-: |" separator row
    if (!rows.length) return '';
    const [header, ...body] = rows;
    let html =
      '<table><thead><tr>' + header.map((c) => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>';
    body.forEach((r) => {
      html += '<tr>' + r.map((c) => '<td>' + esc(c) + '</td>').join('') + '</tr>';
    });
    html += '</tbody></table>';
    return html;
  }

  function statBlock(map) {
    return Object.keys(map)
      .map((k) => '<div class="stat"><div class="v">' + map[k] + '</div><div class="l">' + k + '</div></div>')
      .join('');
  }

  function contribBars(pairs) {
    const maxVal = Math.max(...pairs.map((p) => p[1]));
    return pairs
      .map(
        ([name, pct]) =>
          '<div class="ibar-row"><div>' +
          name +
          '</div><div class="ibar-track"><div class="ibar-fill" style="width:' +
          (pct / maxVal) * 100 +
          '%"></div></div><div class="ibar-pct">' +
          pct.toFixed(1) +
          '%</div></div>',
      )
      .join('');
  }

  // show the top 5 indicators; the rest are reached by scrolling inside the list
  function limitBarsToFive(el) {
    el.scrollTop = 0;
    const rows = el.querySelectorAll('.ibar-row');
    if (rows.length <= 5) {
      el.style.maxHeight = '';
      return;
    }
    const top = rows[0].getBoundingClientRect().top,
      sixth = rows[5].getBoundingClientRect().top;
    if (sixth > top) el.style.maxHeight = Math.ceil(sixth - top) + 2 + 'px'; // else the CSS fallback height applies
    let hint = el.nextElementSibling;
    if (!hint || !hint.classList.contains('bars-hint')) {
      hint = document.createElement('div');
      hint.className = 'bars-hint';
      el.after(hint);
    }
    hint.textContent = 'Showing top 5 of ' + rows.length + ' · scroll the list for the rest';
  }

  function indicatorBars(indicators, hhTotal) {
    const unitEl = document.getElementById('barsUnit');
    if (unitEl)
      unitEl.textContent = isReal() ? '(number of households deprived)' : '(share of households deprived)';
    const entries = Object.keys(indicators)
      .map((k) => [k, indicators[k]])
      .sort((a, b) => b[1] - a[1]);
    const real = isReal() && hhTotal;
    return entries
      .map(
        ([name, val]) =>
          '<div class="ibar-row"><div>' +
          name +
          '</div><div class="ibar-track"><div class="ibar-fill" style="width:' +
          Math.min(100, val) +
          '%"></div></div>' +
          '<div class="ibar-pct"' +
          (real ? ' title="' + val.toFixed(1) + '% of ' + fmtNum(hhTotal) + ' households"' : '') +
          '>' +
          (real ? fmtNum(hhFromRate(val, hhTotal)) : val.toFixed(1) + '%') +
          '</div></div>',
      )
      .join('');
  }

  // ---------- Rank list ----------
  function renderRankList() {
    const titleEl = document.getElementById('rankTitle');
    const listEl = document.getElementById('rankList');
    const fc = state.level === 'mun' ? state.mun : state.bgy;
    const label = state.level === 'mun' ? 'Municipalities' : 'Barangays (top 25 shown)';
    titleEl.textContent =
      label + (state.rankMode === 'worst' ? ' — Highest MPI Incidence' : ' — Lowest MPI Incidence');

    let feats = fc.features.slice().sort((a, b) => a.properties.mpi_rank - b.properties.mpi_rank);
    if (state.rankMode === 'best') feats = feats.slice().reverse();
    if (state.level === 'bgy') feats = feats.slice(0, 25);

    const rv = (p) => (isReal() ? p.hh_mpi_poor || 0 : mpiValue(p) || 0);
    const maxVal = Math.max(...feats.map((f) => rv(f.properties)), 0.001);

    listEl.innerHTML = feats
      .map((f) => {
        const p = f.properties;
        const pct = (rv(p) / maxVal) * 100;
        const parent = state.level === 'bgy' ? ' · ' + p.mun_name : '';
        return (
          '<div class="rank-row" data-rank="' +
          p.mpi_rank +
          '"><span class="rn">#' +
          p.mpi_rank +
          '</span>' +
          '<div><div>' +
          p.mpi_name +
          '<span style="color:#6b7686;font-size:13px;">' +
          parent +
          '</span></div>' +
          '<div class="rbar-wrap"><div class="rbar" style="width:' +
          pct +
          '%;background:' +
          (CLASS_COLORS[mpiClass(p)] || '#0b2e4f') +
          '"></div></div></div>' +
          '<span class="rval"' +
          (isReal() ? ' title="MPI-poor households (MPI ' + fmtMpi(mpiValue(p)) + ')"' : '') +
          '>' +
          (isReal() ? fmtNum(p.hh_mpi_poor) + ' <small>poor HH</small>' : fmtMpi(mpiValue(p))) +
          '</span></div>'
        );
      })
      .join('');

    // show 10 rows at a time; the rest scroll inside the list
    listEl.scrollTop = 0;
    requestAnimationFrame(() => {
      const rows = listEl.querySelectorAll('.rank-row');
      if (rows.length > 10) {
        const top = rows[0].getBoundingClientRect().top,
          bottom = rows[9].getBoundingClientRect().bottom;
        listEl.style.maxHeight = Math.ceil(bottom - top + 2) + 'px';
        listEl.classList.add('rank-scroll');
      } else {
        listEl.style.maxHeight = '';
        listEl.classList.remove('rank-scroll');
      }
    });

    listEl.querySelectorAll('.rank-row').forEach((row, i) => {
      row.addEventListener('click', () => {
        const f = feats[i];
        selectFeature(state.level, f.properties, null);
        // find the actual leaflet layer to zoom to, if the map is available
        const layerGroup = state.level === 'mun' ? state.munLayer : state.bgyLayer;
        if (layerGroup)
          layerGroup.eachLayer((l) => {
            if (l.feature === f) fitToLayer(l);
          });
      });
    });
  }

  // ---------- Search ----------
  function setupSearch() {
    const box = document.getElementById('searchBox');
    const results = document.getElementById('searchResults');
    box.addEventListener('input', () => {
      const q = box.value.trim().toLowerCase();
      if (q.length < 2) {
        results.classList.remove('show');
        results.innerHTML = '';
        return;
      }
      if (!state.mun || !state.bgy) {
        results.innerHTML = '<div class="search-item">Still loading data…</div>';
        results.classList.add('show');
        return;
      }
      const matches = [];
      state.mun.features.forEach((f) => {
        if (f.properties.mpi_name.toLowerCase().includes(q)) matches.push({ level: 'mun', f });
      });
      state.bgy.features.forEach((f) => {
        if (matches.length < 40 && f.properties.mpi_name.toLowerCase().includes(q))
          matches.push({ level: 'bgy', f });
      });
      if (!matches.length) {
        results.innerHTML = '<div class="search-item">No match</div>';
        results.classList.add('show');
        return;
      }
      results.innerHTML = matches
        .slice(0, 25)
        .map((m, i) => {
          const p = m.f.properties;
          const where = m.level === 'mun' ? 'Municipality' : 'Barangay · ' + p.mun_name;
          return (
            '<div class="search-item" data-i="' +
            i +
            '"><b>' +
            p.mpi_name +
            '</b><br><span>' +
            where +
            '</span></div>'
          );
        })
        .join('');
      results.classList.add('show');
      results.querySelectorAll('.search-item[data-i]').forEach((el, i) => {
        el.addEventListener('click', () => {
          const m = matches[i];
          switchToLevel(m.level);
          selectFeature(m.level, m.f.properties, null);
          const layerGroup = m.level === 'mun' ? state.munLayer : state.bgyLayer;
          if (layerGroup)
            layerGroup.eachLayer((l) => {
              if (l.feature === m.f) fitToLayer(l);
            });
          results.classList.remove('show');
          box.value = p_name(m.f);
        });
      });
    });
    document.addEventListener('click', (e) => {
      if (!results.contains(e.target) && e.target !== box) results.classList.remove('show');
    });
  }
  function p_name(f) {
    return f.properties.mpi_name;
  }

  function switchToLevel(level) {
    if (state.level === level) return;
    state.level = level;
    document.getElementById('levelSelect').value = level;
    toggleLevel();
    renderRankList();
  }

  // ---------- About ----------
  // ---------- MPI Data Dictionary (from the MPI_Data_Dictionary sheet of the 2024 CBMS Local MPI workbook) ----------
  function initDataDictionary() {
    const sel = document.getElementById('dictSelect');
    if (!sel) return;
    const desc = document.getElementById('dictDesc'),
      meta = document.getElementById('dictMeta');
    fetch('/data/mpi/mpi-dictionary.json')
      .then((r) => r.json())
      .then((rows) => {
        const dims = [];
        rows.forEach((r) => {
          if (!dims.includes(r.dimension)) dims.push(r.dimension);
        });
        sel.innerHTML = dims
          .map(
            (d) =>
              '<optgroup label="' +
              esc(d) +
              '">' +
              rows
                .map((r, i) =>
                  r.dimension === d ? '<option value="' + i + '">' + esc(r.indicator) + '</option>' : '',
                )
                .join('') +
              '</optgroup>',
          )
          .join('');
        const show = () => {
          const r = rows[+sel.value];
          if (!r) return;
          desc.textContent = 'Deprived if: ' + r.deprived_if;
          meta.textContent =
            'Dimension: ' +
            r.dimension +
            ' (weight ' +
            r.dimension_weight +
            ') · Indicator weight: ' +
            r.indicator_weight;
        };
        sel.addEventListener('change', show);
        show();
      })
      .catch(() => {
        desc.textContent = 'The data dictionary could not be loaded.';
      });
  }

  function renderAbout() {
    document.getElementById('aboutBody').innerHTML =
      '<div class="about-contrib"><h4>What drives the provincial MPI</h4><p class="muted-sm" style="margin:0 0 6px;">Share of the overall index each ' +
      'indicator accounts for, household-weighted</p>' +
      contribBars(CONTRIB_HH.slice(0, 8)) +
      '</div>';
    // "About this dashboard" sits in its own panel at the bottom, after the Provincial MPI Indicator Maps
    const aboutDash = document.getElementById('aboutDashBody');
    if (aboutDash)
      aboutDash.innerHTML =
        '<h2 class="about-heading">About this dashboard</h2>' +
        '<div class="about-grid">' +
        '<div><h4>What this shows</h4><p>A provincial multidimensional poverty profile for Northern Samar, built from the ' +
        '2024 Community-Based Monitoring System (CBMS) household census and computed with the Philippine Statistics ' +
        'Authority (PSA) local Multidimensional Poverty Index (MPI) methodology. A household (and the people in it) is ' +
        'classified as MPI-poor when its weighted deprivation score exceeds the cutoff k = 0.25 across four equally ' +
        'weighted dimensions — Education, Health and Nutrition, Housing/Water/Sanitation, and Employment — spanning 17 indicators.</p>' +
        '<p>Figures use the <b>Revised Local MPI (V2, December 2026)</b>. The revision changes only the educational attainment indicator: a household is ' +
        'no longer deprived if at least one member aged 19 or older has completed full secondary education (old-curriculum high school, K–12 senior high school, ' +
        'accepted ALS SHS completion, or higher). It uses the same 2024 CBMS records, so differences from the earlier version reflect the method, not a change in ' +
        'living conditions.</p></div>' +
        '<div><h4>Reading the map</h4><ul>' +
        '<li><b>MPI Classification</b> groups areas by their MPI value (M0 = H × A): Very Low (&lt; 0.05), Low (0.05 – &lt; 0.10), ' +
        'Moderate (0.10 – &lt; 0.15), High (0.15 – &lt; 0.20) and Very High (≥ 0.20).</li>' +
        '<li><b>MPI Incidence (%)</b> colours areas on a continuous scale by their average household MPI score.</li>' +
        '<li>Any of the 17 deprivation indicators can be chosen from the dropdown to recolour the map by that indicator alone.</li>' +
        '<li>Click an area for its full profile: headcount ratio (H), intensity (A), indicator-level deprivation rates, and rank.</li>' +
        '</ul></div>' +
        '<div><h4>Notes on interpretation</h4><p>The MPI complements, and is not a substitute for, official poverty incidence ' +
        'statistics. Municipalities and barangays are classified against the same fixed MPI value thresholds, so classes are ' +
        "directly comparable across both levels; the rank shown is the area's position by MPI incidence among its peers.</p></div>" +
        '<div><h4>Data quality</h4><p>Source tables reconcile cleanly: ' +
        fmtNum(DATA_QUALITY.hh_total) +
        ' households and ' +
        fmtNum(DATA_QUALITY.pop_total) +
        ' population across ' +
        DATA_QUALITY.mun_count +
        ' municipalities and ' +
        DATA_QUALITY.bgy_count +
        ' barangays, matched against the raw CBMS household/person extract with no geography or ' +
        'UUID mismatches in the analytical dataset. ' +
        DATA_QUALITY.note +
        '</p></div>' +
        '</div>';
  }

  // ---------- Export the main map as PNG / JPG / JPEG ----------

  function setupMapExport() {
    const btn = document.getElementById('mapExportBtn');
    if (!btn) return;
    btn.addEventListener('click', exportMainMap);
  }

  function setMapExportStatus(msg, isError) {
    const el = document.getElementById('mapExportStatus');
    if (!el) return;
    el.textContent = msg || '';
    el.classList.toggle('err', !!isError);
  }

  function composeMainMapCanvas(withTiles) {
    const mapEl = document.getElementById('map');
    const box = mapEl.getBoundingClientRect();
    const W = Math.round(box.width),
      MH = Math.round(box.height);
    const S = 2,
      PAD = 24,
      HEAD = 78;

    // legend entries read from the legend shown under the map, so the image always matches the screen
    const legEl = document.getElementById('legend');
    const legTitle = legEl.querySelector('h4') ? legEl.querySelector('h4').textContent : 'Legend';
    const legRows = Array.from(legEl.querySelectorAll('.legend-row')).map((r) => {
      const sw = r.querySelector('.legend-swatch');
      return { color: sw ? getComputedStyle(sw).backgroundColor : '#ccc', text: r.textContent.trim() };
    });
    const cols = 3,
      rowsN = Math.ceil(legRows.length / cols);
    const FOOT = 40 + rowsN * 22 + 44;

    const cv = document.createElement('canvas');
    cv.width = (W + PAD * 2) * S;
    cv.height = (HEAD + MH + FOOT) * S;
    const ctx = cv.getContext('2d');
    ctx.scale(S, S);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W + PAD * 2, HEAD + MH + FOOT);

    const levelWord = state.level === 'mun' ? 'municipality' : 'barangay';
    const what = state.indicator
      ? state.indicator + ' deprivation rate (% of households)'
      : state.colorMode === 'class'
        ? 'MPI classification (household MPI index)'
        : 'MPI incidence (%)';
    const sel = state.selected && state.selected.props ? ' · ' + state.selected.props.mpi_name : '';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#0b2e4f';
    ctx.font = 'bold 20px Arial, Helvetica, sans-serif';
    ctx.fillText('Provincial MPI Map: Northern Samar' + sel, PAD, 18);
    ctx.fillStyle = '#4a5563';
    ctx.font = '13px Arial, Helvetica, sans-serif';
    ctx.fillText(what + ' by ' + levelWord + ' · 2024 CBMS Local MPI (PSA methodology, k = 0.25)', PAD, 46);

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
    // area name labels, as placed on the map
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    (state.placedLabels || []).forEach((lb) => {
      const c = map.latLngToContainerPoint(lb.ll);
      ctx.font = lb.font;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3;
      ctx.strokeText(lb.name, ox + c.x + (lb.dx || 0), oy + c.y + (lb.dy || 0));
      ctx.fillStyle = '#1c2733';
      ctx.fillText(lb.name, ox + c.x + (lb.dx || 0), oy + c.y + (lb.dy || 0));
    });
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.strokeStyle = '#c9d0d8';
    ctx.lineWidth = 1;
    ctx.strokeRect(ox + 0.5, oy + 0.5, W - 1, MH - 1);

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

    // attribution (required by the OpenStreetMap licence)
    const attr =
      (withTiles ? '© OpenStreetMap contributors · ' : '') +
      'Boundaries: PSA/NAMRIA PSGC via faeldon/philippines-json-maps';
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
    ctx.fillText('Legend: ' + legTitle, PAD, y);
    y += 22;
    const colW = W / cols;
    ctx.font = '12.5px Arial, Helvetica, sans-serif';
    legRows.forEach((r, i) => {
      const cx = PAD + (i % cols) * colW,
        cy = y + Math.floor(i / cols) * 22;
      ctx.fillStyle = r.color;
      ctx.fillRect(cx, cy, 16, 14);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.strokeRect(cx + 0.5, cy + 0.5, 15, 13);
      ctx.fillStyle = '#1c2733';
      ctx.fillText(r.text, cx + 22, cy + 1);
    });
    y += rowsN * 22;

    ctx.fillStyle = '#6b7686';
    ctx.font = '11px Arial, Helvetica, sans-serif';
    const today = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
    ctx.fillText(
      'Source: PPDO Northern Samar, 2024 CBMS Local MPI. Boundaries: PSA/NAMRIA PSGC via faeldon/philippines-json-maps (high resolution, v1.1.1). Exported ' +
        today +
        (withTiles ? '.' : '. Basemap omitted (tiles could not be copied).'),
      PAD,
      y + 10,
    );
    return cv;
  }

  function mapCanvasToBlob(cv, mime) {
    return new Promise((resolve, reject) => {
      try {
        cv.toBlob((b) => (b ? resolve(b) : reject(new Error('empty image'))), mime, 0.92);
      } catch (e) {
        reject(e);
      }
    });
  }

  async function exportMainMap() {
    if (!mapReady || !state.mun) {
      setMapExportStatus('The map is still loading.', true);
      return;
    }
    const ext = document.getElementById('mapExportFmt').value;
    const mime = ext === 'png' ? 'image/png' : 'image/jpeg';
    const btn = document.getElementById('mapExportBtn');
    btn.disabled = true;
    setMapExportStatus('Preparing image…');
    try {
      let blob;
      try {
        blob = await mapCanvasToBlob(composeMainMapCanvas(true), mime);
      } catch (e) {
        blob = await mapCanvasToBlob(composeMainMapCanvas(false), mime);
      }
      const what = state.indicator
        ? state.indicator
        : state.colorMode === 'class'
          ? 'MPI_Classification'
          : 'MPI_Incidence';
      const sel = state.selected && state.selected.props ? '_' + state.selected.props.mpi_name : '';
      const filename =
        ('NS_MPI_Map_' + what + '_' + (state.level === 'mun' ? 'Municipal' : 'Barangay') + sel)
          .replace(/[^A-Za-z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '') +
        '.' +
        ext;
      await saveFile(filename, blob);
      setMapExportStatus('Map saved as ' + ext.toUpperCase() + '.');
    } catch (e) {
      setMapExportStatus("Couldn't export the map" + (e && e.message ? ': ' + e.message : '.'), true);
    } finally {
      btn.disabled = false;
    }
  }
  setupMapExport();
  init();
}
