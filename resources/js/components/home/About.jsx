import { Icon } from '@/components/Icon';
import { Reveal, SplitHeading } from '@/components/motion';

export function About() {
    return (
        <section className="about light" id="about" aria-labelledby="about-title">
            <div className="wrap grid">
                <Reveal className="rv">
                    <span className="kicker">About PPDO</span>
                    <SplitHeading id="about-title">We Plan. We Deliver.</SplitHeading>
                    <div className="body">
                        <p>
                            The Provincial Planning and Development Office (PPDO) serves as the central
                            planning, research, and policy support arm of the Provincial Government of
                            Northern Samar (PGNS), ensuring that development initiatives are coherent and
                            responsive. Guided by its mandate, the PPDO is committed to data-driven,
                            inclusive, and aligned planning, reinforcing its role as a catalyst for
                            sustainable growth and informed decision-making across the province.
                        </p>
                    </div>
                    <div className="facts">
                        <span className="chip">
                            <Icon name="pin" />
                            Provincial Capitol, Catarman
                        </span>
                        <span className="chip">
                            <Icon name="trend" />
                            Eastern Visayas, Region VIII
                        </span>
                        <span className="chip">
                            <Icon name="building" />
                            Under the Office of the Governor
                        </span>
                    </div>
                    <figure className="about-render">
                        <img
                            src="/img/backgrounds/capitol-render.webp"
                            alt="Rendering of the Northern Samar Provincial Capitol facade with its columned entrance and a row of trees"
                            width={1800}
                            height={354}
                            loading="lazy"
                        />
                    </figure>
                </Reveal>
            </div>
        </section>
    );
}
