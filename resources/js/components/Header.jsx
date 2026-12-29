import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Icon } from './Icon';
import { Dialog } from './dialogs/Dialog';
import { useDialogs } from './dialogs/context';

const NAV = [
    {
        label: 'About',
        section: 'about',
        items: [
            ['/#about', 'About PPDO', 'Who we are and what we do'],
            ['/provincial-profile', 'Provincial Profile', 'Northern Samar at a glance'],
        ],
    },
    {
        label: 'Services',
        section: 'services',
        items: [
            ['/#services', 'What We Do For You', 'All PPDO services'],
            ['/project-monitoring', 'Project Monitoring', 'Where provincial projects stand'],
        ],
    },
    {
        label: 'Data',
        section: 'data',
        items: [
            [
                '/#data',
                'Province in numbers',
                'Key figures at a glance',
                [
                    ['/cbms-portal', 'Provincial CBMS Data', 'Household-level CBMS results'],
                    ['/mpi-dashboard', 'Northern Samar MPI', 'Multidimensional poverty dashboard'],
                ],
            ],
        ],
    },
    {
        label: 'Map',
        section: 'map',
        items: [
            ['/land-use-map', 'Land Use Map', 'How land is used across the province'],
            ['/land-use-map?map=hazard', 'Hazard Map', 'Flood, landslide, storm surge, tsunami'],
            [
                '/land-use-map?map=environmental',
                'Environmental Map',
                'Land cover, protected areas, waterways',
            ],
        ],
    },
    {
        label: 'Agenda',
        section: 'agenda',
        items: [['/development-agenda', 'Development Agenda', 'Nortehanon 2040 goals and strategies']],
    },
    {
        label: 'Library',
        section: 'library',
        items: [
            ['/development-plans', 'Development Plans', 'Northern Samar plan library'],
            ['/download-center', 'Download Center', 'All documents in one place'],
        ],
    },
    { label: 'Updates', section: 'updates' },
    { label: 'Contact', section: 'contact' },
];

const MOBILE_LABELS = {
    about: 'About PPDO',
    data: 'Province in numbers',
    map: 'Interactive Maps',
    agenda: 'Development agenda',
    library: 'Plans and publications',
    contact: 'Contact us',
};

/** The landing-page section now in the middle of the screen, or null on other pages. */
function useCurrentSection() {
    const { pathname } = useLocation();
    const [current, setCurrent] = useState(null);
    useEffect(() => {
        setCurrent(null);
        if (pathname !== '/' || !('IntersectionObserver' in window)) return undefined;
        const visible = new Set();
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) =>
                    e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id),
                );
                setCurrent([...visible].pop() ?? null);
            },
            { rootMargin: '-45% 0px -50% 0px' },
        );
        document.querySelectorAll('main section[id]').forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, [pathname]);
    return current;
}

const blur = (event) => event.currentTarget.blur();

function MenuLink({ item: [to, title, note, children] }) {
    const link = (
        <Link to={to} onClick={blur}>
            <b>{title}</b>
            <small>{note}</small>
        </Link>
    );
    if (!children) return link;
    return (
        <div className="nav-sub">
            {link}
            <div className="nav-dd2">
                {children.map((child) => (
                    <MenuLink item={child} key={child[0]} />
                ))}
            </div>
        </div>
    );
}

export function Brand({ large = false }) {
    return (
        <Link className="brand" to="/" aria-label="PPDO Northern Samar, back to top">
            <span className={`mark${large ? ' mark-lg' : ''}`}>
                <img
                    src={large ? '/img/brand/mark-large.webp' : '/img/brand/mark.webp'}
                    alt=""
                    width={large ? 80 : 48}
                    height={large ? 80 : 48}
                />
            </span>
            <span>
                <b>PPDO Northern Samar</b>
                <small>Provincial Planning and Development Office</small>
            </span>
        </Link>
    );
}

export function Header() {
    const { openSearch } = useDialogs();
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const current = useCurrentSection();

    useEffect(() => {
        const update = () => setScrolled(scrollY > 40);
        update();
        addEventListener('scroll', update, { passive: true });
        return () => removeEventListener('scroll', update);
    }, []);

    return (
        <>
            <header className={`top${scrolled ? ' scrolled' : ''}`} id="top">
                <div className="wrap">
                    <div className="bar glass">
                        <Brand />
                        <nav className="nav" aria-label="Main">
                            {NAV.map(({ label, section, items }) => (
                                <div className={`nav-item${items ? ' has-dd' : ''}`} key={section}>
                                    <Link
                                        to={`/#${section}`}
                                        className={current === section ? 'on' : undefined}
                                    >
                                        {label}
                                    </Link>
                                    {items && (
                                        <div className="nav-dd">
                                            {items.map((item) => (
                                                <MenuLink item={item} key={item[0]} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </nav>
                        <div className="tools">
                            <button
                                type="button"
                                className="icon-btn"
                                onClick={openSearch}
                                aria-label="Search the site"
                            >
                                <Icon name="search" />
                            </button>
                            <button
                                type="button"
                                className="icon-btn menu-btn"
                                onClick={() => setMenuOpen(true)}
                                aria-label="Open menu"
                                aria-expanded={menuOpen}
                                aria-controls="sheet"
                            >
                                <Icon name="menu" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>
            <Dialog
                id="sheet"
                className="sheet"
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                label="Menu"
                initialFocus="nav a"
            >
                <div className="scrim" onClick={() => setMenuOpen(false)} />
                <div className="panel glass">
                    <div className="head">
                        <span>Menu</span>
                        <button
                            type="button"
                            className="icon-btn"
                            onClick={() => setMenuOpen(false)}
                            aria-label="Close menu"
                        >
                            <Icon name="close" />
                        </button>
                    </div>
                    <nav aria-label="Mobile">
                        {NAV.map(({ label, section }) => (
                            <Link to={`/#${section}`} key={section} onClick={() => setMenuOpen(false)}>
                                {MOBILE_LABELS[section] || label}
                            </Link>
                        ))}
                    </nav>
                </div>
            </Dialog>
        </>
    );
}
