/* Pieces of the Development Agenda page: scrolling bands, hero title and icons. */
import { useEffect, useRef, useState } from 'react';
import { splitWords } from './motion';

/* Lines have pathLength 1 so agenda-motion.css can draw them. */
export const GOAL_ICONS = {
    health: <path pathLength="1" d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
    leaf: (
        <>
            <path pathLength="1" d="M5 19c8 0 14-6 14-14-8 0-14 6-14 14z" />
            <path pathLength="1" d="M5 19l7-7" />
        </>
    ),
    growth: (
        <>
            <path pathLength="1" d="M3 17l6-6 4 4 8-8" />
            <path pathLength="1" d="M15 7h6v6" />
        </>
    ),
    citizen: (
        <>
            <circle pathLength="1" cx="12" cy="8" r="3" />
            <path pathLength="1" d="M6 20a6 6 0 0 1 12 0" />
            <path pathLength="1" d="M3 9h2M19 9h2M12 1v2" />
        </>
    ),
};

export const THRUST_MARKS = {
    H: { src: '/img/agenda/hco-h.webp', color: '#0A8FD0' },
    C: { src: '/img/agenda/hco-c.webp', color: '#3E9C42' },
    O: { src: '/img/agenda/hco-o.webp', color: '#F08519' },
};

const WORDS =
    'Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen'.split(
        ' ',
    );
export const countWord = (n) => WORDS[n] ?? String(n);

/** Full-width section that gets the class "in" when it scrolls into view. */
export function Band({ className, children, ...rest }) {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);
    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                setInView(true);
                observer.disconnect();
            },
            { threshold: 0.18, rootMargin: '0px 0px -8% 0px' },
        );
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);
    return (
        <section ref={ref} className={`${className}${inView ? ' in' : ''}`} {...rest}>
            {children}
        </section>
    );
}

export function HeroTitle({ children }) {
    const { nodes, count, label } = splitWords(children);
    return (
        <h1 id="da-title" className="dv-display go" tabIndex={-1} aria-label={label} style={{ '--n': count }}>
            {nodes}
        </h1>
    );
}

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** Write the scroll position to the CSS variables that drive the progress bar and the parallax. */
export function trackProgress(view, bar) {
    if (!view || !bar) return;
    const height = innerHeight;
    // read every position first, then write, so the browser lays the page out once per frame
    const page = view.getBoundingClientRect();
    const bands = [...view.querySelectorAll('.dv-band')].map((band) => [band, band.getBoundingClientRect()]);
    bar.style.setProperty('--prog', clamp(-page.top / Math.max(1, page.height - height), 0, 1).toFixed(4));
    bands.forEach(([band, box]) => {
        if (box.bottom < -200 || box.top > height + 200) return;
        const offset = (box.top + box.height / 2 - height / 2) / (height / 2 + box.height / 2);
        band.style.setProperty('--p', clamp(offset, -1, 1).toFixed(3));
        if (band.classList.contains('dv-hero')) {
            band.style.setProperty('--hp', clamp(-box.top / Math.max(1, box.height), 0, 1).toFixed(3));
        }
    });
}
