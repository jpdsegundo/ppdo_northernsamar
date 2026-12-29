import { useRef, useState } from 'react';
import { api } from '@/lib/api';
import { useSite } from '@/components/SiteProvider';
import { Icon } from '@/components/Icon';

const EMPTY = { name: '', email: '', organization: '', type: '', message: '', website: '', consent: false };
const HINT = 'You’ll get a reference number as soon as you send.';

export function validateInquiry(values) {
    const errors = {};
    if (!values.name.trim()) errors.name = 'Enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim()))
        errors.email = 'Enter an email address like name@example.com.';
    if (!values.type) errors.type = 'Choose a topic.';
    if (!values.message.trim()) errors.message = 'Write a short message so we know how to help.';
    if (!values.consent) errors.consent = 'Please agree so we can process your request.';
    return errors;
}

/** Email link that carries the message, offered when the server cannot be reached. */
const mailto = (address, values) =>
    `mailto:${address}?subject=${encodeURIComponent(`PPDO request${values.type ? ` · ${values.type}` : ''}`)}&body=${encodeURIComponent(
        [`Name: ${values.name}`, values.organization && `Office: ${values.organization}`, '', values.message]
            .filter((line) => line !== false && line !== undefined)
            .join('\n'),
    )}`;

/** Contact and request form. It reports success only after the server has stored the message. */
export function InquiryForm({ topic = '', placeholder, onSent }) {
    const { settings, inquiry_types: types } = useSite();
    const [values, setValues] = useState({ ...EMPTY, type: types.includes(topic) ? topic : '' });
    const [errors, setErrors] = useState({});
    const [sending, setSending] = useState(false);
    const [failure, setFailure] = useState('');
    const form = useRef(null);

    const showErrors = (next) => {
        setErrors(next);
        form.current?.elements[Object.keys(next)[0]]?.focus();
    };

    const submit = async (event) => {
        event.preventDefault();
        setFailure('');
        const found = validateInquiry(values);
        if (Object.keys(found).length) return showErrors(found);
        setSending(true);
        try {
            const { ref } = await api('POST', '/api/inquiries', values);
            onSent({ ref, name: values.name.trim().split(' ')[0], email: values.email.trim() });
        } catch (error) {
            if (error.status === 422) {
                showErrors(Object.fromEntries(Object.entries(error.errors).map(([k, v]) => [k, v[0]])));
            } else if (error.status === 429) {
                setFailure('You have sent several messages in a short time. Please try again in an hour, or');
            } else if (error.status === 419) {
                setFailure('This page was open for a long time. Reload it and send again, or');
            } else {
                setFailure('Your message was not sent. Please try again, or');
            }
        } finally {
            setSending(false);
        }
        return undefined;
    };

    const bind = (name) => ({
        id: `inquiry-${name}`,
        name,
        value: values[name],
        'aria-invalid': Boolean(errors[name]),
        'aria-describedby': errors[name] ? `inquiry-${name}-error` : undefined,
        onChange: (event) => {
            setValues((v) => ({ ...v, [name]: event.target.value }));
            setErrors(({ [name]: _, ...others }) => others);
        },
    });
    const error = (name) => (
        <span className="err" id={`inquiry-${name}-error`}>
            {errors[name]}
        </span>
    );
    const cls = (name) => (errors[name] ? 'invalid' : undefined);

    return (
        <form className="glass rv in" id="cform" noValidate onSubmit={submit} ref={form}>
            <div className="fields" style={{ display: 'grid', gap: 18 }}>
                <div className="f2">
                    <label htmlFor="inquiry-name" className={cls('name')}>
                        Full name
                        <input {...bind('name')} autoComplete="name" maxLength={120} required />
                        {error('name')}
                    </label>
                    <label htmlFor="inquiry-email" className={cls('email')}>
                        Email
                        <input
                            {...bind('email')}
                            type="email"
                            autoComplete="email"
                            maxLength={254}
                            required
                        />
                        {error('email')}
                    </label>
                </div>
                <div className="f2">
                    <label htmlFor="inquiry-organization" className={cls('organization')}>
                        <span>
                            Office or organisation <span className="opt">(optional)</span>
                        </span>
                        <input {...bind('organization')} autoComplete="organization" maxLength={160} />
                        {error('organization')}
                    </label>
                    <label htmlFor="inquiry-type" className={cls('type')}>
                        What is this about?
                        <select {...bind('type')} required>
                            <option value="">Choose a topic</option>
                            {types.map((type) => (
                                <option key={type}>{type}</option>
                            ))}
                        </select>
                        {error('type')}
                    </label>
                </div>
                <label htmlFor="inquiry-message" className={cls('message')}>
                    Message
                    <textarea {...bind('message')} maxLength={4000} required placeholder={placeholder} />
                    {error('message')}
                </label>
                <div className="hp" aria-hidden="true">
                    <label htmlFor="inquiry-website">
                        Website
                        <input {...bind('website')} tabIndex={-1} autoComplete="off" />
                    </label>
                </div>
                <label className={`consent${errors.consent ? ' invalid' : ''}`} htmlFor="inquiry-consent">
                    <input
                        type="checkbox"
                        id="inquiry-consent"
                        name="consent"
                        checked={values.consent}
                        onChange={(event) => {
                            setValues((v) => ({ ...v, consent: event.target.checked }));
                            setErrors(({ consent: _, ...others }) => others);
                        }}
                    />
                    <span>
                        {settings.privacy_notice
                            ? `I have read and agree to this privacy notice: ${settings.privacy_notice}`
                            : 'I agree that PPDO may use my details to reply to this request, in line with the Data Privacy Act of 2012.'}
                    </span>
                    {error('consent')}
                </label>
                <div className="form-foot">
                    <small className="form-status" role="status">
                        {sending && 'Sending…'}
                        {!sending && !failure && HINT}
                        {!sending && failure && (
                            <span className="form-failure">
                                {failure}{' '}
                                <a href={mailto(settings.contact_email, values)}>email it to PPDO</a> or call{' '}
                                {settings.contact_phone}.
                            </span>
                        )}
                    </small>
                    <button className="btn btn-primary" type="submit" disabled={sending}>
                        Send message
                        <Icon name="plane" />
                    </button>
                </div>
            </div>
        </form>
    );
}
