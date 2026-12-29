import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import { Reveal, CountUp, GrowBar, SplitHeading } from '@/components/motion';
import { useSite } from '@/components/SiteProvider';
import { CbmsHighlights } from './CbmsHighlights';

export function Numbers() {
    const { stats, settings } = useSite();
    return (
        <section className="light" id="data" aria-labelledby="data-title">
            <div className="wrap">
                <Reveal className="rv">
                    <div className="head-row" style={{ marginBottom: 0 }}>
                        <div>
                            <span className="kicker">Province in numbers</span>
                            <SplitHeading id="data-title">Northern Samar at a glance.</SplitHeading>
                        </div>
                        <Link to="/cbms-portal" className="btn btn-ghost">
                            Access Provincial CBMS data
                            <Icon name="arrowRight" />
                        </Link>
                    </div>
                    <p className="lede" style={{ marginTop: '18px' }}>
                        The figures planners reach for first, kept in one place.
                    </p>
                </Reveal>
                {stats?.length > 0 && (
                    <Reveal className="stats stagger" id="stats">
                        {stats.map((s) => (
                            <div className="stat glass" key={s.id}>
                                <b>
                                    <CountUp value={Number(s.value)} decimals={Number(s.decimals) || 0} />
                                    {s.unit && <small>{s.unit}</small>}
                                </b>
                                <span>{s.label}</span>
                                <div className="bar">
                                    <GrowBar to={Math.min(100, Math.max(0, Number(s.bar) || 0))} />
                                </div>
                            </div>
                        ))}
                    </Reveal>
                )}
                {settings.stats_note && (
                    <p className="note">
                        <Icon name="info" />
                        <span>{settings.stats_note}</span>
                    </p>
                )}
                <CbmsHighlights />
            </div>
        </section>
    );
}
