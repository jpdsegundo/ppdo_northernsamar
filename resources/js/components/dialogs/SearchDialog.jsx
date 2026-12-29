import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useSite } from '@/components/SiteProvider';
import { Icon } from '@/components/Icon';
import { isExternal, safeHref } from '@/lib/text';
import { shortCategory } from '@/lib/documents';
import { Dialog } from './Dialog';

const PAGES = [
    ['About PPDO', '/#about', 'Who we are and what we do'],
    ['Provincial Profile', '/provincial-profile', 'Northern Samar at a glance'],
    ['Services', '/#services', 'Maps, plans, statistics and assistance'],
    ['Project monitoring', '/project-monitoring', 'Where provincial projects stand'],
    ['Province in numbers', '/#data', 'Population, municipalities, barangays, land area'],
    ['CBMS data portal', '/cbms-portal', 'Household population, literacy, PhilSys, poverty'],
    ['Northern Samar MPI', '/mpi-dashboard', 'Multidimensional poverty dashboard'],
    ['Municipality map', '/#map', 'All 24 towns on an interactive map'],
    ['Interactive maps', '/land-use-map', 'Land use, hazard and environmental maps'],
    ['Development agenda', '/development-agenda', 'Nortehanon 2040 goals and strategies'],
    ['Development plans', '/development-plans', 'Northern Samar plan library'],
    ['Plans and publications', '/#library', 'Documents and forms'],
    ['PPDO download center', '/download-center', 'All plans, statistics, maps and forms'],
    ['Updates', '/#updates', 'News and activities'],
    ['Contact us', '/#contact', 'Send a request to PPDO'],
].map(([title, href, note]) => ({ title, href, note }));

export function searchIndex(site) {
    return [
        ...PAGES,
        ...site.towns.map((town) => ({ title: town, href: '/#map', note: 'Municipality', town })),
        ...site.services.map((s) => ({ title: s.title, href: safeHref(s.link), note: 'Service' })),
        ...site.documents.map((d) => ({
            title: d.title,
            href: '/#library',
            note: shortCategory(d.category),
        })),
        ...site.news.map((n) => ({ title: n.title, href: '/#updates', note: 'Update' })),
    ];
}

export function searchFor(index, query) {
    const term = query.trim().toLowerCase();
    return index
        .filter((x) => !term || x.title.toLowerCase().includes(term) || x.note.toLowerCase().includes(term))
        .slice(0, 8);
}

function SearchBox({ onClose }) {
    const site = useSite();
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const index = useMemo(() => searchIndex(site), [site]);
    const results = searchFor(index, query);
    const go = (item) => {
        onClose();
        if (isExternal(item.href)) window.open(item.href, '_blank', 'noopener');
        else navigate(item.href, { state: item.town ? { town: item.town } : null });
    };
    return (
        <div className="box glass">
            <form
                className="q"
                role="search"
                onSubmit={(event) => {
                    event.preventDefault();
                    if (results[0]) go(results[0]);
                }}
            >
                <Icon name="search" />
                <label className="sr" htmlFor="sq">
                    Search
                </label>
                <input
                    id="sq"
                    placeholder="Search pages, towns and documents"
                    autoComplete="off"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search">
                    <Icon name="close" />
                </button>
            </form>
            <ul className="results" id="results">
                {results.map((item, i) => (
                    <li key={`${item.title}-${item.note}-${i}`}>
                        <a
                            href={item.href}
                            onClick={(event) => {
                                event.preventDefault();
                                go(item);
                            }}
                        >
                            {item.title}
                            <small>{item.note}</small>
                        </a>
                    </li>
                ))}
                {!results.length && (
                    <li className="none">
                        No match for “{query}”. Try a town name like Catarman or a topic like plans.
                    </li>
                )}
            </ul>
        </div>
    );
}

export function SearchDialog({ open, onClose }) {
    return (
        <Dialog
            id="search"
            className="search"
            open={open}
            onClose={onClose}
            label="Search"
            initialFocus="#sq"
        >
            <SearchBox onClose={onClose} />
        </Dialog>
    );
}
