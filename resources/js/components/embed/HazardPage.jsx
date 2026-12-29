/* Static markup only. The engine in resources/js/engines finds these elements by id and draws into them,
   so this component must never re-render. */
export function HazardPage() {
    return (
        <>
            <div className="app">
                <header>
                    <b>Northern Samar Hazard Map</b>
                </header>
                <aside>
                    <section>
                        <label className="lbl" htmlFor="hzSel">
                            Hazard type
                        </label>
                        <select id="hzSel" />
                        <p className="res" id="slrNote" hidden>
                            <span aria-hidden="true">ⓘ</span>
                            <span>
                                <b>Municipality level only.</b> Sea level rise is shown per municipality,
                                coloured from the PPDO exposure table, until the source shapefile is
                                available. It is coarser than the other three hazard layers and is not an
                                equivalent zone map.
                            </span>
                        </p>
                        <div className="f" id="slrMode" hidden>
                            <span className="lbl" id="slrModeLbl">
                                Colour municipalities by
                            </span>
                            <div className="mini" role="group" aria-labelledby="slrModeLbl">
                                <button type="button" data-m="max" aria-pressed="true">
                                    Highest depth
                                </button>
                                <button type="button" data-m="dom" aria-pressed="false">
                                    Largest flooded area
                                </button>
                            </div>
                        </div>
                    </section>
                    <section>
                        <label className="lbl" htmlFor="munSel">
                            Municipality
                        </label>
                        <select id="munSel">
                            <option value="">Whole province</option>
                        </select>
                    </section>
                    <section>
                        <label className="lbl" htmlFor="bgySel">
                            Barangay
                        </label>
                        <select id="bgySel" disabled>
                            <option value="">All barangays</option>
                        </select>
                    </section>
                    <section aria-live="polite">
                        <div className="card" id="detail" />
                    </section>
                    <section id="srcs">
                        <h2>Sources</h2>
                        <p className="note">
                            Flood and rain-induced landslide susceptibility: MGB Region VIII GIS shapefiles
                            (2023, NORTHERN_SAMAR_LANDSLIDE), dissolved by class. Rain-induced landslide uses
                            the LndslideSu classification; DF marks possible debris accumulation areas.
                        </p>
                        <p className="note">
                            Storm surge: Northern Samar storm surge inundation map (2009, Luzon 1911 / PTM
                            zone IV, converted to WGS84).
                        </p>
                        <p className="note">
                            Tsunami: Northern Samar tsunami inundation map (2009, Luzon 1911 / Transverse
                            Mercator, converted to WGS84). Hectares by municipality are measured from the map.
                        </p>
                        <p className="note">
                            Hectares by municipality, population (2024), density and growth rate: PPDO
                            Northern Samar dissolve tables for flood, landslide, storm surge and sea level
                            rise.
                        </p>
                        <p className="note">
                            Road network: Northern Samar LRNDP 2025 road inventory shapefile, PPDO Northern
                            Samar, in WGS84 (6,466 road segments). Class, surface, condition, width and length
                            come from its attribute table; the lengths in the road panel are summed from that
                            table.
                        </p>
                        <p className="note">
                            Boundaries: PPDO Northern Samar provincial and municipal shapefiles. Basemap ©
                            OpenStreetMap contributors.
                        </p>
                        <p className="note">
                            Hazard susceptibility is indicative and does not replace a site-specific
                            assessment.
                        </p>
                    </section>
                </aside>
                <div className="mapwrap">
                    <div id="map" role="application" aria-label="Hazard map of Northern Samar" />
                    <div id="cursor">Move the pointer over the map</div>
                    <div id="loading">
                        <i />
                    </div>
                </div>
                <footer id="lgd" aria-label="Legend" />
            </div>
        </>
    );
}
