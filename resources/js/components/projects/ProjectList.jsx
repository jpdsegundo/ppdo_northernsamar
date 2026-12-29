import { useEffect, useMemo, useRef, useState } from 'react';
import { scrollToId } from '@/lib/hooks';
import {
    barWidth,
    findProjects,
    percent,
    percentLabel,
    peso,
    pesoExact,
    statusOf,
    STATUSES,
    total,
    utilization,
} from '@/lib/projects';

const PER_PAGE = 25;
const FUNDS = ['SPA', '20% LDF', '5% LDRRMF'];
const SORTS = [
    ['appropriation', 'Largest appropriation'],
    ['highest', 'Highest utilization'],
    ['lowest', 'Lowest utilization'],
    ['name', 'Name (A–Z)'],
];

const Bar = ({ value }) => (
    <div className="pm-bar">
        <i style={{ width: `${barWidth(value)}%` }} />
    </div>
);

function Select({ label, value, onChange, options }) {
    return (
        <label>
            {label}
            <select value={value} onChange={(e) => onChange(e.target.value)}>
                {options.map(([key, name]) => (
                    <option value={key} key={key}>
                        {name}
                    </option>
                ))}
            </select>
        </label>
    );
}

function ProjectDetail({ project: p, onClose }) {
    const ref = useRef(null);
    useEffect(() => {
        ref.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, [p]);
    const status = STATUSES[statusOf(p)];
    const facts = [
        ['Implementing office', p.office],
        ['Sector / cluster', p.sector],
        ['Location', p.location || '—'],
        ['Status', status.label, status.color],
    ];
    const steps = [
        ['Appropriation', p.appropriation],
        ['Allotment', p.allotment],
        ['Obligation', p.obligation],
        ['Disbursement', p.disbursement],
    ];
    return (
        <div className="pm-detail" ref={ref}>
            <div className="h">
                <div>
                    <small>
                        AIP {p.code || '—'} · FY {p.year} · {p.fund}
                    </small>
                    <h3>{p.name}</h3>
                </div>
                <button type="button" className="pm-x" onClick={onClose} aria-label="Close project details">
                    Close
                </button>
            </div>
            <dl className="pm-meta">
                {facts.map(([label, value, color]) => (
                    <div key={label}>
                        <dt>{label}</dt>
                        <dd style={{ color }}>{value}</dd>
                    </div>
                ))}
            </dl>
            <div className="pm-steps">
                {steps.map(([label, value]) => (
                    <div key={label}>
                        <span>{label}</span>
                        <b>{pesoExact(value)}</b>
                        <Bar value={percent(value, p.appropriation)} />
                        <small>{percentLabel(percent(value, p.appropriation))} of appropriation</small>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ProjectRow({ project: p, onSelect }) {
    const status = STATUSES[statusOf(p)];
    const used = utilization(p);
    return (
        <tr>
            <td className="code">
                {p.code || '—'}
                <small>
                    FY {p.year} · {p.fund}
                </small>
            </td>
            <th scope="row">
                <button type="button" className="pm-name" onClick={() => onSelect(p)}>
                    {p.name}
                </button>
                <small>
                    {p.sector}
                    {p.location && p.location !== '—' && ` · ${p.location}`}
                </small>
            </th>
            <td>{p.office}</td>
            <td className="num">{peso(p.appropriation)}</td>
            <td className="num">{peso(p.obligation)}</td>
            <td className="num">{peso(p.disbursement)}</td>
            <td>
                <span className="pm-chip" style={{ background: status.background, color: status.color }}>
                    {status.label}
                </span>
                <div className="pm-util">
                    <Bar value={used} />
                    <span>{percentLabel(used)}</span>
                </div>
            </td>
        </tr>
    );
}

const COLUMNS = [
    ['AIP code', '12%'],
    ['Program / project / activity', '31%'],
    ['Office', '9%'],
    ['Appropriation', '11%', 'num'],
    ['Obligated', '11%', 'num'],
    ['Disbursed', '11%', 'num'],
    ['Status', '15%'],
];

export function ProjectList({ rows, yearLabel }) {
    const [filters, setFilters] = useState({
        query: '',
        sector: 'all',
        fund: 'all',
        status: 'all',
        sort: 'appropriation',
    });
    const [page, setPage] = useState(0);
    const [selected, setSelected] = useState(null);
    const matches = useMemo(() => findProjects(rows, filters), [rows, filters]);
    const sectors = useMemo(() => [...new Set(rows.map((r) => r.sector))].sort(), [rows]);

    const set = (name) => (value) => {
        setFilters((current) => ({ ...current, [name]: value }));
        setPage(0);
    };
    const pages = Math.max(1, Math.ceil(matches.length / PER_PAGE));
    const from = page * PER_PAGE;
    const shown = matches.slice(from, from + PER_PAGE);
    const turn = (step) => {
        setPage(page + step);
        scrollToId('pm-list');
    };

    return (
        <section className="pm-sec" id="pm-list" aria-labelledby="pm-h4">
            <div className="pm-head">
                <span className="pm-eyebrow">Project list · {yearLabel}</span>
                <h2 id="pm-h4">Every program, project and activity</h2>
            </div>
            <div className="pm-filters">
                <label className="grow">
                    Search
                    <input
                        type="search"
                        placeholder="Project name, AIP code, office or place"
                        value={filters.query}
                        onChange={(e) => set('query')(e.target.value)}
                    />
                </label>
                <Select
                    label="Cluster / sector"
                    value={filters.sector}
                    onChange={set('sector')}
                    options={[['all', 'All clusters / sectors'], ...sectors.map((s) => [s, s])]}
                />
                <Select
                    label="Fund source"
                    value={filters.fund}
                    onChange={set('fund')}
                    options={[['all', 'All sources'], ...FUNDS.map((f) => [f, f])]}
                />
                <Select
                    label="Status"
                    value={filters.status}
                    onChange={set('status')}
                    options={[
                        ['all', 'All statuses'],
                        ...Object.entries(STATUSES).map(([k, s]) => [k, s.label]),
                    ]}
                />
                <Select label="Sort by" value={filters.sort} onChange={set('sort')} options={SORTS} />
            </div>
            <p className="pm-count" aria-live="polite">
                {matches.length
                    ? `Showing ${from + 1}–${from + shown.length} of ${matches.length} matching PPAs · ${peso(total(matches, 'appropriation'))} appropriated. Select a project name for its details.`
                    : 'No matching PPAs.'}
            </p>
            {selected && <ProjectDetail project={selected} onClose={() => setSelected(null)} />}
            <div className="pm-tablewrap">
                <table className="pm-table">
                    <thead>
                        <tr>
                            {COLUMNS.map(([label, width, className]) => (
                                <th scope="col" key={label} style={{ width }} className={className}>
                                    {label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((p) => (
                            <ProjectRow project={p} key={p.id} onSelect={setSelected} />
                        ))}
                    </tbody>
                </table>
            </div>
            {pages > 1 && (
                <nav className="pm-more pm-pager" aria-label="Project list pages">
                    <button type="button" disabled={page === 0} onClick={() => turn(-1)}>
                        ← Prev
                    </button>
                    <span className="pm-pinfo" aria-live="polite">
                        Page {page + 1} of {pages}
                    </span>
                    <button type="button" disabled={page >= pages - 1} onClick={() => turn(1)}>
                        Next →
                    </button>
                </nav>
            )}
            {!matches.length && <p className="pm-empty">No project matches these filters.</p>}
        </section>
    );
}
