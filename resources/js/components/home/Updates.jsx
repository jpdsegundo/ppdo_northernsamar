import { Icon } from '@/components/Icon';
import { Reveal, SplitHeading } from '@/components/motion';
import { useRef } from 'react';
import { FacebookCard, NewsCard, useFacebookPosts } from '@/components/news';
import { useSite } from '@/components/SiteProvider';
import { useCarousel } from '@/lib/carousel';

export function Updates() {
    const { news } = useSite();
    const posts = useFacebookPosts();
    const track = useRef(null);
    const { position, page, scrollable } = useCarousel(track, '.post', posts.length + news.length, 1);
    return (
        <section className="light" id="updates" aria-labelledby="upd-title">
            <div className="wrap">
                <Reveal className="head-row rv">
                    <div>
                        <span className="kicker">Updates</span>
                        <SplitHeading id="upd-title">What’s happening at PPDO.</SplitHeading>
                    </div>
                    {scrollable && (
                        <div className="scroll-ctl" role="group" aria-label="Scroll updates">
                            <button
                                className="icon-btn"
                                type="button"
                                onClick={() => page(-1)}
                                disabled={!position.canGoBack}
                                aria-label="Previous updates"
                            >
                                <Icon name="previous" />
                            </button>
                            <button
                                className="icon-btn"
                                type="button"
                                onClick={() => page(1)}
                                disabled={!position.canGoOn}
                                aria-label="More updates"
                            >
                                <Icon name="next" />
                            </button>
                        </div>
                    )}
                </Reveal>
                <Reveal
                    className="news stagger"
                    id="newsGrid"
                    nodeRef={track}
                    tabIndex={0}
                    role="region"
                    aria-label="Latest updates"
                >
                    {posts.map((p) => (
                        <FacebookCard key={p.link} post={p} />
                    ))}
                    {news.map((n) => (
                        <NewsCard key={n.id} item={n} />
                    ))}
                    {!posts.length && !news.length && <p className="lede">No updates yet.</p>}
                </Reveal>
                {news.some((n) => n.illustrative) && (
                    <p className="note">
                        <Icon name="info" />
                        Cards marked “Topic” are editorial topics, not reports of completed activities.
                    </p>
                )}
            </div>
        </section>
    );
}
