import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import pages from '@/data/pages.json';

const NOT_FOUND = 'Page not found · PPDO Northern Samar';

/** On each navigation: set the title, go to the section or the top, and move focus to the new page's heading. */
export function ScrollManager() {
    const { pathname, hash, key } = useLocation();
    const type = useNavigationType();
    const previous = useRef(null);

    useEffect(() => {
        document.title = pages[pathname]?.title ?? NOT_FOUND;
    }, [pathname]);

    useEffect(() => {
        const samePage = previous.current === pathname;
        const firstLoad = previous.current === null;
        previous.current = pathname;
        const id = decodeURIComponent(hash.slice(1));
        if (id) {
            // content above the section may still be filling in, so aim again once it has settled
            const go = () => document.getElementById(id)?.scrollIntoView({ block: 'start' });
            const timers = [0, samePage ? 0 : 400].map((delay) => setTimeout(go, delay));
            return () => timers.forEach(clearTimeout);
        }
        if (type === 'POP' && !firstLoad) return undefined; // back and forward keep the browser's own position
        scrollTo({ top: 0, behavior: samePage ? 'smooth' : 'instant' });
        if (!firstLoad && !samePage) document.querySelector('h1[tabindex]')?.focus({ preventScroll: true });
        return undefined;
    }, [pathname, hash, key, type]);

    return null;
}
