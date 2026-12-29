import { useState } from 'react';
import { api } from '@/lib/api';

export function SignIn({ onSignedIn }) {
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const submit = async (event) => {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            await api('POST', '/api/admin/session', Object.fromEntries(new FormData(event.currentTarget)));
            await onSignedIn();
        } catch (e) {
            setError(e.errors?.email?.[0] || 'Sign-in did not work. Reload the page and try again.');
            setBusy(false);
        }
    };
    return (
        <main className="ad-center">
            <form className="ad-card ad-signin" onSubmit={submit}>
                <img src="/img/brand/mark.webp" alt="" width={56} height={56} />
                <h1>Staff sign-in</h1>
                <label className="ad-field">
                    Email
                    <input name="email" type="email" autoComplete="username" required autoFocus />
                </label>
                <label className="ad-field">
                    Password
                    <input name="password" type="password" autoComplete="current-password" required />
                </label>
                {error && (
                    <p className="ad-error" role="alert">
                        {error}
                    </p>
                )}
                <button className="ad-btn primary" disabled={busy}>
                    {busy ? 'Signing in…' : 'Sign in'}
                </button>
            </form>
        </main>
    );
}
