import { useEffect, useRef, useState } from 'react';

/**
 * A dashboard in a frame that is as tall as its content, so the page scrolls instead of the frame.
 * The dashboard reports its height and asks for scrolling through embed/frame.js.
 */
export function EmbedFrame({ id, src, title, minHeight }) {
    const ref = useRef(null);
    const [height, setHeight] = useState(minHeight);

    useEffect(() => {
        const onMessage = (event) => {
            if (event.origin !== location.origin || event.source !== ref.current?.contentWindow) return;
            const { type, value } = event.data || {};
            if (type === 'ppdo:height') setHeight(Math.max(minHeight, Math.ceil(value)));
            if (type === 'ppdo:scroll') {
                const covered = ['#top', '.cv-tabs'].reduce(
                    (sum, selector) =>
                        sum + (document.querySelector(selector)?.getBoundingClientRect().height || 0),
                    0,
                );
                scrollTo({
                    top: ref.current.getBoundingClientRect().top + scrollY + value - covered - 12,
                    behavior: 'smooth',
                });
            }
        };
        addEventListener('message', onMessage);
        return () => removeEventListener('message', onMessage);
    }, [minHeight]);

    return <iframe ref={ref} id={id} src={src} title={title} scrolling="no" style={{ height }} />;
}
