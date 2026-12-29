import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import { Reveal, SplitHeading, Parallax } from '@/components/motion';
import { TownMap } from './TownMap';

export function TownMapSection() {
    return (
        <section className="band" id="map" aria-labelledby="map-title">
            <Parallax
                className="bgimg"
                style={{ backgroundImage: 'url(/img/photos/allen.webp)' }}
                aria-hidden="true"
            />
            <div className="wrap">
                <Reveal
                    className="rv map-head"
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'flex-end',
                        gap: '20px 32px',
                    }}
                >
                    <div style={{ flex: '1 1 420px', minWidth: 0 }}>
                        <span className="kicker">Interactive Maps</span>
                        <SplitHeading id="map-title">Twenty four towns, from Capul to Gamay.</SplitHeading>
                    </div>
                    <p className="lede" style={{ marginTop: 0, order: 3, flex: '1 1 100%' }}>
                        Tap a municipality on the map to see where it sits and what it looks like.
                    </p>
                    <Link
                        to="/land-use-map"
                        className="btn btn-ghost"
                        style={{ marginLeft: 'auto', order: 2, marginBottom: '.35em' }}
                    >
                        Access Interactive Maps <Icon name="arrowOut" />
                    </Link>
                </Reveal>
                <TownMap />
                <p className="note">
                    <Icon name="info" />
                    Boundaries from the faeldon/philippines-json-maps dataset (PSA and NAMRIA sources). Town
                    population, land area and barangay counts are from PhilAtlas (2020 Census).
                </p>
            </div>
        </section>
    );
}
