/* Form inputs drawn from the field descriptions in config/content.php. */
import { useId } from 'react';

export const emptyValues = (fields, icons = []) =>
    Object.fromEntries(
        fields.map((f) => [
            f.name,
            {
                checkbox: false,
                lines: [],
                icon: f.required ? (icons[0] ?? '') : '',
                select: f.required ? (f.options?.[0]?.value ?? '') : '',
            }[f.type] ?? '',
        ]),
    );

/** Empty inputs become null, so optional fields pass validation. */
export const toPayload = (fields, values) =>
    Object.fromEntries(
        fields.map((f) => {
            const value = values[f.name];
            if (f.type === 'lines') return [f.name, value.map((line) => line.trim()).filter(Boolean)];
            if (f.type === 'number' && value !== '' && value !== null) return [f.name, Number(value)];
            return [f.name, value === '' ? null : value];
        }),
    );

function Input({ field, value, onChange, icons, ...props }) {
    const text = { ...props, value: value ?? '', onChange: (e) => onChange(e.target.value) };
    switch (field.type) {
        case 'checkbox':
            return (
                <input
                    {...props}
                    required={false}
                    type="checkbox"
                    checked={Boolean(value)}
                    onChange={(e) => onChange(e.target.checked)}
                />
            );
        case 'textarea':
            return <textarea {...text} rows={3} />;
        case 'lines':
            return (
                <textarea
                    {...props}
                    rows={4}
                    value={(value || []).join('\n')}
                    onChange={(e) => onChange(e.target.value.split('\n'))}
                />
            );
        case 'icon':
            return (
                <select {...text}>
                    {!field.required && <option value="">None</option>}
                    {icons.map((icon) => (
                        <option key={icon}>{icon}</option>
                    ))}
                </select>
            );
        case 'select':
            return (
                <select {...text}>
                    {!field.required && <option value="">None</option>}
                    {field.options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            );
        case 'number':
            return <input {...text} type="number" step="any" />;
        case 'date':
            return <input {...text} type="date" />;
        default:
            return <input {...text} type="text" />;
    }
}

export function Field({ field, value, onChange, error, icons = [] }) {
    const id = useId();
    return (
        <div className={`ad-field ${field.type}`}>
            <label htmlFor={id}>{field.label}</label>
            <Input
                id={id}
                field={field}
                value={value}
                onChange={onChange}
                icons={icons}
                required={field.required}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
            />
            {error && (
                <span className="ad-error" id={`${id}-error`}>
                    {error}
                </span>
            )}
        </div>
    );
}
