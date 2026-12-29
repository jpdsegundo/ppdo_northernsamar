import L from 'leaflet';
import { esc } from '@/lib/text';

/* Northern Samar road network (LRNDP 2025) overlay, shared by the land use and hazard maps.
   Usage: const rn = addRoads(map, {pane:'roads', z:435, url:'/data/shared/roads.json'});
   rn.layer is a Leaflet layer to put in the layers control. rn.legendItems() lists the visible classes. */

const STY = [
  { n: 'National Road', c: '#B3261E', w: [2.6, 3.4, 4.4, 5.6] },
  { n: 'Provincial Road', c: '#E8710A', w: [2.0, 2.8, 3.6, 4.6] },
  { n: 'Municipal Road', c: '#8E24AA', w: [1.2, 1.8, 2.6, 3.4] },
  { n: 'Barangay Road', c: '#5B6473', w: [0.6, 1.0, 1.6, 2.4] },
];
const km = (v) =>
  v >= 100 ? Math.round(v).toLocaleString('en-PH') : v.toLocaleString('en-PH', { maximumFractionDigits: 1 });
const css = `.rn-ctl{background:#fff;border-radius:0;box-shadow:0 2px 10px rgba(15,33,64,.18);font:500 12px Figtree,system-ui,sans-serif;color:#0F2140;min-width:200px;max-width:240px}
.rn-ctl button.rn-h{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:8px 10px;font-weight:700;cursor:pointer}
.rn-ctl button.rn-h:focus-visible{outline:2px solid #E8B04B;outline-offset:-2px}
.rn-ctl .rn-h i{font-style:normal;transition:transform .2s}.rn-ctl.closed .rn-h i{transform:rotate(-90deg)}
.rn-ctl.closed .rn-b{display:none}
.rn-ctl .rn-b{padding:0 10px 8px;border-top:1px solid rgba(15,33,64,.1)}
.rn-ctl label{display:flex;align-items:center;gap:7px;padding:4px 0;cursor:pointer;line-height:1.2}
.rn-ctl label input{margin:0;accent-color:#1B365D}
.rn-ctl .sw{flex:0 0 26px;height:0;border-top-style:solid;border-radius:2px}
.rn-ctl .sw.d{border-top:0;height:2px;background:repeating-linear-gradient(90deg,#5B6473 0 5px,transparent 5px 9px)}
.rn-ctl .km{margin-left:auto;color:#5a6b85;font-variant-numeric:tabular-nums;white-space:nowrap}
.rn-ctl .rn-n{margin:6px 0 0;color:#5a6b85;font-size:11px;line-height:1.35}
.rn-pop b{display:block;margin-bottom:4px;font-size:13px}.rn-pop table{border-collapse:collapse;font-size:12px}.rn-pop td{padding:1px 8px 1px 0;vertical-align:top}.rn-pop td:first-child{color:#5a6b85}`;
function addCss() {
  if (document.getElementById('rn-css')) return;
  const s = document.createElement('style');
  s.id = 'rn-css';
  s.textContent = css;
  document.head.appendChild(s);
}

