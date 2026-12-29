# Code review and what changed in the rebuild

Reviewed: the site preview (artifact version 1798505909, 29 December 2026): 197 files and 7 CBMS datasets. Each copied file was checked against the artifact's SHA-256 list.

## Decided by PPDO on 29 December 2026

- **Land area** is 3,692.93 km² on both pages. The Provincial Profile showed 3,498 km² from the 2023 profile.
- **CBMS population** on the home page is the 2024 figure, 630,638, with the 2024 sex split (51.16% male, 48.84% female). It was 611,050 from the 2022 and 2023 rounds.
- **FY 2026 project record 234** is correct: ₱11,000,000 allotted against ₱7,140,000 appropriated.

These figures now live in `resources/js/data/figures.js`, and tests compare them with the datasets.

## Needs a decision from PPDO

1. **Forest land.** 57.7% was computed on the old 3,498 km² land area, so the page now labels it as the 2023 profile's figure. It needs an updated source.
2. **Other CBMS cards on the home page** (literacy, PhilSys, civil status, birth registration, solo parents) are still from the 2022 and 2023 rounds. The source note now says so.
3. **Share of Eastern Visayas.** The profile said 6.2%, which fits neither land area. It is now 15.9% (3,692.93 of 23,251.10 km²). Please confirm the regional total.
4. **Two poverty measures side by side.** The Provincial Profile shows 25.6% below the poverty line (2021) beside 12.5% (2025). Different years and possibly different bases (people or families); a label would prevent misreading.
5. **Town populations are from 2020** on the municipality map, while the rest of the site uses the 2024 census.
6. **Seven library entries are still "Sample record"** and open the shared folder. Replace them in `/admin`.

## Defects found and fixed

| Found in the preview | Now |
| --- | --- |
| The contact form said "Request received" even when nothing was sent | Success shows only after the server has stored the message. Otherwise the visitor sees that it was not sent, with the email link and phone number |
| Female share printed as 48.48%; with 51.22% male it added up to 99.70% | Computed from the CBMS dataset; tests keep the two in step |
| On phones the Provincial Profile's district cards ran past the edge of their box and were cut off | The map scrolls inside its own box and the cards fit |
| CBMS datasets were readable only on the preview host | Stored in `public/data/cbms` |
| If the land use layer failed to load, the message was written to a hidden box | The message shows in the panel |
| On phones, Development Plans was 722 px wide and Download Center 487 px on a 390 px screen | Both fit the screen |
| Development Plans and Project Monitoring kept the home page's title | Every page has its own title, description and link preview |
| The link-preview image pointed to a file that does not exist | Points to the brand photo |
| "In effect", "Upcoming" and the © year were fixed at 2026 | Follow the current year in the Philippines |
| Facebook posts: a time-out caused a server error, and a failure was remembered for 15 minutes | Time-outs are handled; it tries again after one minute; the token is no longer in the address |
| "Silvino Lubos" on the profile map and list | Silvino Lobos, as everywhere else |
| "city-wide trends" in the CBMS dashboard text | province-wide |
| Search did not list the Provincial Profile, plan library, project, CBMS, MPI or map pages | Listed |
| The icon for Facebook posts without a photo was missing | Added |

## Code consistency

| Before | Now |
| --- | --- |
| Seven scripts each watched the address and showed or hid their own page | One router, `resources/js/routes.jsx`. Old `#addresses` still work |
| One page held the HTML of all eight views; scripts filled it by element id | One component per page, loaded when opened |
| The contact form was moved around the page by script | One form component inside the request pop-up |
| Four pop-ups, each with its own keyboard handling | One `Dialog` component: focus stays inside, Escape closes, focus returns |
| 77 inline icons | One icon set, `components/Icon.jsx` |
| Libraries copied into the project | npm packages with a lock file, so `npm audit` covers them |
| All of Turf (543 KB) and d3 (280 KB) loaded | Only the functions used |
| Code in the land use map for loading shapefiles, behind a control that is never shown, plus two libraries for it | Removed. Downloading a shapefile still works |
| Download code for the preview host | Removed; ordinary browser downloads |
| Frames reported their height in two ways | One way, `resources/js/embed/frame.js` |
| Mixed formatting | Prettier, ESLint and Pint, with no findings |

## Security

- Content Security Policy without inline or evaluated scripts; frames only from the site itself.
- Contact form: server validation, CSRF token, hidden trap field, five messages per hour per address, consent time stored.
- Staff area: no default account, passwords of 12 or more characters, lock after five wrong tries, encrypted sessions. Links typed by staff must be https or a path on the site.
- Search engines are kept out until `APP_ENV=production`.
- `npm audit` and `composer audit`: no known issues on 29 December 2026.

## How it was checked

- 18 screenshots (nine pages at 1440 and 390 px) compared with the preview: under 0.3% of pixels differ on 17 of them, all from the changes above. The maps page on phones sits one pixel higher.
- A browser run through every feature: all map layers, CBMS tabs, both dashboards, search, filters, downloads, the form and the staff area.
- Back-end tests on SQLite and MariaDB; front-end and data tests with Vitest.
- Not checked here: live map backgrounds, weather, Facebook and outgoing mail, because the test environment has no access to those services.

## Worth doing next

- Privacy notice, two-factor sign-in for staff and an accessibility review before the .gov.ph launch.
- Smaller versions of the large photos for phones.
- Vector tiles or per-town files for the largest map layers (land use 11.7 MB, SAFDZ 8.9 MB before compression).
- The phone menu lists the home sections only. Consider adding the inner pages.
- Three hazard layers are placeholders: ground rupture, ground shaking and liquefaction.
