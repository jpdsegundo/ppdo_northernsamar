import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { fileSize } from '@/lib/drive';
import { pdfUrl, period, planStatus } from '@/lib/plans';
import { number } from '@/lib/text';
import { SmartLink } from '@/components/links';
import { PlanCover } from './PlanCover';

const PATHS = {
    close: 'M6 6l12 12M18 6 6 18',
    download: 'M12 4v11m0 0 5-5m-5 5-5-5M5 20h14',
    previous: 'm15 18-6-6 6-6',
    next: 'm9 18 6-6-6-6',
};
const Glyph = ({ name, width = 2.2 }) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path d={PATHS[name]} />
    </svg>
);

const SCOPE_TITLES = { framework: 'Development agenda', investment: 'Coverage' };

/** Make the title column as wide as its longest line, so the button sits evenly between title and edge. */
function useTitleWidth(titleRef, planId) {
    useLayoutEffect(() => {
        const title = titleRef.current;
        if (!title) return;
        const column = title.parentElement;
        column.style.removeProperty('--tw');
        const range = document.createRange();
        range.selectNodeContents(title);
        const box = title.getBoundingClientRect();
        const scale = box.width / (title.offsetWidth || box.width) || 1;
        const width = Math.max(...[...range.getClientRects()].map((r) => r.right - box.left)) / scale;
        if (Number.isFinite(width)) column.style.setProperty('--tw', `${Math.ceil(width)}px`);
    }, [titleRef, planId]);
}

/** Side panel with a plan's summary, scope and download. Arrow keys move through the list, Escape closes it. */
export function PlanDrawer({ data, year, plan, list, onOpen, onClose }) {
    const open = Boolean(plan);
    const panel = useRef(null);
    const title = useRef(null);
    const [shown, setShown] = useState(false);
    useTitleWidth(title, plan?.id);

    const index = open ? list.findIndex((p) => p.id === plan.id) : 0;
    const previous = list[(index - 1 + list.length) % list.length];
    const next = list[(index + 1) % list.length];

    useEffect(() => {
        if (!open) return undefined;
        const opener = document.activeElement;
        document.body.style.overflow = 'hidden';
        const frame = requestAnimationFrame(() => setShown(true));
        return () => {
            cancelAnimationFrame(frame);
            setShown(false);
            document.body.style.overflow = '';
            opener?.focus?.();
        };
    }, [open]);

    useEffect(() => {
        if (!plan) return;
        panel.current.scrollTop = 0;
        panel.current.focus();
    }, [plan]);

    if (!plan) return null;

    const onKeyDown = (event) => {
        if (event.key === 'Escape') onClose();
        if (event.key === 'ArrowLeft') onOpen(previous.id);
        if (event.key === 'ArrowRight') onOpen(next.id);
        if (event.key !== 'Tab') return;
        const items = [...panel.current.querySelectorAll('a[href], button')];
        const edge = event.shiftKey ? items[0] : items.at(-1);
        if (document.activeElement === edge || document.activeElement === panel.current) {
            event.preventDefault();
            (event.shiftKey ? items.at(-1) : items[0]).focus();
        }
    };

    const status = planStatus(plan, year);
    const pdf = pdfUrl(plan);
    return (
        <div
            className={`pl-drawer${shown ? ' on' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="plDTitle"
            onKeyDown={onKeyDown}
        >
            <div className="pl-scrim" onClick={onClose} />
            <article className="pl-panel" tabIndex={-1} ref={panel} data-tone={plan.sector}>
                <div className="pl-d-top">
                    <span className="pl-sct">{data.sectors.find((s) => s.key === plan.sector).label}</span>
                    <button type="button" className="pl-x" onClick={onClose} aria-label="Close">
                        <Glyph name="close" />
                    </button>
                </div>
                <div className="pl-d-head">
                    <span className="pl-cover">
                        <PlanCover plan={plan} lazy={false} />
                    </span>
                    <div>
                        <h2 id="plDTitle" ref={title}>
                            {plan.title}
                        </h2>
                        {plan.subtitle && <p className="pl-subt">{plan.subtitle}</p>}
                        <span className="pl-st">
                            <i className={`pl-dot s-${status.key}`} />
                            {status.label} · {period(plan)}
                        </span>
                        <div className="pl-d-actions">
                            {pdf ? (
                                <a
                                    className="pl-btn gold"
                                    href={pdf}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <Glyph name="download" width={2} />
                                    Download PDF · {fileSize(plan.mb)}
                                </a>
                            ) : (
                                <SmartLink className="pl-btn gold" href="/download-center">
                                    <Glyph name="download" width={2} />
                                    Download from the Download Center
                                </SmartLink>
                            )}
                        </div>
                        {!pdf && (
                            <p className="pl-d-note">
                                A direct download for this plan is not set up yet, so the button opens the
                                PPDO Download Center.
                            </p>
                        )}
                    </div>
                </div>
                <div className="pl-d-facts">
                    <div>
                        <small>Period</small>
                        <strong>{period(plan)}</strong>
                    </div>
                    {plan.pages > 0 && (
                        <div>
                            <small>Pages</small>
                            <strong>{number(plan.pages)}</strong>
                        </div>
                    )}
                    <div>
                        <small>PDF size</small>
                        <strong>{fileSize(plan.mb)}</strong>
                    </div>
                </div>
                <div className="pl-d-sec">
                    <h4>About this plan</h4>
                    <p>{plan.summary}</p>
                </div>
                <div className="pl-d-sec">
                    <h4>{SCOPE_TITLES[plan.sector] || 'Scope'}</h4>
                    <ul className="pl-d-focus">
                        {plan.focus.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                </div>
                {plan.align.some(Boolean) && (
                    <div className="pl-d-sec">
                        <h4>Priorities served</h4>
                        <div className="pl-d-prios">
                            {plan.align.map(
                                (level, i) =>
                                    level > 0 && (
                                        <span className={`p${level}`} key={data.priorities[i]}>
                                            {data.priorities[i]}
                                        </span>
                                    ),
                            )}
                        </div>
                    </div>
                )}
                {plan.by && (
                    <div className="pl-d-sec">
                        <h4>Prepared by</h4>
                        <p>{plan.by}</p>
                    </div>
                )}
                <div className="pl-d-nav">
                    <button type="button" className="pl-btn ghost" onClick={() => onOpen(previous.id)}>
                        <Glyph name="previous" />
                        {previous.short}
                    </button>
                    <button type="button" className="pl-btn ghost" onClick={() => onOpen(next.id)}>
                        {next.short}
                        <Glyph name="next" />
                    </button>
                </div>
            </article>
        </div>
    );
}
