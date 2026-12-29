/* Project monitoring figures. Utilization = disbursement ÷ appropriation, as in the PPDO status tables. */

const FIELDS = [
    'id',
    'code',
    'name',
    'fund',
    'office',
    'sector',
    'year',
    'appropriation',
    'allotment',
    'obligation',
    'disbursement',
    'location',
];

export const toProject = (row) => Object.fromEntries(FIELDS.map((field, i) => [field, row[i]]));

export const STATUSES = {
    na: { label: 'Not yet allotted', background: '#EEF1F6', color: '#5a6b85', bar: '#C9D3E2' },
    al: { label: 'Allotted', background: '#FFF1D6', color: '#7A5208', bar: '#E8B04B' },
    ob: { label: 'Obligated', background: '#E3EDFA', color: '#1B4F8F', bar: '#6FA3E0' },
    db: { label: 'Disbursing', background: '#DCE6F5', color: '#1B365D', bar: '#1B365D' },
    fd: { label: 'Fully disbursed', background: '#E2F1E6', color: '#1E6B3A', bar: '#2E8B57' },
};

export function statusOf(p) {
    if (p.allotment <= 0 && p.obligation <= 0) return 'na';
    if (p.obligation <= 0) return 'al';
    if (p.disbursement <= 0) return 'ob';
    return p.disbursement >= p.appropriation * 0.995 ? 'fd' : 'db';
}

export const total = (rows, field) => rows.reduce((sum, row) => sum + row[field], 0);
export const percent = (part, whole) => (whole > 0 ? (part / whole) * 100 : 0);
export const utilization = (p) => percent(p.disbursement, p.appropriation);

/** Width of a bar in percent, kept between 0 and 100. */
export const barWidth = (value) => Math.max(0, Math.min(100, value));

export function peso(value) {
    const size = Math.abs(value);
    if (size >= 1e9) return `₱${(value / 1e9).toFixed(2)}B`;
    if (size >= 1e6) return `₱${(value / 1e6).toFixed(1)}M`;
    if (size >= 1e3) return `₱${Math.round(value / 1e3)}K`;
    return `₱${Math.round(value)}`;
}

export const pesoExact = (value) =>
    `₱${value.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const percentLabel = (x) => `${x >= 10 || x === 0 ? x.toFixed(0) : x.toFixed(1)}%`;

/** Totals per sector, fund or office, largest appropriation first. */
export function groupBy(rows, field) {
    const groups = new Map();
    rows.forEach((row) => {
        const group = groups.get(row[field]) || {
            name: row[field],
            count: 0,
            appropriation: 0,
            disbursement: 0,
        };
        group.count += 1;
        group.appropriation += row.appropriation;
        group.disbursement += row.disbursement;
        groups.set(row[field], group);
    });
    return [...groups.values()].sort((a, b) => b.appropriation - a.appropriation);
}

const SORTERS = {
    appropriation: (a, b) => b.appropriation - a.appropriation,
    highest: (a, b) => utilization(b) - utilization(a),
    lowest: (a, b) => utilization(a) - utilization(b) || b.appropriation - a.appropriation,
    name: (a, b) => a.name.localeCompare(b.name),
};

export function findProjects(
    rows,
    { query = '', sector = 'all', fund = 'all', status = 'all', sort = 'appropriation' },
) {
    const term = query.trim().toLowerCase();
    return rows
        .filter(
            (p) =>
                (fund === 'all' || p.fund === fund) &&
                (status === 'all' || statusOf(p) === status) &&
                (sector === 'all' || p.sector === sector) &&
                (!term ||
                    `${p.name} ${p.code} ${p.office} ${p.location} ${p.sector}`.toLowerCase().includes(term)),
        )
        .sort(SORTERS[sort]);
}
