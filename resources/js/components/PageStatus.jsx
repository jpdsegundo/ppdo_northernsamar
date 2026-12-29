/** Shown while a page's data file loads, and when it cannot be loaded. */
export function PageStatus({ error, what }) {
    return (
        <div
            className="page-loading"
            role={error ? 'alert' : 'status'}
            aria-label={error ? undefined : 'Loading'}
        >
            {error && <p>{what} could not be loaded. Please reload the page.</p>}
        </div>
    );
}
