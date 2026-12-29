import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { Reveal } from '@/components/motion';
import { period, planStatus, searchPlans, SORTS } from '@/lib/plans';
import { number } from '@/lib/text';
import { PlanCover } from './PlanCover';

/** State remembered in this browser. Falls back to plain state when storage is blocked. */
function useRemembered(name, initial, isValid) {
    const key = `ppdo-pl-${name}`;
    const [value, setValue] = useState(() => {
        try {
            const saved = localStorage.getItem(key);
            return saved !== null && isValid(saved) ? saved : initial;
        } catch {
            return initial;
        }
    });
    const save = (next) => {
        setValue(next);
        try {
            localStorage.setItem(key, next);
        } catch {
            /* private browsing: keep it for this visit only */
        }
    };
    return [value, save];
}

function PlanCard({ plan, sector, year, index, onOpen }) {
    const status = planStatus(plan, year);
    return (
        <button
            type="button"
            className="pl-book"
            data-tone={plan.sector}
            style={{ '--d': `${Math.min(index, 12) * 35}ms` }}
            onClick={() => onOpen(plan.id)}
        >
            <span className="pl-cover">
                <PlanCover plan={plan} />
                <span className="pl-badge">{plan.short}</span>
            </span>
            <span className="pl-ln">
                <span className="pl-sct">{sector.label}</span>
                <span className="pl-ttl">{plan.title}</span>
            </span>
            <span className="pl-bmeta">
                <span className="pl-per">{period(plan)}</span>
                <span className="pl-st">
                    <i className={`pl-dot s-${status.key}`} />
                    {status.label}
                </span>
                {plan.pages > 0 && <span className="pl-pg">{number(plan.pages)} pages</span>}
            </span>
        </button>
    );
}

export function PlanLibrary({ data, year, onOpen, onVisible }) {
    const { plans, sectors } = data;
    const [query, setQuery] = useState('');
    const [collection, setCollection] = useRemembered(
        'coll',
        'all',
        (v) => v === 'all' || sectors.some((s) => s.key === v),
    );
    const [sort, setSort] = useRemembered('sort', 'horizon', (v) => v in SORTS);
    const [view, setView] = useRemembered('view', 'grid', (v) => v === 'grid' || v === 'list');
    const search = useRef(null);
    const list = useMemo(
        () => searchPlans(data, { collection, query, sort }),
        [data, collection, query, sort],
    );
    useEffect(() => onVisible(list), [list, onVisible]);

    const count = (key) => (key === 'all' ? plans.length : plans.filter((p) => p.sector === key).length);
    const collections = [{ key: 'all', label: 'All plans' }, ...sectors].filter((s) => count(s.key));
    const label = collection === 'all' ? 'all collections' : sectors.find((s) => s.key === collection).label;

    return (
        <div className="pl-app">
            <Reveal as="aside" className="pl-side pl-rv" aria-label="Collections">
                <div className="pl-side-head">
                    <strong>Collections</strong>
                    <span>{plans.length} plans</span>
                </div>
                <div className="pl-colls" role="group" aria-label="Filter by collection">
                    {collections.map((s) => (
                        <button
                            type="button"
                            className="pl-coll"
                            key={s.key}
                            data-tone={s.key}
                            aria-pressed={s.key === collection}
                            onClick={() => setCollection(s.key)}
                        >
                            <i />
                            {s.label}
                            <span className="n">{count(s.key)}</span>
                        </button>
                    ))}
                </div>
                <div className="pl-legend">
                    <span>
                        <i className="pl-dot s-live" />
                        In effect
                    </span>
                    <span>
                        <i className="pl-dot s-next" />
                        Upcoming
                    </span>
                    <span>
                        <i className="pl-dot s-done" />
                        Completed
                    </span>
                </div>
            </Reveal>
            <Reveal className="pl-main pl-rv" threshold={0.02}>
                <div className="pl-bar">
                    <label className="pl-search">
                        <span className="sr-only">Search plans</span>
                        <Icon name="search" />
                        <input
                            type="search"
                            ref={search}
                            placeholder="Search plans: climate, roads, nutrition…"
                            autoComplete="off"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </label>
                    <label className="pl-sel">
                        <span className="sr-only">Sort plans</span>
                        <select value={sort} onChange={(e) => setSort(e.target.value)}>
                            {Object.entries(SORTS).map(([key, name]) => (
                                <option value={key} key={key}>
                                    Sort: {name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <div className="pl-seg" role="group" aria-label="View">
                        <button
                            type="button"
                            aria-pressed={view === 'grid'}
                            aria-label="Grid view"
                            onClick={() => setView('grid')}
                        >
                            <Icon name="grid" />
                        </button>
                        <button
                            type="button"
                            aria-pressed={view === 'list'}
                            aria-label="List view"
                            onClick={() => setView('list')}
                        >
                            <Icon name="rows" />
                        </button>
                    </div>
                </div>
                <p className="pl-status" aria-live="polite">
                    Showing <b>{list.length}</b> of {plans.length} plans · {label}
                    {query.trim() && ` · matching “${query.trim()}”`}
                </p>
                <div className={`pl-shelf${view === 'list' ? ' list' : ''}`}>
                    {list.map((plan, i) => (
                        <PlanCard
                            key={plan.id}
                            plan={plan}
                            sector={sectors.find((s) => s.key === plan.sector)}
                            year={year}
                            index={i}
                            onOpen={onOpen}
                        />
                    ))}
                    {!list.length && (
                        <p className="pl-empty">
                            No plans match “{query}”. Try another word, or{' '}
                            <button
                                type="button"
                                className="pl-link"
                                onClick={() => {
                                    setQuery('');
                                    search.current.focus();
                                }}
                            >
                                clear the search
                            </button>
                            .
                        </p>
                    )}
                </div>
            </Reveal>
        </div>
    );
}
