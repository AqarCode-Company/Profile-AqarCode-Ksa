# Deployment

The repository has three Vercel project configurations, one for each application. Vercel reads each app's `vercel.json` from its configured Root Directory.

| Project | Root Directory | App | Readiness |
| --- | --- | --- | --- |
| `ms-real-estate` | `apps/web-next` | Public site | Production revision and canonical domain need verification |
| `aqarcode-api` | `apps/api` | NestJS API | Latest maintainer-reported `/health` request returned `FUNCTION_INVOCATION_FAILED` |
| `aqarcode-admin` | `apps/admin` | Dashboard | Production login and API access need verification |

## Build filtering

Each app configuration has an `ignoreCommand` that skips a deployment when the changed files do not affect that app or its shared dependencies:

- Site: `apps/web-next`, `packages/tokens`, workspace files and lockfile.
- API: `apps/api`, `packages/contracts`, workspace files and lockfile.
- Dashboard: `apps/admin`, `packages/contracts`, `packages/tokens`, workspace files and lockfile.

The previous documentation described a whole-repository diff; it was stale. The current filters are in the three checked-in Vercel configs. Their effect on the live Vercel team has not been confirmed because this connection cannot access `real-be8d` and checks have reported the current plan's daily build limit. Keep the verified configuration and host status distinct.

## API build and database

The API build compiles the workspace contracts, generates Prisma, applies migrations only for the production environment, and builds the Nest application. Release migrations run with `prisma migrate deploy`. Preview builds must not mutate the production database.

The expected production database is Neon PostgreSQL with the `aqarcode` schema and a pooled runtime connection. Put `DATABASE_URL` in the API project's private environment settings. `CORS_ORIGINS` is a comma-separated allow-list; verify exact dashboard and public origins before enabling traffic. `apps/admin` reads `API_BASE_URL` server-side.

## Cutover status (2026-12-14)

The Vercel connection used for this repository could not access team `real-be8d`. The latest owner-reported API health response was a function invocation failure; current CI also shows Vercel build-rate-limit failures. This document does not claim the projects are healthy or that `main` is live.

Do not remove the public app's legacy Prisma routes/admin actions or switch traffic until the API, dashboard, site, migration path and rollback have passed the production-like checks in [issue #76](https://github.com/AqarCode-Company/Profile-AqarCode-Ksa/issues/76).

## Health checks

| Endpoint | Meaning |
| --- | --- |
| `GET /health` | Process liveness; should not depend on the database |
| `GET /health/ready` | Readiness; checks database reachability and shutdown state |

The API handles termination by failing readiness before closing the application and Prisma connection. After a deployment, verify both probes, localized public routes, project reads, contact submission, admin login and CMS publishing. For rollback and database recovery steps, see [the Neon runbook](../operations/NEON-RECOVERY.md).