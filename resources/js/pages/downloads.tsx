import { Head } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Footer } from '@/components/site/footer';
import { Header } from '@/components/site/header';
import { Icon } from '@/components/site/icon';
import { ScrollExtras } from '@/components/site/scroll-extras';
import {
    DOC_ICON,
    DOC_TAB,
    externalProps,
    formatSize,
    safeHref,
} from '@/components/site/utils';
import { useSiteMotion } from '@/hooks/use-site-motion';
import type { SiteResource, SiteSettings } from '@/types/site';

type Sort = 'category' | 'newest' | 'az';

const SORTS: [Sort, string][] = [
    ['category', 'By category'],
    ['newest', 'Newest first'],
    ['az', 'Title, A to Z'],
];

const label = (c: string) => DOC_TAB[c] ?? c;

/** Read the starting filters from the address, so a filtered view can be shared. */
function initialState(categories: string[]) {
    const p =
        typeof window === 'undefined'
            ? new URLSearchParams()
            : new URLSearchParams(window.location.search);
    const cat = p.get('category') ?? 'all';
    const sort = p.get('sort') as Sort | null;

    return {
        q: p.get('q') ?? '',
        cat: categories.includes(cat) ? cat : 'all',
        sort: SORTS.some(([s]) => s === sort) ? (sort as Sort) : 'category',
    };
}

/** Wrap the parts of `text` that match the search in <mark>. */
function highlight(text: string, q: string): ReactNode {
    const needle = q.trim();
    if (!needle) {
        return text;
    }
    const esc = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return text
        .split(new RegExp(`(${esc})`, 'ig'))
        .map((part, i) =>
            part.toLowerCase() === needle.toLowerCase() ? (
                <mark key={i}>{part}</mark>
            ) : (
                part
            ),
        );
}

function DocRow({
    d,
    q,
    grouped,
}: {
    d: SiteResource;
    q: string;
    /** Under a category heading the category tag would only repeat it. */
    grouped: boolean;
}) {
    const ext = d.file?.name.split('.').pop()?.toUpperCase() ?? '';
    const format = d.file
        ? [ext, formatSize(d.file.size)].filter(Boolean).join(' · ')
        : d.url
          ? 'Online link'
          : '';

    return (
        <li className="dc-row">
            <span className="ic" aria-hidden="true">
                <Icon name={DOC_ICON[d.category] ?? 'doc'} />
            </span>
            <div className="txt">
                <h3>{highlight(d.title, q)}</h3>
                {d.description ? <p>{highlight(d.description, q)}</p> : null}
                <div className="meta">
                    {grouped ? null : (
                        <span className="t">{label(d.category)}</span>
                    )}
                    {d.status ? (
                        <span className={'t' + (d.highlight ? ' hl' : '')}>
                            {d.status}
                        </span>
                    ) : null}
                    {format ? <span className="fmt">{format}</span> : null}
                    {d.downloads > 0 ? (
                        <span className="fmt">
                            {d.downloads.toLocaleString('en-PH')}{' '}
                            {d.downloads === 1 ? 'download' : 'downloads'}
                        </span>
                    ) : null}
                </div>
            </div>
            {d.url ? (
                <a
                    className="btn btn-primary dc-get"
                    href={safeHref(d.url)}
                    {...(d.file ? {} : externalProps(d.url))}
                    aria-label={`${d.file ? 'Download' : 'Open'} ${d.title}${d.file ? '' : ' (opens in a new tab)'}`}
                >
                    {d.file ? 'Download' : 'Open'}
                    <Icon name={d.file ? 'download' : 'arrow'} stroke={2} />
                </a>
            ) : (
                <span className="dc-soon">Coming soon</span>
            )}
        </li>
    );
}

