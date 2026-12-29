import { Link } from 'react-router';
import { isExternal, safeHref } from '@/lib/text';
import { scrollToId } from '@/lib/hooks';
import { useDialogs } from './dialogs/context';

/** A link whose address comes from the database: routes stay in the app, other sites open in a new tab. */
export function SmartLink({ href, children, ...rest }) {
    const safe = safeHref(href);
    if (isExternal(safe)) {
        return (
            <a href={safe} target="_blank" rel="noopener noreferrer" {...rest}>
                {children}
            </a>
        );
    }
    return (
        <Link to={safe.startsWith('#') ? `/${safe}` : safe} {...rest}>
            {children}
        </Link>
    );
}

/** Scroll to a section of the current page without changing the address. */
export function JumpLink({ to, children, ...rest }) {
    return (
        <a
            href={`#${to}`}
            onClick={(event) => {
                event.preventDefault();
                scrollToId(to);
            }}
            {...rest}
        >
            {children}
        </a>
    );
}

/** Opens the request pop-up with the wording named in data/requests.js. */
export function RequestLink({ request, as = 'a', children, ...rest }) {
    const { openRequest } = useDialogs();
    const open = (event) => {
        event.preventDefault();
        openRequest(request);
    };
    if (as === 'button') {
        return (
            <button type="button" aria-haspopup="dialog" onClick={open} {...rest}>
                {children}
            </button>
        );
    }
    return (
        <a href="/#contact" aria-haspopup="dialog" onClick={open} {...rest}>
            {children}
        </a>
    );
}
