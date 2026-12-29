import { Icon } from '@/components/Icon';
import { Reveal, CountUp, GrowBar, Ring } from '@/components/motion';
import { CBMS_2024 } from '@/data/figures';

const { population, male, female } = CBMS_2024;
const malePercent = ((male / population) * 100).toFixed(2);
const femalePercent = ((female / population) * 100).toFixed(2);
const malesPer100Females = Math.round((male / female) * 100);

/* Headline CBMS and poverty figures. Sources are cited at the foot of the block. */
export function CbmsHighlights() {
    return (
        <div className="cbms" id="cbms">
            <Reveal className="rv">
                <h3 className="cb-title">What the CBMS tells us</h3>
                <p className="lede" style={{ marginTop: '12px', maxWidth: 'none' }}>
                    Household level results from the 2022, 2023, and 2024 Community Based Monitoring System
                    (CBMS) rounds, the data PPDO and municipalities use to target programs.
                </p>
            </Reveal>
            <Reveal className="cb-grid stagger">
                <Reveal as="article" on="" threshold={0.3} className="cb glass w2">
                    <span className="lbl">Household population, 2024</span>
                    <b className="big">
                        <CountUp value={population} duration={1600} />
                    </b>
                    <div
                        className="split"
                        role="img"
                        aria-label={`${malePercent} percent male, ${femalePercent} percent female`}
                    >
                        <GrowBar to={malePercent} style={{ background: 'var(--lagoon)' }} />
                        <GrowBar to={femalePercent} style={{ background: 'var(--sand)' }} />
                    </div>
                    <div className="keys">
                        <span style={{ '--c': 'var(--lagoon)' }}>Male {malePercent}%</span>
                        <span style={{ '--c': 'var(--sand)' }}>Female {femalePercent}%</span>
                        <span>{malesPer100Females} males for every 100 females</span>
                    </div>
                </Reveal>
                <Reveal as="article" on="" threshold={0.3} className="cb glass">
                    <span className="lbl">Literacy, age 5 and over</span>
                    <div className="ringrow">
                        <div className="ring">
                            <Ring percent={96.2} />
                            <b>96.2%</b>
                        </div>
                        <p className="lbl">
                            <b style={{ color: 'var(--foam)' }}>536,232</b> people can read and write. 21,416
                            cannot yet.
                        </p>
                    </div>
                </Reveal>
                <Reveal as="article" on="" threshold={0.3} className="cb glass">
                    <span className="lbl">PhilSys national ID</span>
                    <div className="ringrow">
                        <div className="ring">
                            <Ring percent={59.3} color="var(--sand)" />
                            <b>59.3%</b>
                        </div>
                        <p className="lbl">
                            <b style={{ color: 'var(--foam)' }}>289,405</b> have completed Step 2
                            registration. 199,015 still need to.
                        </p>
                    </div>
                </Reveal>
                <Reveal as="article" on="" threshold={0.3} className="cb glass w2">
                    <span className="lbl">Civil status of the household population</span>
                    <div
                        className="split"
                        style={{ height: '22px' }}
                        role="img"
                        aria-label="Single 56.83 percent, married 22.57 percent, living together 15.68 percent, other 4.92 percent"
                    >
                        <GrowBar to={56.83} style={{ background: 'var(--lagoon)' }} />
                        <GrowBar to={22.57} style={{ background: 'var(--sand)' }} />
                        <GrowBar to={15.68} style={{ background: 'var(--sage)' }} />
                        <GrowBar to={4.92} style={{ background: 'rgba(187,201,221,.5)' }} />
                    </div>
                    <div className="keys">
                        <span style={{ '--c': 'var(--lagoon)' }}>Single 56.83%</span>
                        <span style={{ '--c': 'var(--sand)' }}>Married 22.57%</span>
                        <span style={{ '--c': 'var(--sage)' }}>Living together 15.68%</span>
                        <span style={{ '--c': 'rgba(187,201,221,.5)' }}>
                            Widowed, separated and others 4.92%
                        </span>
                    </div>
                    <p className="lbl">Single counts everyone who has never married, children included.</p>
                </Reveal>
                <Reveal as="article" on="" threshold={0.3} className="cb glass">
                    <div className="pair">
                        <div>
                            <b className="big">
                                <CountUp value={73956} duration={1600} />
                            </b>
                            <p className="lbl" style={{ marginTop: '8px' }}>
                                people whose births are not yet registered with the civil registry
                            </p>
                        </div>
                        <div>
                            <b className="big">
                                <CountUp value={10183} duration={1600} />
                            </b>
                            <p className="lbl" style={{ marginTop: '8px' }}>
                                solo parents identified for support programs
                            </p>
                        </div>
                    </div>
                </Reveal>
                <Reveal as="article" on="" threshold={0.3} className="cb glass w2">
                    <span className="lbl">Poverty incidence, PSA official poverty statistics</span>
                    <div className="pov">
                        <div>
                            <span>2021</span>
                            <span className="trk">
                                <GrowBar to={77.2} />
                            </span>
                            <b>19.3%</b>
                        </div>
                        <div>
                            <span>2023</span>
                            <span className="trk">
                                <GrowBar to={87.2} />
                            </span>
                            <b>21.8%</b>
                        </div>
                        <div className="now">
                            <span>2025</span>
                            <span className="trk">
                                <GrowBar to={50} />
                            </span>
                            <b>12.5%</b>
                        </div>
                    </div>
                    <p className="lbl">
                        The lowest rate on record. Poor families fell from about 31,530 in 2023 to 19,760 in
                        2025, roughly 11,770 families out of poverty.
                    </p>
                </Reveal>
            </Reveal>
            <p className="note">
                <Icon name="info" />
                <span>
                    Sources: household population and sex from the PSA 2024 CBMS. Literacy, PhilSys, civil
                    status, birth registration and solo parents from the{' '}
                    <a
                        href="https://rsso08.psa.gov.ph/content/20222023-community-based-monitoring-system-demographics-province-northern-samar"
                        target="_blank"
                        rel="noopener"
                    >
                        PSA Region VIII, 2022 and 2023 CBMS, Province of Northern Samar
                    </a>
                    . Poverty figures from the PSA 2025 Full Year Official Poverty Statistics released 26
                    August 2026, as reported by{' '}
                    <a
                        href="https://tribune.net.ph/2026/08/28/northern-samar-posts-significant-poverty-drop"
                        target="_blank"
                        rel="noopener"
                    >
                        Daily Tribune
                    </a>
                    . The 4.92% civil status remainder is calculated.
                </span>
            </p>
        </div>
    );
}
