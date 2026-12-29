/* Motion helpers. The stylesheets own the animations; these components add the class or value that starts them. */
import {
    Children,
    cloneElement,
    createContext,
    isValidElement,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react';
import { number } from '@/lib/text';
import { prefersReducedMotion, useScrollFrame } from '@/lib/hooks';

export const RevealContext = createContext(true);

/** True once the element has scrolled into view. */
function useInView(ref, threshold, rootMargin) {
    const [inView, setInView] = useState(false);
    useEffect(() => {
        const node = ref.current;
        if (!node || !('IntersectionObserver' in window)) {
            setInView(true);
            return undefined;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setInView(true);
                    observer.disconnect();
                }
            },
            { threshold, rootMargin },
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, [ref, threshold, rootMargin]);
    return inView;
}

/** Adds the class in `on` when the block scrolls into view, and starts the counters and bars inside it. */
export function Reveal({
    as: Tag = 'div',
    className = '',
    on = 'in',
    threshold = 0.12,
    rootMargin,
    nodeRef,
    children,
    ...rest
}) {
    const ownRef = useRef(null);
    const ref = nodeRef || ownRef;
    const inView = useInView(ref, threshold, rootMargin);
    return (
        <RevealContext.Provider value={inView}>
            <Tag ref={ref} className={`${className}${inView && on ? ` ${on}` : ''}`} {...rest}>
                {children}
            </Tag>
        </RevealContext.Provider>
    );
}

/** Counts from zero to `value` once its Reveal is on screen, and again when `value` changes. */
export function CountUp({ value, decimals = 0, duration = 1800, delay = 0, format }) {
    const visible = useContext(RevealContext);
    const [progress, setProgress] = useState(0);
    useEffect(() => {
        if (!visible) return undefined;
        if (prefersReducedMotion()) {
            setProgress(1);
            return undefined;
        }
        let frame;
        const start = performance.now() + delay;
        const step = (now) => {
            const t = Math.min(1, Math.max(0, (now - start) / duration));
            setProgress(t === 1 ? 1 : 1 - (1 - t) ** 3);
            if (t < 1) frame = requestAnimationFrame(step);
        };
        setProgress(0);
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [visible, value, duration, delay]);
    const shown = progress === 1 ? value : value * progress;
    return <>{format ? format(shown) : number(shown, decimals)}</>;
}

/** A bar segment that grows from zero to `to` percent. The transition itself is in the stylesheet. */
export function GrowBar({ to, style, ...rest }) {
    const visible = useContext(RevealContext);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        const frame = requestAnimationFrame(() => setReady(visible));
        return () => cancelAnimationFrame(frame);
    }, [visible]);
    return <i {...rest} style={{ ...style, width: ready ? `${to}%` : 0 }} />;
}

/** Percentage ring on the CBMS cards. */
export function Ring({ percent, color }) {
    const visible = useContext(RevealContext);
    return (
        <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle className="tr" cx="60" cy="60" r="52" />
            <circle
                className="pv"
                cx="60"
                cy="60"
                r="52"
                style={{ stroke: color, strokeDashoffset: visible ? 326.7 * (1 - percent / 100) : undefined }}
            />
        </svg>
    );
}

const plainText = (node) =>
    Children.toArray(node)
        .map((child) => (isValidElement(child) ? plainText(child.props.children) : String(child)))
        .join('');

/** Wrap each word so it can rise into place. Screen readers get the whole heading through aria-label. */
export function splitWords(children) {
    let index = 0;
    const walk = (node) =>
        Children.map(node, (child) => {
            if (isValidElement(child)) return cloneElement(child, {}, walk(child.props.children));
            return String(child)
                .split(/(\s+)/)
                .filter(Boolean)
                .map((part) => {
                    if (/^\s+$/.test(part)) return part;
                    const i = index++;
                    return (
                        <span className="w" aria-hidden="true" key={i}>
                            <span style={{ '--i': i }}>{part}</span>
                        </span>
                    );
                });
        });
    const nodes = walk(children);
    return { nodes, count: index, label: plainText(children).trim() };
}

export function SplitHeading({ as: Tag = 'h2', children, ...rest }) {
    const { nodes, label } = splitWords(children);
    return (
        <Tag aria-label={label} {...rest}>
            {nodes}
        </Tag>
    );
}

/** Section background that drifts slowly as the page scrolls. Still when the device asks for reduced motion. */
export function Parallax({ style, ...rest }) {
    const ref = useRef(null);
    useScrollFrame(() => {
        const node = ref.current;
        if (!node || prefersReducedMotion()) return;
        const box = node.parentElement.getBoundingClientRect();
        const offset = (box.top + box.height / 2 - innerHeight / 2) / innerHeight;
        node.style.transform = `translateY(${offset * -60}px)`;
    });
    return <div ref={ref} style={{ ...style, willChange: 'transform' }} {...rest} />;
}
