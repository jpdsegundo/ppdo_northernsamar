import { dash } from './runtime';

export const PTD = {
  sets: { 2022: ['2022'], 2023: ['2023'], '2022/23': ['2022', '2023'], 2024: ['2024'] },
  label: { 2022: '2022 CBMS', 2023: '2023 CBMS', '2022/23': '2022/23 CBMS (combined)', 2024: '2024 CBMS' },
  extraKeys: {
    sanbasic: ['toilet', 'Basic'],
    nohw: ['handwash', 'No handwashing facility'],
    waterbasic: ['water_sl', 'Basic'],
    overcrowd: ['overcrowd', 'Overcrowded'],
    informal: ['securetenure', 'Informal settlers'],
    cleanfuel: ['cleanfuel', 'Using clean fuels / technology'],
    notransport: ['transport', 'Without access to public transportation'],
    nofin: ['finacct', 'Households with no Financial Account'],
    seniornoid: ['seniorid', 'Without Senior Citizen ID'],
    childlabor: ['childlabor', 'Engaged in child labor'],
    neet: ['neet', 'Not in education, employment, and training'],
    farmers: ['farmfish', 'Farmers / farm workers'],
  },
};

export function registerCalculations() {
  dash.calc('scope', {
    title: 'LGUs in view',
    description:
      'Which LGUs each selected dataset covers, and, with "Same LGUs only", the LGUs both datasets share.',
    inputs: ['portal'],
    fn: (portal) => {
      const p = dash.params(),
        a = p.a || '2024',
        b = p.b || '',
        lgu = p.lgu || '',
        match = p.match !== false;
      const sets = { 2022: ['2022'], 2023: ['2023'], '2022/23': ['2022', '2023'], 2024: ['2024'] };
      const lgusOf = (d) =>
        new Set(
          portal
            .filter((r) => r.indicator === 'households' && sets[d].includes(String(r.year)))
            .map((r) => r.lgu),
        );
      const A = lgusOf(a),
        B = b ? lgusOf(b) : null;
      const common = B ? [...A].filter((l) => B.has(l)) : [...A];
      const use = lgu ? [lgu] : B && match && common.length ? common : null;
      return [
        {
          a,
          b,
          lgu,
          match: B ? match && common.length > 0 : false,
          nA: A.size,
          nB: B ? B.size : 0,
          nCommon: common.length,
          lgus: use ? use.join('|') : '',
        },
      ];
    },
  });
  dash.calc('agg', {
    title: 'Figures for the datasets and area in view',
    description:
      'Sums each category and its base over the LGUs in view for each dataset, then takes the share; with two datasets, also the difference in percentage points.',
    inputs: ['portal', 'scope'],
    fn: (portal, scope) => {
      const s = scope[0],
        sets = { 2022: ['2022'], 2023: ['2023'], '2022/23': ['2022', '2023'], 2024: ['2024'] };
      const keep = s.lgus ? new Set(s.lgus.split('|')) : null;
      const out = [];
      for (const d of [s.a, s.b].filter(Boolean)) {
        const own = new Set(
          portal
            .filter((r) => r.indicator === 'households' && sets[d].includes(String(r.year)))
            .map((r) => r.lgu),
        );
        const trimmed = keep && [...own].some((l) => !keep.has(l));
        const g = {};
        for (const r of portal) {
          if (!sets[d].includes(String(r.year))) continue;
          if (r.lgu === 'ALL') {
            if (keep && (s.lgu || trimmed)) continue;
          } else if (keep && !keep.has(r.lgu)) continue;
          const k = r.indicator + '|' + r.category;
          const o = (g[k] ??= {
            dataset: d,
            indicator: r.indicator,
            category: r.category,
            cat_order: Number(r.cat_order),
            value: 0,
            base: 0,
          });
          o.value += Number(r.value);
          o.base += Number(r.base);
        }
        for (const o of Object.values(g))
          out.push({ ...o, pct: o.base ? Math.round((1000 * o.value) / o.base) / 10 : null });
      }
      if (s.b)
        for (const o of out.filter((x) => x.dataset === s.a)) {
          const m = out.find(
            (x) => x.dataset === s.b && x.indicator === o.indicator && x.category === o.category,
          );
          o.diff_pts = m && o.pct != null && m.pct != null ? Math.round(10 * (o.pct - m.pct)) / 10 : null;
        }
      return out;
    },
  });
  dash.calc('censuspop', {
    title: 'Census population of the LGUs in view',
    description:
      '2024 POPCEN total population summed over the LGUs in view: the selected LGU, the like-for-like set, or the LGUs covered by dataset A.',
    inputs: ['census', 'portal', 'scope'],
    fn: (census, portal, scope) => {
      const s = scope[0],
        sets = { 2022: ['2022'], 2023: ['2023'], '2022/23': ['2022', '2023'], 2024: ['2024'] };
      const lgus = s.lgu
        ? [s.lgu]
        : s.lgus
          ? s.lgus.split('|')
          : [
              ...new Set(
                portal
                  .filter((r) => r.indicator === 'households' && sets[s.a].includes(String(r.year)))
                  .map((r) => r.lgu),
              ),
            ];
      const keep = new Set(lgus),
        rows = census.filter((r) => keep.has(r.lgu));
      return [{ pop: rows.reduce((t, r) => t + Number(r.popcen_2024), 0), n_lgus: rows.length }];
    },
  });
  dash.calc('instpop', {
    title: 'Institutional population of the LGUs in view (estimate)',
    description:
      '2024 POPCEN total population minus 2024 CBMS household population, summed over the LGUs in view. Shown only when dataset A is 2024, the year both counts refer to.',
    inputs: ['census', 'portal', 'scope'],
    fn: (census, portal, scope) => {
      const s = scope[0];
      if (s.a !== '2024') return [{ pop: null, census: null, hhpop: null, n_lgus: 0 }];
      const lgus = s.lgu
        ? [s.lgu]
        : s.lgus
          ? s.lgus.split('|')
          : [
              ...new Set(
                portal
                  .filter((r) => r.indicator === 'households' && String(r.year) === '2024')
                  .map((r) => r.lgu),
              ),
            ];
      const keep = new Set(lgus);
      const cen = census.filter((r) => keep.has(r.lgu)).reduce((t, r) => t + Number(r.popcen_2024), 0);
      const hh = portal
        .filter((r) => String(r.year) === '2024' && r.indicator === 'population' && keep.has(r.lgu))
        .reduce((t, r) => t + Number(r.value), 0);
      return [{ pop: cen - hh, census: cen, hhpop: hh, n_lgus: lgus.length }];
    },
  });
  dash.calc('deprat', {
    title: 'Age dependency ratio',
    description:
      'Persons aged 0–14 and 65+ per 100 persons aged 15–64, from the age-sex tables, for each dataset over the LGUs in view.',
    inputs: ['age_sex', 'scope'],
    fn: (age_sex, scope) => {
      const s = scope[0],
        sets = { 2022: ['2022'], 2023: ['2023'], '2022/23': ['2022', '2023'], 2024: ['2024'] };
      const keep = s.lgus ? new Set(s.lgus.split('|')) : null;
      return [s.a, s.b].filter(Boolean).map((d) => {
        let young = 0,
          old = 0,
          working = 0;
        for (const r of age_sex) {
          if (!sets[d].includes(String(r.year)) || (keep && !keep.has(r.lgu))) continue;
          const n = Number(r.male) + Number(r.female),
            o = Number(r.age_order);
          if (o <= 3) young += n;
          else if (o >= 14) old += n;
          else working += n;
        }
        return {
          dataset: d,
          ratio: working ? Math.round((10000 * (young + old)) / working) / 100 : null,
          young,
          old,
          working,
        };
      });
    },
  });
  dash.calc('kpi', {
    title: 'Headline indicators',
    description:
      'Headline figures for dataset A, and with a comparison dataset B its value and the change from B to A.',
    inputs: ['agg', 'scope'],
    fn: (agg, scope) => {
      const s = scope[0];
      const get = (d, ind, cat) =>
        agg.find(
          (r) => r.dataset === d && r.indicator === ind && r.category.toLowerCase() === cat.toLowerCase(),
        );
      const pct = (d, ind, cat) => {
        const r = get(d, ind, cat);
        return r ? Math.round((1000 * r.value) / r.base) / 10 : null;
      };
      const val = (d, k) => {
        const hh = get(d, 'households', 'Households'),
          pop = get(d, 'population', 'Household population');
        if (k === 'households') return hh ? hh.value : null;
        if (k === 'population') return pop ? pop.value : null;
        if (k === 'ahs') return hh && pop ? Math.round((100 * pop.value) / hh.value) / 100 : null;
        if (k === 'sexratio') {
          const m = get(d, 'sex', 'Male'),
            f = get(d, 'sex', 'Female');
          return m && f ? Math.round((100 * m.value) / f.value) / 100 : null;
        }
        if (k === 'lfpr') return pct(d, 'lfp', 'In the labor force');
        if (k === 'ur') return pct(d, 'empstat', 'Unemployed');
        if (k === 'elec') return pct(d, 'electricity', 'With electricity');
        if (k === 'internet') {
          const r = get(d, 'internet', 'Without access to internet');
          return r ? Math.round(1000 * (1 - r.value / r.base)) / 10 : null;
        }
        if (k === 'od') return pct(d, 'toilet', 'Open defecation');
        if (k === 'wholeday') return pct(d, 'fies', 'Went without eating for a whole day');
        return null;
      };
      return [
        'households',
        'population',
        'ahs',
        'sexratio',
        'lfpr',
        'ur',
        'elec',
        'internet',
        'od',
        'wholeday',
      ].map((kpi) => {
        const a = val(s.a, kpi),
          b = s.b ? val(s.b, kpi) : null;
        const chg =
          a == null || b == null
            ? null
            : ['households', 'population'].includes(kpi)
              ? Math.round(1000 * (a / b - 1)) / 10
              : kpi === 'ahs' || kpi === 'sexratio'
                ? Math.round(100 * (a - b)) / 100
                : Math.round(10 * (a - b)) / 10;
        return { kpi, a, b, chg };
      });
    },
  });
  dash.calc('rank', {
    title: 'Indicators by LGU',
    description:
      "Each LGU's share for the ranking indicators in dataset A and, if chosen, dataset B (a combined 2022/23 dataset uses each LGU's own year).",
    inputs: ['portal', 'scope'],
    fn: (portal, scope) => {
      const s = scope[0],
        sets = { 2022: ['2022'], 2023: ['2023'], '2022/23': ['2022', '2023'], 2024: ['2024'] };
      const keys = {
        lfpr: ['lfp', 'In the labor force'],
        ur: ['empstat', 'Unemployed'],
        uer: ['underemp', 'Underemployed'],
        elec: ['electricity', 'With electricity'],
        od: ['toilet', 'Open defecation'],
        refill: ['water', 'Water refilling station'],
        wholeday: ['fies', 'Went without eating for a whole day'],
        worried: ['fies', 'Worried not have enough food to eat'],
        noins: ['insurance', 'No social or health insurance'],
        roof: ['roof', 'Cogon / nipa / anahaw'],
        sanbasic: ['toilet', 'Basic'],
        nohw: ['handwash', 'No handwashing facility'],
        waterbasic: ['water_sl', 'Basic'],
        overcrowd: ['overcrowd', 'Overcrowded'],
        informal: ['securetenure', 'Informal settlers'],
        cleanfuel: ['cleanfuel', 'Using clean fuels / technology'],
        notransport: ['transport', 'Without access to public transportation'],
        nofin: ['finacct', 'Households with no Financial Account'],
        seniornoid: ['seniorid', 'Without Senior Citizen ID'],
        childlabor: ['childlabor', 'Engaged in child labor'],
        neet: ['neet', 'Not in education, employment, and training'],
        farmers: ['farmfish', 'Farmers / farm workers'],
      };
      const idx = {},
        has = new Set();
      for (const r of portal) {
        idx[[r.year, r.lgu, r.indicator, r.category.toLowerCase()].join('|')] = r;
        has.add(r.year + '|' + r.indicator);
      }
      const keep = s.lgus && !s.lgu ? new Set(s.lgus.split('|')) : null;
      const lgus = [...new Set(portal.filter((r) => r.lgu !== 'ALL').map((r) => r.lgu))].filter(
        (l) => !keep || keep.has(l),
      );
      const yearOf = (d, l) => sets[d].find((y) => idx[[y, l, 'households', 'households'].join('|')]);
      const val = (d, l, k) => {
        const y = yearOf(d, l);
        if (!y) return null;
        if (k === 'ahs') {
          const h = idx[[y, l, 'households', 'households'].join('|')],
            p = idx[[y, l, 'population', 'household population'].join('|')];
          return Math.round((100 * Number(p.value)) / Number(h.value)) / 100;
        }
        if (k === 'internet') {
          const r = idx[[y, l, 'internet', 'without access to internet'].join('|')];
          return r ? Math.round(1000 * (1 - Number(r.value) / Number(r.base))) / 10 : null;
        }
        const [ind, cat] = keys[k];
        const r = idx[[y, l, ind, cat.toLowerCase()].join('|')];
        if (!r) return has.has(y + '|' + ind) ? 0 : null;
        return Math.round((1000 * Number(r.value)) / Number(r.base)) / 10;
      };
      const out = [];
      for (const k of [...Object.keys(keys), 'ahs', 'internet'])
        for (const l of lgus) {
          const a = val(s.a, l, k),
            b = s.b ? val(s.b, l, k) : null;
          if (a != null || b != null)
            out.push({
              key: k,
              lgu: l,
              a,
              b,
              year_a: yearOf(s.a, l) ? Number(yearOf(s.a, l)) : null,
              year_b: s.b && yearOf(s.b, l) ? Number(yearOf(s.b, l)) : null,
              diff: a != null && b != null ? Math.round(10 * (a - b)) / 10 : null,
            });
        }
      return out;
    },
  });
  dash.calc('pyr', {
    title: 'Age-sex shares',
    description: 'Share of household population by five-year age group and sex, for each dataset in view.',
    inputs: ['age_sex', 'scope'],
    fn: (age_sex, scope) => {
      const s = scope[0],
        sets = { 2022: ['2022'], 2023: ['2023'], '2022/23': ['2022', '2023'], 2024: ['2024'] };
      const keep = s.lgus ? new Set(s.lgus.split('|')) : null;
      const out = [];
      for (const d of [s.a, s.b].filter(Boolean)) {
        const rows = age_sex.filter((r) => sets[d].includes(String(r.year)) && (!keep || keep.has(r.lgu)));
        const tot = rows.reduce((t, r) => t + Number(r.male) + Number(r.female), 0);
        const g = {};
        for (const r of rows) {
          const o = (g[r.age_group] ??= { age_order: Number(r.age_order), m: 0, f: 0 });
          o.m += Number(r.male);
          o.f += Number(r.female);
        }
        for (const [ag, o] of Object.entries(g))
          out.push({
            dataset: d,
            age_group: ag,
            age_order: o.age_order,
            male: o.m,
            female: o.f,
            male_pct: Math.round((10000 * o.m) / tot) / 100,
            female_pct: Math.round((10000 * o.f) / tot) / 100,
          });
      }
      return out;
    },
  });
  dash.calc('coverage', {
    title: 'Households covered by round',
    description: 'Households enumerated in each LGU in each round.',
    inputs: ['portal'],
    fn: (portal) => {
      const g = {};
      for (const r of portal.filter((x) => x.indicator === 'households')) {
        const o = (g[r.lgu] ??= { lgu: r.lgu, hh2022: null, hh2023: null, hh2024: null });
        o['hh' + r.year] = Number(r.value);
      }
      return Object.values(g).sort((a, b) => a.lgu.localeCompare(b.lgu));
    },
  });
  dash.calc('avail', {
    title: 'Indicator availability',
    description:
      'Number of LGUs with each indicator in each round; "Province" where only province totals exist.',
    inputs: ['portal'],
    fn: (portal) => {
      const g = {};
      for (const r of portal) {
        const o = (g[r.indicator] ??= {
          indicator: r.indicator,
          s2022: new Set(),
          s2023: new Set(),
          s2024: new Set(),
        });
        o['s' + r.year].add(r.lgu);
      }
      const f = (x) => (x.size === 0 ? '—' : x.has('ALL') ? 'Province' : String(x.size));
      return Object.values(g).map((o) => ({
        indicator: o.indicator,
        y2022: f(o.s2022),
        y2023: f(o.s2023),
        y2024: f(o.s2024),
      }));
    },
  });
}
