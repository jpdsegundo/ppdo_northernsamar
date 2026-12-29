import { useEffect } from 'react';
import { useRouteError } from 'react-router';

/** Shown instead of a blank page when a component fails or a page file cannot be downloaded. */
export function ErrorScreen() {
    const error = useRouteError();
    useEffect(() => console.error(error), [error]);
    return (
        <div
            role="alert"
            style={{ maxWidth: '46ch', margin: '20vh auto', padding: 24, font: '400 1rem/1.6 var(--f-body)' }}
        >
            <h1 style={{ font: '700 1.6rem/1.2 var(--f-display)' }}>Something went wrong.</h1>
            <p>Please reload the page. If it happens again, call PPDO Northern Samar at (055) 500 1098.</p>
            <p>
                <button type="button" onClick={() => location.reload()}>
                    Reload the page
                </button>{' '}
                <a href="/">Go to the home page</a>
            </p>
        </div>
    );
}
