import { useState } from 'react';
import { Link } from 'react-router';
import { currentYear } from '@/lib/text';
import { useScrollFrame } from '@/lib/hooks';
import { useSite } from './SiteProvider';
import { Brand } from './Header';

export function Footer() {
    const { settings } = useSite();
    return (
        <footer>
            <div className="wrap">
                <div className="foot">
                    <div>
                        <Brand large />
                        <p style={{ color: 'var(--mist)', marginTop: 18, maxWidth: '38ch' }}>
                            {settings.office_address}
                        </p>
                    </div>
                    <div>
                        <h3>Explore</h3>
                        <ul>
                            <li>
                                <Link to="/#services">Services</Link>
                            </li>
                            <li>
                                <Link to="/#data">Province in numbers</Link>
                            </li>
                            <li>
                                <Link to="/#map">Municipality map</Link>
                            </li>
                            <li>
                                <Link to="/#agenda">Development agenda</Link>
                            </li>
                            <li>
                                <Link to="/#library">Plans and publications</Link>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h3>Useful links</h3>
                        <ul>
                            <li>
                                <a
                                    href="https://northernsamar.gov.ph"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Provincial Government
                                </a>
                            </li>
                            <li>
                                <Link to="/download-center">PPDO download center</Link>
                            </li>
                            <li>
                                <Link to="/#contact">Contact and partnerships</Link>
                            </li>
                            <li>
                                <Link to="/">Back to top</Link>
                            </li>
                        </ul>
                    </div>
                </div>
                <p className="legal">
                    <span>
                        {settings.footer_note ||
                            `© ${currentYear()} Provincial Planning and Development Office, Provincial Government of Northern Samar.`}
                    </span>{' '}
                    ·{' '}
                    <a className="staff" href="/admin">
                        Staff sign-in
                    </a>
                </p>
            </div>
        </footer>
    );
}

/** Reading-progress line at the top of the page and the back-to-top button. */
export function ScrollProgress() {
    const [{ progress, far }, setState] = useState({ progress: 0, far: false });
    useScrollFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        setState({ progress: max > 0 ? Math.min(1, scrollY / max) : 0, far: scrollY > innerHeight * 0.8 });
    });
    return (
        <>
            <div className="scroll-prog" aria-hidden="true">
                <i style={{ transform: `scaleX(${progress})` }} />
            </div>
            <a
                className={`to-top${far ? ' show' : ''}`}
                id="toTop"
                href="#top"
                aria-label="Back to top"
                onClick={(event) => {
                    event.preventDefault();
                    scrollTo({ top: 0, behavior: 'smooth' });
                    document.querySelector('.brand')?.focus({ preventScroll: true });
                }}
            >
                <svg className="ring" viewBox="0 0 48 48" aria-hidden="true">
                    <circle cx="24" cy="24" r="22" />
                    <circle
                        className="pv"
                        cx="24"
                        cy="24"
                        r="22"
                        style={{ strokeDashoffset: 138.2 * (1 - progress) }}
                    />
                </svg>
                <svg
                    className="ar"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M12 19V5M6 11l6-6 6 6" />
                </svg>
            </a>
        </>
    );
}
