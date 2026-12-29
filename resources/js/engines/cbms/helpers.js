import * as d3 from '@/lib/d3';
import { PTD } from './calc';
import { dash } from './runtime';

export const PT = {
  better: {
    lfpr: 'up',
    ur: 'down',
    uer: 'down',
    elec: 'up',
    internet: 'up',
    od: 'down',
    wholeday: 'down',
    worried: 'down',
    noins: 'down',
    roof: 'down',
    sanbasic: 'up',
    nohw: 'down',
    waterbasic: 'up',
    overcrowd: 'down',
    informal: 'down',
    cleanfuel: 'up',
    notransport: 'down',
    nofin: 'down',
    seniornoid: 'down',
    childlabor: 'down',
    neet: 'down',
  },
  unit: { households: 'count', population: 'count', ahs: 'dec', sexratio: 'ratio' },
  names: {
    lfpr: 'Labor force participation',
    ur: 'Unemployment rate',
    uer: 'Underemployment rate',
    internet: 'Internet access',
    elec: 'Electricity access',
    od: 'Open defecation',
    refill: 'Water refilling station',
    wholeday: 'Whole day without eating',
    worried: 'Worried about food',
    ahs: 'Average household size',
    noins: 'No social or health insurance',
    roof: 'Cogon / nipa / thatch roof',
    sanbasic: 'Basic sanitation service',
    nohw: 'No handwashing facility',
    waterbasic: 'Basic drinking water service',
    overcrowd: 'Overcrowded households',
    informal: 'Informal settlers',
    cleanfuel: 'Clean cooking fuel',
    notransport: 'No access to public transport',
    nofin: 'No financial account',
    seniornoid: 'Seniors without ID',
    childlabor: 'Child labor',
    neet: 'Youth NEET',
    farmers: 'Farmers, share of 15+',
  },
  ab() {
    const p = dash.params();
    return [p.a || '2024', p.b || ''].filter(Boolean);
  },
  col(i) {
    return dash.colors[i === 0 ? 0 : 1];
  },
  lab(d) {
    return PTD.label[d] || d;
  },
  fmtU(u, v) {
    return v == null
      ? 'n/a'
      : u === 'count'
        ? d3.format(',')(v)
        : u === 'dec'
          ? d3.format('.2f')(v)
          : u === 'ratio'
            ? d3.format('.2f')(v)
            : d3.format('.1f')(v) + '%';
  },
  tip(el) {
    const t = document.createElement('div');
    t.className = 'pt-tip';
    t.hidden = true;
    el.appendChild(t);
    return {
      show(ev, lines) {
        t.replaceChildren(
          ...lines.map((s, i) => {
            const d = document.createElement('div');
            d.textContent = s;
            if (i === 0) d.style.fontWeight = '600';
            return d;
          }),
        );
        t.hidden = false;
        const b = el.getBoundingClientRect(),
          w = t.offsetWidth;
        let x = ev.clientX - b.left + 12;
        if (x + w > b.width) x = ev.clientX - b.left - w - 12;
        t.style.left = Math.max(0, x) + 'px';
        t.style.top = ev.clientY - b.top + 14 + 'px';
      },
      hide() {
        t.hidden = true;
      },
    };
  },
  msg(el, text, cls) {
    const p = document.createElement('p');
    p.className = cls || 'pt-na';
    p.textContent = text;
    el.replaceChildren(p);
  },
  waiting(el, q) {
    if (q.status === 'error') {
      PT.msg(el, 'This part failed to load.', 'pt-err');
      el.classList.remove('dash-skeleton');
      return true;
    }
    if (q.status !== 'ok' || !q.data) {
      el.replaceChildren();
      el.classList.add('dash-skeleton');
      return true;
    }
    el.classList.remove('dash-skeleton');
    return false;
  },
  fit(svg, s, maxW) {
    const t = svg.append('text').attr('opacity', 0).text(s);
    let str = s;
    while (t.node().getComputedTextLength() > maxW && str.length > 4) {
      str = str.slice(0, -2);
      t.text(str + '…');
    }
    const out = t.text();
    t.remove();
    return out;
  },
  textW(svg, strings) {
    const t = svg.append('text').attr('opacity', 0);
    let m = 0;
    for (const s of strings) {
      t.text(s);
      m = Math.max(m, t.node().getComputedTextLength());
    }
    t.remove();
    return m;
  },
  table(head, rows, numFrom) {
    const tb = document.createElement('table');
    tb.className = 'pt-table';
    const th = document.createElement('thead'),
      tr = document.createElement('tr');
    head.forEach((h, i) => {
      const c = document.createElement('th');
      c.textContent = h;
      if (i >= numFrom) c.className = 'num';
      tr.appendChild(c);
    });
    th.appendChild(tr);
    tb.appendChild(th);
    const body = document.createElement('tbody');
    rows.forEach((r) => {
      const t = document.createElement('tr');
      r.forEach((v, i) => {
        const c = document.createElement('td');
        c.textContent = v;
        if (i >= numFrom) c.className = 'num';
        t.appendChild(c);
      });
      body.appendChild(t);
    });
    tb.appendChild(body);
    return tb;
  },
};

