import { esc } from '@/lib/text';

/* Environmental map layers and wording, read by layer-map.js */
const envLayers = {
  start: 'landcover',
  popKey: null,
  groups: [
    ['Land and vegetation', ['landcover']],
    ['Protected areas (NIPAS)', ['protected']],
    ['Water resources', ['waterways']],
  ],
  layers: {
    landcover: {
      n: 'Land Cover',
      file: '/data/env/landcover.json',
      stats: '/data/env/landcover-muni-stats.json',
      tot: 'Total land cover',
      classes: [
        ['Open Forest', 'Open forest', '#2e8b3a'],
        ['Mangrove Forest', 'Mangrove forest', '#0f7b6c'],
        ['Brush/Shrubs', 'Brush / shrubs', '#9cc95a'],
        ['Grassland', 'Grassland', '#d8e68a'],
        ['Perennial Crop', 'Perennial crop', '#e0b354'],
        ['Annual Crop', 'Annual crop', '#f6e3a1'],
        ['Fishpond', 'Fishpond', '#5fa8d3'],
        ['Marshland/Swamp', 'Marshland / swamp', '#7fbfb4'],
        ['Inland Water', 'Inland water', '#2c6fb7'],
        ['Built-up', 'Built-up', '#d6363b'],
        ['Open/Barren', 'Open / barren', '#b9a38a'],
      ],
    },
    protected: {
      n: 'Protected Areas',
      file: '/data/env/protected-areas.json',
      stats: '/data/env/protected-areas-muni-stats.json',
      tot: 'Total in protected areas',
      note: 'Hectares count only land inside municipal boundaries. Mapped in full, Biri–Larosa PLS covers about 32,311 ha (strict protection 11,412 ha, multiple use 20,898 ha), mostly sea; Samar Island Natural Park continues into Samar and Eastern Samar.',
      classes: [
        ['BLPLS-SPZ', 'Biri–Larosa PLS · Strict protection zone', '#1b5e20'],
        ['BLPLS-MUZ', 'Biri–Larosa PLS · Multiple use zone', '#81c784'],
        ['SINP-SPZ', 'Samar Island Natural Park · Strict protection zone', '#4a148c'],
        ['SINP-MUZ', 'Samar Island Natural Park · Multiple use zone', '#b39ddb'],
      ],
    },
    waterways: {
      n: 'Waterways',
      file: '/data/env/waterways.json',
      stats: '/data/env/waterways-muni-stats.json',
      tot: 'Total mapped waterways',
      classes: [
        ['Rivers', 'Rivers', '#1f5fd1'],
        ['Lake', 'Lakes', '#0d3b8e'],
        ['Floodway', 'Floodways', '#6fa3e0'],
        ['Swamp', 'Swamps', '#4f9a94'],
        ['Mangrove', 'Mangroves', '#0f7b6c'],
        ['Beach', 'Beaches', '#e9c46a'],
        ['Foreshore Land', 'Foreshore land', '#c9a66b'],
        ['Fishery Refuge and Sanctuary', 'Fishery refuge and sanctuary', '#7b2c9e'],
      ],
    },
  },
  text: {
    bgyHa: () => 'Hectares mapped',
    bgyNote:
      'Barangay figures are estimated from the map layer; municipal totals are measured from the source shapefiles.',
    withKpi: (S, h) =>
      '<b>' +
      Object.values(S).filter((v) => Object.keys(v.ha || {}).length).length +
      '</b><span>With ' +
      esc(h.n.toLowerCase()) +
      ' mapped</span>',
    afterKpis: (h) => (h.note ? '<p class="note">' + esc(h.note) + '</p>' : ''),
    empty: (h, SELB) =>
      SELB && !h.muni
        ? 'No ' + esc(h.n.toLowerCase()) + ' are mapped inside this barangay.'
        : h === envLayers.layers.protected
          ? 'No part of this municipality lies in a mapped protected area.'
          : 'No ' + esc(h.n.toLowerCase()) + ' are mapped for this municipality.',
    tot: (h) => esc(h.tot),
    outside: 'none mapped here',
  },
};

export default envLayers;
