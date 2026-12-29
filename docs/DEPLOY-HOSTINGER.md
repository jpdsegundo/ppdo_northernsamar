# Putting the site on Hostinger

The server needs PHP 8.3 or later and a MySQL database. The front end is built on your computer, because shared plans may not have Node.js.

## First time

1. In hPanel, set the PHP version to 8.3 or later, create a MySQL database with its user, and turn on SSL for the domain.
2. On your computer, build the front end: `npm ci`, then `npm run build`. This creates `public/build`.
3. Put the project on the server in a folder **beside** `public_html`, for example `ppdo`. Use Git or the file manager. Upload `public/build` as well; Git leaves it out.
4. Point the website's document root to `ppdo/public`. If your plan cannot change the document root, replace `public_html` with a link to that folder over SSH: `ln -s ~/domains/YOUR-DOMAIN/ppdo/public ~/domains/YOUR-DOMAIN/public_html` (rename the old `public_html` first).
5. Over SSH, in the project folder:

```
composer install --no-dev --optimize-autoloader
cp .env.example .env
php artisan key:generate
```

6. Edit `.env`:

```
APP_ENV=production
APP_DEBUG=false
APP_URL=https://YOUR-DOMAIN
LOG_LEVEL=warning
SESSION_SECURE_COOKIE=true
DB_CONNECTION=mysql        (and the DB_ lines from step 1)
MAIL_MAILER=smtp           (and the mailbox details)
INQUIRY_NOTIFY_EMAIL=...
```

7. Prepare the database and create your account:

```
php artisan migrate --force
php artisan ppdo:staff you@example.com
php artisan optimize
```

`migrate` also loads the starting content into any list that is still empty; it never changes what staff have entered.

Never upload your own computer's `.env` or `database.sqlite`.

## Each update

Build on your computer, upload the changed files and the whole `public/build` folder, then on the server:

```
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan optimize
```

## Check after going live

- `https://YOUR-DOMAIN/up` answers, and `http://` and `www.` lead to the one https address.
- Send a message through the contact form. It should appear in `/admin` and in the office mailbox.
- Open each map and both dashboards.
- `https://YOUR-DOMAIN/.env` must not open. If it does, the document root is wrong: fix it at once and change the database password.
- In the browser's network panel, `/data/lum/elum.json` should arrive compressed (about 5 MB instead of 11.7 MB).

## Before the .gov.ph launch

- Fill in the privacy notice in `/admin` under Office details: what is collected, why, how long it is kept, and the data protection officer (RA 10173).
- Set up daily backups of the database, kept off the server.
- Staff sign-in uses a password and locks after five wrong tries. It has no two-factor step yet.
