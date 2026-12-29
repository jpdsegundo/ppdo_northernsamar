import { useEffect, useRef } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex="0"]';

/**
 * Modal shell shared by every pop-up: Escape and backdrop close it, focus stays inside while it is open
 * and returns to the control that opened it, and the page behind does not scroll.
 */
export function Dialog({ open, onClose, className, labelledBy, label, initialFocus, id, children }) {
    const ref = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const opener = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const timer = setTimeout(() => {
            const target = initialFocus && ref.current?.querySelector(initialFocus);
            (target || ref.current?.querySelector(FOCUSABLE))?.focus();
        }, 50);
        return () => {
            clearTimeout(timer);
            document.body.style.overflow = previousOverflow;
            if (opener?.isConnected) opener.focus();
        };
    }, [open, initialFocus]);

    const onKeyDown = (event) => {
        if (event.key === 'Escape') {
            event.stopPropagation();
            onClose();
        }
        if (event.key !== 'Tab') return;
        const items = [...ref.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
        if (!items.length) return;
        const [first, last] = [items[0], items[items.length - 1]];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    };

    return (
        <div
            ref={ref}
            id={id}
            className={`${className}${open ? ' open' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            aria-labelledby={labelledBy}
            aria-hidden={!open}
            onKeyDown={onKeyDown}
            onMouseDown={(event) => event.target === event.currentTarget && onClose()}
        >
            {open && children}
        </div>
    );
}