export function registerTiles() {
  const TABS = ['overview', 'people', 'work', 'living', 'food', 'gis', 'methods'];
  const OLD_TABS = {
    demography: 'people',
    education: 'people',
    economy: 'work',
    wash: 'living',
    housing: 'living',
    utilities: 'living',
    social: 'food',
  };
  function openTab(id, link) {
    if (OLD_TABS[id]) id = OLD_TABS[id];
    if (!TABS.includes(id)) id = 'overview';
    document.querySelectorAll('.pt-sec').forEach((s) => {
      s.hidden = s.id !== id;
    });
    document
      .querySelectorAll('[data-tab]')
      .forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === id)));
    if (link) dash.setLink(id);
  }
  document
    .querySelectorAll('[data-tab]')
    .forEach((b) => b.addEventListener('click', () => openTab(b.dataset.tab, true)));
  openTab((location.hash || '').slice(1) || 'overview', false);
  let printOpen = null;
  window.addEventListener('beforeprint', () => {
    if (printOpen !== null) return;
    printOpen = TABS.find((t) => document.querySelectorAll('#' + t + ':not([hidden])').length) || 'overview';
    document.querySelectorAll('.pt-sec').forEach((s) => {
      s.hidden = false;
    });
    document.querySelectorAll('details.pt-dt').forEach((d) => {
      d.dataset.wasOpen = d.open ? '1' : '';
      d.open = true;
    });
  });
  window.addEventListener('afterprint', () => {
    if (printOpen === null) return;
    openTab(printOpen, false);
    printOpen = null;
    document.querySelectorAll('details.pt-dt').forEach((d) => {
      d.open = d.dataset.wasOpen === '1';
    });
  });

  function syncControls() {
    const p = dash.params();
    document.querySelectorAll('#ds-a').forEach((s) => {
      if (document.activeElement !== s) s.value = p.a || '2024';
    });
    document.querySelectorAll('#ds-b').forEach((s) => {
      if (document.activeElement !== s) s.value = p.b || '';
    });
    document.querySelectorAll('#match').forEach((c) => {
      c.checked = p.match !== false;
      c.disabled = !p.b || !!p.lgu;
    });
    document.querySelectorAll('#rank-select').forEach((s) => {
      if (document.activeElement !== s) s.value = p.rk || 'ur';
    });
  }
  function keepLgu(a, b) {
    const lgu = dash.params().lgu || '',
      L = dash.data('portal');
    if (!lgu || L.status !== 'ok') return lgu;
    const ok = (d) =>
      !d ||
      L.data.some(
        (r) => r.lgu === lgu && r.indicator === 'households' && PTD.sets[d].includes(String(r.year)),
      );
    return ok(a) && ok(b) ? lgu : '';
  }
  document.querySelectorAll('#ds-a').forEach((s) =>
    s.addEventListener('change', () => {
      const b = dash.params().b || '';
      dash.setParams({
        a: s.value,
        b: b === s.value ? '' : b,
        lgu: keepLgu(s.value, b === s.value ? '' : b),
      });
    }),
  );
  document.querySelectorAll('#ds-b').forEach((s) =>
    s.addEventListener('change', () => {
      const a = dash.params().a || '2024';
      const b = s.value === a ? '' : s.value;
      dash.setParams({ b, lgu: keepLgu(a, b) });
    }),
  );
  document
    .querySelectorAll('#match')
    .forEach((c) => c.addEventListener('change', () => dash.setParams({ match: c.checked })));
  document
    .querySelectorAll('#rank-select')
    .forEach((s) => s.addEventListener('change', () => dash.setParams({ rk: s.value })));
  document.querySelectorAll('#reset').forEach((b) => b.addEventListener('click', () => dash.resetParams()));
  dash.onData(syncControls);
  syncControls();

  dash.draw('area', (sel) => {
    const L = dash.data('portal'),
      p = dash.params();
    const ds = [p.a || '2024', p.b || ''].filter(Boolean);
    const inAll = (l) =>
      ds.every((d) =>
        L.data.some(
          (r) => r.lgu === l && r.indicator === 'households' && PTD.sets[d].includes(String(r.year)),
        ),
      );
    const lgus =
      L.status === 'ok'
        ? [...new Set(L.data.filter((r) => r.indicator === 'households').map((r) => r.lgu))]
            .filter(inAll)
            .sort()
        : [];
    sel.replaceChildren(new Option('Northern Samar (province)', ''), ...lgus.map((l) => new Option(l, l)));
    sel.value = lgus.includes(p.lgu) ? p.lgu : '';
    sel.onchange = () => dash.setParams({ lgu: sel.value || '' });
  });
  dash.draw('scopeline', (el) => {
    const q = dash.data('scope');
    if (q.status !== 'ok' || !q.data) {
      el.textContent = '—';
      return;
    }
    const s = q.data[0],
      area = s.lgu || 'Northern Samar';
    let t = `${area} · ${PT.lab(s.a)}`;
    if (s.b) t += ` compared with ${PT.lab(s.b)}`;
    if (!s.lgu) {
      if (!s.b) t += ` · ${s.nA} of 24 LGUs enumerated.`;
      else if (s.match) t += ` · like-for-like: only the ${s.nCommon} LGUs present in both datasets.`;
      else if (s.nCommon === 0)
        t += ` · these datasets share no LGUs, so the comparison is between different municipalities, not over time.`;
      else t += ` · all LGUs of each dataset (${s.nA} vs ${s.nB}); totals are not like-for-like.`;
    } else t += '.';
    el.textContent = t;
  });

  dash.draw('kv', (el) => {
    const k = dash.data('kpi');
    if (k.status !== 'ok' || !k.data) {
      el.textContent = '—';
      el.classList.add('dash-skeleton');
      return;
    }
    el.classList.remove('dash-skeleton');
    const r = k.data.find((x) => x.kpi === el.dataset.k);
    el.textContent = r ? PT.fmtU(PT.unit[r.kpi], r.a) : '—';
  });
  dash.draw('ksub', (el) => {
    const k = dash.data('kpi'),
      p = dash.params();
    el.replaceChildren();
    if (k.status !== 'ok' || !k.data) return;
    const r = k.data.find((x) => x.kpi === el.dataset.k);
    if (!r) return;
    if (!p.b) {
      el.textContent = PT.lab(p.a || '2024');
      return;
    }
    const u = PT.unit[r.kpi];
    const pv = document.createElement('span');
    pv.textContent = PT.fmtU(u, r.b);
    pv.dataset.source = 'kpi';
    pv.dataset.field = 'b';
    pv.dataset.where = 'kpi=' + r.kpi;
    el.append(document.createTextNode(p.b + ': '), pv);
    if (r.chg != null) {
      const c = document.createElement('span');
      c.dataset.source = 'kpi';
      c.dataset.field = 'chg';
      c.dataset.where = 'kpi=' + r.kpi;
      const abs = Math.abs(r.chg),
        sign = r.chg > 0 ? '+' : r.chg < 0 ? '−' : '';
      c.textContent =
        sign +
        (u === 'count'
          ? d3.format('.1f')(abs) + '%'
          : u === 'dec'
            ? d3.format('.2f')(abs)
            : u === 'ratio'
              ? d3.format('.2f')(abs)
              : d3.format('.1f')(abs) + ' pts');
      const b = PT.better[r.kpi];
      if (b && r.chg !== 0) c.className = (b === 'up') === r.chg > 0 ? 'good' : 'bad';
      el.append(document.createTextNode(' · '), c);
    }
  });

  dash.draw('censusv', (el) => {
    const q = dash.data('censuspop');
    if (q.status !== 'ok' || !q.data) {
      el.textContent = '—';
      el.classList.add('dash-skeleton');
      return;
    }
    el.classList.remove('dash-skeleton');
    el.textContent = d3.format(',')(q.data[0].pop);
  });
  dash.draw('censussub', (el) => {
    const q = dash.data('censuspop');
    if (q.status !== 'ok' || !q.data) {
      el.textContent = '';
      return;
    }
    const n = q.data[0].n_lgus;
    el.textContent = `2024 CBMS · ${n === 24 ? 'all 24 LGUs' : n === 1 ? '1 LGU' : n + ' LGUs in view'}`;
  });
  dash.draw('instv', (el) => {
    const q = dash.data('instpop');
    if (q.status !== 'ok' || !q.data) {
      el.textContent = '—';
      el.classList.add('dash-skeleton');
      return;
    }
    el.classList.remove('dash-skeleton');
    el.textContent = q.data[0].pop == null ? 'n/a' : d3.format(',')(q.data[0].pop);
  });
  dash.draw('instsub', (el) => {
    const q = dash.data('instpop');
    if (q.status !== 'ok' || !q.data) {
      el.textContent = '';
      return;
    }
    const r = q.data[0];
    el.textContent =
      r.pop == null
        ? '2024 only: choose 2024 CBMS as dataset A'
        : `2024 census − CBMS household population (${d3.format(',')(r.census)} − ${d3.format(',')(r.hhpop)})`;
  });
  dash.draw('depv', (el) => {
    const q = dash.data('deprat'),
      a = dash.params().a || '2024';
    if (q.status !== 'ok' || !q.data) {
      el.textContent = '—';
      el.classList.add('dash-skeleton');
      return;
    }
    el.classList.remove('dash-skeleton');
    const r = q.data.find((x) => x.dataset === a);
    const s = document.createElement('span');
    s.dataset.source = 'deprat';
    s.dataset.field = 'ratio';
    s.dataset.where = 'dataset=' + encodeURIComponent(a);
    s.textContent = r && r.ratio != null ? d3.format('.2f')(r.ratio) : 'n/a';
    el.replaceChildren(s);
  });
  dash.draw('depsub', (el) => {
    const q = dash.data('deprat'),
      p = dash.params(),
      a = p.a || '2024';
    el.replaceChildren();
    if (q.status !== 'ok' || !q.data) return;
    if (!p.b) {
      el.textContent = 'Dependents per 100 aged 15–64 · ' + PT.lab(a);
      return;
    }
    const ra = q.data.find((x) => x.dataset === a),
      rb = q.data.find((x) => x.dataset === p.b);
    const pv = document.createElement('span');
    pv.dataset.source = 'deprat';
    pv.dataset.field = 'ratio';
    pv.dataset.where = 'dataset=' + encodeURIComponent(p.b);
    pv.textContent = rb && rb.ratio != null ? d3.format('.2f')(rb.ratio) : 'n/a';
    el.append(document.createTextNode(p.b + ': '), pv);
    if (ra && rb && ra.ratio != null && rb.ratio != null) {
      const d = Math.round(100 * (ra.ratio - rb.ratio)) / 100,
        c = document.createElement('span');
      c.textContent = (d > 0 ? '+' : d < 0 ? '−' : '') + d3.format('.2f')(Math.abs(d));
      el.append(document.createTextNode(' · '), c);
    }
  });
  dash.draw('hhcol', (el) => {
    const q = dash.data('agg');
    if (PT.waiting(el, q)) return;
    const ab = PT.ab(),
      rows = q.data.filter((r) => r.indicator === 'hhsize');
    if (!rows.length) {
      PT.msg(el, 'Not collected in the selected dataset(s). Household size is in the 2024 CBMS only.');
      return;
    }
    el.replaceChildren();
    const cats = [
      ...new Map(
        rows
          .slice()
          .sort((a, b) => a.cat_order - b.cat_order)
          .map((r) => [r.category, 1]),
      ).keys(),
    ];
    const short = (c) => c.replace(' members', '').replace(' member', '').replace('10 or more', '10+');
    const W = el.clientWidth,
      H = 300,
      m = { top: 18, right: 40, bottom: 48, left: 52 };
    const svg = d3
      .select(el)
      .append('svg')
      .attr('width', W)
      .attr('height', H)
      .attr('viewBox', `0 0 ${W} ${H}`)
      .attr('role', 'img')
      .attr('aria-label', 'Column chart: share of households by household size');
    const x = d3
      .scaleBand()
      .domain(cats)
      .range([m.left, W - m.right])
      .padding(0.2);
    const xi = d3.scaleBand().domain(ab).range([0, x.bandwidth()]).padding(0.08);
    const y = d3
      .scaleLinear()
      .domain([0, Math.max(d3.max(rows, (r) => r.pct) || 1, 1) * 1.12])
      .nice()
      .range([H - m.bottom, m.top]);
    svg
      .append('g')
      .attr('class', 'grid')
      .selectAll('line')
      .data(y.ticks(5))
      .join('line')
      .attr('x1', m.left)
      .attr('x2', W - m.right)
      .attr('y1', y)
      .attr('y2', y);
    svg
      .append('g')
      .selectAll('text')
      .data(y.ticks(5))
      .join('text')
      .attr('x', m.left - 6)
      .attr('y', y)
      .attr('dy', '0.32em')
      .attr('text-anchor', 'end')
      .text((v) => v + '%');
    svg
      .append('g')
      .selectAll('text')
      .data(cats)
      .join('text')
      .attr('x', (c) => x(c) + x.bandwidth() / 2)
      .attr('y', H - m.bottom + 16)
      .attr('text-anchor', 'middle')
      .text(short);
    svg
      .append('text')
      .attr('x', m.left + (W - m.left - m.right) / 2)
      .attr('y', H - 8)
      .attr('text-anchor', 'middle')
      .style('font-weight', '600')
      .text('Household size (number of members)');
    svg
      .append('text')
      .attr('transform', `translate(14,${m.top + (H - m.top - m.bottom) / 2}) rotate(-90)`)
      .attr('text-anchor', 'middle')
      .style('font-weight', '600')
      .text('Share of households (%)');
    const tip = PT.tip(el);
    cats.forEach((c) =>
      ab.forEach((d, j) => {
        const r = rows.find((z) => z.category === c && z.dataset === d);
        if (!r) return;
        const bx = x(c) + xi(d);
        svg
          .append('rect')
          .attr('x', bx)
          .attr('width', xi.bandwidth())
          .attr('y', y(r.pct))
          .attr('height', y(0) - y(r.pct))
          .style('fill', PT.col(j));
        if (xi.bandwidth() >= 24)
          svg
            .append('text')
            .attr('x', bx + xi.bandwidth() / 2)
            .attr('y', y(r.pct) - 4)
            .attr('text-anchor', 'middle')
            .text(d3.format('.1f')(r.pct));
      }),
    );
    cats.forEach((c) =>
      svg
        .append('rect')
        .attr('x', x(c))
        .attr('y', m.top)
        .attr('width', x.bandwidth())
        .attr('height', H - m.top - m.bottom)
        .attr('fill', 'transparent')
        .on('mousemove', (ev) =>
          tip.show(ev, [
            c,
            ...ab.map((d) => {
              const r = rows.find((z) => z.category === c && z.dataset === d);
              return (
                d +
                ': ' +
                (r
                  ? `${d3.format('.1f')(r.pct)}% (${d3.format(',')(r.value)} of ${d3.format(',')(r.base)} households)`
                  : 'n/a')
              );
            }),
          ]),
        )
        .on('mouseleave', () => tip.hide()),
    );
  });
  dash.draw('legend', (el) => {
    el.replaceChildren(
      ...PT.ab().map((d, i) => {
        const s = document.createElement('span');
        const k = document.createElement('i');
        k.style.background = PT.col(i);
        s.append(k, document.createTextNode((i ? 'B: ' : 'A: ') + PT.lab(d)));
        return s;
      }),
    );
  });
  dash.draw('plegend', (el) => {
    const ab = PT.ab();
    const items = [
      ['Male', dash.colors[0]],
      ['Female', dash.colors[1]],
    ];
    el.replaceChildren(
      ...items.map(([n, c]) => {
        const s = document.createElement('span');
        const k = document.createElement('i');
        k.style.background = c;
        s.append(k, document.createTextNode(n + ' · ' + ab[0]));
        return s;
      }),
    );
    if (ab[1]) {
      const s = document.createElement('span');
      const k = document.createElement('i');
      k.style.background = 'var(--color-fg)';
      k.style.height = '3px';
      s.append(k, document.createTextNode('Ticks · ' + ab[1]));
      el.append(s);
    }
  });
}
