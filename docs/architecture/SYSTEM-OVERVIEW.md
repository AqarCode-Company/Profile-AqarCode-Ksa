# Architecture overview

This Bun workspace contains the public site, a separate dashboard, a NestJS API, shared contracts and shared design/configuration packages.

- `apps/web-next` — Next.js public site, Arabic and English; temporary direct-Prisma public routes remain during cutover.
- `apps/admin` — Next.js dashboard; calls the API through a server-side bearer-token client.
- `apps/api` — NestJS API; owns authentication, business endpoints, Prisma schema and migrations.
- `packages/contracts` — shared API, permissions and CMS rules.
- `packages/tokens` — shared design tokens.
- `packages/config` — shared formatting configuration.

## Code paths and deployment status

The maintainer reports deployments at [aqarcode.vercel.app](https://aqarcode.vercel.app/en), [aqarcode-admin.vercel.app](https://aqarcode-admin.vercel.app) and [aqarcode-api.vercel.app](https://aqarcode-api.vercel.app). The current GitHub connection cannot inspect their active deployment revisions, environment variables or logs.

The public app still owns project/contact route handlers, the CMS preview exchange, and some Prisma-backed page reads. The standalone dashboard uses the NestJS API. The duplicate dashboard routes and local authentication have been removed; the remaining direct database paths stay until production cutover verifies project availability, contact submissions, preview and rollback.

As of 2026-12-14, this connection could not access Vercel team `real-be8d`; CI also reported the plan's daily build limit. An earlier report said the API `/health` route returned `FUNCTION_INVOCATION_FAILED`, but no current runtime response has been verified. See [deployment](../development/deployment.md) and [issue #76](https://github.com/AqarCode-Company/Profile-AqarCode-Ksa/issues/76).

## Intended target flow

`@
browser -> apps/web-next (public pages)
browser -> apps/admin (dashboard)
apps/admin -> apps/api (admin and CMS operations)
apps/api -> PostgreSQL (Prisma)
apps/web-next -> PostgreSQL (temporary direct reads until cutover)
`@

The final line describes current code debt; remove it only after the API path is deployed and verified.
