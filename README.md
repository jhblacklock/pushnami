# Pushnami — Landing Page Tracking System

A production-ready multi-service system with A/B testing, event tracking, and an admin dashboard. Start everything with a single command.

## Quick Start

```bash
docker compose up --build
```

Then visit:
- **Landing Page**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3001

## Architecture

Five containers orchestrated via Docker Compose:

| Service | Stack | Port | Role |
|---------|-------|------|------|
| Landing Page | Next.js 14 | 3000 | User-facing page with A/B variant rendering |
| Admin App | Next.js 14 | 3001 | Feature toggles + stats dashboard |
| Metrics Service | Express + TypeScript | 3002 | Event ingestion and aggregation |
| A/B Test Service | Express + TypeScript | 3003 | Variant assignment + experiment management |
| PostgreSQL | Postgres 15 | 5432 | Persistent storage for events + experiments |

### Data Flow

1. Visitor loads landing page → SSR fetches variant from A/B Service and feature toggles
2. Landing page sets `visitor_id` cookie (HTTP-only, 1-year TTL)
3. User interactions (page views, CTA clicks, form submits, exit intent) are tracked via `/api/track`
4. Admin can view per-variant event counts on the dashboard and toggle features in real time

## Design Decisions

### Deterministic Variant Assignment
Variants are assigned using SHA-256(`visitorId:experimentId`) → bucket 0–99. No database state is needed per visitor — the same visitor always gets the same variant without storing the assignment. This makes the system stateless and horizontally scalable.

### SSR-First Rendering
Both Next.js apps use Server Side Rendering on every request (`force-dynamic`). The landing page fetches the variant and feature toggles server-side, eliminating content flash and preventing layout shift from client-side fetches. Feature toggle changes take effect on the next page load.

### Cookie Strategy
Visitor IDs are set as HTTP-only cookies, preventing XSS access. The ID is a UUID v4 generated server-side. A client-side `EventTracker` component also sets a non-HTTP-only copy to persist the ID for API calls from the browser.

### Two Databases
- `metrics_db`: append-only event store — high write volume, never updated
- `ab_test_db`: experiment configuration — low volume, frequently read

Separate databases prevent experiment config changes from locking the events table under load.

### Graceful Degradation
If the A/B Test Service is unreachable, the landing page silently defaults to the `control` variant. If the Metrics Service fails to record an event, the failure is logged server-side and the user experience continues uninterrupted.

## Why This Is Production Ready

### Security
- **HTTP-only cookies** — visitor IDs cannot be accessed by JavaScript, preventing XSS theft
- **CORS** — Metrics Service restricts origins to the landing page via `ALLOWED_ORIGIN` env var
- **Rate limiting** — `express-rate-limit` on all Express endpoints (100 req/min on events, 60 req/min on stats, 300 req/min on A/B service)
- **Input validation** — Zod schemas validate all request bodies; invalid payloads return structured 400 errors
- **Parameterized queries** — All SQL uses `pg` parameterized queries; SQL injection is structurally impossible
- **Non-root containers** — All Dockerfiles create a dedicated user (`appuser`) and run as non-root
- **No secrets in code** — All credentials are environment variables; none are hardcoded

### Reliability
- **Graceful degradation** — Upstream service failures never break the user experience
- **Central error handlers** — Both Express services have catch-all middleware that returns structured errors without leaking stack traces
- **Health checks** — PostgreSQL has a Docker health check; Express services expose `/health`; `depends_on` ensures correct startup order
- **Connection pool** — `pg.Pool` manages database connections with automatic reconnection on idle client errors
- **`restart: unless-stopped`** — All containers restart automatically on crash

### Observability
- Structured console logging on all errors
- Stats endpoint aggregates events by variant and event type for easy querying
- Admin dashboard provides real-time visibility into experiment performance

## Verifying End-to-End

```bash
# 1. All containers healthy
docker compose ps

# 2. Check service health
curl http://localhost:3002/health
curl http://localhost:3003/health

# 3. View raw stats
curl "http://localhost:3002/stats?experimentId=hero_test"

# 4. View variant assignment
curl "http://localhost:3003/assign?visitorId=test-123&experimentId=hero_test"

# 5. Visit landing page (generates events)
open http://localhost:3000

# 6. View admin dashboard
open http://localhost:3001
```
