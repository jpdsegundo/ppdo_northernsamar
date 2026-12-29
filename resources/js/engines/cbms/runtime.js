import * as d3 from '@/lib/d3';

/* Small data runtime for the CBMS dashboard: loads the datasets, runs the calculations that depend on them,
   and redraws every element marked data-draw when a dataset or a filter changes. */
var DATASETS = {
    age_sex: { url: '/data/cbms/age-sex.csv', format: 'csv' },
    brgy2024: { url: '/data/cbms/barangays-2024.csv', format: 'csv' },
    census: { url: '/data/cbms/census-2024.csv', format: 'csv' },
    geo_bgy: { url: '/data/cbms/geo-barangays.json', format: 'json' },
    geo_mun: { url: '/data/cbms/geo-municipalities.json', format: 'json' },
    portal: { url: '/data/cbms/indicators.csv', format: 'csv' },
    review_flags: { url: '/data/cbms/review-flags.csv', format: 'csv' },
  },
  DEFAULTS = {
    a: '2024',
    b: '',
    lgu: '',
    match: true,
    mc: 'q',
    mi: 'internet',
    ml: 'mun',
    mm: 'val',
    pd: '2024',
    pl: 'mun',
    pm: 'population',
    rk: 'ur',
  },
  COLORS = [
    '#4285F4',
    '#EA4335',
    '#FBBC04',
    '#34A853',
    '#FF6D01',
    '#46BDC6',
    '#7BAAF7',
    '#F07B72',
  ]; /* Standard palette, as in the 2024 CBMS Dashboard workbook */
var store = {},
  calcs = {},
  draws = {},
  onDatas = [],
  params = JSON.parse(JSON.stringify(DEFAULTS)),
  memo = {},
  scheduled = false,
  inRender = false;
/* Rows as objects, with empty cells as null. d3.csvParse would build code from text, which the site's security
   policy does not allow, so this starts from csvParseRows. */
function parseCsv(text) {
  const [columns, ...lines] = d3.csvParseRows(text);
  const rows = lines.map((line) =>
    Object.fromEntries(columns.map((name, i) => [name, line[i] === '' ? null : (line[i] ?? null)])),
  );
  rows.columns = columns;
  return rows;
}
function load(id) {
  var d = DATASETS[id];
  store[id] = { status: 'loading', data: [] };
  fetch(d.url)
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    })
    .then(function (txt) {
      var data;
      if (d.format === 'csv') {
        data = parseCsv(txt.replace(/^\ufeff/, ''));
      } else if (d.format === 'json') {
        data = JSON.parse(txt);
      } else data = txt;
      store[id] = { status: 'ok', data: data };
    })
    .catch(function (e) {
      store[id] = { status: 'error', data: [], message: String((e && e.message) || e) };
    })
    .then(invalidate);
}
function result(o) {
  var r = {
    status: o.status,
    data: o.data,
    message: o.message || '',
    refreshing: false,
    truncated: false,
    meta: null,
  };
  if (Array.isArray(o.data) && o.data.columns) r.columns = o.data.columns;
  return r;
}
function data(id) {
  if (Object.hasOwn(memo, id)) return memo[id];
  var out;
  if (calcs[id]) {
    var c = calcs[id],
      vals = [],
      st = 'ok',
      msg = '';
    memo[id] = result({ status: 'loading', data: null }); // guards against loops
    for (var i = 0; i < c.inputs.length; i++) {
      var q = data(c.inputs[i]);
      if (q.status !== 'ok') {
        st = q.status === 'error' ? 'error' : 'loading';
        msg = q.message;
        break;
      }
      vals.push(q.data);
    }
    if (st === 'ok') {
      try {
        out = result({ status: 'ok', data: c.fn.apply(null, vals) });
      } catch (e) {
        console.error('calc ' + id, e);
        out = result({ status: 'error', data: null, message: String((e && e.message) || e) });
      }
    } else out = result({ status: st, data: null, message: msg });
  } else if (DATASETS[id]) {
    if (!store[id]) load(id);
    out = result(store[id]);
  } else out = result({ status: 'missing', data: [] });
  memo[id] = out;
  return out;
}
function invalidate() {
  memo = {};
  schedule();
}
function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(render);
}
function visible(el) {
  if (!el.isConnected) return false;
  if (el.closest('[hidden]')) return false;
  var p = el.parentElement && el.parentElement.closest('[data-draw]');
  return !p;
}
function runDraw(name) {
  var d = draws[name];
  if (!d) return;
  document.querySelectorAll('[data-draw="' + name + '"]').forEach(function (el) {
    if (!visible(el)) return;
    try {
      if (typeof d === 'function') d(el);
      else {
        if (!el.__dashMade || el.__dashMade.k !== d) {
          el.replaceChildren();
          el.__dashMade = { k: d, made: d.mount ? d.mount(el) : undefined };
        }
        if (d.update) d.update(el, el.__dashMade.made);
      }
    } catch (e) {
      console.error('draw ' + name, e);
      if (typeof d !== 'function') {
        try {
          d.unmount && d.unmount(el, el.__dashMade && el.__dashMade.made);
        } catch (_) {}
        el.__dashMade = null;
      }
    }
  });
}
function render() {
  scheduled = false;
  inRender = true;
  memo = {};
  onDatas.forEach(function (f) {
    try {
      f();
    } catch (e) {
      console.error('onData', e);
    }
  });
  Object.keys(draws).forEach(runDraw);
  inRender = false;
}
export const dash = {
  data: data,
  calc: function (id, o) {
    calcs[id] = { inputs: o.inputs || [], fn: o.fn };
  },
  loader: function () {},
  draw: function (name, fn) {
    if (fn === undefined) {
      memo = {};
      runDraw(name);
      return;
    }
    draws[name] = fn;
  },
  onData: function (fn) {
    onDatas.push(fn);
    try {
      fn();
    } catch (e) {
      console.error(e);
    }
  },
  params: function () {
    return Object.assign({}, params);
  },
  setParams: function (o) {
    for (var k in o) {
      if (o[k] === null || o[k] === undefined) {
        if (Object.hasOwn(DEFAULTS, k)) params[k] = DEFAULTS[k];
        else delete params[k];
      } else params[k] = o[k];
    }
    invalidate();
  },
  resetParams: function () {
    params = JSON.parse(JSON.stringify(DEFAULTS));
    invalidate();
  },
  setLink: function (name) {
    try {
      history.replaceState(null, '', '#' + name);
    } catch (e) {}
  },
  refresh: function (id) {
    if (DATASETS[id]) {
      load(id);
    }
  },
  colors: COLORS,
};
/* Start drawing. Call once, after the page markup is in the document and every chart is registered. */
export function startDashboard(root) {
  schedule();
  let width = 0;
  new ResizeObserver(() => {
    const now = document.documentElement.clientWidth;
    if (now !== width) {
      width = now;
      schedule();
    }
  }).observe(document.body);
  new MutationObserver(() => {
    if (!inRender) {
      memo = {};
      schedule();
    }
  }).observe(root, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
}
