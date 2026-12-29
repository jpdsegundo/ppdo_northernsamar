import { Link } from 'react-router';
import { Reveal, SplitHeading, Parallax } from '@/components/motion';
import { SmartLink } from '@/components/links';
import { ContentIcon } from '@/components/Icon';
import { ArrowBox } from '@/components/ArrowBox';
import { useSite } from '@/components/SiteProvider';

/** Feed the pointer position to the card under it, for the light effect in main.css. */
function trackPointer(event) {
    const card = event.target.closest('a');
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - box.left}px`);
    card.style.setProperty('--my', `${event.clientY - box.top}px`);
}

export function Services() {
    const { services } = useSite();
    // with nothing published there is nothing to show under the heading, so leave the section out
    if (!services?.length) return null;
    return (
        <section className="band" id="services" aria-labelledby="svc-title">
            <Parallax
                className="bgimg"
                style={{ backgroundImage: 'url(/img/photos/belat.webp)' }}
                aria-hidden="true"
            />
            <div className="wrap">
                <Reveal className="head-row rv">
                    <div>
                        <span className="kicker">What we do for you</span>
                        <SplitHeading id="svc-title">Planning help, data and maps in one place.</SplitHeading>
                    </div>
                    <Link to="/#contact" className="btn btn-ghost">
                        Request assistance
                    </Link>
                </Reveal>
                <Reveal className="svc stagger" id="svc" onPointerMove={trackPointer}>
                    {services.map((s) => (
                        <SmartLink
                            key={s.id}
                            href={s.link}
                            className={`glass${s.featured ? ' feature' : ''}`}
                        >
                            <span className="ic">
                                <ContentIcon name={s.icon} />
                            </span>
                            <h3>{s.title}</h3>
                            <p>{s.description}</p>
                            <span className="go">
                                {s.link_label || 'Learn more'}
                                <ArrowBox />
                            </span>
                        </SmartLink>
                    ))}
                </Reveal>
            </div>
        </section>
    );
}
