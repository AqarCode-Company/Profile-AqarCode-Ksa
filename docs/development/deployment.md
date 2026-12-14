# Deployment

The maintainer reports three deployed Vercel applications. Vercel reads each app's `vercel.json` from its configured Root Directory.

- Public site — project `ms-real-estate`, Root Directory `apps/web-next`, [https://aqarcode.vercel.app/en](https://aqarcode.vercel.app/en).
- API — project `aqarcode-api`, Root Directory `apps/api`, [https://aqarcode-api.vercel.app](https://aqarcode-api.vercel.app).
- Dashboard — project `aqarcode-admin`, Root Directory `apps/admin`, [https://aqarcode-admin.vercel.app](https://aqarcode-admin.vercel.app).

The URLs are owner-provided. The GitHub connection cannot read the Vercel team's active deployments, environment variables or runtime logs, and the direct web verification tool could not fetch these hosts. Do not claim a live build or health check from those URLs alone.

## Build filtering

Each app configuration has an `ignoreCommand` that skips a deployment when changed files do not affect that app or its shared dependencies:

- Site: `apps/web-next`, `packages/tokens`, workspace files and lockfile.
- API: `apps/api`, `packages/contracts`, workspace files and lockfile.
- Dashboard: `apps/admin`, `packages/contracts`, `packages/tokens`, workspace files and lockfile.

The current filters are in the three checked-in Vercel configs. Their effect in the live Vercel team has not been confirmed because this connection cannot access `real-be8d` and recent checks reported the current plan's daily build limit.

## API build and database

The API build compiles workspace contracts, generates Prisma, applies migrations only for the production environment, and builds NestJS. Release migrations run with `prisma migrate deploy`; preview builds must not mutate the production database.

The expected production database is Neon PostgreSQL with the `aqarcode` schema and a pooled runtime connection. Store `DATABASE_URL` in the API project's private environment settings. `CORS_ORIGINS` is a comma-separated allow-list; verify the exact dashboard and public origins before enabling traffic. `apps/admin` reads `API_BASE_URL` server-side.

## Cutover status (2026-12-14)

The maintainer confirms that all three apps have deployment URLs. An earlier report recorded `FUNCTION_INVOCATION_FAILED` from the API health route; that result is not a current health check. Vercel access and the daily build limit remain unresolved through this repository connection.

The duplicate locale-prefixed admin routes have been removed from `apps/web-next`; they now resolve to the locale-aware not-found page. Keep remaining direct Prisma public routes until API, dashboard, site, migration path and rollback pass the production-like checks in [issue #76](https://github.com/AqarCode-Company/Profile-AqarCode-Ksa/issues/76).

## Health checks

- `GET /health` — process liveness; should not depend on the database.
- `GET /health/ready` — readiness; checks database reachability and shutdown state.

The API handles termination by failing readiness before closing the application and Prisma connection. After a deployment, verify both probes, localized public routes, project reads, contact submission, admin login and CMS publishing. For recovery steps, see [the Neon runbook](../operations/NEON-RECOVERY.md).
