/* Static markup only. The engine in resources/js/engines finds these elements by id and draws into them,
   so this component must never re-render. */
export function MpiPage() {
    return (
        <>
            <header className="topbar">
                <div className="brand">
                    <div className="brand-text">
                        <h1>Provincial Multidimensional Poverty Index (MPI) Dashboard</h1>
                        <p>
                            Provincial Planning and Development Office · Provincial Government of Northern
                            Samar
                        </p>
                    </div>
                </div>
                <div className="brand-meta">
                    <span className="pill">2024 CBMS-based Local MPI</span>
                    <span className="muted" id="asofnote">
                        Province-wide · 24 municipalities · 569 barangays
                    </span>
                    <a href="#indicatorMapsSection" className="maps-link-btn">
                        Access MPI Indicator Maps
                    </a>
                </div>
            </header>
            <section className="kpirow" id="kpirow" />
            <main className="layout">
                <section className="map-col">
                    <div className="controls">
                        <select id="levelSelect" className="ctl-select" title="Map level">
                            <option value="mun">Municipalities</option>
                            <option value="bgy">Barangays</option>
                        </select>
                        <select id="colorSelect" className="ctl-select" title="Map colouring">
                            <option value="class">MPI Classification</option>
                            <option value="pct">MPI Incidence (%)</option>
                        </select>
                        <select id="indicatorSelect" title="Recolor by a specific deprivation indicator">
                            <option value="">Colour by: overall MPI</option>
                        </select>
                        <select
                            id="valueSelect"
                            className="ctl-select"
                            title="Show data as percentages or as real values (counts)"
                            aria-label="Show data as"
                        >
                            <option value="pct">Percentage</option>
                            <option value="real">Real values</option>
                        </select>
                        <input
                            id="searchBox"
                            type="text"
                            placeholder="Search municipality or barangay..."
                            autoComplete="off"
                        />
                        <div id="searchResults" className="search-results" />
                        <button id="resetBtn" className="reset-btn" title="Reset map view">
                            Reset view
                        </button>
                        <div className="ind-export">
                            <select id="mapExportFmt" className="ind-export-fmt" title="Image format">
                                <option value="png">PNG</option>
                                <option value="jpg">JPG</option>
                                <option value="jpeg">JPEG</option>
                            </select>
                            <button
                                id="mapExportBtn"
                                className="reset-btn ind-export-btn"
                                title="Export the map as shown, with legend"
                            >
                                Export map
                            </button>
                        </div>
                        <span id="mapExportStatus" className="ind-export-status" role="status" />
                    </div>
                    <div id="map" />
                    <div className="legend" id="legend" />
                    <div className="map-hint">
                        Hover an area for a quick read · click for the full profile · boundaries: PSA/NAMRIA
                        Philippine Standard Geographic Code (PSGC), 3Q 2026 · map source:{' '}
                        <a
                            href="https://github.com/faeldon/philippines-json-maps"
                            target="_blank"
                            rel="noopener"
                        >
                            faeldon/philippines-json-maps
                        </a>{' '}
                        (high resolution, v1.1.1)
                    </div>
                </section>
                <aside className="detail-col">
                    <div className="panel" id="detailPanel">
                        <div className="detail-head">
                            <div className="detail-head-text">
                                <h2 id="detailTitle">Northern Samar (Province)</h2>
                                <p className="detail-sub" id="detailSub">
                                    Click any municipality or barangay to see its profile here.
                                </p>
                            </div>
                            <div className="detail-actions">
                                <a
                                    id="downloadReportBtn"
                                    className="download-report-btn"
                                    hidden
                                    target="_blank"
                                    rel="noopener"
                                >
                                    Download Report
                                </a>
                            </div>
                        </div>
                        <div className="statgrid" id="detailStats" />
                        <h3>
                            Deprivation rate by indicator{' '}
                            <span className="muted-sm" id="barsUnit">
                                (share of households deprived)
                            </span>
                        </h3>
                        <div id="indicatorBars" className="indicator-bars" />
                        <div id="coveredBgys" className="covered-bgys" hidden />
                    </div>
                </aside>
            </main>
            <section className="panel mun-results" id="munResultsPanel" hidden>
                <h2 id="munResultsTitle">Municipal MPI Results</h2>
                <p className="detail-sub" id="munResultsSub">
                    Section 3 analysis, recomputed from the Revised Local MPI (V2) workbook.
                </p>
                <div id="munResultsBody" className="mun-results-body" />
            </section>
            <div className="lower-row">
                <section className="panel rank-col" id="rankPanel">
                    <div className="panel-tabs">
                        <button className="tab-btn active" data-rank="worst">
                            Highest MPI
                        </button>
                        <button className="tab-btn" data-rank="best">
                            Lowest MPI
                        </button>
                    </div>
                    <h3 id="rankTitle">Municipalities — Highest MPI Incidence</h3>
                    <div id="rankList" className="rank-list" />
                </section>
                <section className="panel about" id="about">
                    <div className="mpi-dict" id="mpiDict">
                        <h2 className="dict-heading">MPI Data Dictionary</h2>
                        <label className="dict-label" htmlFor="dictSelect">
                            Select an Indicator
                        </label>
                        <select id="dictSelect" className="ctl-select dict-select" />
                        <h4 className="dict-sub">Description</h4>
                        <p id="dictDesc" className="dict-desc">
                            Loading…
                        </p>
                        <p id="dictMeta" className="muted-sm dict-meta" />
                    </div>
                    <div id="aboutBody" />
                </section>
            </div>
            <section className="panel ind-maps" id="indicatorMapsSection">
                <h2>Provincial MPI Indicator Maps</h2>
                <p className="detail-sub">
                    Deprivation rate by indicator (2024 CBMS Local MPI, PSA 17 indicators) mapped on
                    PSA/NAMRIA PSGC boundaries, with CBMS service facilities plotted from their coordinates.
                </p>
                <div className="ind-toolbar">
                    <div className="ind-filter">
                        <div className="seg" id="indLevelSeg">
                            <button className="seg-btn active" data-level="mun">
                                Municipalities
                            </button>
                            <button className="seg-btn" data-level="bgy">
                                Barangays
                            </button>
                        </div>
                    </div>
                    <div className="ind-controls">
                        <select
                            id="indSelect"
                            className="ind-select"
                            title="Deprivation Rate by Indicator"
                            aria-label="Deprivation Rate by Indicator"
                        />
                        <select
                            id="indValueSel"
                            className="ctl-select"
                            title="Show data as percentages or as real values (households)"
                            aria-label="Show data as"
                        >
                            <option value="pct">Percentage</option>
                            <option value="real">Real values</option>
                        </select>
                        <select
                            id="indFacSel"
                            className="ctl-select"
                            title="Service facilities shown on the map"
                        >
                            <option value="related">Related facilities</option>
                            <option value="all">All facilities</option>
                            <option value="none">No facilities</option>
                        </select>
                        <select
                            id="indGpSel"
                            className="ctl-select"
                            title="Government projects (CBMS 2024 GP layer)"
                        >
                            <option value="related">Related projects</option>
                            <option value="all">All projects</option>
                            <option value="none">No projects</option>
                        </select>
                        <select id="indGpStatus" className="ctl-select" title="Project status">
                            <option value="all">All statuses</option>
                            <option value="1">Completed</option>
                            <option value="2">Ongoing</option>
                        </select>
                        <button id="indResetBtn" className="reset-btn" title="Reset map view">
                            Reset view
                        </button>
                        <div className="ind-export">
                            <select id="indExportFmt" className="ind-export-fmt" title="Image format">
                                <option value="png">PNG</option>
                                <option value="jpg">JPG</option>
                                <option value="jpeg">JPEG</option>
                            </select>
                            <button
                                id="indExportBtn"
                                className="reset-btn ind-export-btn"
                                title="Export the map as shown, with legend"
                            >
                                Export map
                            </button>
                        </div>
                        <span id="indFacCount" className="ind-count" />
                        <span id="indGpCount" className="ind-count" />
                        <span id="indExportStatus" className="ind-export-status" role="status" />
                    </div>
                </div>
                <div className="ind-layout">
                    <div className="ind-map-wrap">
                        <div id="indMap" />
                        <div className="legend ind-legend" id="indLegend" />
                        <div className="map-hint">
                            Hover an area or facility point for a quick read · click an area to zoom in, or a
                            point for its full details
                        </div>
                    </div>
                    <aside className="ind-side">
                        <div className="ind-side-top">
                            <div id="indSummary" />
                            <div id="indCovered" className="covered-bgys ind-covered" hidden />
                        </div>
                        <div className="ind-side-grid">
                            <div>
                                <h4>Service facilities</h4>
                                <div id="indFacLegend" />
                            </div>
                            <div>
                                <h4>Government projects</h4>
                                <div id="indGpLegend" />
                            </div>
                            <div>
                                <h4>Road network</h4>
                                <div id="indRoadLegend" />
                            </div>
                        </div>
                        <p className="muted-sm ind-src">
                            Points: CBMS 2024 Service Facilities (SF) and Government Projects (GP) layers.
                            Roads: PGNS LRND Road Network 2025. Choropleth: PPDO Provincial Tables (Barangay
                            and Municipality MPI Rank).
                        </p>
                    </aside>
                </div>
            </section>
            <section className="panel about about-dash" id="aboutDashboard">
                <div id="aboutDashBody" />
            </section>
            <footer className="foot">
                Data: 2024 Community-Based Monitoring System (CBMS) household survey, Northern Samar · MPI
                computed per PSA (Philippine Statistics Authority) local-MPI methodology, poverty cutoff
                k=0.25. Boundaries: PSA/NAMRIA Philippine Standard Geographic Code (PSGC), 3Q 2026 release,
                via the open <em>philippines-json-maps</em> boundary dataset (faeldon, high resolution).
                Prepared by the Provincial Planning and Development Office (PPDO), Northern Samar.
            </footer>
        </>
    );
}
