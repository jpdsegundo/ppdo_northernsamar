import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { period } from '@/lib/plans';
import { emptyValues, Field, toPayload } from './fields';

function Editor({ type, icons, item, onSaved, onCancel }) {
    const [values, setValues] = useState({ ...emptyValues(type.fields, icons), ...item?.data });
    const [published, setPublished] = useState(item?.published ?? true);
    const [errors, setErrors] = useState({});
    const [note, setNote] = useState('');

    const submit = async (event) => {
        event.preventDefault();
        setNote('Saving…');
        setErrors({});
        const url = `/api/admin/content/${type.key}`;
        const body = { published, data: toPayload(type.fields, values) };
        try {
            await (item ? api('PUT', `${url}/${item.id}`, body) : api('POST', url, body));
            onSaved();
        } catch (e) {
            setErrors(e.errors || {});
            setNote('Not saved. Check the marked fields.');
        }
    };

    return (
        <form className="ad-card" onSubmit={submit} noValidate>
            {type.fields.map((field) => (
                <Field
                    key={field.name}
                    field={field}
                    icons={icons}
                    value={values[field.name]}
                    error={errors[`data.${field.name}`]?.[0]}
                    onChange={(value) => setValues((v) => ({ ...v, [field.name]: value }))}
                />
            ))}
            <Field
                field={{ name: 'published', label: 'Show on the site', type: 'checkbox' }}
                value={published}
                onChange={setPublished}
            />
            <div className="ad-actions">
                <button className="ad-btn primary">Save</button>
                <button type="button" className="ad-btn" onClick={onCancel}>
                    Cancel
                </button>
                <span role="status">{note}</span>
            </div>
        </form>
    );
}

/** One editable list, such as Services or Updates. */
export function ContentList({ type, icons }) {
    const [items, setItems] = useState(null);
    const [editing, setEditing] = useState(null); // an item id, "new" or null
    const [error, setError] = useState('');
    const url = `/api/admin/content/${type.key}`;

    const load = useCallback(
        () =>
            api('GET', url).then(setItems, () =>
                setError('This list could not be loaded. Please reload the page.'),
            ),
        [url],
    );
    useEffect(() => {
        load();
    }, [load]);

    const attempt = async (action) => {
        setError('');
        try {
            await action();
        } catch (e) {
            setError(e.message);
        }
        await load();
    };
    const move = (index, step) => {
        const ids = items.map((item) => item.id);
        [ids[index], ids[index + step]] = [ids[index + step], ids[index]];
        return attempt(() => api('PUT', `${url}/order`, { ids }));
    };
    const remove = (item, title) => {
        if (window.confirm(`Delete “${title}”? This cannot be undone.`))
            attempt(() => api('DELETE', `${url}/${item.id}`));
    };
    const saved = () => {
        setEditing(null);
        load();
    };
    const byDate = type.fields.some((f) => f.name === 'published_on');

    return (
        <>
            <div className="ad-head">
                <h1>{type.label}</h1>
                <button type="button" className="ad-btn primary" onClick={() => setEditing('new')}>
                    Add
                </button>
            </div>
            {type.key === 'resources' && (
                <p>Development plans and executive orders have their own lists in the menu.</p>
            )}
            {error && (
                <p className="ad-error" role="alert">
                    {error}
                </p>
            )}
            {editing === 'new' && (
                <Editor type={type} icons={icons} onSaved={saved} onCancel={() => setEditing(null)} />
            )}
            <ul className="ad-list">
                {items?.map((item, i) => {
                    const title = item.data.title || item.data.label;
                    if (editing === item.id) {
                        return (
                            <li key={item.id}>
                                <Editor
                                    type={type}
                                    icons={icons}
                                    item={item}
                                    onSaved={saved}
                                    onCancel={() => setEditing(null)}
                                />
                            </li>
                        );
                    }
                    return (
                        <li className="ad-card ad-row" key={item.id}>
                            <div>
                                <b>{title}</b>
                                <small>
                                    {[
                                        item.data.category,
                                        item.data.number && `No. ${item.data.number}`,
                                        item.data.year,
                                        item.data.start && period(item.data),
                                        item.data.published_on,
                                        !item.published && 'Hidden',
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </small>
                            </div>
                            <div className="ad-actions">
                                {!byDate && (
                                    <>
                                        <button
                                            type="button"
                                            className="ad-btn"
                                            disabled={i === 0}
                                            onClick={() => move(i, -1)}
                                            aria-label={`Move ${title} up`}
                                        >
                                            ↑
                                        </button>
                                        <button
                                            type="button"
                                            className="ad-btn"
                                            disabled={i === items.length - 1}
                                            onClick={() => move(i, 1)}
                                            aria-label={`Move ${title} down`}
                                        >
                                            ↓
                                        </button>
                                    </>
                                )}
                                <button type="button" className="ad-btn" onClick={() => setEditing(item.id)}>
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    className="ad-btn danger"
                                    onClick={() => remove(item, title)}
                                >
                                    Delete
                                </button>
                            </div>
                        </li>
                    );
                })}
            </ul>
            {items?.length === 0 && <p>Nothing here yet.</p>}
        </>
    );
}
