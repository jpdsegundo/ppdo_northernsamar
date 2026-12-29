import * as d3 from '@/lib/d3';
import { saveFile } from '@/lib/download';
import { PT } from './helpers';
import { dash } from './runtime';

const PTM = {
  inds: {
    internet: { label: 'Households with internet access (%)', better: 'up', bgy: true },
    elec: { label: 'Households with electricity (%)', better: 'up', bgy: true },
    od: { label: 'Open defecation (% of households)', better: 'down', bgy: true },
    refill: { label: 'Water refilling station as main drinking source (%)', better: null, bgy: true },
    wholeday: { label: 'Went a whole day without eating (%)', better: 'down', bgy: true },
    worried: { label: 'Worried about not having enough food (%)', better: 'down', bgy: true },
    ur: { label: 'Unemployment rate (%)', better: 'down', bgy: true },
    lfpr: { label: 'Labor force participation rate (%)', better: 'up', bgy: true },
    uer: { label: 'Underemployment rate (%)', better: 'down', bgy: true },
    noins: { label: 'No social or health insurance (% of households, 2024)', better: 'down', bgy: true },
    roof: { label: 'Cogon / nipa / thatch roof (% of households)', better: 'down', bgy: true },
    sanbasic: { label: 'Basic sanitation service (% of households)', better: 'up', bgy: true },
    nohw: { label: 'No handwashing facility (% of observed households, 2024)', better: 'down', bgy: true },
    waterbasic: { label: 'Basic drinking water service (% of households, 2024)', better: 'up', bgy: true },
    overcrowd: { label: 'Overcrowded households (%, 2024)', better: 'down', bgy: true },
    informal: { label: 'Informal settler households (%, 2024)', better: 'down', bgy: true },
    cleanfuel: { label: 'Households using clean cooking fuel (%, 2024)', better: 'up', bgy: true },
    notransport: { label: 'Households without public transport access (%, 2024)', better: 'down', bgy: true },
    nofin: { label: 'Households with no financial account (%, 2024)', better: 'down', bgy: true },
    seniornoid: { label: 'Persons 60+ without senior citizen ID (%, 2024)', better: 'down', bgy: true },
    childlabor: { label: 'Children 5–17 in child labor (%, 2024)', better: 'down', bgy: true },
    neet: {
      label: 'Youth 15–24 not in education, employment or training (%, 2024)',
      better: 'down',
      bgy: true,
    },
    farmers: { label: 'Farmers and farm workers (% of persons 15+, 2024)', better: null, bgy: true },
    ahs: { label: 'Average household size (persons)', better: null, bgy: true },
    density: { label: 'Population density (persons per km²)', better: null, bgy: true },
    households: { label: 'Households (count)', better: null, bgy: true },
  },
};

