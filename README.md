# SafeCollar

Help lost pets find their way home. Owners register their pets, report them missing in one tap, and print a QR code for the collar. Anyone who finds a pet can scan the tag or browse Lost & Found and call the owner.

**Live:** https://safecollar.online

![SafeCollar homepage](docs/screenshots/home.png)

## Features

- **Lost & Found:** missing pets and found strays, with search, filters (status, species, breed) and pagination.
- **Report missing:** one switch on the dashboard, with when and where the pet was last seen and an optional reward.
- **Report a found stray:** anyone can post a pet they found, so the owner can call them.
- **QR codes:** download a QR for each pet's collar tag. Scanning it shows the pet and the owner's contact.
- **Dashboard:** add, edit and delete pets, and update your profile and password.
- **Privacy:** owners' phone numbers only show while a pet is missing (or to someone who scanned its tag), and pet pages are kept out of search engines.
- **Light and dark mode.**

## Screenshots

| Lost & Found | Pet page |
|---|---|
| ![Lost & Found](docs/screenshots/lost-and-found.png) | ![Pet page](docs/screenshots/pet-page.png) |

| Dark mode | Log in |
|---|---|
| ![Homepage in dark mode](docs/screenshots/home-dark.png) | ![Log in](docs/screenshots/login.png) |

## Tech stack

| Part | Tech |
|---|---|
| Backend | Headless WordPress, WPGraphQL, ACF, WPGraphQL JWT Authentication |
| Frontend | Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS, shadcn/ui (Base UI), React Hook Form + Zod |
| Hosting | Docker on a VPS, Caddy for HTTPS, deployed with GitHub Actions |

```
backend/    WordPress: the safecollar plugin (post type, statuses, GraphQL) and Docker setup
frontend/   Next.js app
```

## Running locally

**Backend:** run WordPress locally (e.g. with [Local](https://localwp.com)) with `backend/wp-content` as its `wp-content`. Install the third-party plugins, which `backend/composer.json` pins, then activate them:

```bash
cd backend && composer install
```

Add to `wp-config.php`:

```php
define( 'GRAPHQL_JWT_AUTH_SECRET_KEY', '...' );              // a long random string
define( 'SAFECOLLAR_FRONTEND_URL', 'http://localhost:3000' ); // used in password reset emails
```

**Frontend:**

```bash
cd frontend
cp .env.example .env.local   # then fill in the values
npm install
npm run dev                  # http://localhost:3000
```
