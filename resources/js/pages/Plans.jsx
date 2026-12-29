import { Link } from 'react-router';
import { Reveal, CountUp } from '@/components/motion';
import { JumpLink, RequestLink } from '@/components/links';
import { useState } from 'react';
import { PageStatus } from '@/components/PageStatus';
import { PlanCover } from '@/components/plans/PlanCover';
import { PlanDrawer } from '@/components/plans/PlanDrawer';
import { PlanFlow, PlanHorizon, PlanMatrix } from '@/components/plans/charts';
import { PlanLibrary } from '@/components/plans/PlanLibrary';
import { useSite } from '@/components/SiteProvider';
import { useJson } from '@/lib/hooks';
import { period, planStatus } from '@/lib/plans';
import { currentYear } from '@/lib/text';

const FEATURED = ['pdpfp-2018-2027', 'lccap-2023-2027', 'pafmp-2024-2030', 'lrndp-2025-2030'];

/* Plan data lives in public/data/plans/plans.json (fields: public/data/plans/README.md). */
export default function Plans() {
    const { settings } = useSite();
    const { data, error } = useJson('/data/plans/plans.json');
    const [openId, setOpenId] = useState(null);
    const [visible, setVisible] = useState([]);
    if (!data) return <PageStatus error={error} what="The plan library" />;
    const { plans } = data;
    const year = currentYear();
    const open = setOpenId;
    const live = plans.filter((p) => planStatus(p, year).key === 'live').length;
    const span = `${Math.min(...plans.map((p) => p.start))}–${Math.max(...plans.map((p) => p.end))}`;
    const kpis = [
        [plans.length, 'documents'],
        [plans.reduce((n, p) => n + p.pages, 0), 'pages'],
        [live, 'plans in effect'],
        [span, 'plan periods'],
    ];
    return (
        <div id="plans-view" className="pl pl-go" role="main">
            <section className="pl-hero" id="pl-top">
                <div className="pl-wrap pl-hero-grid">
                    <div className="pl-hero-copy">
                        <nav className="pl-crumbs" aria-label="Breadcrumb">
                            <Link to="/">Home</Link>
                            <span aria-hidden="true">/</span>
                            <Link to="/#library">Library</Link>
                            <span aria-hidden="true">/</span>
                            <span>Development Plans</span>
                        </nav>
                        <p className="pl-eyebrow">Northern Samar Development Plans</p>
                        <h1 tabIndex={-1}>
                            A centralized platform for every <em>provincial plan.</em>
                        </h1>
                        <p className="pl-lede">
                            Framework, investment, sectoral and institutional plans of the Province of
                            Northern Samar, in one library for planners, partners and every Nortehanon.
                        </p>
                        <div className="pl-ctas">
                            <JumpLink to="pl-library" className="pl-btn gold">
                                Browse the library <span aria-hidden="true">↓</span>
                            </JumpLink>
                            <JumpLink to="pl-horizon" className="pl-btn line">
                                See the planning horizon
                            </JumpLink>
                        </div>
                        <div className="pl-kpis">
                            {kpis.map(([value, label], i) => (
                                <div style={{ '--k': i }} key={label}>
                                    <b>
                                        {typeof value === 'number' ? (
                                            <CountUp value={value} duration={1300} />
                                        ) : (
                                            value
                                        )}
                                    </b>
                                    <span>{label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="pl-specs" role="group" aria-label="Featured plans">
                        {FEATURED.map((id) => plans.find((p) => p.id === id))
                            .filter(Boolean)
                            .map((p, i) => (
                                <button
                                    type="button"
                                    className="pl-spec"
                                    style={{ '--s': i }}
                                    key={p.id}
                                    onClick={() => open(p.id)}
                                    aria-label={`${p.title}, ${period(p)}`}
                                >
                                    <PlanCover plan={p} lazy={false} />
                                    <span className="pl-spec-tag">
                                        <b>{p.short}</b>
                                        {period(p)}
                                    </span>
                                </button>
                            ))}
                    </div>
                </div>
            </section>
            <section className="pl-sec" id="pl-library" aria-labelledby="pl-h1">
                <div className="pl-wrap">
                    <Reveal className="pl-head pl-rv">
                        <span className="pl-eyebrow">Plan library</span>
                        <h2 id="pl-h1">Every plan, in one place.</h2>
                        <p>
                            Filter by collection, search by title or topic, and open any plan for its summary,
                            scope and download.
                        </p>
                    </Reveal>
                    <PlanLibrary data={data} year={year} onOpen={open} onVisible={setVisible} />
                </div>
            </section>
            <section className="pl-sec pl-pale" id="pl-horizon" aria-labelledby="pl-h2">
                <div className="pl-wrap">
                    <Reveal className="pl-head pl-head-row pl-rv">
                        <div>
                            <span className="pl-eyebrow">Planning horizon</span>
                            <h2 id="pl-h2">What is in effect, and what comes next.</h2>
                            <p>Each bar spans a plan’s period. The gold line marks the current year.</p>
                        </div>
                        <div className="pl-key">
                            <span>
                                <i className="sw s-live" />
                                In effect
                            </span>
                            <span>
                                <i className="sw s-next" />
                                Upcoming
                            </span>
                            <span>
                                <i className="sw s-done" />
                                Completed
                            </span>
                            <span>
                                <i className="sw s-form" />
                                In formulation
                            </span>
                        </div>
                    </Reveal>
                    <PlanHorizon data={data} year={year} onOpen={open} />
                </div>
            </section>
            <section className="pl-sec pl-ink" id="pl-system" aria-labelledby="pl-h3">
                <div className="pl-wrap">
                    <Reveal className="pl-head pl-rv">
                        <span className="pl-eyebrow">How the plans connect</span>
                        <h2 id="pl-h3">
                            From a shared vision to a <em>funded project.</em>
                        </h2>
                        <p>
                            Provincial plans cascade: the framework sets direction, sectoral plans detail it,
                            and the investment program funds it each year.
                        </p>
                    </Reveal>
                    <PlanFlow data={data} onOpen={open} />
                </div>
            </section>
            <section className="pl-sec" id="pl-alignment" aria-labelledby="pl-h4">
                <div className="pl-wrap">
                    <Reveal className="pl-head pl-head-row pl-rv">
                        <div>
                            <span className="pl-eyebrow">Alignment</span>
                            <h2 id="pl-h4">Which plans move each priority.</h2>
                            <p>
                                Plans mapped against four development priorities, from each plan’s stated
                                scope.
                            </p>
                        </div>
                        <div className="pl-key">
                            <span>
                                <i className="mk m2" />
                                Primary
                            </span>
                            <span>
                                <i className="mk m1" />
                                Supporting
                            </span>
                        </div>
                    </Reveal>
                    <PlanMatrix data={data} onOpen={open} />
                </div>
            </section>
            <section className="pl-cta" aria-labelledby="pl-h5">
                <div className="pl-wrap pl-cta-grid">
                    <div>
                        <span className="pl-eyebrow">Can’t find a plan?</span>
                        <h2 id="pl-h5">Request a plan, annex or planning dataset.</h2>
                        <p>
                            Older editions, municipal plans, maps and annex tables are available on request
                            from PPDO Northern Samar.
                        </p>
                        <div className="pl-ctas">
                            <Link to="/download-center" className="pl-btn gold">
                                Open the Download Center
                            </Link>
                            <RequestLink request="plan" as="button" className="pl-btn line">
                                Send a request
                            </RequestLink>
                        </div>
                    </div>
                    <Reveal as="ul" className="pl-contact pl-rv">
                        <li>
                            <small>Office</small>
                            <span>{settings.office_address}</span>
                        </li>
                        <li>
                            <small>Phone</small>
                            <span>{settings.contact_phone}</span>
                        </li>
                        <li>
                            <small>Email</small>
                            <span>{settings.contact_email_alt || settings.contact_email}</span>
                        </li>
                    </Reveal>
                </div>
            </section>
            <PlanDrawer
                data={data}
                year={year}
                plan={plans.find((p) => p.id === openId)}
                list={visible.some((p) => p.id === openId) ? visible : plans}
                onOpen={open}
                onClose={() => setOpenId(null)}
            />
        </div>
    );
}
