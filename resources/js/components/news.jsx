/* Cards for the Updates section: staff news from the database and the latest Facebook posts. */
import { useEffect, useState } from 'react';
import { longDate, safeHref, truncate } from '@/lib/text';
import { ArrowBox } from './ArrowBox';
import { ContentIcon } from './Icon';
import { SmartLink } from './links';

/** Latest posts of the PPDO Facebook page. An empty list when the server has no token or Facebook is down. */
export function useFacebookPosts() {
    const [posts, setPosts] = useState([]);
    useEffect(() => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 6000);
        fetch('/api/facebook-posts', { headers: { Accept: 'application/json' }, signal: controller.signal })
            .then((res) => (res.ok ? res.json() : { posts: [] }))
            .then((body) =>
                setPosts((body.posts || []).filter((p) => p.link && (p.message || p.image)).slice(0, 6)),
            )
            .catch(() => {})
            .finally(() => clearTimeout(timer));
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, []);
    return posts;
}

const Picture = ({ src, icon, ...rest }) =>
    src ? (
        <div className="ph">
            <img src={src} alt="" loading="lazy" {...rest} />
        </div>
    ) : (
        <div className="ph icon t-sky">
            <ContentIcon name={icon} strokeWidth={1.5} />
        </div>
    );

export function NewsCard({ item }) {
    const body = (
        <>
            <Picture src={item.image} icon={item.icon} />
            <div className="bd">
                <span className="lbl">{item.category}</span>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                <div className="foot">
                    <time dateTime={item.published_on}>
                        {item.illustrative ? 'Topic' : longDate(new Date(`${item.published_on}T00:00:00`))}
                    </time>
                    {item.link && (
                        <span className="lnk">
                            {item.link_label || 'Read more'}
                            <ArrowBox />
                        </span>
                    )}
                </div>
            </div>
        </>
    );
    return item.link ? (
        <SmartLink className="post glass" href={item.link}>
            {body}
        </SmartLink>
    ) : (
        <article className="post glass">{body}</article>
    );
}

export function splitPost(message) {
    const lines = String(message || '')
        .trim()
        .split(/\n+/);
    const first = lines[0] || '';
    const rest = lines.slice(1).join(' ').trim() || (first.length > 90 ? first : '');
    return { title: truncate(first || 'Facebook post', 90), body: truncate(rest, 160) };
}

export function FacebookCard({ post }) {
    const { title, body } = splitPost(post.message);
    const date = new Date(post.created_time);
    return (
        <a
            className="post glass fb-post"
            href={safeHref(post.link)}
            target="_blank"
            rel="noopener noreferrer"
        >
            <Picture src={post.image} icon="megaphone" referrerPolicy="no-referrer" />
            <div className="bd">
                <span className="lbl">
                    <svg className="fb-i" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                            fill="currentColor"
                            d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z"
                        />
                    </svg>
                    Facebook
                </span>
                <h3>{title}</h3>
                {body && <p>{body}</p>}
                <div className="foot">
                    {Number.isNaN(date.getTime()) ? (
                        <span />
                    ) : (
                        <time dateTime={post.created_time}>{longDate(date)}</time>
                    )}
                    <span className="lnk">
                        View post
                        <ArrowBox />
                    </span>
                </div>
            </div>
        </a>
    );
}
