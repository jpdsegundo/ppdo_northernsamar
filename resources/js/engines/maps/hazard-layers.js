import { esc } from '@/lib/text';

/* Hazard map layers and wording, read by layer-map.js */
const hazardLayers = {
  start: 'flood',
  popKey: 'flood',
  groups: [
    ['Hydro-meteorological hazards', ['flood', 'landslide', 'storm_surge', 'sea_level_rise']],
    [
      'Geologic hazards (earthquake-related)',
      ['ground_rupture', 'ground_shaking', 'liquefaction', 'tsunami'],
    ],
  ],
  layers: {
    flood: {
      n: 'Flood',
      file: '/data/hazard/hazard-flood.json',
      stats: '/data/hazard/flood-muni-stats.json',
      classes: [
        ['VHF', 'Very high', '#08306b'],
        ['HF', 'High', '#2171b5'],
        ['MF', 'Moderate', '#6baed6'],
        ['LF', 'Low', '#c6dbef'],
      ],
    },
    landslide: {
      n: 'Rain-Induced Landslide',
      file: '/data/hazard/hazard-landslide.json',
      stats: '/data/hazard/landslide-muni-stats.json',
      classes: [
        ['VHL', 'Very high', '#7f0000'],
        ['HL', 'High', '#d7301f'],
        ['ML', 'Moderate', '#fc8d59'],
        ['LL', 'Low', '#fdd49e'],
        ['DF', 'Debris flow (possible accumulation)', '#6a3d9a', true],
      ],
    },
    storm_surge: {
      n: 'Storm Surge',
      file: '/data/hazard/hazard-storm-surge.json',
      stats: '/data/hazard/storm-surge-muni-stats.json',
      classes: [
        ['High', 'High · >4 to 12 m surge', '#7a0177'],
        ['Moderate', 'Moderate · >1 to 4 m surge', '#dd3497'],
        ['Low', 'Low', '#fbb4b9'],
      ],
    },
    ground_rupture: {
      n: 'Ground Rupture',
      pending: true,
      src: 'PHIVOLCS active fault and ground rupture hazard map',
      classes: [],
    },
    ground_shaking: {
      n: 'Ground Shaking',
      pending: true,
      src: 'PHIVOLCS ground shaking (PEIS intensity) hazard map',
      classes: [],
    },
    liquefaction: {
      n: 'Liquefaction',
      pending: true,
      src: 'PHIVOLCS liquefaction susceptibility map',
      classes: [],
    },
    tsunami: {
      n: 'Tsunami',
      file: '/data/hazard/hazard-tsunami.json',
      stats: '/data/hazard/tsunami-muni-stats.json',
      classes: [['Inundation', 'Tsunami inundation zone', '#01665e']],
    },
    sea_level_rise: {
      n: 'Sea Level Rise',
      muni: true,
      stats: '/data/hazard/sea-level-rise-muni-stats.json',
      classes: [
        ['Knee Deep (0.25 - 0.7 meters)', 'Knee deep · 0.25–0.7 m', '#08519c'],
        ['Ankle Deep (0.1 - 0.25 meters)', 'Ankle deep · 0.1–0.25 m', '#6baed6'],
        ['No Flooding (0 - 0.1 meter)', 'No flooding · 0–0.1 m', '#e3eef3'],
      ],
    },
  },
  text: {
    bgyHa: (h) => 'Hectares in ' + esc(h.n.toLowerCase()) + ' zones',
    bgyNote:
      'Barangay figures are estimated from the map layers; municipal totals come from the PPDO tables.',
    withKpi: (S, h) =>
      '<b>' + Object.keys(S).length + '</b><span>With ' + esc(h.n.toLowerCase()) + ' data</span>',
    afterKpis: () => '',
    empty: (h, SELB) =>
      SELB && !h.muni
        ? 'No ' + esc(h.n.toLowerCase()) + ' zones are mapped inside this barangay.'
        : h === hazardLayers.layers.storm_surge
          ? 'No storm surge zones are mapped for this municipality.'
          : h === hazardLayers.layers.tsunami
            ? 'No tsunami inundation zones are mapped for this municipality.'
            : 'No ' + esc(h.n.toLowerCase()) + ' figures for this municipality in the PPDO table.',
    tot: (h, cur) => (cur === 'sea_level_rise' ? 'Total assessed area' : 'Total in hazard zones'),
    outside: 'outside mapped zones',
  },
};

export default hazardLayers;
