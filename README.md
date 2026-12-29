# PPDO Northern Samar

Public website of the Provincial Planning and Development Office, Provincial Government of Northern Samar: landing page, provincial profile, development agenda, plan library, project monitoring, download center, CBMS and MPI dashboards, and land use, hazard and environmental maps. Staff edit content and answer requests at `/admin`.

Laravel 13 (PHP 8.3 or later) serves the pages and the API. React 19 draws them. MySQL holds the content in production; SQLite is enough for local work.

## Run it on your computer

You need PHP 8.3+, Composer and Node.js 22+.

```
composer setup
php artisan ppdo:staff you@example.com
```

`composer setup` installs everything, creates `.env`, prepares the database with its starting content (services, agenda directions, figures, library, updates and office details) and builds the front end. `ppdo:staff` creates a staff account and asks for its password; there is no default account.

Already set up from an earlier copy? Run `php artisan migrate` once: it adds the starting content to any list that is still empty and leaves everything else alone. `php artisan db:seed` does the same at any time.

Then start it with two terminals, and open http://localhost:8000:

```
php artisan serve
npm run dev
```

To put it on the server, follow [docs/DEPLOY-HOSTINGER.md](docs/DEPLOY-HOSTINGER.md).

## Where things are

| Path | What it holds |
| --- | --- |
| `routes/web.php` | Every address: pages, API, admin API, embedded maps |
| `app/Http/Controllers` | Public API, contact form, Facebook posts; staff API in `Admin/` |
| `config/content.php` | The lists and settings staff can edit, with their form fields and validation |
| `database/seeders`, `database/data` | Starting content, loaded by the migrations (it fills only empty lists) |
| `resources/js/pages` | One React component per page |
| `resources/js/components` | Shared pieces: header, dialogs, cards, home sections, charts |
| `resources/js/embed`, `components/embed` | The maps and dashboards, each a small page shown in a frame |
| `resources/js/engines` | Leaflet and d3 code that draws the maps and dashboards |
| `resources/js/admin` | Staff pages |
| `resources/js/lib` | Plain functions: formatting, plans, projects, documents, API calls |
| `resources/js/data/pages.json` | Page titles and descriptions, used by Laravel and React |
| `resources/css` | Styles; brand colours and fonts are in `tokens.css` |
| `public/data` | Map layers and datasets |
| `public/img` | Photos, plan covers, logos |

The maps and dashboards stay in frames because each has its own full-page layout and styles that would clash with the site's.

## Changing content

| Content | Where |
| --- | --- |
| Development plans, executive orders, library documents, updates, services, province figures, agenda directions, office details | `/admin` ([steps](docs/UPDATING-CONTENT.md)) |
| Plan collections, priorities and the plan being prepared | `public/data/plans/plans.json`; the collections are also in `config/content.php` |
| Projects (PPAs) | `public/data/projects/ppa-fy2025-2026.json` |
| Development framework | `public/data/agenda/framework.json` |
| CBMS figures | the files in `public/data/cbms` |
| Land area and CBMS population used on several pages | `resources/js/data/figures.js` (rebuild after editing) |
| Provincial Profile and CBMS highlight figures | `components/profile.jsx`, `pages/Profile.jsx`, `components/home/CbmsHighlights.jsx` (rebuild after editing) |

## Checks

```
php artisan test        # back end
npm test                # front-end functions and data files
npm run lint
npm run format:check
vendor/bin/pint --test
npm run build
```

`npm test` also checks the data: 24 municipalities named alike on every map, a cover and a file for every plan, all 362 project records.

## Settings in `.env`

| Key | Purpose |
| --- | --- |
| `INQUIRY_NOTIFY_EMAIL` | Mailbox that receives contact-form messages. Messages are always stored and shown in `/admin`. |
| `MAIL_*` | Mail server used to send them |
| `FB_PAGE_ID`, `FB_PAGE_TOKEN`, `FB_PAGE_URL` | Latest Facebook posts in Updates. Needs a long-lived Page access token. Without it only the site's own updates show. |
| `FB_GRAPH_VERSION` | Facebook API version; set one that Facebook still supports |

What was reviewed and changed when the site moved from its preview is in [docs/CODE-REVIEW.md](docs/CODE-REVIEW.md).