export function addRoads(map, o) {
  o = Object.assign(
    { pane: 'roads', z: 435, url: '/data/shared/roads.json', position: 'bottomright', show: true },
    o || {},
  );
  addCss();
  if (!map.getPane(o.pane)) map.createPane(o.pane);
  const pane = map.getPane(o.pane);
  pane.style.zIndex = o.z;
  pane.style.pointerEvents = 'none';
  const R = L.canvas({ pane: o.pane, padding: 0.5 });
  const group = L.layerGroup();
  const on = [true, true, true, true];
  let showProp = true;
  let D = null,
    items = []; // items: {k,prop,casing,line,bb,f}
  const totals = [
    [0, 0],
    [0, 0],
    [0, 0],
    [0, 0],
  ];
  const zi = () => {
    const z = map.getZoom();
    return z < 10 ? 0 : z < 12 ? 1 : z < 14 ? 2 : 3;
  };
  const style = (k, prop, cas) => {
    const s = STY[k],
      w = s.w[zi()];
    if (cas)
      return {
        color: '#ffffff',
        weight: w + (k < 2 ? 2.4 : 1.6),
        opacity: k === 3 && zi() === 0 ? 0.5 : 0.9,
        dashArray: null,
        lineCap: 'round',
        lineJoin: 'round',
      };
    return {
      color: s.c,
      weight: w,
      opacity: k === 3 && zi() === 0 ? 0.75 : 1,
      dashArray: prop ? (zi() < 2 ? '3 3' : '6 5') : null,
      lineCap: prop ? 'butt' : 'round',
      lineJoin: 'round',
    };
  };
  function build() {
    // draw order: barangay first, national last; casings under lines
    const order = [3, 2, 1, 0];
    const byK = { 0: [], 1: [], 2: [], 3: [] };
    D.f.forEach((f) => byK[f[0]].push(f));
    for (const k of order)
      for (const f of byK[k]) {
        const ll = f[10].map((l) => l.map((p) => [p[1], p[0]]));
        const cas = L.polyline(
          ll,
          Object.assign({ renderer: R, pane: o.pane, interactive: false }, style(k, f[3], true)),
        );
        const line = L.polyline(
          ll,
          Object.assign({ renderer: R, pane: o.pane, interactive: false }, style(k, f[3], false)),
        );
        items.push({ k, prop: f[3], cas, line, bb: line.getBounds(), f });
        totals[k][f[3]] += f[8] || 0;
      }
    refresh();
    fillCtl();
  }
  function visible(it) {
    return on[it.k] && (showProp || !it.prop);
  }
  function refresh() {
    if (!D) return;
    for (const it of items) {
      const v = visible(it);
      if (v) {
        if (!group.hasLayer(it.cas)) {
          group.addLayer(it.cas);
          group.addLayer(it.line);
        }
      } else if (group.hasLayer(it.cas)) {
        group.removeLayer(it.cas);
        group.removeLayer(it.line);
      }
    }
    restyle();
    // keep stacking order: re-add bottom-up is costly, so bring national/provincial to front
    for (const it of items)
      if (it.k < 2 && visible(it)) {
        it.cas.bringToFront();
      }
    for (const it of items)
      if (it.k < 2 && visible(it)) {
        it.line.bringToFront();
      }
    if (o.onChange) o.onChange();
  }
  let lastZ = -1;
  function restyle(force) {
    const z = zi();
    if (z === lastZ && !force) return;
    lastZ = z;
    for (const it of items) {
      it.cas.setStyle(style(it.k, it.prop, true));
      it.line.setStyle(style(it.k, it.prop, false));
    }
  }
  map.on('zoomend', () => restyle());

  /* click: show the nearest visible road within a few pixels */
  map.on('click', (e) => {
    if (!D || !map.hasLayer(group)) return;
    const p = map.latLngToLayerPoint(e.latlng),
      tol = 6;
    const sw = map.layerPointToLatLng(p.add([-tol, tol])),
      ne = map.layerPointToLatLng(p.add([tol, -tol])),
      box = L.latLngBounds(sw, ne);
    let best = null,
      bd = tol + 1;
    for (const it of items) {
      if (!visible(it) || !it.bb.intersects(box)) continue;
      const extra = STY[it.k].w[zi()] / 2;
      for (const l of it.f[10]) {
        let a = map.latLngToLayerPoint([l[0][1], l[0][0]]);
        for (let i = 1; i < l.length; i++) {
          const b = map.latLngToLayerPoint([l[i][1], l[i][0]]);
          const d = L.LineUtil.pointToSegmentDistance(p, a, b) - extra;
          if (d < bd) {
            bd = d;
            best = it;
          }
          a = b;
        }
      }
    }
    if (!best) return;
    const f = best.f,
      S = D.surface,
      C = D.cond;
    const rows = [
      ['Class', STY[f[0]].n + (f[3] ? ' (proposed)' : '')],
      ['Surface', S[f[1]] || '—'],
      ['Condition', C[f[2]] || '—'],
      ['Width', f[7] ? f[7] + ' m' : '—'],
      ['Length', f[8] ? km(f[8]) + ' km' : '—'],
      ['Importance', f[9] || '—'],
      ['Location', [f[6] && 'Brgy. ' + f[6], f[5]].filter(Boolean).join(', ') || '—'],
    ];
    setTimeout(
      () =>
        L.popup({ maxWidth: 280 })
          .setLatLng(e.latlng)
          .setContent(
            `<div class="rn-pop"><b>${esc(f[4] || STY[f[0]].n)}</b><table>${rows.map((r) => `<tr><td>${r[0]}</td><td>${esc(r[1])}</td></tr>`).join('')}</table></div>`,
          )
          .openOn(map),
      0,
    );
  });

  /* control */
  const Ctl = L.Control.extend({
    options: { position: o.position },
    onAdd() {
      const d = L.DomUtil.create('div', 'rn-ctl leaflet-bar');
      d.innerHTML = `<button type="button" class="rn-h" aria-expanded="true"><span>Road network (LRNDP 2025)</span><i aria-hidden="true">▾</i></button>
      <div class="rn-b">${STY.map((s, k) => `<label><input type="checkbox" data-k="${k}" checked><span class="sw" style="border-top-color:${s.c};border-top-width:${Math.max(2, s.w[1])}px"></span>${s.n}<span class="km" data-km="${k}"></span></label>`).join('')}
      <label><input type="checkbox" data-p checked><span class="sw d" style="border-top-color:#5B6473;border-top-width:2px"></span>Proposed roads<span class="km" data-km="p"></span></label>
      <p class="rn-n" data-st>Loading roads…</p></div>`;
      L.DomEvent.disableClickPropagation(d);
      L.DomEvent.disableScrollPropagation(d);
      const h = d.querySelector('.rn-h');
      h.onclick = () => {
        const c = d.classList.toggle('closed');
        h.setAttribute('aria-expanded', String(!c));
      };
      if (map.getSize().x < 640) {
        d.classList.add('closed');
        h.setAttribute('aria-expanded', 'false');
      }
      d.querySelectorAll('input[data-k]').forEach(
        (i) =>
          (i.onchange = () => {
            on[+i.dataset.k] = i.checked;
            refresh();
          }),
      );
      d.querySelector('input[data-p]').onchange = (e) => {
        showProp = e.target.checked;
        refresh();
      };
      return d;
    },
  });
  const ctl = new Ctl();
  function fillCtl() {
    const d = ctl.getContainer();
    if (!d || !D) return;
    STY.forEach((s, k) => {
      const el = d.querySelector(`[data-km="${k}"]`);
      if (el) el.textContent = km(totals[k][0]) + ' km';
    });
    const p = totals.reduce((a, t) => a + t[1], 0);
    const el = d.querySelector('[data-km="p"]');
    if (el) el.textContent = km(p) + ' km';
    const st = d.querySelector('[data-st]');
    if (st) st.textContent = 'Existing road length by class. Click a road for its details.';
  }
  group.on('add', () => {
    ctl.addTo(map);
    fillCtl();
    if (o.onChange) o.onChange();
  });
  group.on('remove', () => {
    ctl.remove();
    if (o.onChange) o.onChange();
  });
  if (o.show) group.addTo(map);

  fetch(o.url)
    .then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
    .then((j) => {
      D = j;
      build();
    })
    .catch(() => {
      const d = ctl.getContainer(),
        st = d && d.querySelector('[data-st]');
      if (st) st.textContent = 'The road layer could not be loaded.';
    });

  return {
    layer: group,
    legendItems() {
      if (!map.hasLayer(group)) return [];
      const r = STY.filter((s, k) => on[k]).map((s) => [s.c, s.n, 'line']);
      if (showProp) r.push(['#5B6473', 'Proposed road', 'dash']);
      return r;
    },
    label: 'Road network (LRNDP 2025)',
    source:
      'Road network: Northern Samar LRNDP 2025 road inventory shapefile, PPDO Northern Samar (WGS84). Classes, surface, condition and lengths are from its attribute table.',
  };
}
