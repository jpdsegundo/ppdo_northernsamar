/* Static markup only. The engine in resources/js/engines finds these elements by id and draws into them,
   so this component must never re-render. */
export function CbmsPage() {
    return (
        <>
            <div id="dash-root">
                <div className="pt">
                    <header className="pt-top" id="top">
                        <div className="pt-brand">
                            <span className="pt-logos">
                                <img
                                    src="/img/brand/pgns-seal.png"
                                    alt="Province of Northern Samar official seal"
                                />
                                <img src="/img/brand/psa-logo.png" alt="Philippine Statistics Authority" />
                                <img src="/img/brand/cbms-seal.png" alt="Community-Based Monitoring System" />
                                <img src="/img/brand/ppdo-seal.png" alt="PPDO Northern Samar" />
                            </span>
                            <p className="pt-org">
                                Provincial Government of Northern Samar · Provincial Planning and Development
                                Office
                            </p>
                        </div>
                        <h1>
                            Northern Samar CBMS Dashboard <span className="pt-badge">Prototype</span>
                        </h1>
                        <p className="pt-lead">
                            Household and population indicators from the 2022, 2023 and 2024 Community-Based
                            Monitoring System rounds, by province and municipality. Choose a dataset,
                            optionally a second one to compare, and download any chart's figures as CSV.
                            Figures are aggregates; no household records are shown.
                        </p>
                    </header>
                    <div
                        className="pt-intro"
                        id="about"
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 'var(--cds-gap-sm)',
                            maxWidth: '100%',
                            fontSize: 'var(--cds-font-size-body)',
                            lineHeight: 1.6,
                            textAlign: 'justify',
                        }}
                    >
                        <p style={{ margin: 0 }}>
                            This provincial profile dashboard is an interactive visualization and
                            decision-support tool that translates CBMS data into maps, charts, and key
                            performance indicators. It allows users to explore barangay-level conditions,
                            identify vulnerable groups, monitor progress toward development goals, and compare
                            local indicators with province-wide trends. By presenting data in a clear and
                            accessible format, the dashboard empowers planners, leaders, and program
                            implementers to design policies and interventions that are responsive, inclusive,
                            and data-driven.
                        </p>
                    </div>
                    <nav className="pt-tabs" role="tablist" aria-label="Sections">
                        <button type="button" role="tab" data-tab="overview">
                            Overview
                        </button>
                        <button type="button" role="tab" data-tab="people">
                            People
                        </button>
                        <button type="button" role="tab" data-tab="work">
                            Work & livelihood
                        </button>
                        <button type="button" role="tab" data-tab="living">
                            Living conditions
                        </button>
                        <button type="button" role="tab" data-tab="food">
                            Food & protection
                        </button>
                        <button type="button" role="tab" data-tab="gis">
                            Maps
                        </button>
                        <button type="button" role="tab" data-tab="methods">
                            Methods & citation
                        </button>
                    </nav>
                    <div className="pt-filters" id="filters">
                        <div className="pt-bar">
                            <label>
                                Dataset A{' '}
                                <select className="dash-select" id="ds-a" aria-label="Dataset A">
                                    <option value="2022">2022 CBMS (18 LGUs)</option>
                                    <option value="2023">2023 CBMS (6 LGUs)</option>
                                    <option value="2022/23">2022/23 combined (24 LGUs)</option>
                                    <option value="2024">2024 CBMS (24 LGUs)</option>
                                </select>
                            </label>
                            <label>
                                Compare with (B){' '}
                                <select className="dash-select" id="ds-b" aria-label="Compare with">
                                    <option value="">No comparison</option>
                                    <option value="2022">2022 CBMS (18 LGUs)</option>
                                    <option value="2023">2023 CBMS (6 LGUs)</option>
                                    <option value="2022/23">2022/23 combined (24 LGUs)</option>
                                    <option value="2024">2024 CBMS (24 LGUs)</option>
                                </select>
                            </label>
                            <label className="pt-check">
                                <input type="checkbox" id="match" /> Same LGUs only (like-for-like)
                            </label>
                            <label>
                                Area{' '}
                                <select
                                    className="dash-select"
                                    data-draw="area"
                                    aria-label="Area"
                                    data-source="portal"
                                />
                            </label>
                            <button type="button" className="pt-btn" id="reset">
                                Reset
                            </button>
                            <button type="button" className="pt-dl" data-dl="all" hidden>
                                Download current view (CSV)
                            </button>
                        </div>
                        <p className="pt-scope" id="scope" data-draw="scopeline" data-source="scope">
                            —
                        </p>
                        <div className="pt-hd" style={{ alignItems: 'center' }}>
                            <p className="pt-note" style={{ margin: 0 }}>
                                The large figure is dataset A. With a comparison, the line below gives dataset
                                B and the change from B to A (percentage points for rates, percent for
                                counts). Green marks an improvement.
                            </p>
                            <button
                                type="button"
                                className="pt-dl"
                                data-dl="kpi"
                                hidden
                                style={{ flex: 'none' }}
                            >
                                Tiles (CSV)
                            </button>
                        </div>
                    </div>
                    <section className="pt-sec" id="overview">
                        <h3 className="pt-group">Population</h3>
                        <div className="pt-grid">
                            <div className="pt-card pt-tile pt-pop" id="k-census">
                                <h3>Census population</h3>
                                <span
                                    className="pt-big"
                                    data-draw="censusv"
                                    data-source="censuspop"
                                    data-field="pop"
                                    data-row="0"
                                >
                                    —
                                </span>
                                <div className="pt-sub" data-draw="censussub" data-source="censuspop" />
                            </div>
                            <div className="pt-card pt-tile pt-pop" id="k-inst">
                                <h3>Institutional population (estimate)</h3>
                                <span
                                    className="pt-big"
                                    data-draw="instv"
                                    data-source="instpop"
                                    data-field="pop"
                                    data-row="0"
                                >
                                    —
                                </span>
                                <div className="pt-sub" data-draw="instsub" data-source="instpop" />
                            </div>
                            <div className="pt-card pt-tile pt-pop" id="k-population">
                                <h3>Household population</h3>
                                <span
                                    className="pt-big"
                                    data-draw="kv"
                                    data-k="population"
                                    data-source="kpi"
                                    data-field="a"
                                    data-where="kpi=population"
                                >
                                    —
                                </span>
                                <div className="pt-sub" data-draw="ksub" data-k="population" />
                            </div>
                            <div className="pt-card pt-tile pt-pop" id="k-households">
                                <h3>Total households</h3>
                                <span
                                    className="pt-big"
                                    data-draw="kv"
                                    data-k="households"
                                    data-source="kpi"
                                    data-field="a"
                                    data-where="kpi=households"
                                >
                                    —
                                </span>
                                <div className="pt-sub" data-draw="ksub" data-k="households" />
                            </div>
                            <div className="pt-card pt-tile pt-pop" id="k-ahs">
                                <h3>Average household size</h3>
                                <span
                                    className="pt-big"
                                    data-draw="kv"
                                    data-k="ahs"
                                    data-source="kpi"
                                    data-field="a"
                                    data-where="kpi=ahs"
                                >
                                    —
                                </span>
                                <div className="pt-sub" data-draw="ksub" data-k="ahs" />
                            </div>
                            <div className="pt-card pt-tile pt-pop" id="k-sexratio">
                                <h3>Sex ratio (males per female)</h3>
                                <span
                                    className="pt-big"
                                    data-draw="kv"
                                    data-k="sexratio"
                                    data-source="kpi"
                                    data-field="a"
                                    data-where="kpi=sexratio"
                                >
                                    —
                                </span>
                                <div className="pt-sub" data-draw="ksub" data-k="sexratio" />
                            </div>
                            <div className="pt-card pt-tile pt-pop" id="k-deprat">
                                <h3>Age dependency ratio</h3>
                                <span className="pt-big" data-draw="depv" data-source="deprat">
                                    —
                                </span>
                                <div className="pt-sub" data-draw="depsub" data-source="deprat" />
                            </div>
                        </div>
                        <h3 className="pt-group">Where people live and who they are</h3>
                        <div className="pt-two" id="ov-poprow">
                            <div className="pt-card" id="ov-popmap">
                                <div className="pt-hd">
                                    <h3>Population map</h3>
                                    <span>
                                        <button type="button" className="pt-dl" data-popdl="svg" hidden>
                                            Map (SVG)
                                        </button>{' '}
                                        <button type="button" className="pt-dl" data-popdl="csv" hidden>
                                            Data (CSV)
                                        </button>
                                    </span>
                                </div>
                                <div className="pt-bar" style={{ marginBottom: 'var(--cds-gap-sm)' }}>
                                    <label>
                                        CBMS dataset{' '}
                                        <select
                                            className="dash-select"
                                            id="pop-ds"
                                            aria-label="Population map dataset"
                                        >
                                            <option value="2022">2022 CBMS (18 LGUs)</option>
                                            <option value="2023">2023 CBMS (6 LGUs)</option>
                                            <option value="2022/23">2022/23 combined (24 LGUs)</option>
                                            <option value="2024">2024 CBMS (24 LGUs)</option>
                                        </select>
                                    </label>
                                    <label>
                                        Map level{' '}
                                        <select
                                            className="dash-select"
                                            id="pop-level"
                                            aria-label="Population map level"
                                        >
                                            <option value="mun">Municipalities</option>
                                            <option value="bgy">Barangays (2024 only)</option>
                                        </select>
                                    </label>
                                    <label>
                                        Show{' '}
                                        <select
                                            className="dash-select"
                                            id="pop-measure"
                                            aria-label="Population measure"
                                        >
                                            <option value="population">Household population</option>
                                            <option value="density">Population density (per km²)</option>
                                            <option value="households">Households</option>
                                            <option value="ahs">Average household size</option>
                                            <option value="sexratio">Sex ratio</option>
                                        </select>
                                    </label>
                                </div>
                                <p className="pt-note" data-draw="popnote" data-source="popvals">
                                    —
                                </p>
                                <div className="pt-legend" data-draw="poplegend" data-source="popvals" />
                                <div
                                    className="pt-chart"
                                    data-draw="popmap"
                                    data-source="popvals geo_mun geo_bgy"
                                    style={{ minHeight: '320px' }}
                                />
                                <p className="pt-note">
                                    Boundaries: PSA and NAMRIA administrative boundaries via OCHA COD-AB (CC
                                    BY-IGO), PSGC 3Q 2026. Indicative boundaries, not for cadastral use.
                                    Classes are quintiles of the areas shown.
                                </p>
                                <details className="pt-dt">
                                    <summary>Data table (ranked)</summary>
                                    <div className="pt-tw" data-draw="poptable" data-source="popvals" />
                                </details>
                            </div>
                            <div className="pt-card" id="ov-pyramid">
                                <div className="pt-hd">
                                    <h3>Population pyramid</h3>
                                    <button type="button" className="pt-dl" data-popyrdl="csv" hidden>
                                        Data (CSV)
                                    </button>
                                </div>
                                <p className="pt-note" data-draw="popyrnote" data-source="popyr">
                                    —
                                </p>
                                <div className="pt-legend" data-draw="popyrlegend" />
                                <div
                                    className="pt-chart pt-mid"
                                    data-draw="popyramid"
                                    data-source="popyr"
                                    style={{ minHeight: '420px' }}
                                />
                                <p className="pt-note">
                                    Household population by five-year age group and sex. Follows the
                                    population map's CBMS dataset, for the whole province.
                                </p>
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div className="pt-tw" data-draw="popyrtable" data-source="popyr" />
                                </details>
                            </div>
                        </div>
                        <div className="pt-two" id="ov-row2">
                            <div className="pt-card" id="ov-hhsize">
                                <div className="pt-hd">
                                    <h3>Household size distribution</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:hhsize" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">
                                    Share of households by number of members. 2024 CBMS only; follows Dataset
                                    A, Compare with (B) and Area.
                                </p>
                                <div className="pt-legend" data-draw="legend" />
                                <div
                                    className="pt-chart pt-mid"
                                    data-draw="hhcol"
                                    data-source="agg"
                                    style={{ minHeight: '300px' }}
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="hhsize"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="ov-rank">
                                <div className="pt-hd">
                                    <div className="pt-bar">
                                        <label>
                                            Rank LGUs by{' '}
                                            <select
                                                className="dash-select"
                                                id="rank-select"
                                                aria-label="Rank LGUs by"
                                            >
                                                <option value="ur">Unemployment rate</option>
                                                <option value="lfpr">Labor force participation</option>
                                                <option value="uer">Underemployment rate</option>
                                                <option value="internet">Internet access</option>
                                                <option value="elec">Electricity access</option>
                                                <option value="od">Open defecation</option>
                                                <option value="refill">
                                                    Water refilling station as drinking source
                                                </option>
                                                <option value="wholeday">
                                                    Went a whole day without eating
                                                </option>
                                                <option value="worried">Worried about food</option>
                                                <option value="ahs">Average household size</option>
                                                <option value="noins">
                                                    No social or health insurance (2024)
                                                </option>
                                                <option value="roof">Cogon / nipa / thatch roof</option>
                                                <option value="sanbasic">Basic sanitation service</option>
                                                <option value="nohw">No handwashing facility (2024)</option>
                                                <option value="waterbasic">
                                                    Basic drinking water service (2024)
                                                </option>
                                                <option value="overcrowd">
                                                    Overcrowded households (2024)
                                                </option>
                                                <option value="informal">Informal settlers (2024)</option>
                                                <option value="cleanfuel">Clean cooking fuel (2024)</option>
                                                <option value="notransport">
                                                    No access to public transport (2024)
                                                </option>
                                                <option value="nofin">No financial account (2024)</option>
                                                <option value="seniornoid">Seniors without ID (2024)</option>
                                                <option value="childlabor">
                                                    Child labor, ages 5–17 (2024)
                                                </option>
                                                <option value="neet">Youth NEET, ages 15–24 (2024)</option>
                                                <option value="farmers">Farmers, share of 15+ (2024)</option>
                                            </select>
                                        </label>
                                    </div>
                                    <button type="button" className="pt-dl" data-dl="rank:sel" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div className="pt-legend" data-draw="legend" />
                                <div
                                    className="pt-chart"
                                    data-draw="rank"
                                    data-key="sel"
                                    data-source="rank"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="rtable"
                                        data-key="sel"
                                        data-source="rank"
                                    />
                                </details>
                            </div>
                        </div>
                    </section>
                    <section className="pt-sec" id="people" hidden>
                        <h2>People</h2>
                        <div className="pt-legend" data-draw="legend" />
                        <h3 className="pt-group">Population and households</h3>
                        <div className="pt-cards">
                            <div className="pt-card" id="c-pyramid">
                                <div className="pt-hd">
                                    <h3>Age and sex structure</h3>
                                    <button type="button" className="pt-dl" data-dl="pyr" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">
                                    Share of household population by five-year age group. Bars: dataset A.
                                    Ticks: dataset B.
                                </p>
                                <div className="pt-legend" data-draw="plegend" />
                                <div
                                    className="pt-chart"
                                    data-draw="pyramid"
                                    data-source="pyr"
                                    style={{ minHeight: '400px' }}
                                />
                            </div>
                            <div className="pt-card" id="c-sex">
                                <div className="pt-hd">
                                    <h3>Population by sex</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:sex" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div className="pt-chart" data-draw="cat" data-ind="sex" data-source="agg" />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="sex"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-hhsize">
                                <div className="pt-hd">
                                    <h3>Households by number of members</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:hhsize" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">2024 only (PSA 2024 CBMS Statistical Tables).</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="hhsize"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="hhsize"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="r-ahs">
                                <div className="pt-hd">
                                    <h3>Average household size by LGU</h3>
                                    <button type="button" className="pt-dl" data-dl="rank:ahs" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="rank"
                                    data-key="ahs"
                                    data-source="rank"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="rtable"
                                        data-key="ahs"
                                        data-source="rank"
                                    />
                                </details>
                            </div>
                        </div>
                        <h3 className="pt-group">Education</h3>
                        <div className="pt-cards">
                            <div className="pt-card" id="c-school">
                                <div className="pt-hd">
                                    <h3>Currently attending school, by age group</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:school" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">
                                    The 2022 and 2023 files give attendance for the province only. The 2023
                                    figure for ages 18–24 is understated (review finding B-02).
                                </p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="school"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="school"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-hgc">
                                <div className="pt-hd">
                                    <h3>Highest educational level attained</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:hgc" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">
                                    2024 only. Totals equal the number of households (one person per
                                    household).
                                </p>
                                <div className="pt-chart" data-draw="cat" data-ind="hgc" data-source="agg" />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="hgc"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                        </div>
                    </section>
                    <section className="pt-sec" id="work" hidden>
                        <h2>Work and livelihood</h2>
                        <div className="pt-legend" data-draw="legend" />
                        <h3 className="pt-group">Labor force</h3>
                        <div className="pt-cards">
                            <div className="pt-card" id="c-lfp">
                                <div className="pt-hd">
                                    <h3>Labor force participation, persons 15+</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:lfp" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div className="pt-chart" data-draw="cat" data-ind="lfp" data-source="agg" />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="lfp"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-emp">
                                <div className="pt-hd">
                                    <h3>Employment status of the labor force</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:empstat" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="empstat"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="empstat"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-uemp">
                                <div className="pt-hd">
                                    <h3>Underemployed, share of employed</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:underemp" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="underemp"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="underemp"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="r-ur">
                                <div className="pt-hd">
                                    <h3>Unemployment rate by LGU</h3>
                                    <button type="button" className="pt-dl" data-dl="rank:ur" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div className="pt-chart" data-draw="rank" data-key="ur" data-source="rank" />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="rtable"
                                        data-key="ur"
                                        data-source="rank"
                                    />
                                </details>
                            </div>
                        </div>
                        <h3 className="pt-group">Jobs and sectors (2024)</h3>
                        <div className="pt-cards">
                            <div className="pt-card" id="c-farm">
                                <div className="pt-hd">
                                    <h3>Farmers and fisherfolk, share of persons 15+</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:farmfish" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">
                                    2024 only. Base: persons 15 and over excluding overseas Filipino workers
                                    (PSA Tables 33–34).
                                </p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="farmfish"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="farmfish"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-informal">
                                <div className="pt-hd">
                                    <h3>Informal employment, share of employed</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:informal" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">Self-employed and unpaid family workers.</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="informal"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="informal"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-classwork">
                                <div className="pt-hd">
                                    <h3>Class of worker, employed persons</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:classwork" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="classwork"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="classwork"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-industry">
                                <div className="pt-hd">
                                    <h3>Industry of employed persons (PSIC sections)</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:industry" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="industry"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="industry"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                        </div>
                        <h3 className="pt-group">Children and youth (2024)</h3>
                        <div className="pt-cards">
                            <div className="pt-card" id="c-child">
                                <div className="pt-hd">
                                    <h3>Child labor, persons 5–17</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:childlabor" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="childlabor"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="childlabor"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-neet">
                                <div className="pt-hd">
                                    <h3>Youth not in education, employment or training, ages 15–24</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:neet" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">
                                    Low for the province; definition being confirmed with PSA (finding S-09).
                                </p>
                                <div className="pt-chart" data-draw="cat" data-ind="neet" data-source="agg" />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="neet"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                        </div>
                    </section>
                    <section className="pt-sec" id="living" hidden>
                        <h2>Living conditions</h2>
                        <div className="pt-legend" data-draw="legend" />
                        <h3 className="pt-group">Water, sanitation and health</h3>
                        <div className="pt-cards">
                            <div className="pt-card" id="c-toilet">
                                <div className="pt-hd">
                                    <h3>Toilet facility service level</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:toilet" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">
                                    Basic, limited, unimproved and open defecation in all three rounds; 2024
                                    from PSA Statistical Tables, Table 9.
                                </p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="toilet"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="toilet"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="r-od">
                                <div className="pt-hd">
                                    <h3>Open defecation by LGU</h3>
                                    <button type="button" className="pt-dl" data-dl="rank:od" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div className="pt-chart" data-draw="rank" data-key="od" data-source="rank" />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="rtable"
                                        data-key="od"
                                        data-source="rank"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-ttype">
                                <div className="pt-hd">
                                    <h3>Type of toilet facility</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:toilet_type" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">2024 only.</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="toilet_type"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="toilet_type"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-hand">
                                <div className="pt-hd">
                                    <h3>Handwashing facility</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:handwash" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">
                                    2024 only, service levels from PSA Table 10. Base excludes the 7,714
                                    households whose facility was not observed.
                                </p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="handwash"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="handwash"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-water">
                                <div className="pt-hd">
                                    <h3>Main source of drinking water</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:water" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="water"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="water"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-watersl">
                                <div className="pt-hd">
                                    <h3>Drinking water service level</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:water_sl" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">2024 only.</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="water_sl"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="water_sl"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-supply">
                                <div className="pt-hd">
                                    <h3>Main source of water supply (all uses)</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:water_supply" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">2024 only.</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="water_supply"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="water_supply"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-med">
                                <div className="pt-hd">
                                    <h3>Main reason for not seeking treatment when ill or injured</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:mednonavail" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">
                                    2024 only. Base: households with a member who was ill or injured and did
                                    not seek treatment.
                                </p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="mednonavail"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="mednonavail"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                        </div>
                        <h3 className="pt-group">Housing</h3>
                        <p className="pt-note">
                            Building type, materials and tenure are in all three rounds; 2024 material labels
                            are mapped to the 2022/23 ones (finding S-07). Secure tenure and overcrowding are
                            2024 only.
                        </p>
                        <div className="pt-cards">
                            <div className="pt-card" id="c-roof">
                                <div className="pt-hd">
                                    <h3>Roof material</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:roof" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div className="pt-chart" data-draw="cat" data-ind="roof" data-source="agg" />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="roof"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-wall">
                                <div className="pt-hd">
                                    <h3>Outer wall material</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:wall" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div className="pt-chart" data-draw="cat" data-ind="wall" data-source="agg" />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="wall"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-floor">
                                <div className="pt-hd">
                                    <h3>Floor material</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:floor" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="floor"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="floor"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-building">
                                <div className="pt-hd">
                                    <h3>Type of building</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:building" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="building"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="building"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-tenure">
                                <div className="pt-hd">
                                    <h3>Housing tenure</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:tenure" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="tenure"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="tenure"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-sectenure">
                                <div className="pt-hd">
                                    <h3>Access to secure tenure</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:securetenure" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="securetenure"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="securetenure"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-crowd">
                                <div className="pt-hd">
                                    <h3>Overcrowding</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:overcrowd" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="overcrowd"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="overcrowd"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                        </div>
                        <h3 className="pt-group">Utilities and connectivity</h3>
                        <div className="pt-cards">
                            <div className="pt-card" id="c-elec">
                                <div className="pt-hd">
                                    <h3>Electricity</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:electricity" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="electricity"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="electricity"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-net">
                                <div className="pt-hd">
                                    <h3>Internet access</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:internet" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">
                                    2024 separates own and shared access; 2022/23 records access only.
                                </p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="internet"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="internet"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="r-net">
                                <div className="pt-hd">
                                    <h3>Internet access by LGU</h3>
                                    <button type="button" className="pt-dl" data-dl="rank:internet" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="rank"
                                    data-key="internet"
                                    data-source="rank"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="rtable"
                                        data-key="internet"
                                        data-source="rank"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-fuel">
                                <div className="pt-hd">
                                    <h3>Cooking fuel</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:cookfuel" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">2024 only.</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="cookfuel"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="cookfuel"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-clean">
                                <div className="pt-hd">
                                    <h3>Reliance on clean cooking fuels and technology</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:cleanfuel" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">2024 only.</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="cleanfuel"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="cleanfuel"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-transport">
                                <div className="pt-hd">
                                    <h3>Access to public transportation</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:transport" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">2024 only.</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="transport"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="transport"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                        </div>
                    </section>
                    <section className="pt-sec" id="food" hidden>
                        <h2>Food security and social protection</h2>
                        <div className="pt-legend" data-draw="legend" />
                        <h3 className="pt-group">Food security</h3>
                        <p className="pt-note">
                            Food Insecurity Experience Scale items: share of households with each experience
                            in the past 12 months.
                        </p>
                        <div className="pt-cards">
                            <div className="pt-card" id="c-fies">
                                <div className="pt-hd">
                                    <h3>Food insecurity experiences</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:fies" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div className="pt-chart" data-draw="cat" data-ind="fies" data-source="agg" />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="fies"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="r-wholeday">
                                <div className="pt-hd">
                                    <h3>Went a whole day without eating, by LGU</h3>
                                    <button type="button" className="pt-dl" data-dl="rank:wholeday" hidden>
                                        CSV
                                    </button>
                                </div>
                                <div
                                    className="pt-chart"
                                    data-draw="rank"
                                    data-key="wholeday"
                                    data-source="rank"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="rtable"
                                        data-key="wholeday"
                                        data-source="rank"
                                    />
                                </details>
                            </div>
                        </div>
                        <h3 className="pt-group">Social protection and financial inclusion</h3>
                        <div className="pt-cards">
                            <div className="pt-card" id="c-prog">
                                <div className="pt-hd">
                                    <h3>Social assistance received</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:social_prog" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">2022/23 only. Multiple responses.</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="social_prog"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="social_prog"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-ins">
                                <div className="pt-hd">
                                    <h3>Social and health insurance membership</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:insurance" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">2024 only. Multiple responses.</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="insurance"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="insurance"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-fin">
                                <div className="pt-hd">
                                    <h3>Financial account ownership</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:finacct" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">2024 only. Multiple responses.</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="finacct"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="finacct"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-senior">
                                <div className="pt-hd">
                                    <h3>Senior citizen ID, persons 60+</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:seniorid" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">2024 only.</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="seniorid"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="seniorid"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                        </div>
                        <h3 className="pt-group">Safety and disaster resilience</h3>
                        <div className="pt-cards">
                            <div className="pt-card" id="c-safe">
                                <div className="pt-hd">
                                    <h3>Perception of safety</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:safety" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">
                                    All rounds, but 2024 uses a different answer scale, so categories do not
                                    line up across rounds (finding S-06).
                                </p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="safety"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="safety"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-dis">
                                <div className="pt-hd">
                                    <h3>Household disaster preparedness</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:disaster" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">
                                    2022/23 only (household-level). For 2024, see the barangay DRRM card.
                                </p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="disaster"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="disaster"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-drrm">
                                <div className="pt-hd">
                                    <h3>Barangay disaster risk reduction measures</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:drrm_bgy" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">2024 only. Unit: barangays, not households.</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="drrm_bgy"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="drrm_bgy"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-waste">
                                <div className="pt-hd">
                                    <h3>Barangay garbage collection</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:waste_bgy" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">2024 only. Unit: barangays.</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="waste_bgy"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="waste_bgy"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                            <div className="pt-card" id="c-signal">
                                <div className="pt-hd">
                                    <h3>Barangay cellphone network signal</h3>
                                    <button type="button" className="pt-dl" data-dl="ind:network_bgy" hidden>
                                        CSV
                                    </button>
                                </div>
                                <p className="pt-note">2024 only. Unit: barangays.</p>
                                <div
                                    className="pt-chart"
                                    data-draw="cat"
                                    data-ind="network_bgy"
                                    data-source="agg"
                                />
                                <details className="pt-dt">
                                    <summary>Data table</summary>
                                    <div
                                        className="pt-tw"
                                        data-draw="dtable"
                                        data-ind="network_bgy"
                                        data-source="agg"
                                    />
                                </details>
                            </div>
                        </div>
                    </section>
                    <section className="pt-sec" id="gis" hidden>
                        <h2>GIS maps of CBMS data</h2>
                        <p className="pt-note">
                            Choropleth maps on official PSA and NAMRIA administrative boundaries. Municipal
                            maps follow Dataset A, Compare with (B), Same LGUs only and Area at the top of the
                            page; barangay maps use the 2024 round, the only one tabulated by barangay, and
                            zoom to the municipality chosen in Area. Indicators marked (2024) appear in the
                            list only when Dataset A or Compare with (B) is set to 2024 CBMS.
                        </p>
                        <div className="pt-bar" id="map-controls">
                            <label>
                                Indicator{' '}
                                <select className="dash-select" id="map-ind" aria-label="Map indicator">
                                    <option value="internet">Households with internet access</option>
                                    <option value="elec">Households with electricity</option>
                                    <option value="od">Open defecation</option>
                                    <option value="refill">Water refilling station as drinking source</option>
                                    <option value="wholeday">Went a whole day without eating</option>
                                    <option value="worried">Worried about food</option>
                                    <option value="ur">Unemployment rate</option>
                                    <option value="lfpr">Labor force participation</option>
                                    <option value="uer">Underemployment rate</option>
                                    <option value="noins">No social or health insurance (2024)</option>
                                    <option value="roof">Cogon / nipa / thatch roof</option>
                                    <option value="sanbasic">Basic sanitation service</option>
                                    <option value="nohw">No handwashing facility (2024)</option>
                                    <option value="waterbasic">Basic drinking water service (2024)</option>
                                    <option value="overcrowd">Overcrowded households (2024)</option>
                                    <option value="informal">Informal settlers (2024)</option>
                                    <option value="cleanfuel">Clean cooking fuel (2024)</option>
                                    <option value="notransport">No access to public transport (2024)</option>
                                    <option value="nofin">No financial account (2024)</option>
                                    <option value="seniornoid">Seniors without ID (2024)</option>
                                    <option value="childlabor">Child labor, ages 5–17 (2024)</option>
                                    <option value="neet">Youth NEET, ages 15–24 (2024)</option>
                                    <option value="farmers">Farmers, share of 15+ (2024)</option>
                                    <option value="ahs">Average household size</option>
                                    <option value="density">Population density</option>
                                    <option value="households">Households</option>
                                </select>
                            </label>
                            <label>
                                Level{' '}
                                <select className="dash-select" id="map-level" aria-label="Map level">
                                    <option value="mun">Municipality (24)</option>
                                    <option value="bgy">Barangay (569, 2024 only)</option>
                                </select>
                            </label>
                            <label>
                                Show{' '}
                                <select className="dash-select" id="map-mode" aria-label="Map display">
                                    <option value="val">Value for dataset A</option>
                                    <option value="chg">Change, A minus B</option>
                                </select>
                            </label>
                            <label>
                                Classes{' '}
                                <select className="dash-select" id="map-class" aria-label="Classification">
                                    <option value="q">Quintiles (equal counts)</option>
                                    <option value="e">Equal intervals</option>
                                </select>
                            </label>
                        </div>
                        <div className="pt-card" id="map-card">
                            <div className="pt-hd">
                                <h3 data-draw="mapnote" data-source="mapvals">
                                    —
                                </h3>
                                <span>
                                    <button type="button" className="pt-dl" data-mapdl="svg" hidden>
                                        Map (SVG)
                                    </button>{' '}
                                    <button type="button" className="pt-dl" data-mapdl="csv" hidden>
                                        Data (CSV)
                                    </button>
                                </span>
                            </div>
                            <div className="pt-legend" data-draw="maplegend" data-source="mapvals" />
                            <div
                                className="pt-chart pt-map"
                                data-draw="choropleth"
                                data-source="mapvals geo_mun geo_bgy"
                                style={{ minHeight: '320px' }}
                            />
                            <p className="pt-note pt-attrib">
                                Boundaries: Philippine Statistics Authority (PSA) and National Mapping and
                                Resource Information Authority (NAMRIA); PSGC 3Q 2026. Indicative
                                administrative boundaries, not for cadastral use. Projection: Web Mercator.
                                Population density uses the boundary file's land area.
                            </p>
                            <details className="pt-dt">
                                <summary>Data table (ranked)</summary>
                                <div className="pt-tw" data-draw="maptable" data-source="mapvals" />
                            </details>
                        </div>
                    </section>
                    <section className="pt-sec" id="methods" hidden>
                        <h2>Methods, sources and citation</h2>
                        <div className="pt-card" id="m-cite">
                            <h3>How to cite this view</h3>
                            <p className="pt-cite" data-draw="citation">
                                —
                            </p>
                        </div>
                        <div className="pt-card" id="m-methods">
                            <h3>Methodological notes</h3>
                            <dl className="pt-defs">
                                <dt>Source data</dt>
                                <dd>
                                    PSA CBMS tabulations for DTC presentation, 2022 round (18 LGUs) and 2023
                                    round (Bobon, Lavezares, Mondragon, Pambujan, San Isidro, San Roque); PSA
                                    2024 CBMS Statistical Tables, one workbook per municipality (24 LGUs, 569
                                    barangays, 71 tables each; PPDO Drive, December 2026 edition). Highest
                                    grade completed and insurance for 2024 still come from the PSA 2024 CBMS
                                    dashboard, which the tables do not cover.
                                </dd>
                                <dt>Data checks (9 December 2026)</dt>
                                <dd>
                                    The 2024 tables reconcile internally: every barangay column sums to its
                                    municipal total (6,478 checks), every percentage matches its count and
                                    base (117,617 checks), and households and population match the earlier
                                    dashboard extract for all 569 barangays. Corrections made: persons 15+
                                    base (OFWs excluded), farmer and fisherfolk shares (over persons 15+),
                                    handwashing and toilet service levels. See findings S-01 to S-08.
                                </dd>
                                <dt>Complete enumeration</dt>
                                <dd>
                                    CBMS is a census of households, not a sample, so figures carry no sampling
                                    error and no confidence intervals apply. Differences between datasets
                                    reflect real change together with differences in coverage, reference
                                    period, questionnaire and processing.
                                </dd>
                                <dt>Like-for-like comparison</dt>
                                <dd>
                                    With "Same LGUs only" ticked, both datasets are restricted to the LGUs
                                    present in both, so totals are comparable. 2022 and 2023 share no LGUs; a
                                    comparison between them contrasts different municipalities.
                                </dd>
                                <dt>Shares and differences</dt>
                                <dd>
                                    Each share is the category count ÷ the table's base (households, persons,
                                    persons 15+, labor force or employed). Differences are A − B in percentage
                                    points. Multi-response tables can exceed 100%.
                                </dd>
                                <dt>Definitions</dt>
                                <dd>
                                    Labor force participation: labor force ÷ persons 15+. Unemployment:
                                    unemployed ÷ labor force. Underemployment: underemployed ÷ employed.
                                    Internet access: households with any access (own or shared in 2024) ÷ all
                                    households. Age dependency ratio: persons 0–14 and 65+ per 100 persons
                                    15–64. Sex ratio: males per female.
                                </dd>
                                <dt>Maps</dt>
                                <dd>
                                    Boundaries are PSA and NAMRIA administrative boundaries distributed
                                    through OCHA COD-AB (CC BY-IGO), coded to PSGC 3Q 2026. Municipalities
                                    join on name; 2024 barangays join on PSGC code (all 569 matched). Classes
                                    are quintiles or five equal intervals of the areas shown; change maps use
                                    a diverging scale coloured by whether the change is an improvement.
                                </dd>
                                <dt>Census and institutional population</dt>
                                <dd>
                                    The 2024 dashboard's census population column is excluded (review finding
                                    D-01). The Census population tile uses PSA's official 2024 POPCEN
                                    municipal counts instead (Proclamation No. 973, 2025), summed over the
                                    LGUs in view. It is a reference count for 1 July 2024, the same for every
                                    CBMS dataset, and includes people outside households. Institutional
                                    population is estimated as that count minus the 2024 CBMS household
                                    population.
                                </dd>
                            </dl>
                        </div>
                        <div className="pt-cards">
                            <div className="pt-card" id="t-coverage">
                                <h3>Households covered, by LGU and round</h3>
                                <div className="pt-tw" data-draw="covtable" data-source="coverage" />
                            </div>
                            <div className="pt-card" id="t-avail">
                                <h3>Indicators available, by round</h3>
                                <p className="pt-note">
                                    Number of LGUs with data; "Province" means province totals only. Codes
                                    match the indicator column in downloads.
                                </p>
                                <div className="pt-tw" data-draw="availtable" data-source="avail" />
                            </div>
                        </div>
                        <div className="pt-card" id="t-flags">
                            <h3>Data caveats from the PPDO accuracy reviews</h3>
                            <div className="pt-tw" data-draw="flagtable" data-source="review_flags" />
                        </div>
                    </section>
                    <p className="pt-foot">
                        Northern Samar CBMS Dashboard · prototype · Provincial Planning and Development Office
                        · Data: Philippine Statistics Authority, CBMS 2022–2024 and 2024 POPCEN. Export: CSV
                        buttons on each chart, or Share → Export → PDF for every tab.
                    </p>
                </div>
            </div>
        </>
    );
}
