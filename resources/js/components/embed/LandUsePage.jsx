/* Static markup only. The engine in resources/js/engines finds these elements by id and draws into them,
   so this component must never re-render. */
export function LandUsePage() {
    return (
        <>
            <div className="app">
                <header>
                    <div className="top">
                        <span className="brand">
                            <span className="mark">
                                <img src="/img/brand/mark.webp" alt="" width={48} height={48} />
                            </span>
                            <b>Northern Samar Land Use Map</b>
                        </span>
                    </div>
                    <h1 id="title" className="sr">
                        Northern Samar Existing Land Use Map 2025
                    </h1>
                </header>
                <aside>
                    <div id="load">
                        <div id="prog" className="f">
                            <div className="bar">
                                <i id="progBar" />
                            </div>
                            <span className="note" id="progTxt" role="status" />
                        </div>
                    </div>
                    <section>
                        <div className="f">
                            <label htmlFor="mapSel">Land use map</label>
                            <select id="mapSel">
                                <option value="main">Existing Land Use Map 2025 · general classes</option>
                                <option value="sub">Existing Land Use Map 2025 · detailed sub-classes</option>
                                <option value="safdz">
                                    SAFDZ · Strategic Agriculture and Fisheries Development Zones
                                </option>
                                <option value="npaaad">
                                    NPAAAD · Network of Protected Areas for Agriculture and Agro-industrial
                                    Development
                                </option>
                                <option value="ecozone">
                                    Economic Zones · Catarman Existing Land Use 2025
                                </option>
                                <option value="landclass">
                                    Land Classification · Alienable and Disposable, Timberland, Unclassified
                                </option>
                            </select>
                            <p className="note" id="dsNote" hidden />
                        </div>
                        <div className="f">
                            <label htmlFor="munSel">Municipality</label>
                            <select id="munSel">
                                <option value="">All municipalities (whole province)</option>
                            </select>
                        </div>
                        <div className="f">
                            <label htmlFor="bgySel">Barangay</label>
                            <select id="bgySel">
                                <option value="">All barangays</option>
                            </select>
                        </div>
                        <div className="f">
                            <label htmlFor="dlSel">Download Map as:</label>
                            <div className="dlrow">
                                <select id="dlSel">
                                    <option value="jpg">JPEG image (.jpg)</option>
                                    <option value="png">PNG image (.png)</option>
                                    <option value="shp">Shapefile (.zip)</option>
                                </select>
                                <button type="button" id="dlBtn" className="dlbtn">
                                    Download
                                </button>
                            </div>
                            <p className="note" id="dlNote" role="status" hidden />
                        </div>
                    </section>
                    <section>
                        <h2 className="flt">
                            Land use category filter{' '}
                            <select id="allSel" aria-label="Categories shown">
                                <option value="all">All</option>
                                <option value="none">None</option>
                                <option value="some" hidden>
                                    Custom
                                </option>
                            </select>
                        </h2>
                        <div id="cats" />
                    </section>
                    <section>
                        <h2>
                            Area by class <small id="scopeName">Northern Samar</small>
                        </h2>
                        <div>
                            <div id="total" />
                            <p className="note" id="statNote" />
                        </div>
                        <div
                            id="stats"
                            tabIndex={0}
                            role="region"
                            aria-label="Area by class, largest first"
                        />
                    </section>
                    <section id="srcs">
                        <h2>Sources</h2>
                        <p className="note">
                            Land use: ELUM 2025 attribute table and shapefile, PPDO Northern Samar, digitized
                            from Google Earth satellite imagery (2019–2025). Province totals before the layer
                            loads come from the ELUM sheet.
                        </p>
                        <p className="note">
                            SAFDZ and NPAAAD: NPAAAD_SAFDZ shapefile, BSWM–ALMED (Bureau of Soils and Water
                            Management), as filed with PPDO. Areas are computed from the polygons in PRS92 /
                            UTM 51N.
                        </p>
                        <p className="note">
                            Land classification: Northern Samar Land Class shapefile (DENR and NAMRIA land
                            classification, compiled by the PPDO Geomatics/Special Projects Division), 104
                            polygons in three classes: Alienable and Disposable 142,898 ha, Timberland 158,204
                            ha, Non-Alienable / Unclassified 18,688 ha. Areas are geodesic, from the polygons.
                        </p>
                        <p className="note">
                            Economic zones: Catarman Existing Land Use shapefile, PPDO Northern Samar, in
                            WGS84 (1,963 polygons, 19 land uses). It covers Catarman only, and about 15,900 ha
                            of it lies outside Catarman’s line in the provincial municipal boundary file
                            (mostly toward Bobon and San Isidro), so with no municipality chosen the whole
                            dataset is shown unclipped. Areas are computed from the polygons in WGS84 / UTM
                            51N; the shapefile’s own Area_Ha field is not used because its values are not in
                            hectares.
                        </p>
                        <p className="note">
                            Road network: Northern Samar LRNDP 2025 road inventory shapefile, PPDO Northern
                            Samar, in WGS84 (6,466 road segments). Class, surface, condition, width and length
                            come from its attribute table; the lengths in the road panel are summed from that
                            table.
                        </p>
                        <p className="note">
                            Boundaries: provincial, municipal (2026) and barangay (May 2016) shapefiles from
                            PPDO Northern Samar, in WGS84. Municipal and barangay areas on this page are
                            clipped to these boundaries.
                        </p>
                        <p className="note">
                            Projection: the shapefile's PRS92 / UTM 51N coordinates are converted to WGS84
                            with the NAMRIA PRS92 datum shift (EPSG transformation 15708); without it the
                            polygons would sit about 200 m off the basemap.
                        </p>
                        <p className="note">Basemap © OpenStreetMap contributors.</p>
                    </section>
                </aside>
                <div className="mapwrap">
                    <div id="map" />
                    <div id="cursor">Move the pointer over the map</div>
                </div>
                <footer id="lgd" tabIndex={0} aria-label="Legend">
                    <h2>Legend</h2>
                    <div id="legend" className="lb" />
                </footer>
            </div>
        </>
    );
}
