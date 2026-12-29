/* Data and graphics of the Provincial Profile page. */
import { useContext } from 'react';
import districts from '@/data/districts.json';
import { LAND_AREA, REGION_AREA } from '@/data/figures';
import { CountUp, RevealContext } from './motion';

const regionShare = (LAND_AREA / REGION_AREA) * 100;

export const RATES = [
    {
        label: 'Land area',
        value: LAND_AREA,
        decimals: 2,
        unit: 'km²',
        note: `${regionShare.toFixed(1)}% of Eastern Visayas`,
        percent: regionShare,
        color: '#6FA3E0',
    },
    {
        label: 'Poverty, 2025',
        value: 12.5,
        decimals: 1,
        unit: '%',
        note: <span className="pp-down">▼ from 21.8% in 2023</span>,
        percent: 12.5,
        color: '#E07B5F',
    },
    {
        label: 'Employment, 2025',
        value: 99,
        unit: '%',
        note: 'of the labor force · 1.0% unemployed',
        percent: 99,
        color: '#E8B04B',
    },
    {
        label: 'Forest land',
        value: 57.7,
        decimals: 1,
        unit: '%',
        note: 'of land area, 2023 Provincial Profile',
        percent: 57.7,
        color: '#5FA88C',
    },
];

/** PSA Provincial Product Accounts, 2024 shares, largest first. */
export const SECTORS = [
    ['Services', 59.9],
    ['Industry', 20.9],
    ['Agriculture & fishing', 19.3],
];

const Glyph = ({ children }) => (
    <svg viewBox="0 0 48 48" aria-hidden="true">
        {children}
    </svg>
);

export const PRODUCTION = [
    {
        value: 98563,
        unit: ' t',
        label: 'Rice production · 2023',
        icon: (
            <Glyph>
                <path d="M24 44V14" />
                <path d="M24 20c-6-2-9-7-9-12 6 1 9 6 9 12zM24 28c-6-2-9-7-9-12 6 1 9 6 9 12zM24 20c6-2 9-7 9-12-6 1-9 6-9 12zM24 28c6-2 9-7 9-12-6 1-9 6-9 12z" />
            </Glyph>
        ),
    },
    {
        value: 261522,
        unit: ' t',
        label: 'Coconut · 2nd in the region',
        icon: (
            <Glyph>
                <path d="M24 44c1-10 1-18-2-26" />
                <path d="M22 18c-4-6-11-7-16-4 6 0 10 2 16 4zM22 18c3-7 10-9 16-7-6 1-11 3-16 7zM22 18c-1-6 2-12 7-14-3 5-5 9-7 14zM22 18c-6-1-12 2-14 8 5-4 9-6 14-8z" />
                <circle cx="21" cy="21" r="2" />
            </Glyph>
        ),
    },
    {
        value: 26000,
        unit: '',
        label: 'Registered fisherfolk',
        icon: (
            <Glyph>
                <path d="M6 24c6-9 20-11 28 0-8 11-22 9-28 0z" />
                <path d="M34 24l8-7v14z" />
                <circle cx="14" cy="22" r="1.6" />
            </Glyph>
        ),
    },
];

const RING = 314.16; // circumference of the r=50 ring

export function RateRing({ label, value, decimals, unit, note, percent, color, index }) {
    const visible = useContext(RevealContext);
    return (
        <div className="pp-rg" style={{ '--i': index }}>
            <div className="pp-wr">
                <svg viewBox="0 0 118 118" aria-hidden="true">
                    <circle className="tr" cx="59" cy="59" r="50" />
                    <circle
                        className="pv"
                        cx="59"
                        cy="59"
                        r="50"
                        stroke={color}
                        style={{ strokeDashoffset: visible ? RING * (1 - percent / 100) : undefined }}
                    />
                </svg>
                <b className={value >= 1000 ? 'long' : undefined}>
                    <span>
                        <CountUp value={value} decimals={decimals} delay={index * 150} />
                    </span>
                    <small>{unit}</small>
                </b>
            </div>
            <span>{label}</span>
            <em>{note}</em>
        </div>
    );
}

/** One hundred figures; the last `belowLine` are the people below the poverty line. */
export function PeopleGrid({ belowLine }) {
    const above = 100 - belowLine;
    return (
        <div className="pp-people" id="ppPeople" aria-hidden="true">
            {Array.from({ length: 100 }, (_, i) => {
                const highlighted = i >= above;
                const delays = highlighted
                    ? `${i * 12}ms,${i * 12}ms,${1500 + (i - above) * 35}ms`
                    : `${i * 12}ms`;
                return (
                    <svg
                        key={i}
                        viewBox="0 0 12 20"
                        className={highlighted ? 'hl' : ''}
                        style={{ transitionDelay: delays }}
                    >
                        <circle cx="6" cy="3.4" r="3" />
                        <path d="M1.5 8.2Q1.5 7 3 7h6q1.5 0 1.5 1.2V14H8.6v6H3.4v-6H1.5z" />
                    </svg>
                );
            })}
        </div>
    );
}

function Label(item) {
    if (item.type === 'path') return <path className={item.className} d={item.d} />;
    if (item.type === 'circle')
        return <circle className={item.className} cx={item.cx} cy={item.cy} r={item.r} />;
    return (
        <text x={item.x} y={item.y} textAnchor={item.anchor} dy=".35em">
            {item.text}
        </text>
    );
}

export function DistrictMap() {
    return (
        <svg
            className="pp-map"
            id="ppMap"
            viewBox="0 0 1000 449"
            role="img"
            aria-label="Map of the 24 municipalities of Northern Samar by district, drawn from PSA and NAMRIA boundaries"
        >
            {districts.towns.map(({ name, district, d }) => (
                <path className={`mun d${district}`} d={d} key={name}>
                    <title>{`${name} · ${district === 1 ? '1st' : '2nd'} District`}</title>
                </path>
            ))}
            <g className="lbl">
                {districts.labels.map((item, i) => (
                    <Label key={i} {...item} />
                ))}
            </g>
        </svg>
    );
}
