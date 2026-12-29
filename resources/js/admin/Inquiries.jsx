import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';

const STATUSES = { new: 'New', in_progress: 'In progress', closed: 'Closed' };
const DATE = new Intl.DateTimeFormat('en-PH', {
    timeZone: 'Asia/Manila',
    dateStyle: 'medium',
    timeStyle: 'short',
});

function Request({ inquiry, onChanged }) {
    const [status, setStatus] = useState(inquiry.status);
    const [note, setNote] = useState(inquiry.staff_note || '');
    const [message, setMessage] = useState('');
    const url = `/api/admin/inquiries/${inquiry.id}`;

    const save = async () => {
        try {
            await api('PUT', url, { status, staff_note: note || null });
            onChanged();
        } catch {
            setMessage('Not saved. Please try again.');
        }
    };
    const remove = async () => {
        if (!window.confirm(`Delete ${inquiry.ref} and the sender's details? This cannot be undone.`)) return;
        try {
            await api('DELETE', url);
            onChanged();
        } catch {
            setMessage('Not deleted. Please try again.');
        }
    };
    return (
        <li className="ad-card">
            <details>
                <summary>
                    <b>{inquiry.ref}</b> {inquiry.name} · {inquiry.type}
                    <small>
                        {DATE.format(new Date(inquiry.created_at))} · {STATUSES[inquiry.status]}
                    </small>
                </summary>
                <p>
                    <a href={`mailto:${inquiry.email}?subject=${encodeURIComponent(inquiry.ref)}`}>
                        {inquiry.email}
                    </a>
                    {inquiry.organization && ` · ${inquiry.organization}`}
                </p>
                <p className="ad-message">{inquiry.message}</p>
                <label className="ad-field">
                    Status
                    <select value={status} onChange={(e) => setStatus(e.target.value)}>
                        {Object.entries(STATUSES).map(([key, label]) => (
                            <option value={key} key={key}>
                                {label}
                            </option>
                        ))}
                    </select>
                </label>
                <label className="ad-field">
                    Staff note (not shown to the sender)
                    <textarea
                        rows={2}
                        maxLength={2000}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                    />
                </label>
                <div className="ad-actions">
                    <button type="button" className="ad-btn primary" onClick={save}>
                        Save
                    </button>
                    <button type="button" className="ad-btn danger" onClick={remove}>
                        Delete
                    </button>
                    <span role="status">{message}</span>
                </div>
            </details>
        </li>
    );
}

export function Inquiries() {
    const [filters, setFilters] = useState({ status: '', search: '', page: 1 });
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        try {
            const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
            setResult(await api('GET', `/api/admin/inquiries?${query}`));
            setError('');
        } catch {
            setError('The requests could not be loaded. Please reload the page.');
        }
    }, [filters]);
    useEffect(() => {
        const timer = setTimeout(load, 200);
        return () => clearTimeout(timer);
    }, [load]);

    const set = (change) => setFilters((current) => ({ ...current, page: 1, ...change }));
    return (
        <>
            <h1>Requests</h1>
            <div className="ad-filters">
                <input
                    type="search"
                    aria-label="Search requests"
                    placeholder="Reference, name, email or message"
                    value={filters.search}
                    onChange={(e) => set({ search: e.target.value })}
                />
                <select
                    aria-label="Status"
                    value={filters.status}
                    onChange={(e) => set({ status: e.target.value })}
                >
                    <option value="">All statuses</option>
                    {Object.entries(STATUSES).map(([key, label]) => (
                        <option value={key} key={key}>
                            {label}
                        </option>
                    ))}
                </select>
            </div>
            {error && (
                <p className="ad-error" role="alert">
                    {error}
                </p>
            )}
            {result && (
                <>
                    <p role="status">
                        {result.total} {result.total === 1 ? 'request' : 'requests'}
                    </p>
                    <ul className="ad-list">
                        {result.items.map((inquiry) => (
                            <Request
                                key={`${inquiry.id}-${inquiry.updated_at}`}
                                inquiry={inquiry}
                                onChanged={load}
                            />
                        ))}
                    </ul>
                    {result.pages > 1 && (
                        <div className="ad-actions">
                            <button
                                type="button"
                                className="ad-btn"
                                disabled={result.page === 1}
                                onClick={() => set({ page: result.page - 1 })}
                            >
                                ← Newer
                            </button>
                            <span>
                                Page {result.page} of {result.pages}
                            </span>
                            <button
                                type="button"
                                className="ad-btn"
                                disabled={result.page === result.pages}
                                onClick={() => set({ page: result.page + 1 })}
                            >
                                Older →
                            </button>
                        </div>
                    )}
                </>
            )}
        </>
    );
}
