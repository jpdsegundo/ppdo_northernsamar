import { useState } from 'react';
import { driveDownload, driveId } from '@/lib/drive';
import { Icon } from '@/components/Icon';
import { useSite } from '@/components/SiteProvider';
import { RequestLink } from '@/components/links';
import { safeHref } from '@/lib/text';
import { Dialog } from './Dialog';

const downloadUrl = ({ file }) => (driveId(file) ? driveDownload(driveId(file)) : safeHref(file));

const line = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
};
const Glyph = ({ d }) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...line}>
        <path d={d} />
    </svg>
);

function OrderList() {
    const { orders } = useSite();
    const [year, setYear] = useState('all');
    const [query, setQuery] = useState('');
    const years = [...new Set(orders.map((o) => o.year))].sort((a, b) => b - a);
    const term = query.trim().toLowerCase();
    const rows = orders.filter(
        (o) =>
            (year === 'all' || o.year === year) &&
            (!term || `${o.number || ''} ${o.title}`.toLowerCase().includes(term)),
    );
    return (
        <>
            <p className="eo-lede">
                {orders.length} signed executive orders of the Provincial Governor, {years.at(-1)}–{years[0]}.
                Open a copy in Google Drive or download the PDF.
            </p>
            <div className="eo-tools">
                <label className="eo-search">
                    <span className="sr-only">Search orders</span>
                    <Icon name="search" />
                    <input
                        type="search"
                        placeholder="Search by number or title"
                        autoComplete="off"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </label>
                <div className="eo-years" role="group" aria-label="Filter by year">
                    {['all', ...years].map((y) => (
                        <button type="button" key={y} aria-pressed={y === year} onClick={() => setYear(y)}>
                            {y === 'all' ? 'All' : y}
                            <small>
                                {y === 'all' ? orders.length : orders.filter((o) => o.year === y).length}
                            </small>
                        </button>
                    ))}
                </div>
            </div>
            <div className="eo-list" aria-live="polite">
                {!rows.length && <p className="eo-empty">No orders match. Try another number or word.</p>}
                {years.map((y) => {
                    const group = rows.filter((o) => o.year === y);
                    if (!group.length) return null;
                    return [
                        <h4 className="eo-yr" key={y}>
                            {y}
                        </h4>,
                        ...group.map((order) => (
                            <div className="eo-row" key={order.id}>
                                <span className="eo-no">
                                    {order.number ? (
                                        `EO No. ${order.number}`
                                    ) : (
                                        <>
                                            EO <em>· {order.year}</em>
                                        </>
                                    )}
                                </span>
                                <p className="eo-t">{order.title}</p>
                                <span className="eo-acts">
                                    <a
                                        className="v"
                                        href={safeHref(order.file)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`View ${order.title}`}
                                    >
                                        <Glyph d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                                        View
                                    </a>
                                    <a
                                        className="d"
                                        href={downloadUrl(order)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`Download ${order.title}`}
                                    >
                                        <Glyph d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
                                        PDF
                                    </a>
                                </span>
                            </div>
                        )),
                    ];
                })}
            </div>
        </>
    );
}

export function OrdersDialog({ open, onClose }) {
    return (
        <Dialog
            id="eoModal"
            className="cdone eom"
            open={open}
            onClose={onClose}
            labelledBy="orders-title"
            initialFocus="#orders-title"
        >
            <div className="box">
                <button className="icon-btn x" type="button" onClick={onClose} aria-label="Close">
                    <Icon name="close" />
                </button>
                <span className="kicker">Executive Orders and Resolutions</span>
                <h3 id="orders-title" tabIndex={-1}>
                    Signed executive orders
                </h3>
                <OrderList />
                <p className="eo-note">
                    Resolutions will be added as signed copies are uploaded. Can’t find an order?{' '}
                    <RequestLink request="order">Send a data request</RequestLink>.
                </p>
            </div>
        </Dialog>
    );
}