export function registerMaps() {
  dash.calc('mapvals', {
    title: 'Map values by area',
    description:
      'The mapped indicator for each municipality (from the LGU table, for datasets A and B) or each barangay (2024 only), with land area from the PSA/NAMRIA boundary files for density.',
    inputs: ['portal', 'brgy2024', 'geo_mun', 'geo_bgy', 'scope'],
    fn: (portal, brgy2024, geo_mun, geo_bgy, scope) => {
      const p = dash.params(),
        s = scope[0],
        k = p.mi || 'internet',
        level = p.ml === 'bgy' ? 'bgy' : 'mun';
      const sets = { 2022: ['2022'], 2023: ['2023'], '2022/23': ['2022', '2023'], 2024: ['2024'] };
      const r1 = (x) => (x == null || !isFinite(x) ? null : Math.round(10 * x) / 10);
      if (level === 'bgy') {
        const area = {};
        for (const f of geo_bgy.features || []) area[f.properties.psgc] = f.properties.area_km2;
        const num = {
          internet: (r) => [r.internet_base - r.internet_none, r.internet_base],
          elec: (r) => [r.elec_hh, r.elec_base],
          od: (r) => [r.od_hh, r.toilet_base],
          refill: (r) => [r.refill, r.water_base],
          wholeday: (r) => [r.fies_wholeday, r.fies_base],
          worried: (r) => [r.fies_worried, r.fies_base],
          ur: (r) => [r.unemployed, r.labor_force],
          lfpr: (r) => [r.labor_force, r.pop15],
          uer: (r) => [r.underemployed, r.employed],
          noins: (r) => [r.noins, r.ins_base],
          roof: (r) => [r.roof_thatch, r.roof_base],
          sanbasic: (r) => [r.san_basic, r.toilet_base],
          nohw: (r) => [r.hw_none, r.hw_base],
          waterbasic: (r) => [r.water_basic, r.water_sl_base],
          overcrowd: (r) => [r.overcrowd, r.tenure_base],
          informal: (r) => [r.informal, r.tenure_base],
          cleanfuel: (r) => [r.cleanfuel, r.fuel_base],
          notransport: (r) => [r.notransport, r.transport_base],
          nofin: (r) => [r.households - r.finacct_any, r.households],
          seniornoid: (r) => [r.senior_noid, r.senior_base],
          childlabor: (r) => [r.childlabor, r.child_base],
          neet: (r) => [r.neet, r.youth_base],
          farmers: (r) => [r.farmers, r.pop15],
        };
        return brgy2024
          .filter((r) => !s.lgu || r.lgu === s.lgu)
          .map((raw) => {
            const r = {};
            for (const [key, v] of Object.entries(raw))
              r[key] = ['psgc', 'lgu', 'barangay'].includes(key) ? v : Number(v);
            let a = null,
              n = null,
              d = null;
            if (k === 'density') {
              a = area[r.psgc] ? Math.round(r.population / area[r.psgc]) : null;
              n = r.population;
              d = area[r.psgc];
            } else if (k === 'households') {
              a = r.households;
            } else if (k === 'ahs') {
              a = r.households ? Math.round((100 * r.population) / r.households) / 100 : null;
            } else if (num[k]) {
              [n, d] = num[k](r);
              a = d ? r1((100 * n) / d) : null;
            }
            return {
              id: r.psgc,
              name: r.barangay,
              lgu: r.lgu,
              level: 'Barangay',
              dataset_a: '2024',
              a,
              b: null,
              diff: null,
              numerator: n,
              base: d,
            };
          });
      }
      const area = {};
      for (const f of geo_mun.features || []) area[f.properties.name] = f.properties.area_km2;
      const keys = {
        lfpr: ['lfp', 'in the labor force'],
        ur: ['empstat', 'unemployed'],
        uer: ['underemp', 'underemployed'],
        elec: ['electricity', 'with electricity'],
        od: ['toilet', 'open defecation'],
        refill: ['water', 'water refilling station'],
        wholeday: ['fies', 'went without eating for a whole day'],
        worried: ['fies', 'worried not have enough food to eat'],
        noins: ['insurance', 'no social or health insurance'],
        roof: ['roof', 'cogon / nipa / anahaw'],
        sanbasic: ['toilet', 'basic'],
        nohw: ['handwash', 'no handwashing facility'],
        waterbasic: ['water_sl', 'basic'],
        overcrowd: ['overcrowd', 'overcrowded'],
        informal: ['securetenure', 'informal settlers'],
        cleanfuel: ['cleanfuel', 'using clean fuels / technology'],
        notransport: ['transport', 'without access to public transportation'],
        nofin: ['finacct', 'households with no financial account'],
        seniornoid: ['seniorid', 'without senior citizen id'],
        childlabor: ['childlabor', 'engaged in child labor'],
        neet: ['neet', 'not in education, employment, and training'],
        farmers: ['farmfish', 'farmers / farm workers'],
      };
      const idx = {},
        has = new Set();
      for (const r of portal) {
        idx[[r.year, r.lgu, r.indicator, r.category.toLowerCase()].join('|')] = r;
        has.add(r.year + '|' + r.indicator);
      }
      const yearOf = (d, l) => sets[d].find((y) => idx[[y, l, 'households', 'households'].join('|')]);
      const val = (d, l) => {
        const y = yearOf(d, l);
        if (!y) return [null, null, null];
        const hh = Number(idx[[y, l, 'households', 'households'].join('|')].value),
          pop = Number(idx[[y, l, 'population', 'household population'].join('|')].value);
        if (k === 'households') return [hh, null, null];
        if (k === 'ahs') return [Math.round((100 * pop) / hh) / 100, pop, hh];
        if (k === 'density') return [area[l] ? Math.round(pop / area[l]) : null, pop, area[l]];
        if (k === 'internet') {
          const r = idx[[y, l, 'internet', 'without access to internet'].join('|')];
          return r
            ? [
                r1(100 * (1 - Number(r.value) / Number(r.base))),
                Number(r.base) - Number(r.value),
                Number(r.base),
              ]
            : [null, null, null];
        }
        const [ind, cat] = keys[k];
        const r = idx[[y, l, ind, cat].join('|')];
        if (!r) return has.has(y + '|' + ind) ? [0, 0, null] : [null, null, null];
        return [r1((100 * Number(r.value)) / Number(r.base)), Number(r.value), Number(r.base)];
      };
      const lgus = Object.keys(area);
      const keep = s.lgus && !s.lgu ? new Set(s.lgus.split('|')) : null;
      return lgus.map((l) => {
        const inView = !keep || keep.has(l);
        const [a, n, d] = inView ? val(s.a, l) : [null, null, null];
        const b = s.b && inView ? val(s.b, l)[0] : null;
        const y = yearOf(s.a, l);
        return {
          id: l,
          name: l,
          lgu: l,
          level: 'Municipality',
          dataset_a: y || s.a,
          a,
          b,
          diff: a != null && b != null ? r1(a - b) : null,
          numerator: n,
          base: d,
        };
      });
    },
  });

  function mapColorScale(vals, mode, better) {
    const classes = (dash.params().mc || 'q') === 'e' ? 'e' : 'q';
    const v = vals.filter((x) => x != null).sort((a, b) => a - b);
    if (!v.length) return null;
    if (mode === 'chg') {
      const m = d3.max(v, Math.abs) || 1,
        steps = [0.2, 0.4, 0.6, 0.8, 1].map((t) => t * m);
      const tone = (x) => {
        if (x === 0 || !better) return x === 0 ? 'neutral' : x > 0 ? 'up' : 'down';
        return (better === 'up') === x > 0 ? 'good' : 'bad';
      };
      const fill = (x) => {
        if (x == null) return null;
        const t = tone(x),
          i = steps.findIndex((s) => Math.abs(x) <= s + 1e-9),
          pct = 20 + 16 * Math.max(0, i);
        const c =
          t === 'good'
            ? 'var(--color-ok)'
            : t === 'bad'
              ? 'var(--color-bad)'
              : t === 'up'
                ? dash.colors[0]
                : t === 'down'
                  ? dash.colors[1]
                  : 'var(--cds-chart-muted)';
        return `color-mix(in srgb, ${c} ${pct}%, var(--color-panel))`;
      };
      const bins = [-1, -0.6, -0.2, 0.2, 0.6, 1].map((t) => t * m);
      return {
        fill,
        legend: bins
          .slice(0, -1)
          .map((lo, i) => ({ lo, hi: bins[i + 1], fill: fill((lo + bins[i + 1]) / 2) })),
        diverging: true,
      };
    }
    let breaks;
    if (classes === 'e') {
      const [lo, hi] = [v[0], v[v.length - 1]];
      breaks = [1, 2, 3, 4].map((i) => lo + ((hi - lo) * i) / 5);
    } else breaks = [0.2, 0.4, 0.6, 0.8].map((q) => d3.quantile(v, q));
    breaks = [...new Set(breaks)];
    const shades = [18, 36, 54, 72, 92].slice(5 - (breaks.length + 1));
    const idx = (x) => {
      let i = 0;
      while (i < breaks.length && x > breaks[i]) i++;
      return i;
    };
    const fill = (x) =>
      x == null ? null : `color-mix(in srgb, ${dash.colors[0]} ${shades[idx(x)]}%, var(--color-panel))`;
    const edges = [v[0], ...breaks, v[v.length - 1]];
    return {
      fill,
      legend: edges.slice(0, -1).map((lo, i) => ({
        lo,
        hi: edges[i + 1],
        fill: `color-mix(in srgb, ${dash.colors[0]} ${shades[i]}%, var(--color-panel))`,
        n: v.filter((x) => idx(x) === i).length,
      })),
      diverging: false,
    };
  }
  function mapState() {
    const p = dash.params(),
      k = p.mi || 'internet',
      level = p.ml === 'bgy' ? 'bgy' : 'mun';
    const mode = level === 'mun' && p.b && p.mm === 'chg' ? 'chg' : 'val';
    return { p, k, level, mode, meta: PTM.inds[k] };
  }
  function mapSync() {
    const st = mapState();
    const has24 = (st.p.a || '2024') === '2024' || st.p.b === '2024';
    let hiddenSel = false;
    document.querySelectorAll('#map-ind option').forEach((o) => {
      const only24 = /\(2024\)/.test(o.textContent);
      o.hidden = only24 && !has24;
      if (o.hidden && o.value === st.k) hiddenSel = true;
    });
    if (hiddenSel) {
      dash.setParams({ mi: 'internet' });
      return;
    }
    document.querySelectorAll('#map-ind').forEach((s) => {
      if (document.activeElement !== s) s.value = st.k;
    });
    document.querySelectorAll('#map-level').forEach((s) => {
      if (document.activeElement !== s) s.value = st.level;
    });
    document.querySelectorAll('#map-mode').forEach((s) => {
      if (document.activeElement !== s) s.value = st.p.mm === 'chg' ? 'chg' : 'val';
      s.disabled = !st.p.b || st.level === 'bgy';
    });
    document.querySelectorAll('#map-class').forEach((s) => {
      if (document.activeElement !== s) s.value = st.p.mc === 'e' ? 'e' : 'q';
    });
  }
  document
    .querySelectorAll('#map-ind')
    .forEach((s) => s.addEventListener('change', () => dash.setParams({ mi: s.value })));
  document
    .querySelectorAll('#map-level')
    .forEach((s) => s.addEventListener('change', () => dash.setParams({ ml: s.value })));
  document
    .querySelectorAll('#map-mode')
    .forEach((s) => s.addEventListener('change', () => dash.setParams({ mm: s.value })));
  document
    .querySelectorAll('#map-class')
    .forEach((s) => s.addEventListener('change', () => dash.setParams({ mc: s.value })));
  dash.onData(mapSync);
  mapSync();

  dash.draw('mapnote', (el) => {
    const st = mapState(),
      s0 = dash.data('scope'),
      s = s0.status === 'ok' && s0.data ? s0.data[0] : null;
    let t = st.meta.label + ' · ';
    if (st.level === 'bgy') {
      t += 'barangays, 2024 CBMS' + (st.p.lgu ? ` · ${st.p.lgu}` : ' · all 569 barangays');
      if ((st.p.a || '2024') !== '2024' || st.p.b)
        t += '. Barangay figures exist only for 2024, so the dataset choice does not apply here.';
      if (!st.meta.bgy) t += ' Not available at barangay level.';
    } else if (st.mode === 'chg')
      t += `change, ${st.p.a || '2024'} minus ${st.p.b} (${st.k === 'density' || st.k === 'households' || st.k === 'ahs' ? 'units' : 'percentage points'})`;
    else t += `municipalities, ${PT.lab(st.p.a || '2024')}`;
    if (st.level === 'mun' && s && s.lgus && !s.lgu) t += ' · LGUs outside the like-for-like set are grey.';
    el.textContent = t;
  });

  dash.draw('choropleth', (el) => {
    const st = mapState();
    const geo = dash.data(st.level === 'bgy' ? 'geo_bgy' : 'geo_mun'),
      outline = dash.data('geo_mun'),
      q = dash.data('mapvals');
    if ([geo, outline, q].some((x) => x.status === 'error')) {
      PT.msg(el, 'The map failed to load.', 'pt-err');
      el.classList.remove('dash-skeleton');
      return;
    }
    if ([geo, outline, q].some((x) => x.status !== 'ok' || !x.data)) {
      el.replaceChildren();
      el.classList.add('dash-skeleton');
      return;
    }
    el.classList.remove('dash-skeleton');
    el.replaceChildren();
    if (st.level === 'bgy' && !st.meta.bgy) {
      PT.msg(el, 'This indicator is not available at barangay level. Choose Municipality.');
      return;
    }
    const rows = new Map(q.data.map((r) => [String(r.id), r]));
    const key = (f) => (st.level === 'bgy' ? f.properties.psgc : f.properties.name);
    let feats = geo.data.features;
    if (st.level === 'bgy' && st.p.lgu) feats = feats.filter((f) => f.properties.lgu === st.p.lgu);
    const fc = { type: 'FeatureCollection', features: feats };
    const valOf = (f) => {
      const r = rows.get(String(key(f)));
      return r ? (st.mode === 'chg' ? r.diff : r.a) : null;
    };
    const scale = mapColorScale(feats.map(valOf), st.mode, st.meta.better);
    const W = el.clientWidth,
      proj = d3.geoMercator().fitWidth(W - 16, fc),
      bb = d3.geoPath(proj).bounds(fc);
    const H = Math.max(240, Math.min(680, Math.ceil(bb[1][1] - bb[0][1]) + 44));
    proj.fitExtent(
      [
        [8, 8],
        [W - 8, H - 32],
      ],
      fc,
    );
    const path = d3.geoPath(proj);
    const svg = d3
      .select(el)
      .append('svg')
      .attr('width', W)
      .attr('height', H)
      .attr('viewBox', `0 0 ${W} ${H}`)
      .attr('role', 'img')
      .attr('aria-label', `Choropleth map of Northern Samar: ${st.meta.label}`)
      .attr('class', 'pt-mapsvg');
    const fmt =
      st.k === 'ahs'
        ? d3.format('.2f')
        : st.k === 'density' || st.k === 'households'
          ? d3.format(',')
          : (x) => d3.format('.1f')(x) + (st.mode === 'chg' ? ' pts' : '%');
    const tip = PT.tip(el);
    svg
      .append('g')
      .selectAll('path')
      .data(feats)
      .join('path')
      .attr('d', path)
      .style('fill', (f) => {
        const v = valOf(f);
        return v == null ? 'var(--cds-chart-muted)' : scale.fill(v);
      })
      .style('stroke', st.level === 'bgy' ? 'var(--color-panel)' : 'var(--color-fg)')
      .style('stroke-width', st.level === 'bgy' ? 0.4 : 0.6)
      .style('stroke-opacity', st.level === 'bgy' ? 1 : 0.55)
      .style('opacity', (f) => (st.level === 'mun' && st.p.lgu && f.properties.name !== st.p.lgu ? 0.35 : 1))
      .on('mousemove', (ev, f) => {
        const r = rows.get(String(key(f))),
          v = valOf(f);
        const lines = [st.level === 'bgy' ? `${f.properties.name}, ${f.properties.lgu}` : f.properties.name];
        if (!r || r.a == null) lines.push('No data for this selection');
        else if (st.mode === 'chg')
          lines.push(
            `${st.p.a || '2024'}: ${fmt(r.a).replace(' pts', '%')}`,
            `${st.p.b}: ${r.b == null ? 'n/a' : fmt(r.b).replace(' pts', '%')}`,
            `Change: ${v == null ? 'n/a' : (v > 0 ? '+' : '') + fmt(v)}`,
          );
        else {
          lines.push(`${fmt(v)}`);
          if (r.numerator != null && r.base != null && st.k !== 'density')
            lines.push(`${d3.format(',')(r.numerator)} of ${d3.format(',')(r.base)}`);
          if (st.level === 'mun' && r.dataset_a) lines.push('Data year: ' + r.dataset_a);
        }
        lines.push(`Area: ${d3.format(',.1f')(f.properties.area_km2)} km²`);
        tip.show(ev, lines);
      })
      .on('mouseleave', () => tip.hide());
    if (st.level === 'bgy') {
      const of = st.p.lgu
        ? outline.data.features.filter((f) => f.properties.name === st.p.lgu)
        : outline.data.features;
      svg
        .append('g')
        .selectAll('path')
        .data(of)
        .join('path')
        .attr('d', path)
        .style('fill', 'none')
        .style('stroke', 'var(--color-fg)')
        .style('stroke-width', 1)
        .style('pointer-events', 'none');
    }
    if (st.level === 'mun' && W >= 520) {
      svg
        .append('g')
        .selectAll('text')
        .data(feats)
        .join('text')
        .attr('transform', (f) => `translate(${path.centroid(f)})`)
        .attr('text-anchor', 'middle')
        .attr('dy', '0.32em')
        .style('font-size', 'var(--cds-font-size-caption)')
        .style('pointer-events', 'none')
        .style('fill', 'var(--color-fg)')
        .style('paint-order', 'stroke')
        .style('stroke', 'var(--color-panel)')
        .style('stroke-width', 3)
        .text((f) => f.properties.name);
    }
    const north = svg.append('g').attr('transform', `translate(${W - 28},${30})`);
    north.append('path').attr('d', 'M0,-16 L7,6 L0,1 L-7,6 Z').style('fill', 'var(--color-fg)');
    north
      .append('text')
      .attr('y', 18)
      .attr('text-anchor', 'middle')
      .style('font-size', 'var(--cds-font-size-caption)')
      .style('fill', 'var(--color-fg)')
      .text('N');
    const c = proj.invert([W / 2, H - 20]),
      c2 = proj.invert([W / 2 + 100, H - 20]);
    const km100 = d3.geoDistance(c, c2) * 6371,
      nice = [5, 10, 20, 25, 50].reduce(
        (b, n) => (Math.abs(n - km100 * 0.8) < Math.abs(b - km100 * 0.8) ? n : b),
        10,
      );
    const px = (100 * nice) / km100;
    const sb = svg.append('g').attr('transform', `translate(12,${H - 18})`);
    sb.append('rect').attr('width', px).attr('height', 4).style('fill', 'var(--color-fg)');
    sb.append('text')
      .attr('y', -4)
      .style('font-size', 'var(--cds-font-size-caption)')
      .style('fill', 'var(--color-fg)')
      .text(`${nice} km`);
  });
  dash.draw('maplegend', (el) => {
    const st = mapState(),
      q = dash.data('mapvals');
    el.replaceChildren();
    if (q.status !== 'ok' || !q.data) return;
    const vals = q.data.map((r) => (st.mode === 'chg' ? r.diff : r.a));
    const sc = mapColorScale(vals, st.mode, st.meta.better);
    if (!sc) return;
    const f =
      st.k === 'ahs'
        ? d3.format('.2f')
        : st.k === 'density' || st.k === 'households'
          ? d3.format(',.0f')
          : d3.format('.1f');
    sc.legend.forEach((b) => {
      const s = document.createElement('span');
      const i = document.createElement('i');
      i.style.background = b.fill;
      s.append(i, document.createTextNode(`${f(b.lo)} – ${f(b.hi)}${b.n != null ? ` (${b.n})` : ''}`));
      el.appendChild(s);
    });
    const s = document.createElement('span');
    const i = document.createElement('i');
    i.style.background = 'var(--cds-chart-muted)';
    s.append(i, document.createTextNode('No data'));
    el.appendChild(s);
  });
  dash.draw('maptable', (el) => {
    const st = mapState(),
      q = dash.data('mapvals');
    if (q.status !== 'ok' || !q.data) {
      el.replaceChildren();
      return;
    }
    const f =
      st.k === 'ahs'
        ? d3.format('.2f')
        : st.k === 'density' || st.k === 'households'
          ? d3.format(',')
          : d3.format('.1f');
    const rows = q.data.filter((r) => r.a != null).sort((x, y) => (y.a ?? -1) - (x.a ?? -1));
    const head =
      st.level === 'bgy'
        ? ['Rank', 'Barangay', 'Municipality', 'PSGC', '2024']
        : [
            'Rank',
            'Municipality',
            'Data year',
            `A (${st.p.a || '2024'})`,
            ...(st.p.b ? [`B (${st.p.b})`, 'A − B'] : []),
          ];
    const body = rows.map((r, i) =>
      st.level === 'bgy'
        ? [String(i + 1), r.name, r.lgu, r.id, f(r.a)]
        : [
            String(i + 1),
            r.name,
            String(r.dataset_a),
            f(r.a),
            ...(st.p.b ? [r.b == null ? '—' : f(r.b), r.diff == null ? '—' : d3.format('+.1f')(r.diff)] : []),
          ],
    );
    el.replaceChildren(PT.table(head, body, st.level === 'bgy' ? 4 : 2));
  });

  {
    const slug = (s) =>
      String(s)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    document.querySelectorAll('[data-mapdl]').forEach((b) => {
      b.hidden = false;
      b.addEventListener('click', async () => {
        const st = mapState(),
          base = [
            'ns-cbms-map',
            st.level,
            slug(st.k),
            st.level === 'mun' ? slug(st.p.a || '2024') : '2024',
            st.mode === 'chg' ? 'vs-' + slug(st.p.b) : '',
            st.p.lgu ? slug(st.p.lgu) : '',
          ]
            .filter(Boolean)
            .join('_');
        try {
          if (b.dataset.mapdl === 'csv') {
            const rows = dash.data('mapvals').data || [];
            const csv = toCsvMap(
              [
                'level',
                'psgc_or_name',
                'name',
                'municipality',
                'indicator',
                'data_year_a',
                'value_a',
                'dataset_b',
                'value_b',
                'diff_a_minus_b',
                'numerator_a',
                'base_a',
              ],
              rows.map((r) => [
                r.level,
                r.id,
                r.name,
                r.lgu,
                st.k,
                r.dataset_a,
                r.a,
                st.level === 'mun' ? st.p.b || '' : '',
                r.b,
                r.diff,
                r.numerator,
                r.base,
              ]),
            );
            await saveFile(base + '.csv', csv);
          } else {
            const svg = document.querySelector('#map-card .pt-mapsvg');
            if (!svg) return;
            const clone = svg.cloneNode(true),
              src = svg.querySelectorAll('*'),
              dst = clone.querySelectorAll('*');
            src.forEach((n, i) => {
              const cs = getComputedStyle(n);
              [
                'fill',
                'stroke',
                'stroke-width',
                'opacity',
                'font-size',
                'font-family',
                'stroke-opacity',
              ].forEach((p) => dst[i].style.setProperty(p, cs.getPropertyValue(p)));
            });
            clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            const t = document.createElementNS('http://www.w3.org/2000/svg', 'title');
            t.textContent = `Northern Samar CBMS: ${st.meta.label}. Boundaries: PSA and NAMRIA (OCHA COD-AB, CC BY-IGO).`;
            clone.insertBefore(t, clone.firstChild);
            await saveFile(base + '.svg', new XMLSerializer().serializeToString(clone));
          }
        } catch (e) {
          console.error('Download failed', e);
        }
      });
    });
  }
  function toCsvMap(head, rows) {
    const c = (v) => {
      const s = v == null ? '' : String(v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    return [head, ...rows].map((r) => r.map(c).join(',')).join('\n') + '\n';
  }

  dash.calc('popvals', {
    title: 'Population by area',
    description:
      'Household population, households, sex and land area for each municipality (2022, 2023, combined 2022/23 or 2024) or barangay (2024), with the chosen population measure.',
    inputs: ['portal', 'brgy2024', 'geo_mun', 'geo_bgy'],
    fn: (portal, brgy2024, geo_mun, geo_bgy) => {
      const p = dash.params(),
        ds = p.pd || '2024',
        level = p.pl === 'bgy' ? 'bgy' : 'mun',
        m = p.pm || 'population';
      const sets = { 2022: ['2022'], 2023: ['2023'], '2022/23': ['2022', '2023'], 2024: ['2024'] };
      const measure = (r) =>
        m === 'population' || m === 'pop'
          ? r.population
          : m === 'households'
            ? r.households
            : m === 'density'
              ? r.area_km2
                ? Math.round(r.population / r.area_km2)
                : null
              : m === 'ahs'
                ? r.households
                  ? Math.round((100 * r.population) / r.households) / 100
                  : null
                : r.female
                  ? Math.round((100 * r.male) / r.female) / 100
                  : null;
      if (level === 'bgy') {
        if (ds !== '2024') return [];
        const area = {};
        for (const f of geo_bgy.features || []) area[f.properties.psgc] = f.properties.area_km2;
        return brgy2024.map((b) => {
          const r = {
            id: b.psgc,
            name: b.barangay,
            lgu: b.lgu,
            level: 'Barangay',
            year: 2024,
            population: Number(b.population),
            households: Number(b.households),
            male: Number(b.male),
            female: Number(b.female),
            area_km2: area[b.psgc] ?? null,
          };
          r.value = measure(r);
          return r;
        });
      }
      const out = [];
      for (const f of geo_mun.features || []) {
        const l = f.properties.name;
        const pick = (ind, cat) =>
          portal.find(
            (x) =>
              sets[ds].includes(String(x.year)) && x.lgu === l && x.indicator === ind && x.category === cat,
          );
        const hh = pick('households', 'Households');
        const r = {
          id: l,
          name: l,
          lgu: l,
          level: 'Municipality',
          year: hh ? Number(hh.year) : null,
          population: null,
          households: null,
          male: null,
          female: null,
          area_km2: f.properties.area_km2,
        };
        if (hh) {
          r.households = Number(hh.value);
          r.population = Number(pick('population', 'Household population').value);
          r.male = Number(pick('sex', 'Male').value);
          r.female = Number(pick('sex', 'Female').value);
        }
        r.value = hh ? measure(r) : null;
        out.push(r);
      }
      return out;
    },
  });
  dash.calc('popyr', {
    title: 'Population by age group and sex',
    description:
      'Male and female household population in each five-year age group, for the whole province, in the CBMS dataset chosen on the population map.',
    inputs: ['age_sex'],
    fn: (age_sex) => {
      const ds = dash.params().pd || '2024',
        sets = { 2022: ['2022'], 2023: ['2023'], '2022/23': ['2022', '2023'], 2024: ['2024'] };
      const g = {};
      for (const r of age_sex) {
        if (!sets[ds].includes(String(r.year))) continue;
        const o = (g[r.age_group] ??= {
          dataset: ds,
          age_group: r.age_group,
          age_order: Number(r.age_order),
          male: 0,
          female: 0,
        });
        o.male += Number(r.male);
        o.female += Number(r.female);
      }
      return Object.values(g).sort((a, b) => a.age_order - b.age_order);
    },
  });
  dash.draw('popyrnote', (el) => {
    const q = dash.data('popyr');
    if (q.status !== 'ok' || !q.data) {
      el.textContent = '—';
      return;
    }
    const m = d3.sum(q.data, (r) => r.male),
      f = d3.sum(q.data, (r) => r.female),
      ds = dash.params().pd || '2024';
    el.textContent = `${PT.lab(ds)} · ${d3.format(',')(m + f)} persons: ${d3.format(',')(m)} male, ${d3.format(',')(f)} female.`;
  });
  dash.draw('popyrlegend', (el) => {
    el.replaceChildren(
      ...[
        ['Male', dash.colors[0]],
        ['Female', dash.colors[1]],
      ].map(([n, c]) => {
        const s = document.createElement('span');
        const k = document.createElement('i');
        k.style.background = c;
        s.append(k, document.createTextNode(n));
        return s;
      }),
    );
  });
  dash.draw('popyramid', (el) => {
    const q = dash.data('popyr');
    if (PT.waiting(el, q)) return;
    if (!q.data.length) {
      PT.msg(el, 'No age data for this dataset.');
      return;
    }
    el.replaceChildren();
    const rows = q.data.slice().sort((a, b) => b.age_order - a.age_order);
    const fs = Math.max(
      12,
      parseFloat(getComputedStyle(el).getPropertyValue('--cds-font-size-caption')) || 12,
    );
    let mid;
    const W = el.clientWidth,
      rowH = Math.max(18, Math.ceil(fs * 1.45)),
      top = Math.ceil(fs * 2.9),
      bottom = Math.ceil(fs * 3.4),
      H = top + rows.length * rowH + bottom;
    const svg = d3
      .select(el)
      .append('svg')
      .attr('width', W)
      .attr('height', H)
      .attr('viewBox', `0 0 ${W} ${H}`)
      .style('overflow', 'hidden')
      .attr('role', 'img')
      .attr('aria-label', 'Population pyramid: male and female household population by five-year age group');
    {
      const probe = svg.append('g');
      let lw = 0;
      rows.forEach((r) => {
        const t = probe.append('text').text(r.age_group);
        lw = Math.max(lw, t.node().getComputedTextLength());
      });
      probe.remove();
      mid = Math.max(48, Math.ceil(lw) + 16);
    }
    const max = d3.max(rows, (r) => Math.max(r.male, r.female)) || 1,
      half = Math.max(40, (W - mid) / 2 - 30);
    const xm = d3
      .scaleLinear()
      .domain([0, max])
      .nice()
      .range([W / 2 - mid / 2, W / 2 - mid / 2 - half]);
    const xf = d3
      .scaleLinear()
      .domain([0, max])
      .nice()
      .range([W / 2 + mid / 2, W / 2 + mid / 2 + half]);
    svg
      .append('text')
      .attr('x', W / 2 - mid / 2 - 4)
      .attr('y', top - Math.ceil(fs * 0.55))
      .attr('text-anchor', 'end')
      .text('Male');
    svg
      .append('text')
      .attr('x', W / 2 + mid / 2 + 4)
      .attr('y', top - Math.ceil(fs * 0.55))
      .text('Female');
    const fk = d3.format('~s'),
      tk = xm.ticks(W < 420 ? 2 : W < 640 ? 3 : 4).filter((t) => t > 0);
    const ax = svg.append('g').attr('transform', `translate(0,${H - Math.ceil(fs * 1.9)})`);
    ax.append('line')
      .attr('x1', xm.range()[1])
      .attr('x2', xm(0))
      .attr('y1', -fs)
      .attr('y2', -fs)
      .style('stroke', 'var(--cds-chart-grid)');
    ax.append('line')
      .attr('x1', xf(0))
      .attr('x2', xf.range()[1])
      .attr('y1', -fs)
      .attr('y2', -fs)
      .style('stroke', 'var(--cds-chart-grid)');
    tk.forEach((t) => {
      ax.append('text').attr('x', xm(t)).attr('text-anchor', 'middle').text(fk(t));
      ax.append('text').attr('x', xf(t)).attr('text-anchor', 'middle').text(fk(t));
    });
    svg
      .append('text')
      .attr('x', W / 2)
      .attr('y', H - 6)
      .attr('text-anchor', 'middle')
      .style('font-weight', '600')
      .text('Population (number of persons)');
    svg
      .append('text')
      .attr('x', W / 2)
      .attr('y', Math.ceil(fs * 1.05))
      .attr('text-anchor', 'middle')
      .style('font-weight', '600')
      .text('Age group');
    const tip = PT.tip(el),
      tot = d3.sum(rows, (r) => r.male + r.female);
    rows.forEach((r, i) => {
      const y = top + i * rowH;
      svg
        .append('text')
        .attr('x', W / 2)
        .attr('y', y + rowH / 2)
        .attr('dy', '0.32em')
        .attr('text-anchor', 'middle')
        .text(r.age_group);
      svg
        .append('rect')
        .attr('x', xm(r.male))
        .attr('y', y + 2)
        .attr('height', rowH - 4)
        .attr('width', xm(0) - xm(r.male))
        .style('fill', dash.colors[0]);
      svg
        .append('rect')
        .attr('x', xf(0))
        .attr('y', y + 2)
        .attr('height', rowH - 4)
        .attr('width', xf(r.female) - xf(0))
        .style('fill', dash.colors[1]);
      svg
        .append('rect')
        .attr('x', 0)
        .attr('y', y)
        .attr('width', W)
        .attr('height', rowH)
        .attr('fill', 'transparent')
        .on('mousemove', (ev) =>
          tip.show(ev, [
            'Age ' + r.age_group,
            `Male: ${d3.format(',')(r.male)} (${d3.format('.1f')((100 * r.male) / tot)}%)`,
            `Female: ${d3.format(',')(r.female)} (${d3.format('.1f')((100 * r.female) / tot)}%)`,
            `Total: ${d3.format(',')(r.male + r.female)}`,
          ]),
        )
        .on('mouseleave', () => tip.hide());
    });
  });
  dash.draw('popyrtable', (el) => {
    const q = dash.data('popyr');
    if (q.status !== 'ok' || !q.data) {
      el.replaceChildren();
      return;
    }
    const f = d3.format(',');
    el.replaceChildren(
      PT.table(
        ['Age group', 'Male', 'Female', 'Total'],
        q.data.map((r) => [r.age_group, f(r.male), f(r.female), f(r.male + r.female)]),
        1,
      ),
    );
  });
  {
    document.querySelectorAll('[data-popyrdl]').forEach((b) => {
      b.hidden = false;
      b.addEventListener('click', async () => {
        const ds = String(dash.params().pd || '2024').replace('/', '-'),
          rows = dash.data('popyr').data || [];
        try {
          await saveFile(
            `ns-cbms-population-pyramid_${ds}.csv`,
            toCsvMap(
              ['dataset', 'age_group', 'male', 'female', 'total'],
              rows.map((r) => [r.dataset, r.age_group, r.male, r.female, r.male + r.female]),
            ),
          );
        } catch (e) {
          console.error('Download failed', e);
        }
      });
    });
  }
  const POPM = {
    pop: 'Household population',
    population: 'Household population',
    households: 'Households',
    density: 'Population density (persons per km²)',
    ahs: 'Average household size',
    sexratio: 'Sex ratio (males per female)',
  };
  function popSync() {
    const p = dash.params();
    document.querySelectorAll('#pop-ds').forEach((s) => {
      if (document.activeElement !== s) s.value = p.pd || '2024';
    });
    document.querySelectorAll('#pop-level').forEach((s) => {
      if (document.activeElement !== s) s.value = p.pl === 'bgy' ? 'bgy' : 'mun';
    });
    document.querySelectorAll('#pop-measure').forEach((s) => {
      if (document.activeElement !== s) s.value = !p.pm || p.pm === 'pop' ? 'population' : p.pm;
    });
  }
  document
    .querySelectorAll('#pop-ds')
    .forEach((s) => s.addEventListener('change', () => dash.setParams({ pd: s.value })));
  document
    .querySelectorAll('#pop-level')
    .forEach((s) => s.addEventListener('change', () => dash.setParams({ pl: s.value })));
  document
    .querySelectorAll('#pop-measure')
    .forEach((s) => s.addEventListener('change', () => dash.setParams({ pm: s.value })));
  dash.onData(popSync);
  popSync();
  function popFmt(m) {
    return m === 'ahs' || m === 'sexratio' ? d3.format('.2f') : d3.format(',');
  }
  dash.draw('popnote', (el) => {
    const p = dash.params(),
      q = dash.data('popvals'),
      ds = p.pd || '2024',
      lvl = p.pl === 'bgy' ? 'bgy' : 'mun',
      m = p.pm || 'population';
    if (q.status !== 'ok' || !q.data) {
      el.textContent = '—';
      return;
    }
    if (lvl === 'bgy' && ds !== '2024') {
      el.textContent = `Barangay figures are only in the 2024 CBMS; the ${ds} tabulations report municipal totals. Choose 2024 or Municipality.`;
      return;
    }
    const rows = q.data.filter((r) => r.population != null),
      pop = d3.sum(rows, (r) => r.population),
      hh = d3.sum(rows, (r) => r.households),
      area = d3.sum(rows, (r) => r.area_km2 || 0);
    const label = {
      2022: '2022 CBMS',
      2023: '2023 CBMS',
      '2022/23': '2022/23 CBMS combined',
      2024: '2024 CBMS',
    }[ds];
    el.textContent =
      `${POPM[m]} · ${label} · ${rows.length} ${lvl === 'bgy' ? 'barangays' : 'of 24 municipalities'} with data · ${d3.format(',')(pop)} household members in ${d3.format(',')(hh)} households (${d3.format(',')(Math.round(pop / area))} per km²).` +
      (lvl === 'mun' && rows.length < 24 ? ' Grey municipalities were enumerated in the other round.' : '');
  });
  dash.draw('poplegend', (el) => {
    const p = dash.params(),
      q = dash.data('popvals'),
      m = p.pm || 'population';
    el.replaceChildren();
    if (q.status !== 'ok' || !q.data || !q.data.length) return;
    const sc = mapColorScale(
      q.data.map((r) => r.value),
      'val',
      null,
    );
    if (!sc) return;
    const f = m === 'ahs' || m === 'sexratio' ? d3.format('.2f') : d3.format(',.0f');
    sc.legend.forEach((b) => {
      const s = document.createElement('span');
      const i = document.createElement('i');
      i.style.background = b.fill;
      s.append(i, document.createTextNode(`${f(b.lo)} – ${f(b.hi)} (${b.n})`));
      el.appendChild(s);
    });
    const s = document.createElement('span');
    const i = document.createElement('i');
    i.style.background = 'var(--cds-chart-muted)';
    s.append(i, document.createTextNode('No data'));
    el.appendChild(s);
  });
  dash.draw('popmap', (el) => {
    const p = dash.params(),
      ds = p.pd || '2024',
      lvl = p.pl === 'bgy' ? 'bgy' : 'mun',
      m = p.pm || 'population';
    const geo = dash.data(lvl === 'bgy' ? 'geo_bgy' : 'geo_mun'),
      outline = dash.data('geo_mun'),
      q = dash.data('popvals');
    if ([geo, outline, q].some((x) => x.status === 'error')) {
      PT.msg(el, 'The map failed to load.', 'pt-err');
      el.classList.remove('dash-skeleton');
      return;
    }
    if ([geo, outline, q].some((x) => x.status !== 'ok' || !x.data)) {
      el.replaceChildren();
      el.classList.add('dash-skeleton');
      return;
    }
    el.classList.remove('dash-skeleton');
    el.replaceChildren();
    if (lvl === 'bgy' && ds !== '2024') {
      PT.msg(
        el,
        'Barangay population is only available in the 2024 CBMS. The 2022 and 2023 tabulations give municipal totals only.',
      );
      return;
    }
    const rows = new Map(q.data.map((r) => [String(r.id), r]));
    const key = (f) => (lvl === 'bgy' ? f.properties.psgc : f.properties.name);
    const feats = geo.data.features,
      fc = { type: 'FeatureCollection', features: feats };
    const valOf = (f) => {
      const r = rows.get(String(key(f)));
      return r ? r.value : null;
    };
    const scale = mapColorScale(feats.map(valOf), 'val', null),
      fmt = popFmt(m);
    const W = el.clientWidth,
      proj = d3.geoMercator().fitWidth(W - 16, fc),
      bb = d3.geoPath(proj).bounds(fc);
    const H = Math.max(240, Math.min(680, Math.ceil(bb[1][1] - bb[0][1]) + 44));
    proj.fitExtent(
      [
        [8, 8],
        [W - 8, H - 32],
      ],
      fc,
    );
    const path = d3.geoPath(proj);
    const svg = d3
      .select(el)
      .append('svg')
      .attr('width', W)
      .attr('height', H)
      .attr('viewBox', `0 0 ${W} ${H}`)
      .attr('class', 'pt-popsvg')
      .attr('role', 'img')
      .attr(
        'aria-label',
        `Choropleth map of Northern Samar ${lvl === 'bgy' ? 'barangays' : 'municipalities'}: ${POPM[m]}, ${ds} CBMS`,
      );
    const tip = PT.tip(el);
    svg
      .append('g')
      .selectAll('path')
      .data(feats)
      .join('path')
      .attr('d', path)
      .style('fill', (f) => {
        const v = valOf(f);
        return v == null ? 'var(--cds-chart-muted)' : scale.fill(v);
      })
      .style('stroke', lvl === 'bgy' ? 'var(--color-panel)' : 'var(--color-fg)')
      .style('stroke-width', lvl === 'bgy' ? 0.35 : 0.6)
      .style('stroke-opacity', lvl === 'bgy' ? 1 : 0.55)
      .on('mousemove', (ev, f) => {
        const r = rows.get(String(key(f)));
        const lines = [lvl === 'bgy' ? `${f.properties.name}, ${f.properties.lgu}` : f.properties.name];
        if (!r || r.population == null) lines.push(`Not enumerated in the ${ds} round`);
        else
          lines.push(
            `${POPM[m]}: ${fmt(r.value)}`,
            `Household population: ${d3.format(',')(r.population)}`,
            `Households: ${d3.format(',')(r.households)}`,
            `Male ${d3.format(',')(r.male)} · Female ${d3.format(',')(r.female)}`,
            `Data year: ${r.year}`,
          );
        lines.push(`Area: ${d3.format(',.1f')(f.properties.area_km2)} km²`);
        tip.show(ev, lines);
      })
      .on('mouseleave', () => tip.hide());
    if (lvl === 'bgy')
      svg
        .append('g')
        .selectAll('path')
        .data(outline.data.features)
        .join('path')
        .attr('d', path)
        .style('fill', 'none')
        .style('stroke', 'var(--color-fg)')
        .style('stroke-width', 0.9)
        .style('pointer-events', 'none');
    if (lvl === 'mun' && W >= 520)
      svg
        .append('g')
        .selectAll('text')
        .data(feats)
        .join('text')
        .attr('transform', (f) => `translate(${path.centroid(f)})`)
        .attr('text-anchor', 'middle')
        .attr('dy', '0.32em')
        .style('font-size', 'var(--cds-font-size-caption)')
        .style('pointer-events', 'none')
        .style('fill', 'var(--color-fg)')
        .style('paint-order', 'stroke')
        .style('stroke', 'var(--color-panel)')
        .style('stroke-width', 3)
        .text((f) => f.properties.name)
        .call((sel) => {
          const kept = [];
          sel
            .nodes()
            .map((n) => ({ n, a: path.area(d3.select(n).datum()) }))
            .sort((p, q) => q.a - p.a)
            .forEach(({ n }) => {
              const b = n.getBBox(),
                c = n.getCTM(),
                x = b.x + (c ? c.e : 0),
                y = b.y + (c ? c.f : 0),
                r = { x0: x - 2, y0: y - 1, x1: x + b.width + 2, y1: y + b.height + 1 };
              if (kept.some((k) => r.x0 < k.x1 && r.x1 > k.x0 && r.y0 < k.y1 && r.y1 > k.y0)) n.remove();
              else kept.push(r);
            });
        });
    const north = svg.append('g').attr('transform', `translate(${W - 28},30)`);
    north.append('path').attr('d', 'M0,-16 L7,6 L0,1 L-7,6 Z').style('fill', 'var(--color-fg)');
    north
      .append('text')
      .attr('y', 18)
      .attr('text-anchor', 'middle')
      .style('font-size', 'var(--cds-font-size-caption)')
      .style('fill', 'var(--color-fg)')
      .text('N');
    const c = proj.invert([W / 2, H - 20]),
      c2 = proj.invert([W / 2 + 100, H - 20]);
    const km100 = d3.geoDistance(c, c2) * 6371,
      nice = [5, 10, 20, 25, 50].reduce(
        (b, n) => (Math.abs(n - km100 * 0.8) < Math.abs(b - km100 * 0.8) ? n : b),
        10,
      );
    const sb = svg.append('g').attr('transform', `translate(12,${H - 18})`);
    sb.append('rect')
      .attr('width', (100 * nice) / km100)
      .attr('height', 4)
      .style('fill', 'var(--color-fg)');
    sb.append('text')
      .attr('y', -4)
      .style('font-size', 'var(--cds-font-size-caption)')
      .style('fill', 'var(--color-fg)')
      .text(`${nice} km`);
  });
  dash.draw('poptable', (el) => {
    const p = dash.params(),
      q = dash.data('popvals'),
      m = p.pm || 'population',
      lvl = p.pl === 'bgy' ? 'bgy' : 'mun';
    if (q.status !== 'ok' || !q.data) {
      el.replaceChildren();
      return;
    }
    if (!q.data.length) {
      PT.msg(el, 'No data for this selection.');
      return;
    }
    const f = popFmt(m),
      rows = q.data.filter((r) => r.value != null).sort((a, b) => b.value - a.value);
    const head = [
      'Rank',
      lvl === 'bgy' ? 'Barangay' : 'Municipality',
      ...(lvl === 'bgy' ? ['Municipality', 'PSGC'] : ['Data year']),
      POPM[m],
      'Household population',
      'Households',
      'Area (km²)',
    ];
    el.replaceChildren(
      PT.table(
        head,
        rows.map((r, i) => [
          String(i + 1),
          r.name,
          ...(lvl === 'bgy' ? [r.lgu, r.id] : [String(r.year)]),
          f(r.value),
          d3.format(',')(r.population),
          d3.format(',')(r.households),
          r.area_km2 == null ? '—' : d3.format(',.1f')(r.area_km2),
        ]),
        lvl === 'bgy' ? 4 : 3,
      ),
    );
  });
  {
    document.querySelectorAll('[data-popdl]').forEach((b) => {
      b.hidden = false;
      b.addEventListener('click', async () => {
        const p = dash.params(),
          base = [
            'ns-cbms-population',
            p.pl === 'bgy' ? 'bgy' : 'mun',
            String(p.pd || '2024').replace('/', '-'),
            p.pm || 'population',
          ].join('_');
        try {
          if (b.dataset.popdl === 'csv') {
            const rows = dash.data('popvals').data || [];
            await saveFile(
              base + '.csv',
              toCsvMap(
                [
                  'level',
                  'psgc_or_name',
                  'name',
                  'municipality',
                  'data_year',
                  'household_population',
                  'households',
                  'male',
                  'female',
                  'area_km2',
                  'measure',
                  'value',
                ],
                rows.map((r) => [
                  r.level,
                  r.id,
                  r.name,
                  r.lgu,
                  r.year,
                  r.population,
                  r.households,
                  r.male,
                  r.female,
                  r.area_km2,
                  p.pm || 'population',
                  r.value,
                ]),
              ),
            );
          } else {
            const svg = document.querySelector('#ov-popmap .pt-popsvg');
            if (!svg) return;
            const clone = svg.cloneNode(true),
              src = svg.querySelectorAll('*'),
              dst = clone.querySelectorAll('*');
            src.forEach((n, i) => {
              const cs = getComputedStyle(n);
              [
                'fill',
                'stroke',
                'stroke-width',
                'opacity',
                'font-size',
                'font-family',
                'stroke-opacity',
              ].forEach((k) => dst[i].style.setProperty(k, cs.getPropertyValue(k)));
            });
            clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            const t = document.createElementNS('http://www.w3.org/2000/svg', 'title');
            t.textContent = `Northern Samar CBMS ${p.pd || '2024'}: ${POPM[p.pm || 'population']}. Boundaries: PSA and NAMRIA (OCHA COD-AB, CC BY-IGO).`;
            clone.insertBefore(t, clone.firstChild);
            await saveFile(base + '.svg', new XMLSerializer().serializeToString(clone));
          }
        } catch (e) {
          console.error('Download failed', e);
        }
      });
    });
  }
}
