import { Link } from 'react-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { EmbedFrame } from '@/components/EmbedFrame';
import { useMeasure } from '@/lib/hooks';
import { fitHero } from '@/lib/fit-hero';

const DASHBOARDS = [
    {
        id: 'cbms',
        path: '/cbms-portal',
        src: '/embed/cbms',
        label: 'CBMS Data Portal',
        title: 'Northern Samar CBMS Dashboard',
        minHeight: 400,
    },
    {
        id: 'mpi',
        path: '/mpi-dashboard',
        src: '/embed/mpi',
        label: 'Northern Samar MPI',
        title: 'Northern Samar Provincial MPI Dashboard',
        minHeight: 600,
    },
];

export default function Dashboards() {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const current = DASHBOARDS.find((x) => x.path === pathname) || DASHBOARDS[0];
    // a dashboard loads the first time its tab is opened and then stays loaded
    const [opened, setOpened] = useState(() => new Set([current.path]));
    useEffect(() => setOpened((seen) => new Set(seen).add(current.path)), [current.path]);
    const row = useRef(null);
    const fit = useCallback(() => fitHero(row.current), []);
    useMeasure(fit);
    return (
        <div id="cbms-view" role="main">
            <section className="cv-hero" aria-labelledby="cv-title">
                <div className="wrap">
                    <nav className="crumbs" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <span aria-hidden="true">/</span>
                        <Link to="/#data">Province in numbers</Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page">Provincial CBMS data</span>
                    </nav>
                    <span className="kicker">Provincial CBMS data</span>
                    <div className="cv-titlerow" ref={row}>
                        <img
                            className="cv-logo"
                            src="/img/brand/cbms-logo.webp"
                            alt="Community-Based Monitoring System (CBMS) logo"
                            width={320}
                            height={320}
                        />
                        <h1 id="cv-title" tabIndex={-1}>
                            Community-Based Monitoring System data for Northern Samar.
                        </h1>
                        <p className="lede">
                            The community-based monitoring system (CBMS) is a technology-based framework that
                            collects and generates household-level, disaggregated data to support
                            evidence-based planning and poverty targeting at the local level. It is
                            institutionalized under Republic Act No. 11315, which mandates its nationwide
                            implementation under the supervision of the Philippine Statistics Authority. CBMS
                            provides detailed information on demographics, employment, education, health,
                            housing, and other socio-economic indicators, ensuring that local government units
                            have reliable evidence for decision-making and program design.
                        </p>
                    </div>
                </div>
            </section>
            <div className="cv-tabs">
                <div className="wrap" role="tablist" aria-label="Choose a dashboard">
                    <span className="lbl">Choose a Dashboard:</span>
                    {DASHBOARDS.map((x) => (
                        <button
                            type="button"
                            key={x.path}
                            className="cv-tab"
                            role="tab"
                            id={`tab-${x.id}`}
                            aria-controls={`cv-${x.id}`}
                            aria-selected={x === current}
                            onClick={() => navigate(x.path, { replace: true, preventScrollReset: true })}
                        >
                            {x.label}
                        </button>
                    ))}
                </div>
            </div>
            <section className="cv-body cv-body-inpage" aria-label="Dashboard">
                <div className="wrap">
                    {DASHBOARDS.filter((x) => opened.has(x.path)).map((x) => (
                        <div
                            className="cv-frame cv-inpage"
                            id={`cv-${x.id}`}
                            key={x.path}
                            role="tabpanel"
                            aria-labelledby={`tab-${x.id}`}
                            hidden={x !== current}
                        >
                            <EmbedFrame
                                id={`${x.id}-iframe`}
                                src={x.src}
                                title={x.title}
                                minHeight={x.minHeight}
                            />
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
