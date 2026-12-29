import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { useSite } from '@/components/SiteProvider';
import { number } from '@/lib/text';

const CAPITAL = 'Catarman';

/** Five-pointed star centred on the capital. */
const starPoints = ({ cx, cy }) =>
    Array.from({ length: 10 }, (_, k) => {
        const angle = -Math.PI / 2 + (k * Math.PI) / 5;
        const radius = k % 2 ? 5.4 : 13;
        return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`;
    }).join(' ');

/** Province outline map. The outlines draw themselves once, from west to east, when the map is first seen. */
function Outlines({ map, islands, filter, selected, onPick }) {
    const svg = useRef(null);
    const tip = useRef(null);
    const [phase, setPhase] = useState('map-draw');

    useLayoutEffect(() => {
        const paths = [...svg.current.querySelectorAll('.mun')];
        paths
            .map((path) => ({ path, x: path.getBBox().x }))
            .sort((a, b) => a.x - b.x)
            .forEach(({ path }, i) => {
                path.style.setProperty('--len', Math.ceil(path.getTotalLength()));
                path.style.setProperty('--i', i);
            });
        let timer;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                observer.disconnect();
                setPhase('map-draw drawn');
                timer = setTimeout(
                    () => {
                        setPhase('');
                        paths.forEach((path) => path.style.removeProperty('--len'));
                    },
                    2800 + paths.length * 45,
                );
            },
            { threshold: 0.3 },
        );
        observer.observe(svg.current);
        return () => {
            clearTimeout(timer);
            observer.disconnect();
        };
    }, [map]);

    const moveTip = (event, name) => {
        const box = svg.current.parentElement.getBoundingClientRect();
        tip.current.textContent = name;
        tip.current.style.left = `${event.clientX - box.left}px`;
        tip.current.style.top = `${event.clientY - box.top}px`;
        tip.current.classList.add('show');
    };
    const capital = map.m.find((m) => m.n === CAPITAL);
    const towns = [...map.m].sort((a, b) => a.n.localeCompare(b.n));

    return (
        <div className="mapstage" style={{ position: 'relative' }}>
            <svg
                className={`mapsvg ${phase}`}
                id="mapsvg"
                ref={svg}
                viewBox={`-10 -10 ${map.w + 20} ${map.h + 20}`}
                role="group"
                aria-label="Map of Northern Samar municipalities"
            >
                {towns.map(({ n, d }) => {
                    const dim = filter === 'island' && !islands.includes(n);
                    return (
                        <path
                            key={n}
                            d={d}
                            className={`mun${n === selected ? ' sel' : ''}${dim ? ' dim' : ''}`}
                            tabIndex={0}
                            role="button"
                            aria-pressed={n === selected}
                            aria-label={n === CAPITAL ? `${n}, provincial capital` : n}
                            onClick={() => onPick(n)}
                            onKeyDown={(event) => {
                                if (event.key !== 'Enter' && event.key !== ' ') return;
                                event.preventDefault();
                                onPick(n);
                            }}
                            onMouseMove={(event) => moveTip(event, n)}
                            onMouseLeave={() => tip.current.classList.remove('show')}
                        />
                    );
                })}
                {capital && <polygon className="capstar" points={starPoints(capital)} aria-hidden="true" />}
            </svg>
            <div className="maptip" ref={tip} />
        </div>
    );
}

function TownPanel({ name, province }) {
    const { towns, islands, map, townPhotos = {}, credits, images } = province;
    const [index, setIndex] = useState(0);
    const info = towns[name];
    const photos = townPhotos[name] || [];
    const photo = photos[index];
    const credit = !photo && info?.img ? credits[info.img] : null;
    const area = info?.a ?? map.m.find((m) => m.n === name)?.km2;
    const move = (step) => setIndex((index + step + photos.length) % photos.length);

    return (
        <article className="info glass" id="munInfo" aria-live="polite">
            <div className="ph" id="munPh">
                {photo && <img src={`/${photo.src}`} alt={photo.cap} />}
                {credit && <img src={`/${images[info.img]}`} alt={credit.cap} />}
                {!photo && !credit && <div className="empty">Photo of {name} coming soon</div>}
                {photos.length > 1 && (
                    <div className="ph-nav">
                        <button
                            type="button"
                            className="ph-b"
                            onClick={() => move(-1)}
                            aria-label={`Previous photo of ${name}`}
                        >
                            ‹
                        </button>
                        <span>
                            {index + 1} / {photos.length}
                        </span>
                        <button
                            type="button"
                            className="ph-b"
                            onClick={() => move(1)}
                            aria-label={`Next photo of ${name}`}
                        >
                            ›
                        </button>
                    </div>
                )}
            </div>
            <div className="txt">
                <h3 id="munName">{name}</h3>
                <div className="meta" id="munMeta">
                    {info && <span className="chip">{number(info.pop)} people (2020)</span>}
                    {info && <span className="chip">{info.b} barangays</span>}
                    <span className="chip">{area} km²</span>
                    {islands.includes(name) && <span className="chip">Island town</span>}
                    {name === CAPITAL && <span className="chip">Provincial capital</span>}
                </div>
                <p id="munText">{info?.t}</p>
                <p className="cap" id="munCap">
                    {photo && `${photo.cap}.${photo.by ? ` Photo: ${photo.by}.` : ''}`}
                    {credit && `${credit.cap}. Photo by ${credit.artist}, ${credit.lic}.`}
                </p>
            </div>
        </article>
    );
}

const ProvincePanel = () => (
    <article className="info glass" id="munInfo" aria-live="polite">
        <div className="ph" id="munPh">
            <div className="empty">Choose a municipality to see it here</div>
        </div>
        <div className="txt">
            <h3 id="munName">Northern Samar</h3>
            <div className="meta" id="munMeta">
                <span className="chip">24 municipalities</span>
                <span className="chip">569 barangays</span>
            </div>
            <p id="munText">
                The province sits at the northern tip of Samar Island, facing the Pacific to the east and the
                San Bernardino Strait to the west.
            </p>
        </div>
    </article>
);

export function TownMap() {
    const { province } = useSite();
    const { state } = useLocation();
    const [filter, setFilter] = useState('all');
    const [selected, setSelected] = useState(state?.town || CAPITAL);

    // a town picked in the search box
    useEffect(() => {
        if (state?.town) setSelected(state.town);
    }, [state]);

    return (
        <div className="mapbox rv in">
            <div className="mapcard glass">
                <div className="maptools">
                    <div className="seg" role="group" aria-label="Filter municipalities">
                        <button
                            type="button"
                            aria-pressed={filter === 'all'}
                            onClick={() => setFilter('all')}
                        >
                            All towns
                        </button>
                        <button
                            type="button"
                            aria-pressed={filter === 'island'}
                            onClick={() => setFilter('island')}
                        >
                            Island towns
                        </button>
                    </div>
                    <span style={{ color: 'var(--mist)', fontSize: '.88rem' }} id="mapCount">
                        {filter === 'all'
                            ? '24 municipalities'
                            : `${province?.islands.length ?? 0} island towns`}
                    </span>
                </div>
                {province && (
                    <Outlines
                        map={province.map}
                        islands={province.islands}
                        filter={filter}
                        selected={selected}
                        onPick={(name) => setSelected(name === selected ? null : name)}
                    />
                )}
                <div className="legend">
                    <span>
                        <i style={{ background: 'rgba(111,163,224,.4)' }} />
                        Municipality
                    </span>
                    <span>
                        <i style={{ background: 'var(--sand)' }} />
                        Selected
                    </span>
                    <span>
                        <b className="capstar-i" aria-hidden="true">
                            ★
                        </b>
                        Provincial capital
                    </span>
                </div>
            </div>
            {province && selected ? (
                <TownPanel key={selected} name={selected} province={province} />
            ) : (
                <ProvincePanel />
            )}
        </div>
    );
}
