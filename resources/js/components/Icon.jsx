/* Every icon on the site, by name. Use <Icon name="search" />. */
const line = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
};

const ICONS = {
    clock: {
        svg: { ...line, strokeLinejoin: 'miter' },
        body: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
            </>
        ),
    },
    calendar: {
        svg: { ...line, strokeLinejoin: 'miter' },
        body: (
            <>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M3 10h18M8 3v4M16 3v4" />
            </>
        ),
    },
    thermometer: {
        svg: { ...line, strokeLinejoin: 'miter' },
        body: (
            <>
                <path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0Z" />
            </>
        ),
    },
    globe: {
        svg: { ...line, strokeLinejoin: 'miter' },
        body: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z" />
            </>
        ),
    },
    search: {
        svg: { ...line, strokeLinejoin: 'miter' },
        body: (
            <>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
            </>
        ),
    },
    menu: {
        svg: { ...line, strokeLinejoin: 'miter' },
        body: (
            <>
                <path d="M4 7h16M4 12h16M4 17h16" />
            </>
        ),
    },
    close: {
        svg: { ...line, strokeLinejoin: 'miter' },
        body: (
            <>
                <path d="M6 6l12 12M18 6 6 18" />
            </>
        ),
    },
    arrowRight: {
        svg: { ...line, strokeLinejoin: 'miter' },
        body: (
            <>
                <path d="M5 12h14M13 6l6 6-6 6" />
            </>
        ),
    },
    chevron: {
        svg: { ...line, strokeWidth: 2.4 },
        body: (
            <>
                <path d="m9 6 6 6-6 6" />
            </>
        ),
    },
    pin: {
        svg: { ...line },
        body: (
            <>
                <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
                <circle cx="12" cy="9.5" r="2.5" />
            </>
        ),
    },
    trend: {
        svg: { ...line },
        body: (
            <>
                <path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6" />
            </>
        ),
    },
    building: {
        svg: { ...line },
        body: (
            <>
                <path d="M3 10 12 4l9 6M5 10v9h14v-9M9 19v-5h6v5" />
            </>
        ),
    },
    info: {
        svg: { ...line, strokeLinejoin: 'miter' },
        body: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v5M12 16h.01" />
            </>
        ),
    },
    arrowOut: {
        svg: { ...line, width: 16, height: 16 },
        body: (
            <>
                <path d="M5 12h14M13 6l6 6-6 6" />
            </>
        ),
    },
    previous: {
        svg: { ...line, strokeLinejoin: 'miter' },
        body: (
            <>
                <path d="m15 6-6 6 6 6" />
            </>
        ),
    },
    next: {
        svg: { ...line, strokeLinejoin: 'miter' },
        body: (
            <>
                <path d="m9 6 6 6-6 6" />
            </>
        ),
    },
    send: {
        svg: { ...line },
        body: (
            <>
                <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />
            </>
        ),
    },
    plane: {
        svg: { ...line, strokeLinejoin: 'miter' },
        body: (
            <>
                <path d="m4 12 16-8-6 16-2-7-8-1Z" />
            </>
        ),
    },
    check: {
        svg: { ...line, strokeWidth: 2.4 },
        body: (
            <>
                <path d="m5 12 5 5L19 7" />
            </>
        ),
    },
    grid: {
        svg: { ...line, strokeLinejoin: 'miter', strokeLinecap: 'butt' },
        body: (
            <>
                <rect x="4" y="4" width="7" height="7" rx="1.5" />
                <rect x="13" y="4" width="7" height="7" rx="1.5" />
                <rect x="4" y="13" width="7" height="7" rx="1.5" />
                <rect x="13" y="13" width="7" height="7" rx="1.5" />
            </>
        ),
    },
    list: {
        svg: { ...line, strokeLinejoin: 'miter' },
        body: (
            <>
                <path d="M9 6h11M9 12h11M9 18h11" />
                <circle cx="4.5" cy="6" r="1" />
                <circle cx="4.5" cy="12" r="1" />
                <circle cx="4.5" cy="18" r="1" />
            </>
        ),
    },
    star: {
        body: (
            <>
                <path d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z" fill="#E8B04B" />
            </>
        ),
    },
    shield: {
        body: (
            <>
                <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
                <path d="M8.5 12l2.5 2.5 4.5-5" />
            </>
        ),
    },
    growth: {
        body: (
            <>
                <path d="M3 17l6-6 4 4 8-8" />
                <path d="M15 7h6v6" />
            </>
        ),
    },
    smile: {
        body: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M8 14c1 1.5 2.4 2.2 4 2.2s3-.7 4-2.2M9 9.5h.01M15 9.5h.01" />
            </>
        ),
    },
    flag: {
        body: (
            <>
                <path d="M4 21V4m0 1h11l-2 3.5L15 12H4" />
            </>
        ),
    },
    sprout: {
        body: (
            <>
                <path d="M12 21v-7m0 0c0-4 3-7 7-7 0 4-3 7-7 7zm0 0C12 10 9 7 5 7c0 4 3 7 7 7z" />
            </>
        ),
    },
    network: {
        body: (
            <>
                <circle cx="12" cy="12" r="3" />
                <circle cx="4.5" cy="6" r="2" />
                <circle cx="19.5" cy="6" r="2" />
                <circle cx="4.5" cy="18" r="2" />
                <circle cx="19.5" cy="18" r="2" />
                <path d="M6.3 7l3.3 3M17.7 7l-3.3 3M6.3 17l3.3-3M17.7 17l-3.3-3" />
            </>
        ),
    },
    peace: {
        body: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 3v18M12 12l-6.4 6.4M12 12l6.4 6.4" />
            </>
        ),
    },
    leaf: {
        body: (
            <>
                <path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15M5 19l8-8" />
            </>
        ),
    },
    house: {
        body: (
            <>
                <path d="M3 11l9-7 9 7M5 10v10h14V10" />
                <path d="M10 20v-5h4v5" />
            </>
        ),
    },
    wheat: {
        body: (
            <>
                <path d="M12 21V8" />
                <path d="M12 8c-3 0-5-2-5-5 3 0 5 2 5 5zm0 0c3 0 5-2 5-5-3 0-5 2-5 5zM12 14c-3 0-5-2-5-5 3 0 5 2 5 5zm0 0c3 0 5-2 5-5-3 0-5 2-5 5z" />
            </>
        ),
    },
    road: {
        body: (
            <>
                <path d="M8 3L4 21M16 3l4 18M12 4v3M12 10v3M12 16v3" />
            </>
        ),
    },
    heartbeat: {
        body: (
            <>
                <path d="M20.8 8.6a5 5 0 0 0-8.8-3.2A5 5 0 0 0 3.2 8.6C3.2 14 12 20 12 20s8.8-6 8.8-11.4z" />
                <path d="M7 11h3l1.5-2.5L13 13l1.5-2H17" />
            </>
        ),
    },
    briefcase: {
        body: (
            <>
                <rect x="3" y="7" width="18" height="13" rx="2" />
                <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
            </>
        ),
    },
    education: {
        body: (
            <>
                <path d="M2 9l10-5 10 5-10 5z" />
                <path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6" />
            </>
        ),
    },
    government: {
        body: (
            <>
                <path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" />
            </>
        ),
    },
    nature: {
        body: (
            <>
                <path d="M12 21v-5M6.5 16h11L12 4z" />
                <path d="M2 21c2-1.2 4-1.2 6 0s4 1.2 6 0 4-1.2 6 0" />
            </>
        ),
    },
    download: {
        svg: { ...line },
        body: (
            <>
                <path d="M12 4v12M6 11l6 6 6-6M5 20h14" />
            </>
        ),
    },
    rows: {
        svg: { ...line, strokeLinejoin: 'miter' },
        body: (
            <>
                <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
            </>
        ),
    },
    notice: {
        svg: { fill: 'none', strokeWidth: 2 },
        body: (
            <>
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v5M12 16h.01" />
            </>
        ),
    },
    map: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z" />
                <path d="M9 4v14M15 6v14" />
            </>
        ),
    },
    doc: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M6 3h9l4 4v14H6z" />
                <path d="M14 3v5h5M9 13h7M9 17h5" />
            </>
        ),
    },
    chart: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
            </>
        ),
    },
    users: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <circle cx="9" cy="8" r="3.5" />
                <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
            </>
        ),
    },
    contentClock: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
            </>
        ),
    },
    pulse: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M3 12h4l3-8 4 16 3-8h4" />
            </>
        ),
    },
    contentDownload: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
            </>
        ),
    },
    hands: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M8 12h8M12 8v8" />
                <circle cx="12" cy="12" r="9" />
            </>
        ),
    },
    heart: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10Z" />
            </>
        ),
    },
    waves: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M12 3v7M8.5 6.5 12 10l3.5-3.5" />
            </>
        ),
    },
    contentSprout: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M12 21V11M12 11c0-4 3-7 7-7 0 4-3 7-7 7ZM12 14c0-3-2.5-5.5-6-5.5 0 3.5 2.5 5.5 6 5.5Z" />
            </>
        ),
    },
    contentLeaf: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M12 22V12M12 12C12 7 8 4 3 4c0 5 4 8 9 8ZM12 12c0-4 3-7 8-7 0 4-3 7-8 7Z" />
            </>
        ),
    },
    contentWheat: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M12 22V8M12 8c-2-1-3-3-3-5 2 0 3 2 3 5Zm0 0c2-1 3-3 3-5-2 0-3 2-3 5ZM12 13c-2-1-4-1-5-3 2-1 4 0 5 3Zm0 0c2-1 4-1 5-3-2-1-4 0-5 3Z" />
            </>
        ),
    },
    contentNetwork: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <circle cx="12" cy="5" r="2.5" />
                <circle cx="5" cy="18" r="2.5" />
                <circle cx="19" cy="18" r="2.5" />
                <path d="M12 7.5v4M12 11.5 6.5 16M12 11.5l5.5 4.5" />
            </>
        ),
    },
    book: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Z" />
                <path d="M4 19V5M8 7h7" />
            </>
        ),
    },
    seal: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M7 3h7l4 4v14H7z" />
                <path d="M14 3v4h4M10 11h5M10 14h5" />
                <circle cx="9" cy="18" r="2.2" />
            </>
        ),
    },
    form: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <rect x="5" y="3" width="14" height="18" rx="2" />
                <path d="M9 8h6M9 12h6M9 16h3" />
            </>
        ),
    },
    contentPin: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
                <circle cx="12" cy="9.5" r="2.5" />
            </>
        ),
    },
    mail: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
            </>
        ),
    },
    phone: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
            </>
        ),
    },
    plus: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M12 5v14M5 12h14" />
            </>
        ),
    },
    megaphone: {
        svg: { ...line, strokeWidth: 1.8 },
        body: (
            <>
                <path d="M4 10v4h3l8 4V6L7 10H4Z" />
                <path d="M18 9.5a3.5 3.5 0 0 1 0 5M8 14l1 5h2.5l-1-4" />
            </>
        ),
    },
};

/** Names staff can choose for services, priorities and news cards, mapped to the icons above. */
const CONTENT = {
    map: 'map',
    doc: 'doc',
    chart: 'chart',
    users: 'users',
    clock: 'contentClock',
    pulse: 'pulse',
    download: 'contentDownload',
    hands: 'hands',
    heart: 'heart',
    waves: 'waves',
    sprout: 'contentSprout',
    leaf: 'contentLeaf',
    wheat: 'contentWheat',
    network: 'contentNetwork',
    book: 'book',
    seal: 'seal',
    form: 'form',
    pin: 'contentPin',
    mail: 'mail',
    phone: 'phone',
    plus: 'plus',
};

export function Icon({ name, strokeWidth, className }) {
    const icon = ICONS[name] || ICONS.doc;
    return (
        <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            {...icon.svg}
            {...(strokeWidth ? { strokeWidth } : {})}
            className={className}
        >
            {icon.body}
        </svg>
    );
}

/** An icon picked in the admin panel. Unknown names fall back to a document. */
export const ContentIcon = ({ name, ...rest }) => (
    <Icon name={CONTENT[name] || (ICONS[name] ? name : 'doc')} {...rest} />
);
