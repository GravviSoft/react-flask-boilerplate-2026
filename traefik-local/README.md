# Local Traefik Setup for Option A

This documents the recommended local development setup:
- each app gets a local hostname like `rentals.localhost`
- Traefik listens on your machine on port 80
- Traefik routes each hostname to the correct Docker service
- your frontend and backend do not need separate host ports

## Option A environment pattern

Keep both domains in the same `.env`:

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

Then:
- local development uses only `DEV_APP_DOMAIN`
- production uses only `APP_DOMAIN`

## How local routing works

When you go to:

```text
http://rentals.localhost
```

this happens:
1. your browser resolves `rentals.localhost` to your own machine
2. the request goes to local port 80
3. Traefik receives the request
4. Traefik matches the host rule `Host(`rentals.localhost`)`
5. Traefik forwards the request to your app container on the Docker network
6. requests to `/api` are routed to Flask

## Why `.localhost` is recommended

Benefits:
- no local DNS editing
- no hosts file maintenance for each subdomain
- no confusion between local and server traffic
- easy to run many apps at once

Examples:
- `rentals.localhost`
- `contractors.localhost`
- `market.localhost`

## One-time setup

From this folder:

```bash
docker network create proxy-net 2>/dev/null || true
docker compose up -d
```

This ensures the shared `proxy-net` Docker network exists, then starts Traefik on it.

## Verify it is running

Open the dashboard:

```text
http://localhost:8080
```

You should see routers appear when your app containers start.

## App repo requirements

Each app repo should:
- join the external network `proxy-net`
- use only `DEV_APP_DOMAIN` in `docker-compose.dev.yml`
- use only `APP_DOMAIN` in `docker-compose.yml`

## Local app startup flow

1. Start local Traefik once:

```bash
cd traefik-local
docker network create proxy-net 2>/dev/null || true
docker compose up -d
```

2. In your app repo, create `.env`:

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

3. Start the app:

```bash
docker compose -f docker-compose.dev.yml up --build
```

4. Open:

```text
http://rentals.localhost
```

5. Test backend:

```text
http://rentals.localhost/api/health
```

## Multiple apps at the same time

Example apps:

```text
http://rentals.localhost
http://contractors.localhost
http://market.localhost
```

As long as each app has:
- its own `APP_SLUG`
- its own `COMPOSE_PROJECT_NAME`
- its own `DEV_APP_DOMAIN`

they can all run together.

## Common mistakes

### 1. Using `APP_DOMAIN` for dev routing
Do not use your production domain in `docker-compose.dev.yml`.

Use:
- `DEV_APP_DOMAIN` in dev
- `APP_DOMAIN` in production

### 2. Reusing the same slug across projects
Every project needs its own slug and compose project name.

### 3. Publishing random frontend/backend host ports
Normal local app access should be through Traefik hostnames, not random bound ports.

## Mental model to remember

Use the same `.env`, but different variables for different environments:
- `DEV_APP_DOMAIN` = local domain
- `APP_DOMAIN` = production domain
