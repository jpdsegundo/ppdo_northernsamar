import * as d3 from '@/lib/d3';
import { saveFile } from '@/lib/download';
import { PT } from './helpers';
import { dash } from './runtime';

export function registerPanels() {
  dash.draw('cat', (el) => {
    const q = dash.data('agg');
    if (PT.waiting(el, q)) return;
    const ind = el.dataset.ind,
      ab = PT.ab();
    const rows = q.data.filter((r) => r.indicator === ind);
    if (!rows.length) {
      PT.msg(
        el,
        dash.params().lgu && ind === 'school'
          ? 'Not tabulated at LGU level in the 2022 and 2023 files.'
          : 'Not collected in the selected dataset(s).',
      );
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
    const W = el.clientWidth,
      barH = ab.length > 1 ? 9 : 14,
      gap = 8,
      top = 4,
      groupH = barH * ab.length + gap;
    const H = top + cats.length * groupH + 4;
    const svg = d3
      .select(el)
      .append('svg')
      .attr('height', H)
      .attr('viewBox', `0 0 ${W} ${H}`)
      .attr('role', 'img')
      .attr('aria-label', 'Bar chart of shares by category');
    const labs = cats.map((c) => PT.fit(svg, c, Math.min(W * 0.45, 230)));
    const left = PT.textW(svg, labs) + 10;
    const x = d3
      .scaleLinear()
      .domain([0, Math.max(d3.max(rows, (r) => r.pct) || 1, 1)])
      .range([left, W - 48]);
    const tip = PT.tip(el);
    cats.forEach((c, i) => {
      const gy = top + i * groupH;
      svg
        .append('text')
        .attr('x', left - 8)
        .attr('y', gy + (barH * ab.length) / 2)
        .attr('dy', '0.32em')
        .attr('text-anchor', 'end')
        .text(labs[i]);
      ab.forEach((d, j) => {
        const r = rows.find((x) => x.category === c && x.dataset === d),
          y = gy + j * barH;
        if (r) {
          svg
            .append('rect')
            .attr('x', left)
            .attr('y', y)
            .attr('height', barH - 1)
            .attr('width', Math.max(0, x(r.pct) - left))
            .style('fill', PT.col(j));
          svg
            .append('text')
            .attr('x', x(r.pct) + 4)
            .attr('y', y + barH / 2)
            .attr('dy', '0.32em')
            .text(d3.format('.1f')(r.pct) + '%');
        } else
          svg
            .append('text')
            .attr('x', left + 2)
            .attr('y', y + barH / 2)
            .attr('dy', '0.32em')
            .text('n/a');
      });
      svg
        .append('rect')
        .attr('x', 0)
        .attr('y', gy - gap / 2)
        .attr('width', W)
        .attr('height', groupH)
        .attr('fill', 'transparent')
        .on('mousemove', (ev) =>
          tip.show(ev, [
            c,
            ...ab.map((d) => {
              const r = rows.find((x) => x.category === c && x.dataset === d);
              return (
                d +
                ': ' +
                (r
                  ? `${d3.format('.1f')(r.pct)}% (${d3.format(',')(r.value)} of ${d3.format(',')(r.base)})`
                  : 'n/a')
              );
            }),
          ]),
        )
        .on('mouseleave', () => tip.hide());
    });
  });
  dash.draw('dtable', (el) => {
    const q = dash.data('agg');
    if (q.status !== 'ok' || !q.data) {
      el.replaceChildren();
      return;
    }
    const ind = el.dataset.ind,
      ab = PT.ab();
    const rows = q.data.filter((r) => r.indicator === ind);
    if (!rows.length) {
      PT.msg(el, 'No data.');
      return;
    }
    const cats = [
      ...new Map(
        rows
          .slice()
          .sort((a, b) => a.cat_order - b.cat_order)
          .map((r) => [r.category, 1]),
      ).keys(),
    ];
    const head = [
      'Category',
      ...ab.flatMap((d) => [`${d} count`, `${d} base`, `${d} %`]),
      ...(ab[1] ? ['A − B (pts)'] : []),
    ];
    const body = cats.map((c) => {
      const cells = [c];
      ab.forEach((d) => {
        const r = rows.find((x) => x.category === c && x.dataset === d);
        cells.push(
          r ? d3.format(',')(r.value) : '—',
          r ? d3.format(',')(r.base) : '—',
          r ? d3.format('.1f')(r.pct) : '—',
        );
      });
      if (ab[1]) {
        const r = rows.find((x) => x.category === c && x.dataset === ab[0]);
        cells.push(
          r && r.diff_pts != null ? (r.diff_pts > 0 ? '+' : '') + d3.format('.1f')(r.diff_pts) : '—',
        );
      }
      return cells;
    });
    el.replaceChildren(PT.table(head, body, 1));
  });

  function rankData(key) {
    const q = dash.data('rank');
    return q.status === 'ok' && q.data
      ? q.data
          .filter((r) => r.key === key && (r.a != null || r.b != null))
          .sort((x, y) => (y.a ?? -1) - (x.a ?? -1))
      : [];
  }
  dash.draw('rank', (el) => {
    const q = dash.data('rank');
    if (PT.waiting(el, q)) return;
    const key = el.dataset.key === 'sel' ? dash.params().rk || 'ur' : el.dataset.key;
    const ab = PT.ab(),
      cmp = ab.length > 1,
      sel = dash.params().lgu || '';
    const data = rankData(key);
    if (!data.length) {
      PT.msg(el, 'Not available by LGU for the selected dataset(s).');
      return;
    }
    el.replaceChildren();
    const isPct = key !== 'ahs',
      fv = isPct ? (v) => d3.format('.1f')(v) + '%' : d3.format('.2f');
    const W = el.clientWidth,
      rowH = 20,
      top = 22,
      bottom = 6;
    const svg = d3
      .select(el)
      .append('svg')
      .attr('role', 'img')
      .attr('aria-label', `LGUs ranked by ${PT.names[key]}`);
    const left =
      PT.textW(
        svg,
        data.map((d) => d.lgu),
      ) + 10;
    const vals = data.flatMap((d) => [d.a, d.b]).filter((v) => v != null);
    const lo = isPct ? 0 : Math.floor((d3.min(vals) - 0.2) * 10) / 10;
    const x = d3
      .scaleLinear()
      .domain([lo, d3.max(vals) * (isPct ? 1.05 : 1.02)])
      .nice()
      .range([left, W - 46]);
    const H = top + bottom + data.length * rowH;
    svg.attr('height', H).attr('viewBox', `0 0 ${W} ${H}`);
    const ticks = W < 480 ? 4 : 7;
    svg
      .append('g')
      .attr('class', 'grid')
      .selectAll('line')
      .data(x.ticks(ticks))
      .join('line')
      .attr('x1', x)
      .attr('x2', x)
      .attr('y1', top - 4)
      .attr('y2', H - bottom);
    svg
      .append('g')
      .selectAll('text')
      .data(x.ticks(ticks))
      .join('text')
      .attr('x', x)
      .attr('y', 11)
      .attr('text-anchor', 'middle')
      .text(isPct ? (v) => v + '%' : d3.format('.1f'));
    const g = svg
      .append('g')
      .selectAll('g')
      .data(data)
      .join('g')
      .attr('transform', (d, i) => `translate(0,${top + i * rowH})`);
    g.append('text')
      .attr('x', left - 8)
      .attr('y', rowH / 2)
      .attr('dy', '0.32em')
      .attr('text-anchor', 'end')
      .style('font-weight', (d) => (d.lgu === sel ? '700' : null))
      .text((d) => d.lgu);
    if (cmp) {
      g.filter((d) => d.a != null && d.b != null)
        .append('line')
        .attr('x1', (d) => x(d.b))
        .attr('x2', (d) => x(d.a))
        .attr('y1', rowH / 2)
        .attr('y2', rowH / 2)
        .style('stroke', 'var(--cds-chart-muted)')
        .attr('stroke-width', 3);
      g.filter((d) => d.b != null)
        .append('circle')
        .attr('cx', (d) => x(d.b))
        .attr('cy', rowH / 2)
        .attr('r', 4.5)
        .style('fill', PT.col(1));
      g.filter((d) => d.a != null)
        .append('circle')
        .attr('cx', (d) => x(d.a))
        .attr('cy', rowH / 2)
        .attr('r', 4.5)
        .style('fill', PT.col(0));
    } else {
      g.append('rect')
        .attr('x', x(lo))
        .attr('y', 3)
        .attr('height', rowH - 6)
        .attr('width', (d) => Math.max(0, x(d.a) - x(lo)))
        .style('fill', (d) => (sel && d.lgu !== sel ? 'var(--cds-chart-muted)' : PT.col(0)));
      g.append('text')
        .attr('x', (d) => x(d.a) + 4)
        .attr('y', rowH / 2)
        .attr('dy', '0.32em')
        .text((d) => fv(d.a));
    }
    const tip = PT.tip(el);
    g.append('rect')
      .attr('x', 0)
      .attr('width', W)
      .attr('height', rowH)
      .attr('fill', 'transparent')
      .on('mousemove', (ev, d) =>
        tip.show(ev, [
          d.lgu,
          `A ${d.year_a || ab[0]}: ${d.a == null ? 'n/a' : fv(d.a)}`,
          ...(cmp
            ? [
                `B ${d.year_b || ab[1]}: ${d.b == null ? 'n/a' : fv(d.b)}`,
                `A − B: ${d.diff == null ? 'n/a' : d3.format('+.1f')(d.diff)}`,
              ]
            : []),
        ]),
      )
      .on('mouseleave', () => tip.hide());
  });
  dash.draw('rtable', (el) => {
    const q = dash.data('rank');
    if (q.status !== 'ok' || !q.data) {
      el.replaceChildren();
      return;
    }
    const key = el.dataset.key === 'sel' ? dash.params().rk || 'ur' : el.dataset.key;
    const ab = PT.ab(),
      data = rankData(key),
      f = key === 'ahs' ? d3.format('.2f') : d3.format('.1f');
    if (!data.length) {
      PT.msg(el, 'No data.');
      return;
    }
    const head = ['LGU', `A (${ab[0]})`, ...(ab[1] ? [`B (${ab[1]})`, 'A − B'] : [])];
    el.replaceChildren(
      PT.table(
        head,
        data.map((d) => [
          d.lgu + (d.year_a && ab[0] === '2022/23' ? ` (${d.year_a})` : ''),
          d.a == null ? '—' : f(d.a),
          ...(ab[1] ? [d.b == null ? '—' : f(d.b), d.diff == null ? '—' : d3.format('+.1f')(d.diff)] : []),
        ]),
        1,
      ),
    );
  });

  dash.draw('pyramid', (el) => {
    const q = dash.data('pyr');
    if (PT.waiting(el, q)) return;
    if (!q.data.length) {
      PT.msg(el, 'No age data for this selection.');
      return;
    }
    el.replaceChildren();
    const ab = PT.ab(),
      main = ab[0],
      other = ab[1];
    const groups = [
      ...new Map(
        q.data
          .slice()
          .sort((a, b) => b.age_order - a.age_order)
          .map((r) => [r.age_group, 1]),
      ).keys(),
    ];
    const W = el.clientWidth,
      rowH = 17,
      top = 20,
      mid = 46,
      H = top + groups.length * rowH + 4;
    const svg = d3
      .select(el)
      .append('svg')
      .attr('height', H)
      .attr('viewBox', `0 0 ${W} ${H}`)
      .attr('role', 'img')
      .attr('aria-label', 'Population pyramid by five-year age group and sex');
    const max = d3.max(q.data, (d) => Math.max(d.male_pct, d.female_pct)),
      half = (W - mid) / 2 - 34;
    const xm = d3
      .scaleLinear()
      .domain([0, max])
      .range([W / 2 - mid / 2, W / 2 - mid / 2 - half]);
    const xf = d3
      .scaleLinear()
      .domain([0, max])
      .range([W / 2 + mid / 2, W / 2 + mid / 2 + half]);
    svg
      .append('text')
      .attr('x', W / 2 - mid / 2 - 4)
      .attr('y', 11)
      .attr('text-anchor', 'end')
      .text('Male');
    svg
      .append('text')
      .attr('x', W / 2 + mid / 2 + 4)
      .attr('y', 11)
      .text('Female');
    const tip = PT.tip(el);
    groups.forEach((ag, i) => {
      const y = top + i * rowH,
        m = q.data.find((r) => r.dataset === main && r.age_group === ag),
        o = other ? q.data.find((r) => r.dataset === other && r.age_group === ag) : null;
      svg
        .append('text')
        .attr('x', W / 2)
        .attr('y', y + rowH / 2)
        .attr('dy', '0.32em')
        .attr('text-anchor', 'middle')
        .text(ag);
      if (m) {
        svg
          .append('rect')
          .attr('x', xm(m.male_pct))
          .attr('y', y + 2)
          .attr('height', rowH - 4)
          .attr('width', xm(0) - xm(m.male_pct))
          .style('fill', dash.colors[0]);
        svg
          .append('rect')
          .attr('x', xf(0))
          .attr('y', y + 2)
          .attr('height', rowH - 4)
          .attr('width', xf(m.female_pct) - xf(0))
          .style('fill', dash.colors[1]);
        if (W >= 420) {
          svg
            .append('text')
            .attr('x', Math.min(xm(m.male_pct), o ? xm(o.male_pct) : Infinity) - 4)
            .attr('y', y + rowH / 2)
            .attr('dy', '0.32em')
            .attr('text-anchor', 'end')
            .text(d3.format('.1f')(m.male_pct));
          svg
            .append('text')
            .attr('x', Math.max(xf(m.female_pct), o ? xf(o.female_pct) : -Infinity) + 4)
            .attr('y', y + rowH / 2)
            .attr('dy', '0.32em')
            .text(d3.format('.1f')(m.female_pct));
        }
      }
      if (o) {
        svg
          .append('line')
          .attr('x1', xm(o.male_pct))
          .attr('x2', xm(o.male_pct))
          .attr('y1', y)
          .attr('y2', y + rowH)
          .style('stroke', 'var(--color-fg)')
          .attr('stroke-width', 2);
        svg
          .append('line')
          .attr('x1', xf(o.female_pct))
          .attr('x2', xf(o.female_pct))
          .attr('y1', y)
          .attr('y2', y + rowH)
          .style('stroke', 'var(--color-fg)')
          .attr('stroke-width', 2);
      }
      svg
        .append('rect')
        .attr('x', 0)
        .attr('y', y)
        .attr('width', W)
        .attr('height', rowH)
        .attr('fill', 'transparent')
        .on('mousemove', (ev) =>
          tip.show(ev, [
            'Age ' + ag,
            ...ab.map((d) => {
              const r = q.data.find((x) => x.dataset === d && x.age_group === ag);
              return r ? `${d}: male ${r.male_pct}%, female ${r.female_pct}%` : `${d}: n/a`;
            }),
          ]),
        )
        .on('mouseleave', () => tip.hide());
    });
  });

  dash.draw('covtable', (el) => {
    const q = dash.data('coverage');
    if (q.status !== 'ok' || !q.data) {
      el.replaceChildren();
      return;
    }
    const f = (v) => (v == null ? '—' : d3.format(',')(v));
    el.replaceChildren(
      PT.table(
        ['LGU', '2022', '2023', '2024'],
        q.data.map((d) => [d.lgu, f(d.hh2022), f(d.hh2023), f(d.hh2024)]),
        1,
      ),
    );
  });
  const IND_NAMES = {
    households: 'Households',
    population: 'Household population',
    sex: 'Population by sex',
    lfp: 'Labor force participation',
    empstat: 'Employment status',
    underemp: 'Underemployment',
    farmfish: 'Farmers and fisherfolk',
    school: 'School attendance',
    hgc: 'Highest educational level',
    toilet: 'Toilet facility',
    water: 'Drinking water source',
    handwash: 'Handwashing facility',
    roof: 'Roof material',
    wall: 'Outer wall material',
    floor: 'Floor material',
    building: 'Building type',
    tenure: 'Housing tenure',
    fies: 'Food insecurity (FIES)',
    electricity: 'Electricity',
    internet: 'Internet access',
    cookfuel: 'Cooking fuel',
    social_prog: 'Social assistance programs',
    insurance: 'Social/health insurance',
    finacct: 'Financial accounts',
    disaster: 'Disaster preparedness',
    safety: 'Perception of safety',
    hhsize: 'Household size',
    informal: 'Informal employment',
    classwork: 'Class of worker',
    industry: 'Industry of employed',
    childlabor: 'Child labor',
    neet: 'Youth NEET',
    water_sl: 'Drinking water service level',
    water_supply: 'Water supply source',
    toilet_type: 'Toilet facility type',
    mednonavail: 'Reasons for not seeking treatment',
    securetenure: 'Secure tenure',
    overcrowd: 'Overcrowding',
    cleanfuel: 'Clean cooking fuel',
    transport: 'Public transportation',
    seniorid: 'Senior citizen ID',
    drrm_bgy: 'Barangay DRRM measures',
    waste_bgy: 'Barangay garbage collection',
    network_bgy: 'Barangay network signal',
  };
  dash.draw('availtable', (el) => {
    const q = dash.data('avail');
    if (q.status !== 'ok' || !q.data) {
      el.replaceChildren();
      return;
    }
    const order = Object.keys(IND_NAMES);
    const rows = q.data.slice().sort((a, b) => order.indexOf(a.indicator) - order.indexOf(b.indicator));
    el.replaceChildren(
      PT.table(
        ['Indicator', 'Code', '2022', '2023', '2024'],
        rows.map((d) => [IND_NAMES[d.indicator] || d.indicator, d.indicator, d.y2022, d.y2023, d.y2024]),
        2,
      ),
    );
  });
  dash.draw('flagtable', (el) => {
    const q = dash.data('review_flags');
    if (q.status !== 'ok') {
      el.replaceChildren();
      return;
    }
    const t = PT.table(
      ['ID', 'Severity', 'File', 'Item', 'Finding'],
      q.data.map((d) => [d.id, d.severity, d.dataset, d.item, d.finding]),
      9,
    );
    t.querySelectorAll('tbody tr').forEach((tr, i) => {
      tr.children[1].className = 'pt-sev ' + q.data[i].severity;
    });
    el.replaceChildren(t);
  });
  dash.draw('citation', (el) => {
    const p = dash.params(),
      ds = [p.a || '2024', p.b || ''].filter(Boolean).map(PT.lab).join(' and ');
    el.textContent = `Provincial Planning and Development Office, Provincial Government of Northern Samar (2026). Northern Samar CBMS Dashboard (prototype): ${ds}${p.lgu ? ', ' + p.lgu : ''}. Data: Philippine Statistics Authority, Community-Based Monitoring System 2022–2024. Accessed ${d3.utcFormat('%-d %B %Y')(new Date())}.`;
  });

  function csvCell(v) {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function toCsv(head, rows) {
    return [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\n') + '\n';
  }
  function exportRows(what) {
    const p = dash.params(),
      area = p.lgu || 'Northern Samar (province)',
      sc = dash.data('scope'),
      s = sc.status === 'ok' && sc.data ? sc.data[0] : {};
    const inView = s.lgus ? s.lgus.split('|').join('; ') : 'all LGUs in each dataset';
    if (what === 'kpi') {
      const k = dash.data('kpi').data || [];
      return toCsv(
        [
          'area',
          'dataset_a',
          'dataset_b',
          'lgus_in_view',
          'indicator',
          'value_a',
          'value_b',
          'change_a_minus_b',
        ],
        k.map((r) => [area, p.a || '2024', p.b || '', inView, r.kpi, r.a, r.b, r.chg]),
      );
    }
    if (what.startsWith('rank:')) {
      let key = what.slice(5);
      if (key === 'sel') key = p.rk || 'ur';
      return toCsv(
        [
          'indicator',
          'lgu',
          'dataset_a',
          'year_a',
          'value_a',
          'dataset_b',
          'year_b',
          'value_b',
          'diff_a_minus_b',
        ],
        rankData(key).map((r) => [
          key,
          r.lgu,
          p.a || '2024',
          r.year_a,
          r.a,
          p.b || '',
          r.year_b,
          r.b,
          r.diff,
        ]),
      );
    }
    if (what === 'pyr') {
      const d = dash.data('pyr').data || [];
      return toCsv(
        ['area', 'lgus_in_view', 'dataset', 'age_group', 'male', 'female', 'male_pct', 'female_pct'],
        d.map((r) => [area, inView, r.dataset, r.age_group, r.male, r.female, r.male_pct, r.female_pct]),
      );
    }
    const agg = (dash.data('agg').data || []).filter((r) => what === 'all' || r.indicator === what.slice(4));
    return toCsv(
      [
        'area',
        'lgus_in_view',
        'dataset',
        'indicator',
        'category',
        'count',
        'base',
        'percent',
        'diff_pts_a_minus_b',
      ],
      agg.map((r) => [
        area,
        inView,
        r.dataset,
        r.indicator,
        r.category,
        r.value,
        r.base,
        r.pct,
        r.diff_pts ?? '',
      ]),
    );
  }
  {
    document.querySelectorAll('[data-dl]').forEach((b) => {
      b.hidden = false;
      b.addEventListener('click', async () => {
        const p = dash.params(),
          slug = (s) =>
            String(s)
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '');
        const name =
          [
            'ns-cbms',
            slug(p.lgu || 'province'),
            slug(p.a || '2024'),
            p.b ? 'vs-' + slug(p.b) : '',
            slug(b.dataset.dl),
          ]
            .filter(Boolean)
            .join('_') + '.csv';
        try {
          await saveFile(name, exportRows(b.dataset.dl));
        } catch (e) {
          console.error('Download failed', e);
        }
      });
    });
  }

  // Takeaway line under the title, filled from the headline figures.
  dash.draw('takeaway', (el) => {
    const k = dash.data('kpi'),
      p = dash.params();
    if (k.status !== 'ok' || !k.data) {
      el.replaceChildren();
      el.classList.add('dash-skeleton');
      return;
    }
    el.classList.remove('dash-skeleton');
    const g = (id) => k.data.find((x) => x.kpi === id) || {};
    const span = (id, field, txt) => {
      const s = document.createElement('b');
      s.dataset.source = 'kpi';
      s.dataset.field = field;
      s.dataset.where = 'kpi=' + id;
      s.textContent = txt;
      return s;
    };
    const pop = g('population'),
      hh = g('households'),
      ahs = g('ahs'),
      lf = g('lfpr'),
      od = g('od'),
      wd = g('wholeday');
    const area = p.lgu || 'Northern Samar',
      t = (s) => document.createTextNode(s);
    const parts = [
      t(`${area}, ${PT.lab(p.a || '2024')}: `),
      span('population', 'a', PT.fmtU('count', pop.a)),
      t(' people live in '),
      span('households', 'a', PT.fmtU('count', hh.a)),
      t(' households, '),
      span('ahs', 'a', PT.fmtU('dec', ahs.a)),
      t(' to a household. '),
      span('lfpr', 'a', PT.fmtU('pct', lf.a)),
      t(' of those 15 and over are in the labor force; '),
      span('od', 'a', PT.fmtU('pct', od.a)),
      t(' of households practise open defecation and '),
      span('wholeday', 'a', PT.fmtU('pct', wd.a)),
      t(' went a whole day without eating in the past year.'),
    ];
    if (p.b && lf.chg != null) {
      const dir = lf.chg > 0 ? 'up' : lf.chg < 0 ? 'down' : 'unchanged';
      parts.push(
        t(` Labor force participation is ${dir}`),
        ...(lf.chg !== 0
          ? [t(' '), span('lfpr', 'chg', d3.format('.1f')(Math.abs(lf.chg)) + ' points')]
          : []),
        t(` compared with ${PT.lab(p.b)}.`),
      );
    }
    el.replaceChildren(...parts);
  });
}
