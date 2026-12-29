import { Link } from 'react-router';
import { Icon } from '@/components/Icon';

export function Hero() {
    return (
        <section className="hero" aria-labelledby="hero-title">
            <div className="bg" aria-hidden="true" />
            <div className="wrap hero-inner">
                <div>
                    <h1 id="hero-title">
                        <span className="ln l1">
                            <span>Building a better</span>
                        </span>
                        <span className="ln l2">
                            <span>Northern Samar,</span>
                        </span>
                        <span className="ln l3">
                            <span>
                                together<i className="dot">.</i>
                            </span>
                        </span>
                    </h1>
                    <p className="pitch">
                        Development plans, provincial statistics, maps and technical help for every
                        municipality, barangay and Nortehanon.
                    </p>
                    <div className="ctas">
                        <Link to="/#library" className="btn btn-primary">
                            Browse development plans
                            <Icon name="arrowRight" />
                        </Link>
                        <Link to="/#map" className="btn btn-ghost">
                            Explore the 24 municipalities
                        </Link>
                    </div>
                </div>
                <aside className="vision glass" aria-label="Provincial vision">
                    <div className="tag">Nortehanon 2040</div>
                    <blockquote>Marig‑on. Mainuswagon. Malipayon.</blockquote>
                    <p>Resilient, progressive and radiant: the long view guiding every provincial plan.</p>
                    <Link to="/provincial-profile" className="lnk" id="seeAgendaLnk">
                        About Northern Samar
                        <span className="sq">
                            <Icon name="chevron" />
                        </span>
                    </Link>
                    <div className="row">
                        <div>
                            <b>24</b>
                            <span>municipalities</span>
                        </div>
                        <div>
                            <b>569</b>
                            <span>barangays</span>
                        </div>
                        <div>
                            <b>1</b>
                            <span>shared vision</span>
                        </div>
                    </div>
                </aside>
            </div>
        </section>
    );
}
