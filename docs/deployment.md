# Self-hosting Durba

Durba runs as a small Docker Compose stack: Caddy for automatic HTTPS, Next.js for the web app,
NestJS for the API, Postgres 18 for your data, and a nightly backup container. Postgres, the API
and the web app sit on an internal Docker network with no host ports exposed; only Caddy listens
on ports 80 and 443.

## 1. Server and DNS

Any Linux VPS with **1–2 GB RAM** and **20 GB disk** is plenty (for example, a Hetzner CX22,
DigitalOcean Basic Droplet, Scaleway DEV1, or a similar box running Ubuntu or Debian).

1. Install Docker Engine and the Compose plugin (`docker compose version` should work).
2. Open TCP **80**, TCP **443** and UDP **443** (HTTP/3) in the firewall, plus SSH.
3. Point an **A** (and **AAAA**, if your server has IPv6) DNS record for your domain (for example,
   `durba.example.com`) at the server's IP address.

## 2. Configure `.env.production`

Clone the repo on the server and create `.env.production` from the template:

```bash
git clone <your-repo-url> durba
cd durba
cp infra/env.production.example .env.production
chmod 600 .env.production
```

Generate strong random values for `POSTGRES_PASSWORD` and `AUTH_SECRET` (hex avoids URL-encoding
issues in `DATABASE_URL`):

```bash
openssl rand -hex 24   # use for POSTGRES_PASSWORD
openssl rand -hex 32   # use for AUTH_SECRET
```

Edit `.env.production` and set:

- `DOMAIN` — your public domain (for example `durba.example.com`, no `https://`).
- `POSTGRES_PASSWORD` — the 48-char hex password.
- `AUTH_SECRET` — the 64-char hex secret. Production refuses to boot with placeholders or short secrets.
- `ALLOW_REGISTRATION=false` — keep public signup closed for a personal instance.
- `BACKUP_RETENTION_DAYS=30` — how many days of nightly dumps to keep in `backups/`.

## 3. First boot, migrations, and your account

Build and start the stack:

```bash
docker compose -f infra/compose.prod.yml --env-file .env.production up -d --build
```

Apply the database migrations:

```bash
docker compose -f infra/compose.prod.yml --env-file .env.production \
  exec api node dist/platform/db/migrate.js
```

Create your account (with `ALLOW_REGISTRATION=false`, `/register` returns `403`):

```bash
docker compose -f infra/compose.prod.yml --env-file .env.production \
  exec -it api node dist/scripts/create-user.js --email you@example.com --name "Your Name"
```

The script prompts for a password (minimum 12 non-whitespace characters) without echoing it. Running
the same command later for an existing email resets its password and revokes all active sessions.

Open `https://<your-domain>` and sign in. Caddy provisions and renews the TLS certificate
automatically on the first HTTPS request.

## 4. Install on your phone (PWA)

Once Durba is served over HTTPS, you can install it to your home screen for a full-screen app
experience and offline reading of cached guides:

- **iOS (Safari):** Open `https://<your-domain>`, tap the **Share** button, then **Add to Home Screen**.
- **Android (Chrome):** Open `https://<your-domain>`, tap the menu (**⋮**), then **Install app** (or **Add to Home screen**).

## 5. Backups and restoring

### Automatic nightly backups

The `backup` service in `infra/compose.prod.yml` runs automatically alongside Postgres. Every 24
hours it writes a compressed custom-format dump to `./backups/durba-YYYY-MM-DD_HHMMSS.dump`,
verifies the archive with `pg_restore --list`, sets `chmod 600`, and deletes dumps older than
`BACKUP_RETENTION_DAYS`.

### On-demand backup

Take a verified backup at any time (for example, before an upgrade):

```bash
./scripts/backup-db.sh
```

### Off-site sync

Keeping backups only on the same VPS will not survive a lost disk. Sync `./backups/` to another
machine or object storage on a daily cron or systemd timer:

```bash
# Example with rclone (S3, Backblaze B2, Cloudflare R2, etc.)
rclone sync /path/to/durba/backups remote:durba-backups

# Or over SSH with rsync
rsync -az /path/to/durba/backups/ user@backup-host:~/durba-backups/
```

### Restoring from a backup

`scripts/restore-db.sh` verifies the dump with `pg_restore --list`, asks for confirmation (pass
`--yes` for non-interactive runs), pauses the `api` container, restores inside a single transaction,
prints row counts for key tables, and starts `api` again:

```bash
./scripts/restore-db.sh backups/durba-2026-12-18_030000.dump
```

## 6. Updating to a new release

```bash
cd durba
./scripts/backup-db.sh
git pull --ff-only
docker compose -f infra/compose.prod.yml --env-file .env.production up -d --build
docker compose -f infra/compose.prod.yml --env-file .env.production \
  exec api node dist/platform/db/migrate.js
```

## 7. Health checks and troubleshooting

Check container state and health:

```bash
docker compose -f infra/compose.prod.yml --env-file .env.production ps
```

Health endpoints:

| Endpoint                                 | Checks                                             |
| ---------------------------------------- | -------------------------------------------------- |
| `https://<your-domain>/healthz`          | Web server liveness                                |
| `https://<your-domain>/api/status/live`  | API process liveness (no DB query)                 |
| `https://<your-domain>/api/status/ready` | API readiness (queries Postgres with a 3s timeout) |

Inspect logs for any service:

```bash
docker compose -f infra/compose.prod.yml --env-file .env.production logs -f caddy api web postgres backup
```

Common issues:

- **API exits immediately on start:** Check `logs api`. In production, `AUTH_SECRET` must be at least
  32 high-entropy characters (no placeholders), and `APP_ORIGIN` must be a valid `https://` origin.
- **TLS certificate fails to issue:** Confirm DNS A/AAAA records point to the server and ports 80
  and 443 are reachable from the public internet, then check `logs caddy`.
- **403 on sign-in or writes:** Confirm `DOMAIN` in `.env.production` matches the exact hostname you
  open in the browser (the API checks `Origin` against `APP_ORIGIN=https://${DOMAIN}`).
- **429 on sign-in:** Either the per-IP rate limit (5 attempts/minute) or the per-account lockout
  (10 failed attempts in 15 minutes) tripped. Check the `Retry-After` header or wait 15 minutes.
