import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import { RequestLink } from '@/components/links';
import { useState } from 'react';
import { ArrowBox } from '@/components/ArrowBox';
import { CategoryTabs, DocumentCard, DocumentRow } from '@/components/documents';
import { useSite } from '@/components/SiteProvider';
import { categoriesOf, countFiles, filterDocuments, groupTitle } from '@/lib/documents';
import { safeHref } from '@/lib/text';

export default function Downloads() {
    const { documents, orders, settings } = useSite();
    const [category, setCategory] = useState('all');
    const [query, setQuery] = useState('');
    const [view, setView] = useState('grid');
    const categories = categoriesOf(documents);
    const list = filterDocuments(documents, category, query);
    const shown = countFiles(list, orders);
    return (
        <div id="download-center" role="main">
            <section className="dc-hero" aria-labelledby="dc-title">
                <div className="wrap">
                    <nav className="crumbs" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <span aria-hidden="true">/</span>
                        <Link to="/#library">Plans and publications</Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page">Download center</span>
                    </nav>
                    <span className="kicker">PPDO download center</span>
                    <h1 id="dc-title" tabIndex={-1}>
                        Every plan, map and form in one place.
                    </h1>
                    <p className="lede">
                        The full set of documents from Plans and publications. Search by title, filter by
                        type, then open or download what you need.
                    </p>
                    <div className="dc-counts">
                        {[
                            ['total', countFiles(documents, orders), 'documents in total'],
                            ...categories.map((c) => [
                                c,
                                countFiles(
                                    documents.filter((d) => d.category === c),
                                    orders,
                                ),
                                groupTitle(c),
                            ]),
                        ].map(([key, count, label]) => (
                            <div key={key}>
                                <b>{count}</b>
                                <span>{label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
            <section className="light dc-body" aria-label="Documents">
                <div className="wrap">
                    <div className="dc-tools">
                        <div className="dc-search">
                            <label className="sr" htmlFor="dcQ">
                                Search documents
                            </label>
                            <Icon name="search" />
                            <input
                                id="dcQ"
                                type="search"
                                placeholder="Search documents"
                                autoComplete="off"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                        </div>
                        <CategoryTabs
                            className="seg"
                            label="Filter by type"
                            categories={categories}
                            value={category}
                            onChange={setCategory}
                        />
                        <div className="dc-view" role="group" aria-label="View">
                            {[
                                ['grid', 'Grid view'],
                                ['list', 'List view'],
                            ].map(([v, label]) => (
                                <button
                                    type="button"
                                    key={v}
                                    aria-pressed={view === v}
                                    aria-label={label}
                                    title={label}
                                    onClick={() => setView(v)}
                                >
                                    <Icon name={v} />
                                </button>
                            ))}
                        </div>
                    </div>
                    <p className="dc-count" role="status">
                        Showing {shown} {shown === 1 ? 'document' : 'documents'}
                        {query.trim() && ` matching “${query.trim()}”`}
                    </p>
                    <div>
                        {categoriesOf(list).map((c) => {
                            const rows = list.filter((d) => d.category === c);
                            return (
                                <div className="dc-group" key={c}>
                                    <h2>
                                        {groupTitle(c)} <small>{countFiles(rows, orders)}</small>
                                    </h2>
                                    {view === 'grid' ? (
                                        <div className="dc-grid">
                                            {rows.map((d, i) => (
                                                <DocumentCard key={d.key} document={d} index={i} />
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="dc-list">
                                            {rows.map((d) => (
                                                <DocumentRow key={d.key} document={d} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        {!list.length && (
                            <p className="dc-empty">
                                No documents match. Try another word, or{' '}
                                <RequestLink request="document">send a data request</RequestLink>.
                            </p>
                        )}
                    </div>
                    <p className="note">
                        <Icon name="info" />
                        <span>
                            Documents marked “Sample record” are placeholders until the portal library is
                            filled in. Until then, each one opens the PPDO shared folder.
                        </span>
                    </p>
                    <div className="dc-help">
                        <RequestLink request="document">
                            <h3>Can’t find a document?</h3>
                            <p>Send a data request and PPDO staff will reply with a reference number.</p>
                            <span className="lnk">
                                Send a data request
                                <span className="sq">
                                    <Icon name="chevron" />
                                </span>
                            </span>
                        </RequestLink>
                        <a
                            className="dl-link"
                            href={safeHref(settings.downloads_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <h3>Browse the shared folder</h3>
                            <p>
                                Open the complete PPDO folder, including older editions and supporting files.
                            </p>
                            <span className="lnk">
                                Open the shared folder
                                <ArrowBox />
                            </span>
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
}
