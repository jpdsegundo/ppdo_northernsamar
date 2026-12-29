import { Link } from 'react-router';
import { Reveal, SplitHeading } from '@/components/motion';
import { useId, useState } from 'react';
import { ContentIcon } from '@/components/Icon';
import { useSite } from '@/components/SiteProvider';
import { pad2 } from '@/lib/text';

function PriorityCard({ priority, index }) {
    const [open, setOpen] = useState(false);
    const id = useId();
    const points = priority.points || [];
    return (
        <article className={`pri glass${open ? ' open' : ''}`}>
            <div className="pri-top">
                <span className="num">{pad2(index + 1)}</span>
                <span className="ic">
                    <ContentIcon name={priority.icon} />
                </span>
            </div>
            <h3>{priority.title}</h3>
            <p>{priority.description}</p>
            {points.length > 0 && (
                <>
                    <div className="pri-more" id={id} hidden={!open}>
                        <ul>
                            {points.map((point) => (
                                <li key={point}>{point}</li>
                            ))}
                        </ul>
                    </div>
                    <button
                        type="button"
                        className="pri-toggle"
                        aria-expanded={open}
                        aria-controls={id}
                        onClick={() => setOpen(!open)}
                    >
                        <span>Focus areas</span>
                        <span className="sq">
                            <ContentIcon name="plus" strokeWidth={2.4} />
                        </span>
                    </button>
                </>
            )}
        </article>
    );
}

export function Agenda() {
    const { priorities } = useSite();
    // with nothing published there is nothing to show under the heading, so leave the section out
    if (!priorities?.length) return null;
    return (
        <section className="light" id="agenda" aria-labelledby="agenda-title">
            <div className="wrap">
                <Reveal className="head-row rv">
                    <div>
                        <span className="kicker">Development agenda</span>
                        <SplitHeading id="agenda-title">Four directions toward Nortehanon 2040.</SplitHeading>
                    </div>
                    <Link to="/development-agenda" className="btn btn-ghost">
                        Read the plans
                    </Link>
                </Reveal>
                <Reveal className="agenda stagger" id="agendaGrid">
                    {priorities.map((p, i) => (
                        <PriorityCard key={p.id} priority={p} index={i} />
                    ))}
                </Reveal>
            </div>
        </section>
    );
}
