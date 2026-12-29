import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import { Reveal, SplitHeading } from '@/components/motion';
import { RequestLink } from '@/components/links';
import { useRef, useState } from 'react';
import { CategoryTabs, DocumentCard } from '@/components/documents';
import { useSite } from '@/components/SiteProvider';
import { categoriesOf, filterDocuments } from '@/lib/documents';
import { useCarousel } from '@/lib/carousel';

export function Library() {
    const { documents } = useSite();
    const [category, setCategory] = useState('all');
    const categories = categoriesOf(documents);
    const list = filterDocuments(documents, category, '');
    const track = useRef(null);
    const { position, page } = useCarousel(track, '.doc-book', `${category}-${list.length}`);
    return (
        <section className="band" id="library" aria-labelledby="lib-title">
            <div className="wrap">
                <Reveal className="head-row rv">
                    <div>
                        <span className="kicker">Plans and publications</span>
                        <SplitHeading id="lib-title">Find the document you need.</SplitHeading>
                    </div>
                    <Link to="/download-center" className="btn btn-primary">
                        Open the PPDO download center
                        <Icon name="arrowRight" />
                    </Link>
                </Reveal>
                <CategoryTabs
                    className="tabs seg"
                    label="Filter documents"
                    categories={categories}
                    value={category}
                    onChange={setCategory}
                />
                <div
                    className="docs"
                    id="docs"
                    ref={track}
                    key={`${category}-${list.length}`}
                    tabIndex={0}
                    role="region"
                    aria-label="Documents"
                >
                    {list.map((d, i) => (
                        <DocumentCard key={d.key} document={d} index={i} />
                    ))}
                    {!list.length && <p className="none">No documents in this category yet.</p>}
                </div>
                <div className="doc-foot">
                    <p className="note">
                        <Icon name="info" />
                        <span>
                            Can’t find a document? Check the{' '}
                            <Link to="/download-center">PPDO download center</Link> or{' '}
                            <RequestLink request="document">send a data request</RequestLink>.
                        </span>
                    </p>
                    <nav className="doc-pager" aria-label="Document pages">
                        <button
                            type="button"
                            className="icon-btn"
                            onClick={() => page(-1)}
                            disabled={!position.canGoBack}
                            aria-label="Previous documents"
                        >
                            <Icon name="previous" />
                        </button>
                        <span aria-live="polite">
                            {list.length > 0 && `${position.first}–${position.last} of ${list.length}`}
                        </span>
                        <button
                            type="button"
                            className="icon-btn"
                            onClick={() => page(1)}
                            disabled={!position.canGoOn}
                            aria-label="Next documents"
                        >
                            <Icon name="next" />
                        </button>
                    </nav>
                </div>
            </div>
        </section>
    );
}
