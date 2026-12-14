# Architecture overview

This Bun workspace contains the public site, a separate dashboard, a NestJS API, shared contracts and shared design/configuration packages.

`apps/web-next`   Next.js public site, Arabic + English; legacy direct-Prisma routes remain during cutover
`apps/admin`      Next.js dashboard; calls the API through a server-side bearer-token client
`apps/api`        NestJS API; owns authentication, business endpoints, Prisma schema and migrations
`packages/contracts`  Shared API, permissions and CMS rules
`packages/tokens`     Shared design tokens
`packages/config`     Shared formatting configuration

## Code paths and deployment status

The public app reads CMS content from PostgreSQL and still owns project/contact route handlers and legacy admin actions. The standalone dashboard uses the NestJS API. These code paths coexist until the production cutover; deleting the legacy path before verification risks project availability and contact submissions.

As of 2026-12-14, the repository's Vercel connection could not access team `real-be8d`. The latest owner-reported API `/health` request returned `FUNCTION_INVOCATION_FAILED`, so deployment behavior and traffic routing remain unverified. See [deployment](../development/deployment.md) and [issue #76](https://github.com/AqarCode-Company/Profile-AqarCode-Ksa/issues/76).

## Intended target flow

`@
browser -> apps/web-next (public pages)
browser -> apps/admin (dashboard)
apps/admin -> apps/api (admin and CMS operations)
apps/api -> PostgreSQL (Prisma)
apps/web-next -> PostgreSQL (temporary direct reads until cutover)
`@

The final line describes current code debt; remove it only after the API path is deployed and verified.