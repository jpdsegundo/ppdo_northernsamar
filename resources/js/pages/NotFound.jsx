import { Link } from 'react-router';

export default function NotFound() {
    return (
        <div role="main">
            <section className="cv-hero" aria-labelledby="nf-title">
                <div className="wrap">
                    <span className="kicker">Page not found</span>
                    <h1 id="nf-title" tabIndex={-1}>
                        This page does not exist.
                    </h1>
                    <p className="lede">
                        The address may have changed. Start from the home page, or open the download center.
                    </p>
                    <div
                        className="ctas"
                        style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}
                    >
                        <Link className="btn btn-primary" to="/">
                            Go to the home page
                        </Link>
                        <Link className="btn btn-ghost" to="/download-center">
                            Open the download center
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
