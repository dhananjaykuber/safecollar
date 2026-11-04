# SafeCollar

## Backend setup

Add a JWT secret key to `wp-config.php` (required by WPGraphQL JWT Authentication):

```php
define( 'GRAPHQL_JWT_AUTH_SECRET_KEY', 'your-long-random-string' );
```

Generate a random string at https://api.wordpress.org/secret-key/1.1/salt/.

Also set the frontend URL, used in password reset emails:

```php
define( 'SAFECOLLAR_FRONTEND_URL', 'http://localhost:3000' );
```

Third-party plugins aren't committed; `backend/composer.json` pins their versions:

```bash
cd backend && composer install
```

## Frontend setup

```bash
cd frontend
cp .env.example .env.local   # then fill in the values
npm install
npm run dev                  # http://localhost:3000
```

## Deployment

Every push to `main` deploys with GitHub Actions (`.github/workflows/deploy.yml`). Only the part that changed is deployed, and the backend goes first.

- **Backend:** `composer install` on GitHub, then the plugins are copied to `/srv/sites/safecollar-backend` on the server, where Docker runs WordPress and MariaDB (`backend/docker-compose.yml`).
- **Frontend:** the Docker image is built on GitHub, sent to the server and started in `/srv/sites/safecollar` (`frontend/docker-compose.yml`).
- **HTTPS:** `caddy-docker-proxy` on the server routes each domain to its container using the labels in the compose files.

### GitHub secrets

Add these in **Settings → Environments → Production**:

| Secret | Value |
|---|---|
| `SSH_KEY` | Private key that can log in to the server |
| `SSH_HOST` | Server IP |
| `SSH_USER` | Server user; must be able to run `docker` |
| `GRAPHQL_URL` | e.g. `https://api.example.com/graphql` (needed at build time) |
| `NEXT_PUBLIC_SITE_URL` | e.g. `https://example.com` (baked into QR codes at build time) |

### First deploy

1. Point DNS for both domains (e.g. `example.com`, `www.example.com` and `api.example.com`) at the server.
2. On the server, create `/srv/sites/safecollar-backend/.env` from `backend/.env.example`, and `/srv/sites/safecollar/.env` with `GRAPHQL_URL` and `SITE_DOMAIN` (see `frontend/.env.example`).
3. Run the workflow by hand (**Actions → Deploy → Run workflow**). The backend starts first; the frontend build will fail until WordPress is installed, which is expected.
4. Open the API domain and finish the WordPress install, then activate the plugins: `docker compose run --rm cli wp plugin activate --all` in `/srv/sites/safecollar-backend`.
5. In wp-admin, add the species and breeds, then run the workflow again to deploy the frontend.

`wp-config.php` is only generated on the first start. To change a value later: `docker compose run --rm cli wp config set SAFECOLLAR_FRONTEND_URL "https://..."`.
