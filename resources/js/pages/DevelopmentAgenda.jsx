import { Link } from 'react-router';
import { Reveal } from '@/components/motion';
import { JumpLink } from '@/components/links';
import { useRef } from 'react';
import { Band, countWord, GOAL_ICONS, HeroTitle, THRUST_MARKS, trackProgress } from '@/components/agenda';
import { PageStatus } from '@/components/PageStatus';
import { scrollToId, useBodyClass, useJson, useScrollFrame } from '@/lib/hooks';
import { pad2 } from '@/lib/text';

/* Every figure and label comes from data/agenda/framework.json (the Provincial Development Framework). */
export default function DevelopmentAgenda() {
    const { data: d, error } = useJson('/data/agenda/framework.json');
    const view = useRef(null);
    const bar = useRef(null);
    useBodyClass('da-on');
    useScrollFrame(() => trackProgress(view.current, bar.current));
    if (!d) return <PageStatus error={error} what="The framework" />;
    const start = [
        ['dv-s1', 'Vision alignment', `${d.visions.length} levels`],
        ['dv-s2', 'Societal goals 2040', `${d.goals.length} goals`],
        ['dv-s3', 'Development outcomes', `${d.outcomes.length} outcomes`],
        ['dv-s4', 'Development thrust', d.thrust.name],
        ['dv-s5', 'Main strategies', `${d.strategies.length} strategies`],
        ['dv-s6', 'Mechanism', `${d.clusters.length} clusters`],
    ];
    return (
        <div id="agenda-view" className="dv" role="main" ref={view}>
            <div className="dv-prog" aria-hidden="true" ref={bar}>
                <i />
            </div>
            <section className="dv-band dv-ink dv-hero in" aria-labelledby="da-title">
                <div className="dv-wrap">
                    <nav className="dv-crumbs" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <span aria-hidden="true">/</span>
                        <Link to="/#agenda">Development agenda</Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page">Nortehanon 2040</span>
                    </nav>
                    <p className="dv-eyebrow">Development Agenda · Nortehanon 2040</p>
                    <HeroTitle>
                        From one vision <em>to four clusters.</em>
                    </HeroTitle>
                    <p className="dv-lede">
                        The Provincial Development Framework links the national, regional and provincial
                        visions to the goals, outcomes, strategies and clusters behind every provincial plan.
                    </p>
                    <div className="dv-ctas">
                        <JumpLink to="dv-s1" className="dv-btn dv-btn-solid">
                            See the framework <span aria-hidden="true">→</span>
                        </JumpLink>
                        <Link to="/download-center" className="dv-btn dv-btn-line">
                            Download the plans
                        </Link>
                    </div>
                    <p className="dv-start-h">Start here</p>
                    <ol className="dv-start">
                        {start.map(([id, title, note], i) => (
                            <li key={id}>
                                <button type="button" onClick={() => scrollToId(id)}>
                                    <i>{pad2(i + 1)}</i>
                                    <span>{title}</span>
                                    <small>{note}</small>
                                    <b aria-hidden="true">→</b>
                                </button>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>
            <Band className="dv-band dv-blue" id="dv-s1" aria-labelledby="dv-h1">
                <div className="dv-wrap">
                    <span className="dv-wm" aria-hidden="true">
                        01
                    </span>
                    <p className="dv-eyebrow">Vision alignment</p>
                    <Reveal as="h2" on="on" threshold={0.15} id="dv-h1" className="dv-display dv-rv">
                        One direction. <em>Three levels of government.</em>
                    </Reveal>
                    <Reveal as="ol" on="on" threshold={0.15} className="dv-tiers dv-anim">
                        {d.visions.map((v) => (
                            <li className={`dv-tier${v.provincial ? ' dv-pr' : ''}`} key={v.level}>
                                <div className="dv-tl">
                                    <span>{v.level}</span>
                                    <b>{v.name}</b>
                                </div>
                                <div className="dv-tv">
                                    <p>
                                        {v.lead && (
                                            <>
                                                <span>{v.lead}:</span>{' '}
                                            </>
                                        )}
                                        {v.statement}
                                    </p>
                                    {v.translation && <small>{v.translation}</small>}
                                    {v.words && (
                                        <div className="dv-words">
                                            {v.words.map((w) => (
                                                <div key={w.word}>
                                                    <b>{w.word}</b>
                                                    <span>{w.meaning}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </li>
                        ))}
                    </Reveal>
                </div>
            </Band>
            <Band className="dv-band dv-white dv-has-art" id="dv-s2" aria-labelledby="dv-h2">
                <img
                    className="dv-art"
                    src="/img/backgrounds/warrior-monument.webp"
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                />
                <div className="dv-wrap">
                    <span className="dv-wm" aria-hidden="true">
                        02
                    </span>
                    <p className="dv-eyebrow">Societal goals 2040</p>
                    <Reveal as="h2" on="on" threshold={0.15} id="dv-h2" className="dv-display dv-rv">
                        Four goals <em>for every Nortehanon.</em>
                    </Reveal>
                    <Reveal as="ol" on="on" threshold={0.15} className="dv-goals dv-anim" id="dvGoals">
                        {d.goals.map((g, i) => (
                            <li className="dv-goal" style={{ '--i': i }} key={g.text}>
                                <span className="n">{pad2(i + 1)}</span>
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                    {GOAL_ICONS[g.icon]}
                                </svg>
                                <p>{g.text}</p>
                            </li>
                        ))}
                    </Reveal>
                </div>
            </Band>
            <Band className="dv-band dv-ink" id="dv-s3" aria-labelledby="dv-h3">
                <div className="dv-wrap">
                    <span className="dv-wm" aria-hidden="true">
                        03
                    </span>
                    <p className="dv-eyebrow">Development outcomes</p>
                    <Reveal as="h2" on="on" threshold={0.15} id="dv-h3" className="dv-display dv-rv">
                        Eight results <em>we are working toward.</em>
                    </Reveal>
                    <Reveal as="ol" on="on" threshold={0.15} className="dv-outs dv-anim">
                        {d.outcomes.map((t, i) => (
                            <li className="dv-out" style={{ '--i': i }} key={t}>
                                <span className="n">{pad2(i + 1)}</span>
                                <p>{t}</p>
                            </li>
                        ))}
                    </Reveal>
                </div>
            </Band>
            <Band className="dv-band dv-orange" id="dv-s4" aria-labelledby="dv-h4">
                <div className="dv-wrap">
                    <span className="dv-wm" aria-hidden="true">
                        04
                    </span>
                    <p className="dv-eyebrow">Development thrust</p>
                    <Reveal as="h2" on="on" threshold={0.15} id="dv-h4" className="dv-display dv-rv">
                        Serbisyong <em>HCO.</em>
                    </Reveal>
                    <Reveal as="ol" on="on" threshold={0.15} className="dv-hco dv-anim">
                        {d.thrust.parts.map((p, i) => {
                            const mark = THRUST_MARKS[p.letter.toUpperCase()];
                            return (
                                <li
                                    className={mark && 'dv-hco-logo'}
                                    data-l={mark && p.letter.toUpperCase()}
                                    style={{ '--i': i, '--c': mark?.color }}
                                    key={p.letter}
                                >
                                    <b>
                                        {mark ? (
                                            <img
                                                src={mark.src}
                                                alt={p.letter}
                                                width={640}
                                                height={640}
                                                loading="lazy"
                                            />
                                        ) : (
                                            p.letter
                                        )}
                                    </b>
                                    <span>{p.text}</span>
                                </li>
                            );
                        })}
                    </Reveal>
                </div>
            </Band>
            <Band className="dv-band dv-pale" id="dv-s5" aria-labelledby="dv-h5">
                <div className="dv-wrap">
                    <span className="dv-wm" aria-hidden="true">
                        05
                    </span>
                    <p className="dv-eyebrow">Main strategies</p>
                    <Reveal as="h2" on="on" threshold={0.15} id="dv-h5" className="dv-display dv-rv">
                        {countWord(d.strategies.length)} strategies. <em>One thrust.</em>
                    </Reveal>
                    <Reveal as="ol" on="on" threshold={0.15} className="dv-strats dv-anim">
                        {d.strategies.map((t, i) => (
                            <li style={{ '--i': i }} key={t}>
                                <span className="n">{pad2(i + 1)}</span>
                                <span>{t}</span>
                            </li>
                        ))}
                    </Reveal>
                </div>
            </Band>
            <Band className="dv-band dv-ink" id="dv-s6" aria-labelledby="dv-h6">
                <div className="dv-wrap">
                    <span className="dv-wm" aria-hidden="true">
                        06
                    </span>
                    <p className="dv-eyebrow">Mechanism</p>
                    <Reveal as="h2" on="on" threshold={0.15} id="dv-h6" className="dv-display dv-rv">
                        Four clusters <em>carry it out.</em>
                    </Reveal>
                    <Reveal as="ol" on="on" threshold={0.15} className="dv-clusters dv-anim">
                        {d.clusters.map((c, i) => (
                            <li className="dv-cl" style={{ '--i': i, '--c': c.color }} key={c.name}>
                                <span className="n">Cluster {pad2(i + 1)}</span>
                                <b>{c.name}</b>
                            </li>
                        ))}
                    </Reveal>
                </div>
            </Band>
            <Band className="dv-band dv-blue dv-close" aria-labelledby="dv-h7">
                <div className="dv-wrap">
                    <p className="dv-eyebrow">Nortehanon 2040</p>
                    <Reveal as="h2" on="on" threshold={0.15} id="dv-h7" className="dv-display dv-rv">
                        Marig-on. Mainuswagon. <em>Malipayon.</em>
                    </Reveal>
                    <p className="dv-lede">
                        Strong, progressive and radiant: the long view guiding every provincial plan.
                    </p>
                    <div className="dv-ctas">
                        <Link to="/download-center" className="dv-btn dv-btn-solid">
                            Open the download center <span aria-hidden="true">→</span>
                        </Link>
                        <Link to="/development-plans" className="dv-btn dv-btn-line">
                            Access Development Plans <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                    <p className="dv-src">Source: {d.source}.</p>
                </div>
            </Band>
        </div>
    );
}
