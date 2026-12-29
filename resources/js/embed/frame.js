/* Runs inside a dashboard frame: tells the PPDO page how tall the dashboard is and passes on section links. */
const inFrame = window.parent !== window;

const send = (type, value) => window.parent.postMessage({ type, value }, location.origin);

/** Report the height of `root` now and whenever it changes. */
export function reportHeight(root) {
    if (!inFrame) return;
    document.documentElement.classList.add('in-frame');
    const report = () => send('ppdo:height', root.getBoundingClientRect().height);
    new ResizeObserver(report).observe(root);
    report();
}

/** Links to a section of the dashboard scroll the PPDO page, because the frame itself does not scroll. */
export function forwardSectionLinks() {
    if (!inFrame) return;
    document.addEventListener(
        'click',
        (event) => {
            const link = event.target.closest('a[href^="#"]');
            const target = link && document.getElementById(link.getAttribute('href').slice(1));
            if (!target) return;
            event.preventDefault();
            send('ppdo:scroll', Math.round(target.getBoundingClientRect().top + scrollY));
        },
        true,
    );
}
