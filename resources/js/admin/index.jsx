import '../../css/fonts.css';
import '../../css/tokens.css';
import '../../css/admin.css';
import { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, NavLink, Outlet, useOutletContext, useParams } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { ErrorScreen } from '@/components/ErrorScreen';
import { api } from '@/lib/api';
import { ContentList } from './ContentList';
import { Inquiries } from './Inquiries';
import { Settings } from './Settings';
import { SignIn } from './SignIn';

/** Staff frame: asks for a sign-in, then shows the menu and the chosen screen. */
function Admin() {
    const [user, setUser] = useState(undefined);
    const [schema, setSchema] = useState(null);
    const [failed, setFailed] = useState(false);

    const load = useCallback(async () => {
        try {
            const session = await api('GET', '/api/admin/session');
            if (session.user) setSchema(await api('GET', '/api/admin/schema'));
            setUser(session.user);
        } catch {
            setFailed(true);
        }
    }, []);
    useEffect(() => {
        load();
    }, [load]);

    const signOut = async () => {
        await api('DELETE', '/api/admin/session');
        location.assign('/admin');
    };

    if (failed) return <p className="ad-center">The staff page could not be loaded. Please reload it.</p>;
    if (user === undefined) return <p className="ad-center">Loading…</p>;
    if (!user) return <SignIn onSignedIn={load} />;
    return (
        <div className="ad">
            <header className="ad-top">
                <a href="/" className="ad-brand">
                    <img src="/img/brand/mark.webp" alt="" width={36} height={36} />
                    <b>PPDO staff</b>
                </a>
                <span>{user.name}</span>
                <button type="button" className="ad-btn" onClick={signOut}>
                    Sign out
                </button>
            </header>
            <nav className="ad-nav" aria-label="Staff">
                <NavLink to="/admin/inquiries">Requests</NavLink>
                {schema.types.map((type) => (
                    <NavLink to={`/admin/content/${type.key}`} key={type.key}>
                        {type.label}
                    </NavLink>
                ))}
                <NavLink to="/admin/settings">Office details</NavLink>
            </nav>
            <main className="ad-main">
                <Outlet context={schema} />
            </main>
        </div>
    );
}

function ContentScreen() {
    const { types, icons } = useOutletContext();
    const { type: key } = useParams();
    const type = types.find((t) => t.key === key);
    return type ? (
        <ContentList key={key} type={type} icons={icons} />
    ) : (
        <Navigate to="/admin/inquiries" replace />
    );
}

function SettingsScreen() {
    return <Settings fields={useOutletContext().settings} />;
}

const router = createBrowserRouter([
    {
        path: '/admin',
        element: <Admin />,
        errorElement: <ErrorScreen />,
        children: [
            { index: true, element: <Navigate to="/admin/inquiries" replace /> },
            { path: 'inquiries', element: <Inquiries /> },
            { path: 'content/:type', element: <ContentScreen /> },
            { path: 'settings', element: <SettingsScreen /> },
            { path: '*', element: <Navigate to="/admin/inquiries" replace /> },
        ],
    },
]);

createRoot(document.getElementById('app')).render(<RouterProvider router={router} />);
