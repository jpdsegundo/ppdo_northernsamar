import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import { JumpLink } from '@/components/links';
import { useMemo, useState } from 'react';
import { PageStatus } from '@/components/PageStatus';
import {
    Breakdowns,
    BudgetPipeline,
    Highlights,
    ProjectKpis,
    StatusMix,
    YearCards,
} from '@/components/projects/Overview';
import { ProjectList } from '@/components/projects/ProjectList';
import { scrollToId, useJson } from '@/lib/hooks';
import { toProject } from '@/lib/projects';

/* Every figure comes from public/data/projects/ppa-fy2025-2026.json, taken from the PPDO “Print PPA Table” status reports. */
export default function Projects() {
    const { data: raw, error } = useJson('/data/projects/ppa-fy2025-2026.json');
    const data = useMemo(() => (raw ? raw.map(toProject) : null), [raw]);
    const [year, setYear] = useState('2026');
    if (!data) return <PageStatus error={error} what="The project data" />;
    const rows = data.filter((r) => year === 'all' || String(r.year) === year);
    const yearLabel = year === 'all' ? 'FY 2025–2026' : `FY ${year}`;
    return (
        <div id="projects-view" className="pm" role="main">
            <section className="pm-hero" aria-labelledby="pm-title">
                <div className="pm-wrap">
                    <nav className="pm-crumbs pm-in" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <span aria-hidden="true">/</span>
                        <Link to="/#services">Services</Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page">Project monitoring</span>
                    </nav>
                    <div className="pm-top">
                        <div>
                            <span className="pm-eyebrow pm-in" style={{ animationDelay: '.05s' }}>
                                Project monitoring · <span>{yearLabel}</span>
                            </span>
                            <h1
                                id="pm-title"
                                tabIndex={-1}
                                className="pm-in"
                                style={{ animationDelay: '.12s' }}
                            >
                                Where the Province’s <em>projects stand.</em>
                            </h1>
                            <p className="pm-lede pm-in" style={{ animationDelay: '.22s' }}>
                                Every program, project and activity funded under the Special Purpose
                                Appropriations, the 20% Development Fund and the 5% LDRRM Fund, tracked from
                                appropriation to disbursement and grouped by fiscal year.
                            </p>
                        </div>
                        <div className="pm-year pm-in" style={{ animationDelay: '.3s' }}>
                            <label htmlFor="pmYear">Fiscal year</label>
                            <select id="pmYear" value={year} onChange={(e) => setYear(e.target.value)}>
                                <option value="2026">FY 2026</option>
                                <option value="2025">FY 2025</option>
                                <option value="all">All years (2025–2026)</option>
                            </select>
                            <small>{rows.length} programs, projects and activities</small>
                        </div>
                    </div>
                    <ProjectKpis rows={rows} />
                    <div className="pm-ctas pm-in" style={{ animationDelay: '.46s' }}>
                        <JumpLink to="pm-overview" className="pm-btn gold">
                            See the overview
                        </JumpLink>
                        <JumpLink to="pm-list" className="pm-btn line">
                            Browse all projects
                        </JumpLink>
                    </div>
                </div>
            </section>
            <div className="pm-wrap">
                <p className="pm-notice">
                    <Icon name="notice" />
                    <span>
                        <strong>These are budget figures, not completed works.</strong> Utilization is
                        disbursement over appropriation, as in the PPDO status tables. Physical accomplishment
                        is not yet included.
                    </span>
                </p>
                <section className="pm-sec" id="pm-overview" aria-labelledby="pm-h1">
                    <div className="pm-head">
                        <span className="pm-eyebrow">
                            Project overview · <span>{yearLabel}</span>
                        </span>
                        <h2 id="pm-h1">How far the money has moved</h2>
                        <p>
                            Each peso goes through four steps: appropriated by the Sangguniang Panlalawigan,
                            allotted, obligated under a contract or purchase, then disbursed.
                        </p>
                    </div>
                    <BudgetPipeline rows={rows} yearLabel={yearLabel} />
                    <StatusMix rows={rows} />
                    <Highlights rows={rows} />
                </section>
                <section className="pm-sec" aria-labelledby="pm-h2">
                    <div className="pm-head">
                        <span className="pm-eyebrow">Budget breakdown</span>
                        <h2 id="pm-h2">
                            Where the <span>{yearLabel}</span> budget goes
                        </h2>
                    </div>
                    <Breakdowns rows={rows} year={year} />
                </section>
                <section className="pm-sec" aria-labelledby="pm-h3">
                    <div className="pm-head">
                        <span className="pm-eyebrow">Year by year</span>
                        <h2 id="pm-h3">FY 2026 and FY 2025 side by side</h2>
                    </div>
                    <YearCards
                        data={data}
                        year={year}
                        onPick={(y) => {
                            setYear(y);
                            scrollToId('pm-list');
                        }}
                    />
                </section>
                <ProjectList key={year} rows={rows} yearLabel={yearLabel} />
            </div>
            <section className="pm-sw" aria-labelledby="pm-sw-h">
                <div className="pm-wrap pm-sw-grid">
                    <div className="pm-sw-text">
                        <span className="pm-eyebrow">Related system · Project monitoring</span>
                        <h2 id="pm-sw-h">
                            SIWAK: lighting the way for <em>provincial projects.</em>
                        </h2>
                        <p>
                            <strong>SIWAK</strong>, Waray for “torch,” is PPDO’s planning and monitoring
                            system, where the Provincial Project Monitoring Committee tracks project funds,
                            progress and field monitoring.
                        </p>
                        <a
                            className="pm-btn gold"
                            href="https://siwak-ppmc.ppdo-northernsamar.com/Home"
                            target="_blank"
                            rel="noopener"
                        >
                            Visit the SIWAK website <span aria-hidden="true">↗</span>
                        </a>
                    </div>
                    <a
                        className="pm-sw-card"
                        href="https://siwak-ppmc.ppdo-northernsamar.com/Home"
                        target="_blank"
                        rel="noopener"
                        aria-label="Open the SIWAK website"
                    >
                        <span className="pm-sw-over">
                            <img
                                className="pm-sw-logo"
                                src="/img/siwak/logo-white.webp"
                                alt="SIWAK"
                                width={606}
                                height={222}
                                loading="lazy"
                            />
                            <span className="pm-sw-tag">
                                Strengthening the Institution’s planning and monitoring Works through
                                Accessible Key information.
                            </span>
                        </span>
                    </a>
                </div>
            </section>
            <div className="pm-wrap">
                <section className="pm-notes" aria-labelledby="pm-h5">
                    <h2 id="pm-h5">Where these figures come from</h2>
                    <p>
                        PPDO “Print PPA Table” status reports covering 362 PPAs (216 for FY 2025, 146 for FY
                        2026), grouped by cluster (FY 2025) or sector (FY 2026) as printed. Utilization is
                        disbursement ÷ appropriation, and status is derived from the figures.
                    </p>
                </section>
            </div>
        </div>
    );
}
