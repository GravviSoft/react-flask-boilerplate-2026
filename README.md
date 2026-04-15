# Flask + React + Docker + Traefik Boilerplate

A stripped-down starter for this workflow:
- develop locally with hot reload
- run multiple apps at the same time
- deploy each app to its own real subdomain on the server
- keep one `.env` file without changing values back and forth

## Core idea

Use the same app identity everywhere, but split the local and production hostnames.

```env
APP_SLUG=rentals
COMPOSE_PROJECT_NAME=rentals
TRAEFIK_NETWORK=proxy-net
TRAEFIK_DEV_ENTRYPOINT=web
REACT_APP_API_BASE_URL=/api

DEV_APP_DOMAIN=rentals.localhost
APP_DOMAIN=rentals.gravvisoft.com

CORS_ORIGINS=http://rentals.localhost,http://localhost:3101
```

That gives you:
- local dev: `http://rentals.localhost`
- production: `https://rentals.gravvisoft.com`

## The rule that matters

- `docker-compose.dev.yml` uses only `DEV_APP_DOMAIN`
- `docker-compose.yml` uses only `APP_DOMAIN`
- there is no fallback mixing the two

That is what lets local and production work in parallel with one `.env` file.

## Folder structure

```text
.
├── backend/
├── frontend/
├── jobs/
│   └── example_job/
├── scripts/
├── traefik-local/
│   ├── docker-compose.yml
│   └── README.md
├── docker-compose.dev.yml
├── docker-compose.yml
├── README.md
└── .env.example
```

## App environment setup

```bash
cp .env.example .env
```

Example `.env`:

```env
APP_SLUG=rentals
COMPOSE_PROJECT_NAME=rentals
TRAEFIK_NETWORK=proxy-net
TRAEFIK_DEV_ENTRYPOINT=web
REACT_APP_API_BASE_URL=/api

DEV_APP_DOMAIN=rentals.localhost
APP_DOMAIN=rentals.gravvisoft.com

CORS_ORIGINS=http://rentals.localhost,http://localhost:3101
```

## First-time local Traefik setup

This starter assumes you run one shared local Traefik instance for all app repos.

See:
- `traefik-local/README.md`

Quick start:

```bash
cd traefik-local
docker network create proxy-net 2>/dev/null || true
docker compose up -d
```

That ensures the shared `proxy-net` network exists, then starts Traefik on local port 80.

## Local development

Start your app:

```bash
docker compose -f docker-compose.dev.yml up --build
```

Open:

```text
http://rentals.localhost
```

Backend health:

```text
http://rentals.localhost/api/health
```

## Running multiple apps locally

App 1:

```env
APP_SLUG=rentals
COMPOSE_PROJECT_NAME=rentals
DEV_APP_DOMAIN=rentals.localhost
APP_DOMAIN=rentals.gravvisoft.com
```

App 2:

```env
APP_SLUG=contractors
COMPOSE_PROJECT_NAME=contractors
DEV_APP_DOMAIN=contractors.localhost
APP_DOMAIN=contractors.gravvisoft.com
```

App 3:

```env
APP_SLUG=market
COMPOSE_PROJECT_NAME=market
DEV_APP_DOMAIN=market.localhost
APP_DOMAIN=market.gravvisoft.com
```

Then all of these can run at once:
- `http://rentals.localhost`
- `http://contractors.localhost`
- `http://market.localhost`

## Production deploy

Your same `.env` works because dev compose uses only `DEV_APP_DOMAIN`, and production compose uses only `APP_DOMAIN`.

Deploy on the server with:

```bash
docker compose -f docker-compose.yml up -d --build
```

Production app URL:

```text
https://rentals.gravvisoft.com
```

## ETL jobs

Run a job manually:

```bash
docker compose -f docker-compose.dev.yml run --rm --profile jobs example_job
```

Or use the helper:

```bash
./scripts/run_job.sh example_job
```

## New app checklist

1. Copy the repo
2. Copy `.env.example` to `.env`
3. Set `APP_SLUG`
4. Set `COMPOSE_PROJECT_NAME`
5. Set `DEV_APP_DOMAIN` to `<slug>.localhost`
6. Set `APP_DOMAIN` to your real subdomain
7. Make sure local Traefik is running
8. Start with `docker compose -f docker-compose.dev.yml up --build`
9. Deploy with `docker compose -f docker-compose.yml up -d --build`


## Traefik Set Up 

### 1) Proxy / Traefik stack

This runs once on the server and joins the shared `proxy-net` network.

Create the shared network first if it does not already exist:

```bash
docker network create proxy-net 2>/dev/null || true
```

```yaml
# docker-compose.proxy.yml
services:
  traefik:
    image: traefik:v3.0
    command:
      - --providers.docker=true
      - --providers.docker.exposedbydefault=false
      - --entrypoints.web.address=:80
      - --entrypoints.websecure.address=:443
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
    networks:
      - proxy-net

networks:
  proxy-net:
    external: true
    name: proxy-net
```

### 2) Any app or subdomain stack

This does **not** create Traefik. It just joins `proxy-net`.

```yaml
# docker-compose.yml
services:
  frontend:
    build: ./frontend
    labels:
      - traefik.enable=true
      - traefik.docker.network=proxy-net
      - traefik.http.routers.app.rule=Host(`${APP_DOMAIN}`)
      - traefik.http.routers.app.entrypoints=websecure
      - traefik.http.routers.app.tls=true
      - traefik.http.services.app.loadbalancer.server.port=80
    networks:
      - proxy-net

  backend:
    build: ./backend
    labels:
      - traefik.enable=true
      - traefik.docker.network=proxy-net
      - traefik.http.routers.app-api.rule=Host(`${APP_DOMAIN}`) && PathPrefix(`/api`)
      - traefik.http.routers.app-api.entrypoints=websecure
      - traefik.http.routers.app-api.tls=true
      - traefik.http.middlewares.app-api-strip.stripprefix.prefixes=/api
      - traefik.http.routers.app-api.middlewares=app-api-strip
      - traefik.http.services.app-api.loadbalancer.server.port=5000
    networks:
      - proxy-net

networks:
  proxy-net:
    external: true
    name: proxy-net
```

### Rule

* **Proxy file**: one time only
* **App file**: one per site or subdomain
* Main site and subdomains use the **same app pattern**
* Only `APP_DOMAIN` changes

Example:

* main site: `APP_DOMAIN=gravvisoft.com`
* subdomain: `APP_DOMAIN=rentals.gravvisoft.com`

If you want, I can show the same exact idea for **local dev** with `DEV_APP_DOMAIN=rentals.localhost`.
