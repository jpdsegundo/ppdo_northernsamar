import { Link } from 'react-router';
import { RequestLink } from '@/components/links';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useStickyHeights } from '@/lib/hooks';

const MAPS = [
    {
        id: 'land-use',
        panel: 'lum-frame',
        frame: 'lum-iframe',
        label: 'Land Use Map',
        src: '/embed/land-use',
        title: 'Northern Samar Land Use Map',
        lede: 'Explore how land is used across the province’s 24 municipalities. Pan, zoom and switch layers on the interactive map below.',
    },
    {
        id: 'hazard',
        panel: 'haz-map-frame',
        frame: 'haz-iframe',
        label: 'Hazard Map',
        src: '/embed/hazard',
        title: 'Northern Samar Hazard Map',
        warning: true,
    },
    {
        id: 'environmental',
        panel: 'env-frame',
        frame: 'env-iframe',
        label: 'Environmental Map',
        src: '/embed/environmental',
        title: 'Northern Samar Environmental Map',
        lede: 'Explore land cover, protected areas and waterways across the province’s 24 municipalities. Pan, zoom and switch layers on the interactive map below.',
    },
];

/* All three titles share one grid cell, so the map keeps its place when the tab changes. */
function MapTitle({ map, active }) {
    return (
        <div className="lum-state" aria-hidden={!active} data-active={active}>
            {active ? (
                <h1 id="lum-title" tabIndex={-1}>
                    {map.title}
                </h1>
            ) : (
                <h1>{map.title}</h1>
            )}
            {map.lede && (
                <p className="lede" id={active ? 'lum-lede' : undefined}>
                    {map.lede}
                </p>
            )}
            {map.warning && (
                <p className="lum-disc">
                    <strong>Disclaimer:</strong> Hazard susceptibility is indicative and does not replace a
                    site-specific assessment.
                </p>
            )}
        </div>
    );
}

export default function Maps() {
    const [params, setParams] = useSearchParams();
    const current = MAPS.find((m) => m.id === params.get('map')) || MAPS[0];
    const show = (id) =>
        setParams(id === MAPS[0].id ? {} : { map: id }, { replace: true, preventScrollReset: true });
    // a map loads the first time its tab is opened and then stays loaded
    const [opened, setOpened] = useState(() => new Set([current.id]));
    useEffect(() => {
        setOpened((seen) => new Set(seen).add(current.id));
        document.title = `${current.label} · PPDO Northern Samar`;
    }, [current]);
    const tabs = useRef(null);
    const onKeyDown = (event) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!step) return;
        const next = MAPS[(MAPS.indexOf(current) + step + MAPS.length) % MAPS.length];
        show(next.id);
        tabs.current.querySelector(`#map-tab-${next.id}`)?.focus();
    };
    const bar = useRef(null);
    useStickyHeights(bar);
    return (
        <div id="lum-view" role="main">
            <section className="cv-hero lum-hero" aria-labelledby="lum-title">
                <div className="wrap">
                    <nav className="crumbs" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <span aria-hidden="true">/</span>
                        <Link to="/#map">Interactive Maps</Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page">{current.label}</span>
                    </nav>
                    <span className="kicker">Interactive maps</span>
                    <div className="lum-states">
                        {MAPS.map((m) => (
                            <MapTitle key={m.id} map={m} active={m === current} />
                        ))}
                    </div>
                </div>
            </section>
            <div className="lum-bar" id="lumBar" ref={bar}>
                <div className="wrap">
                    <div className="lum-pick">
                        <span className="lum-pick-lbl" id="lumPickLbl">
                            Select a Map:
                        </span>
                        <div
                            className="lum-switch"
                            role="tablist"
                            aria-labelledby="lumPickLbl"
                            ref={tabs}
                            onKeyDown={onKeyDown}
                        >
                            {MAPS.map((m) => (
                                <button
                                    type="button"
                                    className="lum-sw"
                                    role="tab"
                                    key={m.id}
                                    id={`map-tab-${m.id}`}
                                    aria-selected={m === current}
                                    aria-controls={m.panel}
                                    tabIndex={m === current ? 0 : -1}
                                    onClick={() => show(m.id)}
                                >
                                    {m.label}
                                </button>
                            ))}
                        </div>
                        <div className="lum-ask">
                            <span>Unable to find map?</span>
                            <RequestLink request="map" as="button" className="btn btn-ghost">
                                Send a request
                            </RequestLink>
                        </div>
                    </div>
                </div>
            </div>
            <section className="cv-body" aria-label="Interactive map">
                <div className="wrap">
                    {MAPS.filter((m) => opened.has(m.id)).map((m) => (
                        <div
                            className="cv-frame"
                            id={m.panel}
                            key={m.id}
                            role="tabpanel"
                            aria-labelledby={`map-tab-${m.id}`}
                            hidden={m !== current}
                        >
                            <iframe id={m.frame} src={m.src} title={m.title} allow="fullscreen" />
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
