/* Planning horizon timeline, plan cascade and priority matrix of the Development Plans page. */
import { Reveal } from '@/components/motion';
import { comparePlans, period, planStatus } from '@/lib/plans';
import { pad2 } from '@/lib/text';

export function PlanHorizon({ data, year, onOpen }) {
    const { plans, sectors, upcoming = [] } = data;
    const all = [...plans, ...upcoming];
    const first = Math.min(...all.map((p) => p.start));
    const last = Math.max(...all.map((p) => p.end));
    const span = last - first + 1;
    const at = (y) => ((y - first) / span) * 100;
    const years = Array.from({ length: span }, (_, i) => first + i);
    const place = ({ start, end }) => ({
        left: `${at(start)}%`,
        width: `calc(${((end - start + 1) / span) * 100}% - 3px)`,
    });

    const grid = years.map((y) => <i className="pl-hz-grid" key={`g${y}`} style={{ left: `${at(y)}%` }} />);
    const bar = (plan, label) => (
        <button
            type="button"
            key={plan.id}
            className={`pl-hz-bar s-${planStatus(plan, year).key}`}
            style={place(plan)}
            onClick={() => onOpen(plan.id)}
            aria-label={`${plan.title}, ${period(plan)}`}
        >
            {label}
        </button>
    );

    return (
        <Reveal className="pl-hz pl-rv" id="plHz">
            <div className="pl-hz-row pl-hz-axis">
                <span />
                <div className="pl-hz-track">
                    {grid}
                    {years.map((y) => (
                        <span
                            className={`pl-hz-yr${y === year ? ' now' : ''}`}
                            key={y}
                            style={{ left: `${at(y + 0.5)}%` }}
                        >
                            {(y - first) % 2 === 0 || y === year ? y : ''}
                        </span>
                    ))}
                </div>
            </div>
            <div className="pl-hz-body">
                {sectors
                    .filter((s) => s.key !== 'reference')
                    .map((sector) => {
                        const rows = plans
                            .filter((p) => p.sector === sector.key)
                            .sort((a, b) => a.start - b.start);
                        const planned = sector.key === 'framework' ? upcoming : [];
                        if (!rows.length && !planned.length) return null;
                        return [
                            <div className="pl-hz-row pl-hz-grp" key={sector.key}>
                                <span>{sector.label}</span>
                            </div>,
                            sector.key === 'investment' ? (
                                <div className="pl-hz-row" data-tone={sector.key} key="aip">
                                    <span className="pl-hz-lab">
                                        <b>AIP</b>
                                        <span>Annual Investment Programs</span>
                                    </span>
                                    <div className="pl-hz-track">
                                        {grid}
                                        {rows.map((p) => bar(p, `'${String(p.start).slice(2)}`))}
                                    </div>
                                </div>
                            ) : (
                                rows.map((p) => (
                                    <div className="pl-hz-row" data-tone={sector.key} key={p.id}>
                                        <button
                                            type="button"
                                            className="pl-hz-lab"
                                            onClick={() => onOpen(p.id)}
                                        >
                                            <b>{p.short}</b>
                                            <span>{p.title}</span>
                                        </button>
                                        <div className="pl-hz-track">
                                            {grid}
                                            {bar(p, period(p))}
                                        </div>
                                    </div>
                                ))
                            ),
                            planned.map((u) => (
                                <div className="pl-hz-row" key={u.short}>
                                    <span className="pl-hz-lab">
                                        <b>{u.short}</b>
                                        <span>{u.title}</span>
                                    </span>
                                    <div className="pl-hz-track">
                                        {grid}
                                        <span className="pl-hz-bar s-form" style={place(u)}>
                                            {`${u.start}–${u.end} · ${u.note}`}
                                        </span>
                                    </div>
                                </div>
                            )),
                        ];
                    })}
                {year >= first && year <= last && (
                    <span
                        className="pl-hz-now"
                        aria-hidden="true"
                        style={{ left: `calc(var(--lab) + (100% - var(--lab)) * ${at(year + 0.5) / 100})` }}
                    >
                        <b>{year}</b>
                    </span>
                )}
            </div>
        </Reveal>
    );
}

function PlanChips({ plans, onOpen }) {
    return plans.map((p) => (
        <button
            type="button"
            className="pl-chip"
            data-tone={p.sector}
            key={p.id}
            onClick={() => onOpen(p.id)}
        >
            <i />
            {p.short}
            {p.sector === 'investment' && ` ${p.start}`}
        </button>
    ));
}

