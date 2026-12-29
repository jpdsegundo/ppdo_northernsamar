/* Library and download center pieces: category tabs, book-style cards and list rows. */
import {
    cardCategory,
    DOCUMENT_ICONS,
    DOCUMENT_TONES,
    ORDERS_CATEGORY,
    shortCategory,
} from '@/lib/documents';
import { driveDownload, fileSize } from '@/lib/drive';
import { useDialogs } from './dialogs/context';
import { ContentIcon, Icon } from './Icon';
import { useSite } from './SiteProvider';
import { SmartLink } from './links';

export function CategoryTabs({ className, label, categories, value, onChange }) {
    return (
        <div className={className} role="group" aria-label={label}>
            {['all', ...categories].map((c) => (
                <button type="button" key={c} aria-pressed={c === value} onClick={() => onChange(c)}>
                    {c === 'all' ? 'All' : shortCategory(c)}
                </button>
            ))}
        </div>
    );
}

const orderYears = (orders) => {
    const years = orders.map((o) => o.year);
    return `${Math.min(...years)}–${Math.max(...years)}`;
};

function Cover({ document: d }) {
    if (d.cover) return <img src={d.cover} alt="" loading="lazy" />;
    return (
        <span className="db-tcover">
            <span className="tk">Province of Northern Samar</span>
            <span className="tg">{d.short || cardCategory(d.category)}</span>
            <span className="tl">{d.title}</span>
        </span>
    );
}

export function DocumentCard({ document: d, index }) {
    const { orders } = useSite();
    const { openOrders } = useDialogs();
    const style = {
        '--t': DOCUMENT_TONES[d.category] || '#E8B04B',
        animationDelay: `${Math.min(index, 12) * 35}ms`,
    };
    const category = <span className="db-sct">{cardCategory(d.category)}</span>;

    if (d.category === ORDERS_CATEGORY && orders.length) {
        const open = (event) => {
            event.preventDefault();
            openOrders();
        };
        return (
            <article className="doc-book" style={style}>
                <a
                    className="db-cover"
                    href="/download-center"
                    onClick={open}
                    aria-haspopup="dialog"
                    aria-label={`Open the list of ${d.title}`}
                >
                    <Cover document={d} />
                </a>
                {category}
                <h3 className="db-ttl">
                    <a href="/download-center" onClick={open} aria-haspopup="dialog">
                        {d.title}
                    </a>
                </h3>
                <div className="db-meta">
                    <span className="db-per">
                        {orders.length} signed orders · {orderYears(orders)}
                    </span>
                </div>
            </article>
        );
    }
    return (
        <article className="doc-book" style={style}>
            <SmartLink className="db-cover" href={d.url} aria-label={`Open ${d.title}`}>
                <Cover document={d} />
                {d.driveId && <span className="db-badge">{d.status}</span>}
            </SmartLink>
            {category}
            <h3 className="db-ttl">
                <SmartLink href={d.url}>{d.title}</SmartLink>
            </h3>
            {!d.driveId && (
                <div className="db-meta">
                    <span className="db-per">{d.status}</span>
                    <span>File to follow</span>
                </div>
            )}
        </article>
    );
}

export function DocumentRow({ document: d }) {
    const { orders } = useSite();
    const { openOrders } = useDialogs();
    const icon = (
        <span className="ic">
            <ContentIcon name={DOCUMENT_ICONS[d.category]} />
        </span>
    );
    if (d.category === ORDERS_CATEGORY && orders.length) {
        return (
            <div className="dc-row">
                {icon}
                <div>
                    <h3>{d.title}</h3>
                    <p>
                        {orders.length} signed executive orders of the Provincial Governor,{' '}
                        {orderYears(orders)}. Search by number or title, then view or download each order.
                    </p>
                    <span className="t hl">EOs and Resolutions · {orders.length} orders</span>
                </div>
                <button type="button" className="dc-act" onClick={openOrders} aria-haspopup="dialog">
                    <ContentIcon name="doc" strokeWidth={2} />
                    View orders
                </button>
            </div>
        );
    }
    return (
        <div className="dc-row">
            {icon}
            <div>
                <h3>{d.title}</h3>
                <p>{d.description}</p>
                <span className={`t${d.driveId ? ' hl' : ''}`}>
                    {shortCategory(d.category)}
                    {d.status && ` · ${d.status}`}
                </span>
            </div>
            {d.driveId ? (
                <a
                    className="dc-act"
                    href={driveDownload(d.driveId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Download ${d.title}`}
                >
                    <ContentIcon name="download" strokeWidth={2} />
                    PDF{d.size ? ` · ${fileSize(d.size)}` : ''}
                </a>
            ) : (
                <SmartLink className="dc-act" href={d.url} aria-label={`Open ${d.title}`}>
                    <Icon name="arrowRight" />
                    Open
                </SmartLink>
            )}
        </div>
    );
}
