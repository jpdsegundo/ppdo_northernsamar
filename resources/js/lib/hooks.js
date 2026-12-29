import { useEffect, useRef, useState } from 'react';
import { loadJson } from './api';

/** Load a JSON file and re-render when it arrives. */
export function useJson(url) {
    const [state, setState] = useState({ data: null, error: null });
    useEffect(() => {
        let active = true;
        loadJson(url).then(
            (data) => active && setState({ data, error: null }),
            (error) => {
                console.error(error);
                if (active) setState({ data: null, error });
            },
        );
        return () => {
            active = false;
        };
    }, [url]);
    return state;
}

export const prefersReducedMotion = () =>
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Run a callback at most once per animation frame while the page scrolls or resizes. */
export function useScrollFrame(callback) {
    const latest = useRef(callback);
    useEffect(() => {
        latest.current = callback;
    });
    useEffect(() => {
        let frame = 0;
        const request = () => {
            if (!frame) {
                frame = requestAnimationFrame(() => {
                    frame = 0;
                    latest.current();
                });
            }
        };
        request();
        addEventListener('scroll', request, { passive: true });
        addEventListener('resize', request);
        return () => {
            cancelAnimationFrame(frame);
            removeEventListener('scroll', request);
            removeEventListener('resize', request);
        };
    }, []);
}

/** Re-run a layout measurement when the window resizes or the web fonts arrive. */
export function useMeasure(measure) {
    useEffect(() => {
        let active = true;
        const run = () => active && measure();
        const frame = requestAnimationFrame(run);
        document.fonts?.ready.then(run);
        addEventListener('resize', run);
        return () => {
            active = false;
            cancelAnimationFrame(frame);
            removeEventListener('resize', run);
        };
    }, [measure]);
}

export const scrollToId = (id, block = 'start') =>
    document
        .getElementById(id)
        ?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block });

export function useBodyClass(name) {
    useEffect(() => {
        document.body.classList.add(name);
        return () => document.body.classList.remove(name);
    }, [name]);
}

/** Keep the --top-h and --lum-bar-h variables equal to the header and map-picker heights, so the map fits below them. */
export function useStickyHeights(barRef) {
    useEffect(() => {
        const root = document.documentElement.style;
        const header = document.getElementById('top');
        const update = () => {
            root.setProperty('--lum-bar-h', `${Math.round(barRef.current.getBoundingClientRect().height)}px`);
            if (header) root.setProperty('--top-h', `${Math.round(header.getBoundingClientRect().height)}px`);
        };
        const observer = new ResizeObserver(update);
        observer.observe(barRef.current);
        if (header) observer.observe(header);
        return () => observer.disconnect();
    }, [barRef]);
}
