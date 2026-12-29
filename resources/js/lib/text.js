const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape text before the map and chart engines put it into HTML. React components do not need this. */
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ENTITIES[c]);

/** Allow only web, in-page and same-site links; anything else becomes "#". */
export const safeHref = (value) =>
    /^(https?:\/\/|#|\/(?!\/))/i.test(String(value || '')) ? String(value) : '#';

export const isExternal = (href) => /^https?:\/\//i.test(String(href || ''));

export const number = (value, decimals = 0) =>
    Number(value).toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });

export const pad2 = (n) => String(n).padStart(2, '0');

/** Shorten text to a whole word and add an ellipsis. */
export const truncate = (text, max) =>
    text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, '')}…` : text;

export const longDate = (date) =>
    date.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });

/** The current calendar year in the Philippines, whatever the visitor's own time zone. */
export const currentYear = (now = new Date()) =>
    Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', year: 'numeric' }).format(now));

/** "(055) 500 1098" → "tel:+63555001098", so it dials from any phone. */
export const telHref = (phone) => {
    const digits = String(phone).replace(/[^\d+]/g, '');
    return `tel:${digits.startsWith('0') ? `+63${digits.slice(1)}` : digits}`;
};
