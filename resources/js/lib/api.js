const cache = new Map();

/** Load a JSON data file once; every caller shares the same promise. A failed load can be retried. */
export function loadJson(url) {
    if (!cache.has(url)) {
        cache.set(
            url,
            fetch(url, { headers: { Accept: 'application/json' } })
                .then((res) => {
                    if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
                    return res.json();
                })
                .catch((error) => {
                    cache.delete(url);
                    throw error;
                }),
        );
    }
    return cache.get(url);
}

export class ApiError extends Error {
    constructor(status, body) {
        super(body?.message || `Request failed (${status})`);
        this.status = status;
        this.errors = body?.errors || {};
    }
}

const xsrfToken = () => {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
};

/** Send a JSON request to Laravel with the CSRF token. Throws ApiError when the server says no. */
export async function api(method, url, data) {
    const res = await fetch(url, {
        method,
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': xsrfToken(),
            ...(data === undefined ? {} : { 'Content-Type': 'application/json' }),
        },
        body: data === undefined ? undefined : JSON.stringify(data),
    });
    const body = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) throw new ApiError(res.status, body);
    return body;
}
