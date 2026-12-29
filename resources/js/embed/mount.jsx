import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';

/** Render the page markup, then hand it to the engine that fills it in. */
export function mountPage(page, start) {
    const node = document.getElementById('app');
    flushSync(() => createRoot(node).render(page));
    start(node);
}
