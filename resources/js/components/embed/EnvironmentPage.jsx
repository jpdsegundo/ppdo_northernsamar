/* Static markup only. The engine in resources/js/engines finds these elements by id and draws into them,
   so this component must never re-render. */
export function EnvironmentPage() {
    return (
        <>
            <div className="app">
                <header>
                    <b>Northern Samar Environmental Map</b>
                </header>
                <aside>
                    <section>
                        <label className="lbl" htmlFor="hzSel">
                            Environmental layer
                        </label>
                        <select id="hzSel" />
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
                            Land cover: NSamar LandCover shapefile (NAMRIA land cover classification from
                            Sentinel-2 imagery, 2019 & 2020), PRS92 / UTM 51N, dissolved by class and clipped
                            to the provincial boundary.
                        </p>
                        <p className="note">
                            Protected areas: Biri–Larosa Protected Landscape and Seascape management zones
                            (Existing_BLPLS_ManagementZones, WGS84 / UTM 51N) and Samar Island Natural Park
                            management zones (SINPManagementZOne, PRS92 Zone V). Samar Island Natural Park is
                            shown only where it lies inside Northern Samar; most of the park is in Samar and
                            Eastern Samar. Most of Biri–Larosa is sea, so its hectares by municipality count
                            only the part inside municipal land boundaries.
                        </p>
                        <p className="note">
                            Waterways: Waterways_NSamar shapefile (Protection Water sub-classes of the 2025
                            existing land use map, digitized from Google Earth imagery 2019–2025), PRS92 / UTM
                            51N.
                        </p>
                        <p className="note">
                            PRS92 coordinates are converted to WGS84 with the NAMRIA PRS92 datum shift.
                            Hectares by municipality are measured from the shapefiles in WGS84 / UTM 51N;
                            population, density and growth rate come from the PPDO dissolve tables.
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
                    </section>
                </aside>
                <div className="mapwrap">
                    <div id="map" role="application" aria-label="Environmental map of Northern Samar" />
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