export function PlanFlow({ data, onOpen }) {
    const { plans, sectors, upcoming = [] } = data;
    const framework = plans.filter((p) => p.sector === 'framework');
    const sectoral = plans
        .filter((p) => !['framework', 'investment', 'reference'].includes(p.sector))
        .sort(comparePlans('horizon', sectors));
    const programs = plans.filter((p) => p.sector === 'investment').sort((a, b) => a.start - b.start);
    const steps = [
        {
            level: 'Vision',
            big: '2040',
            title: 'Nortehanon 2040',
            text: 'Marig-on, Mainuswagon, Malipayon: a resilient, progressive and radiant Northern Samar. Every plan traces back to this shared vision.',
            motto: ['Marig-on · resilient', 'Mainuswagon · progressive', 'Malipayon · radiant'],
        },
        {
            level: 'Direction',
            big: '10 years',
            title: 'Development & physical framework',
            text: 'The PDPFP turns the vision into development and spatial strategies and guides the land use plans of the 24 municipalities.',
            chips: (
                <>
                    <PlanChips plans={framework} onOpen={onOpen} />
                    {upcoming.map((u) => (
                        <span className="pl-chip" data-tone="investment" key={u.short}>
                            <i />
                            {`${u.short} ${u.start}–${u.end} · ${u.note.toLowerCase()}`}
                        </span>
                    ))}
                </>
            ),
        },
        {
            level: 'Detail',
            big: `${sectoral.length} plans`,
            title: 'Sectoral & institutional plans',
            text: 'Thematic plans, many required by national law and agency guidelines, set the targets, programs and resources for each sector.',
            chips: <PlanChips plans={sectoral} onOpen={onOpen} />,
        },
        {
            level: 'Funding',
            big: `${programs.length} AIPs`,
            title: 'Annual Investment Program',
            text: 'Each year, priority programs and projects from all plans are consolidated into the AIP, the basis of the provincial budget.',
            chips: <PlanChips plans={programs} onOpen={onOpen} />,
        },
    ];
    return (
        <Reveal as="ol" className="pl-flow pl-rv" id="plFlow">
            {steps.map((step, i) => (
                <li style={{ '--i': i }} key={step.level}>
                    <span className="lvl">
                        <b>{pad2(i + 1)}</b>
                        {step.level}
                    </span>
                    <span className="big">{step.big}</span>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                    {step.chips && <div className="pl-chips">{step.chips}</div>}
                    {step.motto && (
                        <div className="pl-motto">
                            {step.motto.map((line) => (
                                <span key={line}>{line}</span>
                            ))}
                        </div>
                    )}
                </li>
            ))}
        </Reveal>
    );
}

const LEVELS = ['None', 'Supporting', 'Primary'];

export function PlanMatrix({ data, onOpen }) {
    const { plans, priorities, sectors } = data;
    const rows = plans.filter((p) => p.sector !== 'reference').sort(comparePlans('horizon', sectors));
    const count = (column, level) => rows.filter((p) => p.align[column] === level).length;
    return (
        <Reveal className="pl-matrix pl-rv">
            <div className="pl-scroll">
                <table id="plMatrix">
                    <thead>
                        <tr>
                            <th scope="col">Plan</th>
                            {priorities.map((title) => (
                                <th scope="col" key={title}>
                                    {title}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((p, r) => (
                            <tr data-tone={p.sector} style={{ '--r': r }} key={p.id}>
                                <td className="name">
                                    <button type="button" onClick={() => onOpen(p.id)}>
                                        <b>
                                            {p.short}
                                            {p.sector === 'investment' && ` ${String(p.start).slice(2)}`}
                                        </b>
                                        <span>{p.title}</span>
                                    </button>
                                </td>
                                {p.align.map((level, i) => (
                                    <td key={priorities[i]}>
                                        <i
                                            className={`mk m${level}`}
                                            title={level ? LEVELS[level] : undefined}
                                        />
                                        <span className="sr-only">{LEVELS[level]}</span>
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td>Plans per priority</td>
                            {priorities.map((title, i) => (
                                <td key={title}>
                                    <b>{count(i, 2)}</b> primary · {count(i, 1)} supporting
                                </td>
                            ))}
                        </tr>
                    </tfoot>
                </table>
            </div>
        </Reveal>
    );
}
