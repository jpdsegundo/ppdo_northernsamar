/* Summary blocks of the Project Monitoring page. Each takes the projects of the chosen fiscal year. */
import { CountUp, GrowBar } from '@/components/motion';
import {
    barWidth,
    groupBy,
    percent,
    percentLabel,
    peso,
    statusOf,
    STATUSES,
    total,
    utilization,
} from '@/lib/projects';

export function ProjectKpis({ rows }) {
    const appropriated = total(rows, 'appropriation');
    const disbursed = total(rows, 'disbursement');
    const kpis = [
        [appropriated, peso, 'appropriated'],
        [rows.length, (v) => String(Math.round(v)), 'programs, projects & activities'],
        [disbursed, peso, 'disbursed'],
        [percent(disbursed, appropriated), percentLabel, 'fund utilization'],
    ];
    return (
        <div className="pm-kpis pm-in" style={{ animationDelay: '.38s' }}>
            {kpis.map(([value, format, label], i) => (
                <div style={{ '--k': i }} key={label}>
                    <b>
                        <CountUp value={value} format={format} duration={1400} />
                    </b>
                    <span>{label}</span>
                </div>
            ))}
        </div>
    );
}

export function BudgetPipeline({ rows, yearLabel }) {
    const appropriated = total(rows, 'appropriation');
    const share = (field) => percent(total(rows, field), appropriated);
    const steps = [
        ['Appropriated', 'appropriation', `${rows.length} PPAs approved for ${yearLabel}`],
        ['Allotted', 'allotment', `${percentLabel(share('allotment'))} of appropriation released`],
        [
            'Obligated',
            'obligation',
            `${percentLabel(share('obligation'))} committed in contracts or purchases`,
        ],
        ['Disbursed', 'disbursement', `${percentLabel(share('disbursement'))} paid out (utilization)`],
    ];
    return (
        <div className="pm-pipe">
            {steps.map(([label, field, note]) => (
                <div className="pm-step" key={field}>
                    <span className="l">{label}</span>
                    <b>{peso(total(rows, field))}</b>
                    <div className="pm-bar">
                        <GrowBar to={barWidth(share(field))} />
                    </div>
                    <small>{note}</small>
                </div>
            ))}
        </div>
    );
}

export function StatusMix({ rows }) {
    const count = (key) => rows.filter((row) => statusOf(row) === key).length;
    const statuses = Object.entries(STATUSES).map(([key, status]) => ({ key, ...status, count: count(key) }));
    return (
        <div className="pm-card pm-mix">
            <div className="row">
                <h3 style={{ margin: 0 }}>Implementation status by number of PPAs</h3>
                <span>Derived from allotment, obligation and disbursement</span>
            </div>
            <div className="pm-stack">
                {statuses.map((s) => (
                    <GrowBar
                        key={s.key}
                        to={percent(s.count, rows.length)}
                        style={{ background: s.bar }}
                        title={`${s.label}: ${s.count}`}
                    />
                ))}
            </div>
            <div className="pm-legend">
                {statuses.map((s) => (
                    <span key={s.key}>
                        <i style={{ background: s.bar }} />
                        {s.label} <strong>{s.count}</strong>
                    </span>
                ))}
            </div>
        </div>
    );
}

export function Highlights({ rows }) {
    const largest = [...rows].sort((a, b) => b.appropriation - a.appropriation)[0];
    const idle = rows.filter((row) => ['na', 'al'].includes(statusOf(row)));
    const done = rows.filter((row) => statusOf(row) === 'fd');
    if (!largest) return null;
    return (
        <div className="pm-hl">
            <div className="pm-card">
                <span className="k">Largest appropriation</span>
                <b>{largest.name}</b>
                <small>
                    {peso(largest.appropriation)} · {largest.office} · {percentLabel(utilization(largest))}{' '}
                    utilized
                </small>
            </div>
            <div className="pm-card">
                <span className="k">Fully disbursed</span>
                <b>
                    {done.length} of {rows.length} PPAs
                </b>
                <small>{peso(total(done, 'disbursement'))} paid out in full</small>
            </div>
            <div className="pm-card">
                <span className="k">Not yet obligated</span>
                <b>{idle.length} PPAs</b>
                <small>
                    {peso(total(idle, 'appropriation'))} appropriated with no contract or purchase yet
                </small>
            </div>
        </div>
    );
}

const SECTOR_TITLES = { 2025: 'By development cluster', 2026: 'By sector' };

function GroupBars({ groups, showDisbursed = false }) {
    const largest = groups[0]?.appropriation || 1;
    return groups.map((g) => (
        <div className="pm-hbar" key={g.name}>
            <div className="t">
                <span>
                    {g.name} <em>· {g.count}</em>
                </span>
                <strong>{peso(g.appropriation)}</strong>
            </div>
            <div className={`pm-track${showDisbursed ? '' : ' fund'}`}>
                <GrowBar className="a" to={barWidth(percent(g.appropriation, largest))} />
                {showDisbursed && <GrowBar className="d" to={barWidth(percent(g.disbursement, largest))} />}
            </div>
        </div>
    ));
}

export function Breakdowns({ rows, year }) {
    return (
        <div className="pm-split">
            <div className="pm-card">
                <h3>{SECTOR_TITLES[year] || 'By cluster (FY 2025) and sector (FY 2026)'}</h3>
                <GroupBars groups={groupBy(rows, 'sector')} showDisbursed />
                <div className="pm-key">
                    <span>
                        <i style={{ background: '#B9CCE6' }} />
                        Appropriated
                    </span>
                    <span>
                        <i style={{ background: '#1B365D' }} />
                        Disbursed
                    </span>
                </div>
            </div>
            <div className="pm-side">
                <div className="pm-card">
                    <h3>By funding source</h3>
                    <GroupBars groups={groupBy(rows, 'fund')} />
                </div>
                <div className="pm-card">
                    <h3>Largest implementing offices</h3>
                    {groupBy(rows, 'office')
                        .slice(0, 7)
                        .map((g) => (
                            <div className="pm-off" key={g.name}>
                                <span>
                                    <strong>{g.name}</strong> <em>· {g.count} PPAs</em>
                                </span>
                                <span>{peso(g.appropriation)}</span>
                            </div>
                        ))}
                </div>
            </div>
        </div>
    );
}

export function YearCards({ data, year, onPick }) {
    return (
        <div className="pm-years">
            {['2026', '2025'].map((y) => {
                const rows = data.filter((row) => String(row.year) === y);
                const appropriated = total(rows, 'appropriation');
                const disbursed = total(rows, 'disbursement');
                const figures = [
                    ['Appropriated', peso(appropriated)],
                    ['Obligated', peso(total(rows, 'obligation'))],
                    ['Disbursed', peso(disbursed)],
                    ['Utilization', percentLabel(percent(disbursed, appropriated))],
                ];
                return (
                    <div className={`pm-yc${year === y ? ' cur' : ''}`} key={y}>
                        <div className="h">
                            <b>FY {y}</b>
                            <span>{rows.length} PPAs</span>
                        </div>
                        <dl>
                            {figures.map(([label, value]) => (
                                <div key={label}>
                                    <dt>{label}</dt>
                                    <dd>{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <button type="button" onClick={() => onPick(y)}>
                            View FY {y} projects →
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
