import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import { Reveal, CountUp, GrowBar } from '@/components/motion';
import { useSite } from '@/components/SiteProvider';
import { CBMS_2024 } from '@/data/figures';
import { safeHref } from '@/lib/text';
import { DistrictMap, PeopleGrid, PRODUCTION, RateRing, RATES, SECTORS } from '@/components/profile';

/* Figures come from the 2023 Provincial Profile and the PSA releases cited under each block. */
export default function Profile() {
    const { plans, settings } = useSite();
    // the newest reference edition in the plan library is the Provincial Profile
    const edition = plans.filter((p) => p.sector === 'reference').sort((a, b) => b.end - a.end)[0];
    return (
        <div id="profile-view" role="main">
            <section className="pp-hero" aria-labelledby="pp-title">
                <div className="wrap">
                    <nav className="crumbs" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page">Provincial Profile</span>
                    </nav>
                    <div className="pp-center">
                        <span className="pp-eyebrow">Provincial Profile</span>
                        <h1 id="pp-title" tabIndex={-1}>
                            Northern <em>Samar</em>
                        </h1>
                        <p className="pp-sub">The province at a glance.</p>
                        <div className="pp-chips">
                            <span>
                                <b>Est.</b>1965
                            </span>
                            <span>
                                <b>Capital</b>Catarman
                            </span>
                            <span>
                                <b>Region</b>Eastern Visayas
                            </span>
                            <span>
                                <b>Towns</b>24
                            </span>
                            <span>
                                <b>Barangays</b>569
                            </span>
                        </div>
                    </div>
                </div>
            </section>
            <section className="pp-body" aria-label="Provincial Profile 2023">
                <div className="wrap">
                    <Reveal
                        as="article"
                        on="on"
                        threshold={0.15}
                        className="pp-blk pp-white pp-rv"
                        aria-labelledby="pp-h1"
                    >
                        <div className="pp-pop">
                            <div>
                                <span className="pp-tag">
                                    <i>1</i>People
                                </span>
                                <div className="pp-big" id="pp-h1">
                                    <CountUp value={CBMS_2024.population} />
                                </div>
                                <p className="pp-strong">Nortehanons · 2024 CBMS household population</p>
                                <div className="pp-key">
                                    <span>
                                        <b>
                                            <CountUp value={CBMS_2024.households} delay={150} />
                                        </b>{' '}
                                        households
                                    </span>
                                    <span>
                                        <b>
                                            +<CountUp value={0.25} decimals={2} delay={300} />%
                                        </b>{' '}
                                        yearly growth, 2020–2024
                                    </span>
                                </div>
                                <p className="pp-src pp-popsrc">
                                    Source: PSA, 2024 Community-Based Monitoring System (household population
                                    and households, 569 barangays); growth rate from the PSA 2024 Census of
                                    Population; poverty incidence from PSA 2021 Official Poverty Statistics;
                                    2023 Provincial Profile.
                                </p>
                            </div>
                            <div>
                                <PeopleGrid belowLine={26} />
                                <p className="pp-key" style={{ marginTop: '14px' }}>
                                    <span className="pp-note">100 figures · each ≈ 6,300 people.</span>
                                    <span className="pp-navytxt">
                                        Yellow = above the poverty line (74.4%)
                                    </span>
                                    <span className="pp-goldtxt">Red = below the poverty line (25.6%)</span>
                                </p>
                            </div>
                        </div>
                    </Reveal>
                    <Reveal
                        as="article"
                        on="on"
                        threshold={0.15}
                        className="pp-blk pp-rv"
                        aria-labelledby="pp-h2"
                    >
                        <span className="pp-tag">
                            <i>2</i>Key rates
                        </span>
                        <h2 id="pp-h2">Four numbers to know.</h2>
                        <div className="pp-rings">
                            {RATES.map((rate, i) => (
                                <RateRing key={rate.label} {...rate} index={i} />
                            ))}
                        </div>
                        <p className="pp-src">
                            Source: PSA 2025 Full-Year Official Poverty Statistics (released 26 August 2026);
                            PSA 2025 Annual Labor Force Survey; land area from PPDO, 2026; forest land from
                            DENR Region VIII and the 2023 Provincial Profile.
                        </p>
                    </Reveal>
                    <Reveal
                        as="article"
                        on="on"
                        threshold={0.15}
                        className="pp-blk pp-white pp-mapblk pp-rv"
                        aria-labelledby="pp-h3"
                    >
                        <span className="pp-tag">
                            <i>3</i>Map
                        </span>
                        <h2 id="pp-h3">2 districts · 24 towns · 569 barangays.</h2>
                        <div className="pp-mapwrap">
                            <div className="pp-mapcol">
                                <div className="pp-mscroll">
                                    <DistrictMap />
                                </div>
                                <p className="pp-src pp-mapsrc">
                                    Municipal boundaries: PSA and NAMRIA, high-resolution files from
                                    faeldon/philippines-json-maps (PSGC 2026-Q3).
                                </p>
                            </div>
                            <div className="pp-legend">
                                <div className="pp-lg" style={{ '--c': 'var(--sand)' }}>
                                    <h3>
                                        <i />
                                        1st District
                                    </h3>
                                    <p>
                                        <b>14</b>towns · 259 barangays
                                    </p>
                                    <small>
                                        Allen, Biri, Bobon, Capul, Catarman, Lavezares, Lope de Vega,
                                        Mondragon, Rosario, San Antonio, San Isidro, San Jose, San Vicente,
                                        Victoria
                                    </small>
                                </div>
                                <div className="pp-lg" style={{ '--c': 'var(--lagoon)' }}>
                                    <h3>
                                        <i />
                                        2nd District
                                    </h3>
                                    <p>
                                        <b>10</b>towns · 310 barangays
                                    </p>
                                    <small>
                                        Catubig, Gamay, Laoang, Lapinig, Las Navas, Mapanas, Palapag,
                                        Pambujan, San Roque, Silvino Lobos
                                    </small>
                                </div>
                                <p className="pp-cap">
                                    <Icon name="star" />
                                    Capital: Catarman
                                </p>
                            </div>
                        </div>
                    </Reveal>
                    <Reveal
                        as="article"
                        on="on"
                        threshold={0.15}
                        className="pp-blk pp-gold pp-rv"
                        aria-labelledby="pp-h4"
                    >
                        <span className="pp-tag">
                            <i>4</i>Economy
                        </span>
                        <div className="pp-eco">
                            <div>
                                <div className="pp-peso" id="pp-h4">
                                    ₱<CountUp value={49.65} decimals={2} />B
                                </div>{' '}
                                <span className="pp-up">
                                    GDP 2025 · ▲ 4.6% from 2024 · ₱75,918 per person
                                </span>
                                <div className="pp-bars">
                                    {SECTORS.map(([label, share], i) => (
                                        <div className="pp-bar" style={{ '--i': i }} key={label}>
                                            <span>{label}</span>
                                            <span className="t">
                                                <GrowBar to={(share / SECTORS[0][1]) * 100} />
                                            </span>
                                            <b>
                                                <CountUp value={share} decimals={1} delay={i * 150} />%
                                            </b>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="pp-prod">
                                {PRODUCTION.map(({ icon, value, unit, label }, i) => (
                                    <div className="pp-pd" style={{ '--i': i }} key={label}>
                                        {icon}
                                        <div>
                                            <b>
                                                <CountUp value={value} delay={i * 150} />
                                                {unit}
                                            </b>
                                            <span>{label}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <p className="pp-src">
                            Source: PSA 2025 Provincial Product Accounts, released 15 October 2026 (GDP at
                            constant 2018 prices; sector shares from the 2024 accounts); production figures
                            from DA, PCA and BFAR, 2023 Provincial Profile.
                        </p>
                    </Reveal>
                </div>
            </section>
            <section className="pp-vma" aria-labelledby="pp-vma-t">
                <div className="wrap">
                    <Reveal as="header" on="on" threshold={0.15} className="pp-vma-head pp-rv">
                        <span className="pp-eyebrow">Our direction</span>
                        <h2 id="pp-vma-t">
                            Toward a <em>strong, progressive, radiant</em> Northern Samar
                        </h2>
                        <p>
                            Where Northern Samar is headed, how the Provincial Government will get there, and
                            what it is working on in 2023–2025.
                        </p>
                    </Reveal>
                    <Reveal
                        as="article"
                        on="on"
                        threshold={0.15}
                        className="pp-blk pp-vision pp-rv"
                        aria-labelledby="pp-h5"
                    >
                        <span className="pp-tag">Vision</span>
                        <h2 id="pp-h5" className="pp-vlabel">
                            NORTEHANON 2040
                        </h2>
                        <div className="pp-pillars">
                            <div className="pp-pil" style={{ '--i': 0 }}>
                                <span className="pp-pring">
                                    <Icon name="shield" />
                                </span>
                                <b>Marig-on</b>
                                <em>Strong</em>
                                <small>Healthy, sickness-protected and disaster-resilient</small>
                            </div>
                            <div className="pp-pil pp-pil-mid" style={{ '--i': 1 }}>
                                <span className="pp-pring">
                                    <Icon name="growth" />
                                </span>
                                <b>Mainuswagon</b>
                                <em>Progressive</em>
                                <small>A sustainable, globally competitive economy</small>
                            </div>
                            <div className="pp-pil" style={{ '--i': 2 }}>
                                <span className="pp-pring">
                                    <Icon name="smile" />
                                </span>
                                <b>Malipayon</b>
                                <em>Radiant</em>
                                <small>A harmonious, peace-loving, ecologically balanced community</small>
                            </div>
                        </div>
                    </Reveal>
                    <Reveal
                        as="article"
                        on="on"
                        threshold={0.15}
                        className="pp-blk pp-white pp-mission pp-rv"
                        aria-labelledby="pp-h7"
                    >
                        <span className="pp-tag">
                            <i>6</i>Mission
                        </span>
                        <h2 id="pp-h7">Four commitments, one vision.</h2>
                        <div className="pp-mflow">
                            <div className="pp-mi" style={{ '--i': 0 }}>
                                <span className="pp-mic">
                                    <Icon name="flag" />
                                </span>
                                <b>Lead</b>
                                <small>Provide the necessary leadership</small>
                            </div>
                            <div className="pp-mi" style={{ '--i': 1 }}>
                                <span className="pp-mic">
                                    <Icon name="sprout" />
                                </span>
                                <b>Enable</b>
                                <small>An environment for growth and development</small>
                            </div>
                            <div className="pp-mi" style={{ '--i': 2 }}>
                                <span className="pp-mic">
                                    <Icon name="network" />
                                </span>
                                <b>Mobilize</b>
                                <small>Harness each resource</small>
                            </div>
                            <div className="pp-mi" style={{ '--i': 3 }}>
                                <span className="pp-mic">
                                    <Icon name="shield" />
                                </span>
                                <b>Prepare</b>
                                <small>A culture of resilience and disaster preparedness</small>
                            </div>
                            <div className="pp-mgoal" style={{ '--i': 4 }}>
                                <span>to realize</span>
                                <b>Nortehanon 2040</b>
                                <small>Marig-on · Mainuswagon · Malipayon</small>
                            </div>
                        </div>
                        <div className="pp-calls">
                            <span className="pp-callh">Sustainable development call</span>
                            <span className="pp-pill pp-peace">
                                <Icon name="peace" />
                                Pro PEACE
                            </span>
                            <span className="pp-pill pp-env">
                                <Icon name="leaf" />
                                Pro Environment
                            </span>
                        </div>
                    </Reveal>
                    <Reveal
                        as="article"
                        on="on"
                        threshold={0.15}
                        className="pp-blk pp-agenda pp-rv"
                        aria-labelledby="pp-h8"
                    >
                        <span className="pp-tag">
                            <i>7</i>Development agenda 2023–2025
                        </span>
                        <h2 id="pp-h8">
                            “Padayon nga <em>KAUSWAGAN</em>”
                        </h2>
                        <ol className="pp-kw" aria-label="KAUSWAGAN, letter by letter">
                            <li style={{ '--i': 0 }}>
                                <b>K</b>
                                <Icon name="house" />
                                <span lang="war">Kinabuhi san mga Kablas</span>
                                <small>Lives of the poor first</small>
                            </li>
                            <li style={{ '--i': 1 }}>
                                <b>A</b>
                                <Icon name="wheat" />
                                <span lang="war">Agro-Industriyal nga Pag-asenso</span>
                                <small>Farm and fishery growth</small>
                            </li>
                            <li style={{ '--i': 2 }}>
                                <b>U</b>
                                <Icon name="road" />
                                <span lang="war">Uma-pakadto-Bungto nga mga Kalye</span>
                                <small>Roads and infrastructure</small>
                            </li>
                            <li style={{ '--i': 3 }}>
                                <b>S</b>
                                <Icon name="heartbeat" />
                                <span lang="war">Serbisyo Panlawas ngan Nutrisyon</span>
                                <small>Free health services</small>
                            </li>
                            <li style={{ '--i': 4 }}>
                                <b>W</b>
                                <Icon name="briefcase" />
                                <span lang="war">Waray Magkukuri</span>
                                <small>Jobs and livelihood</small>
                            </li>
                            <li style={{ '--i': 5 }}>
                                <b>A</b>
                                <Icon name="education" />
                                <span lang="war">Abante an Kabataan</span>
                                <small>Quality education for youth</small>
                            </li>
                            <li style={{ '--i': 6 }}>
                                <b>G</b>
                                <Icon name="government" />
                                <span lang="war">Gobyerno nga Tangkod</span>
                                <small>Honest, open governance</small>
                            </li>
                            <li style={{ '--i': 7 }}>
                                <b>A</b>
                                <Icon name="shield" />
                                <span lang="war">Andam an Katawhan</span>
                                <small>Disaster-ready communities</small>
                            </li>
                            <li style={{ '--i': 8 }}>
                                <b>N</b>
                                <Icon name="nature" />
                                <span lang="war">Natural nga mga Bahandi</span>
                                <small>Resources and eco-tourism</small>
                            </li>
                        </ol>
                        <details className="pp-full pp-full-dk">
                            <summary>Read the full KAUSWAGAN agenda (Waray)</summary>
                            <ul lang="war">
                                <li>
                                    <b>K</b> Kinabuhi san mga Kablas papauswagon, tatagan prayoridad para
                                    mahingaupay ngan mao an hihimuon nga basaranan sa pag-uswag san probinsiya
                                </li>
                                <li>
                                    <b>A</b> Agro-Industriyal nga Pag-asenso papanalinguhaon nga mapauswag pa
                                    para sa mga parag-uma ngan parag-pangisda
                                </li>
                                <li>
                                    <b>U</b> Uma-pakadto-Bungto nga mga Kalye ngan iba pa nga Proyekto
                                    Pan-Imprastraktura pagdudugngan ngan pag-uungaraon nga malaksi nga mahuman
                                </li>
                                <li>
                                    <b>S</b> Serbisyo Panlawas, Nutrisyon ngan iba pa nga Serbisyo Pantawo
                                    padayon nga ighahatag sa katawhan sin libre ngan sahid an ngatanan
                                </li>
                                <li>
                                    <b>W</b> Waray Magkukuri Pag-abot sa Pangempleyo ngan Pangabuhi kay damu
                                    an oportunidad nga paghihimuon para madugangan an kita san pamilya
                                </li>
                                <li>
                                    <b>A</b> Abante an Kabataan kay nakakarawat dekalidad nga edukasyon ngan
                                    mga programa para sa kanra kauswagan
                                </li>
                                <li>
                                    <b>G</b> Gobyerno nga Tangkod sa Pagserbisyo ngan pirmi ada para sa
                                    katawhan ug klaro an paggamit pondo para sa kada proyekto
                                </li>
                                <li>
                                    <b>A</b> Andam an Katawhan sa mga kalamidad ngan peligro kay nag-agi sin
                                    mga training ug natutduan sa mga dapat himuon
                                </li>
                                <li>
                                    <b>N</b> Natural nga mga Bahandi, episyente nga gagamiton ngan sustenable
                                    nga mga programa pan-turismo ig uundong
                                </li>
                            </ul>
                        </details>
                        <h3 className="pp-sub2">
                            “Sustained <em>PROGRESS</em>”
                        </h3>
                        <ol className="pp-pg">
                            <li
                                title="Pro-Poor Programs, Economic and Agro-Industrial Development"
                                style={{ '--i': 0 }}
                            >
                                <b>P</b>
                                <Icon name="house" />
                                <span>Pro-poor & agro-industry</span>
                            </li>
                            <li title="Roadworks and other Infrastructure Projects" style={{ '--i': 1 }}>
                                <b>R</b>
                                <Icon name="road" />
                                <span>Roads & infrastructure</span>
                            </li>
                            <li
                                title="Opportunities for Work, Livelihood and Employment"
                                style={{ '--i': 2 }}
                            >
                                <b>O</b>
                                <Icon name="briefcase" />
                                <span>Jobs & livelihood</span>
                            </li>
                            <li title="Good Governance" style={{ '--i': 3 }}>
                                <b>G</b>
                                <Icon name="government" />
                                <span>Good governance</span>
                            </li>
                            <li title="Resiliency and Peace" style={{ '--i': 4 }}>
                                <b>R</b>
                                <Icon name="peace" />
                                <span>Resiliency & peace</span>
                            </li>
                            <li title="Education and Youth Development" style={{ '--i': 5 }}>
                                <b>E</b>
                                <Icon name="education" />
                                <span>Education & youth</span>
                            </li>
                            <li title="Social Welfare, Health and Nutrition" style={{ '--i': 6 }}>
                                <b>S</b>
                                <Icon name="heartbeat" />
                                <span>Social welfare & health</span>
                            </li>
                            <li
                                title="Sustainable Tourism and Natural Resources Management"
                                style={{ '--i': 7 }}
                            >
                                <b>S</b>
                                <Icon name="nature" />
                                <span>Tourism & environment</span>
                            </li>
                        </ol>
                    </Reveal>
                </div>
            </section>
            <section className="pp-body pp-end" aria-label="Full Provincial Profile">
                <div className="wrap">
                    <Reveal
                        as="article"
                        on="on"
                        threshold={0.15}
                        className="pp-blk pp-white pp-cta pp-rv"
                        aria-labelledby="pp-h6"
                    >
                        <div>
                            <h2 id="pp-h6">Need the full tables?</h2>
                            <p>The complete 2023 Provincial Profile, 160+ pages, by municipality.</p>
                        </div>
                        <div className="pp-ctas">
                            <a
                                className="pp-btn"
                                href={safeHref(edition?.pdf || settings.downloads_url)}
                                target="_blank"
                                rel="noopener"
                            >
                                Download PDF
                                <Icon name="download" />
                            </a>
                        </div>
                    </Reveal>
                </div>
            </section>
        </div>
    );
}