export default function Downloads({
    settings,
    resources,
}: {
    settings: SiteSettings;
    resources: SiteResource[];
}) {
    useSiteMotion();

    // Same category order as the "Plans and publications" tabs on the home page.
    const categories = useMemo(
        () => [...new Set(resources.map((r) => r.category))],
        [resources],
    );
    const [{ q, cat, sort }, setState] = useState(() =>
        initialState(categories),
    );
    const searchRef = useRef<HTMLInputElement>(null);
    const set = (patch: Partial<{ q: string; cat: string; sort: Sort }>) =>
        setState((s) => ({ ...s, ...patch }));

    // Keep the address in step with the filters (without adding history entries).
    useEffect(() => {
        const p = new URLSearchParams();
        if (q.trim()) p.set('q', q.trim());
        if (cat !== 'all') p.set('category', cat);
        if (sort !== 'category') p.set('sort', sort);
        const qs = p.toString();
        window.history.replaceState(
            window.history.state,
            '',
            `${window.location.pathname}${qs ? `?${qs}` : ''}`,
        );
    }, [q, cat, sort]);

    const needle = q.trim().toLowerCase();
    const matches = useMemo(
        () =>
            resources.filter(
                (d) =>
                    !needle ||
                    [
                        d.title,
                        d.description,
                        d.status,
                        d.category,
                        label(d.category),
                    ]
                        .join(' ')
                        .toLowerCase()
                        .includes(needle),
            ),
        [resources, needle],
    );
    const counts = useMemo(() => {
        const c: Record<string, number> = {};
        matches.forEach((d) => (c[d.category] = (c[d.category] ?? 0) + 1));
        return c;
    }, [matches]);

    const shown = useMemo(() => {
        const list = matches.filter((d) => cat === 'all' || d.category === cat);
        return sort === 'az'
            ? [...list].sort((a, b) => a.title.localeCompare(b.title))
            : list;
    }, [matches, cat, sort]);

    const groups: [string | null, SiteResource[]][] =
        sort === 'category'
            ? categories
                  .map((c): [string, SiteResource[]] => [
                      c,
                      shown.filter((d) => d.category === c),
                  ])
                  .filter(([, list]) => list.length > 0)
            : [[null, shown]];

    const focusSearch = useCallback(() => {
        searchRef.current?.focus();
        searchRef.current?.scrollIntoView({ block: 'center' });
    }, []);

    // Ctrl/⌘+K and "/" jump to the search box, as on the home page.
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const typing = (e.target as HTMLElement).closest(
                'input,textarea,select',
            );
            if (
                ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') ||
                (e.key === '/' && !typing)
            ) {
                e.preventDefault();
                focusSearch();
            }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [focusSearch]);

    const files = resources.filter((r) => r.file).length;
    const legacy = /^https?:\/\//i.test(settings.downloads_url)
        ? settings.downloads_url
        : '';
    const summary =
        `Showing ${shown.length} of ${resources.length} documents` +
        (cat !== 'all' ? ` in ${label(cat)}` : '') +
        (needle ? ` matching “${q.trim()}”` : '');

    return (
        <>
            <Head title="Download center" />
            <Header onSearch={focusSearch} base="/" current="#library" />
            <main id="top">
                <section className="band dc-hero" aria-labelledby="dc-title">
                    <div
                        className="bgimg"
                        data-par=""
                        style={{ backgroundImage: 'url(/img/capitol.webp)' }}
                        aria-hidden="true"
                    />
                    <div className="wrap">
                        <nav className="crumbs" aria-label="Breadcrumb">
                            <a href="/">Home</a>
                            <span aria-hidden="true">/</span>
                            <a href="/#library">Plans and publications</a>
                            <span aria-hidden="true">/</span>
                            <span aria-current="page">Download center</span>
                        </nav>
                        <span className="kicker">PPDO download center</span>
                        <h1 id="dc-title">
                            Plans, publications, maps and forms.
                        </h1>
                        <p className="lede">
                            Every document the Provincial Planning and
                            Development Office has published, in one place.
                            Search by title or topic, or filter by type.
                        </p>
                        <form
                            className="dc-search glass"
                            role="search"
                            onSubmit={(e) => {
                                e.preventDefault();
                                document
                                    .getElementById('dc-results')
                                    ?.scrollIntoView({ behavior: 'smooth' });
                            }}
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                strokeLinecap="round"
                                aria-hidden="true"
                            >
                                <circle cx={11} cy={11} r={7} />
                                <path d="m20 20-3.5-3.5" />
                            </svg>
                            <label className="sr" htmlFor="dcSearch">
                                Search documents
                            </label>
                            <input
                                ref={searchRef}
                                id="dcSearch"
                                type="search"
                                autoComplete="off"
                                placeholder="Search plans, maps, forms…"
                                value={q}
                                onChange={(e) => set({ q: e.target.value })}
                            />
                            {q ? (
                                <button
                                    type="button"
                                    className="icon-btn"
                                    aria-label="Clear search"
                                    onClick={() => {
                                        set({ q: '' });
                                        searchRef.current?.focus();
                                    }}
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                        strokeLinecap="round"
                                    >
                                        <path d="M6 6l12 12M18 6 6 18" />
                                    </svg>
                                </button>
                            ) : (
                                <kbd aria-hidden="true">/</kbd>
                            )}
                        </form>
                        <ul className="dc-facts">
                            <li>
                                <b>{resources.length}</b> documents
                            </li>
                            <li>
                                <b>{categories.length}</b>{' '}
                                {categories.length === 1
                                    ? 'category'
                                    : 'categories'}
                            </li>
                            {files > 0 ? (
                                <li>
                                    <b>{files}</b> ready to download
                                </li>
                            ) : null}
                        </ul>
                    </div>
                </section>

                <section className="light dc-list" aria-label="Documents">
                    <div className="wrap">
                        <div className="dc-tools">
                            <div
                                className="tabs seg"
                                role="group"
                                aria-label="Filter by category"
                            >
                                {['all', ...categories].map((c) => {
                                    const n =
                                        c === 'all'
                                            ? matches.length
                                            : (counts[c] ?? 0);
                                    return (
                                        <button
                                            key={c}
                                            type="button"
                                            aria-pressed={c === cat}
                                            onClick={() => set({ cat: c })}
                                        >
                                            {c === 'all' ? 'All' : label(c)}
                                            <span className="n">{n}</span>
                                        </button>
                                    );
                                })}
                            </div>
                            <label className="dc-sort">
                                <span>Sort</span>
                                <select
                                    value={sort}
                                    onChange={(e) =>
                                        set({ sort: e.target.value as Sort })
                                    }
                                >
                                    {SORTS.map(([v, t]) => (
                                        <option key={v} value={v}>
                                            {t}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>

                        <p
                            id="dc-results"
                            className="dc-count"
                            aria-live="polite"
                        >
                            {summary}
                        </p>

                        {shown.length ? (
                            groups.map(([name, list]) => (
                                <div
                                    className={
                                        'dc-group' + (name ? '' : ' flat')
                                    }
                                    key={name ?? 'all'}
                                >
                                    {name ? (
                                        <h2>
                                            <Icon
                                                name={DOC_ICON[name] ?? 'doc'}
                                            />
                                            {name}
                                            <span>{list.length}</span>
                                        </h2>
                                    ) : null}
                                    <ul className="dc-rows">
                                        {list.map((d) => (
                                            <DocRow
                                                key={d.id}
                                                d={d}
                                                q={q}
                                                grouped={name !== null}
                                            />
                                        ))}
                                    </ul>
                                </div>
                            ))
                        ) : (
                            <div className="dc-empty">
                                <h2>No documents match.</h2>
                                <p>
                                    Try a shorter word, check the spelling, or
                                    show every category.
                                </p>
                                <button
                                    type="button"
                                    className="btn btn-ghost"
                                    onClick={() => set({ q: '', cat: 'all' })}
                                >
                                    Clear filters
                                </button>
                            </div>
                        )}

                        <div className="dc-help">
                            <div>
                                <h2>Can’t find what you need?</h2>
                                <p>
                                    Ask for datasets, maps or statistical tables
                                    and PPDO staff will reply with a reference
                                    number.
                                    {legacy
                                        ? ' Older files are still on the previous download center.'
                                        : ''}
                                </p>
                            </div>
                            <div className="actions">
                                <a className="btn btn-primary" href="/#contact">
                                    Send a data request
                                </a>
                                {legacy ? (
                                    <a
                                        className="btn btn-ghost"
                                        href={legacy}
                                        target="_blank"
                                        rel="noopener"
                                    >
                                        Previous download center
                                        <Icon name="arrow" stroke={2} />
                                    </a>
                                ) : null}
                            </div>
                        </div>
                    </div>
                </section>
            </main>
            <Footer settings={settings} base="/" />
            <ScrollExtras />
        </>
    );
}
