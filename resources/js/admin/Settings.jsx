import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Field, toPayload } from './fields';

export function Settings({ fields }) {
    const [values, setValues] = useState(null);
    const [errors, setErrors] = useState({});
    const [note, setNote] = useState('');

    useEffect(() => {
        api('GET', '/api/admin/settings').then(setValues, () =>
            setNote('The office details could not be loaded.'),
        );
    }, []);

    const submit = async (event) => {
        event.preventDefault();
        setNote('Saving…');
        setErrors({});
        try {
            setValues(await api('PUT', '/api/admin/settings', toPayload(fields, values)));
            setNote('Saved. The site now shows these details.');
        } catch (e) {
            setErrors(e.errors || {});
            setNote('Not saved. Check the marked fields.');
        }
    };

    return (
        <>
            <h1>Office details</h1>
            {values && (
                <form className="ad-card" onSubmit={submit} noValidate>
                    {fields.map((field) => (
                        <Field
                            key={field.name}
                            field={field}
                            value={values[field.name]}
                            error={errors[field.name]?.[0]}
                            onChange={(value) => setValues((v) => ({ ...v, [field.name]: value }))}
                        />
                    ))}
                    <button className="ad-btn primary">Save</button>
                </form>
            )}
            <p role="status">{note}</p>
        </>
    );
}
