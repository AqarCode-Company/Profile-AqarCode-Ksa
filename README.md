# AqarCode

A Bun monorepo for the Arabic and English public site, its CMS dashboard, and the NestJS API.

## Applications

- `apps/web-next` — public Next.js site with temporary Prisma-backed public routes; its duplicate dashboard has been removed.
- `apps/admin` — Next.js dashboard; reads and writes through the API using a server-side bearer session.
- `apps/api` — NestJS API, authentication, CMS/project/contact operations, Prisma schema and migrations.
- `packages/contracts` — shared request, response, permission and content rules.
- `packages/config` and `packages/tokens` — shared formatting and design tokens.

## Deployed URLs reported by the maintainer

- Public site: [https://aqarcode.vercel.app/en](https://aqarcode.vercel.app/en)
- API: [https://aqarcode-api.vercel.app](https://aqarcode-api.vercel.app)
- Dashboard: [https://aqarcode-admin.vercel.app](https://aqarcode-admin.vercel.app)

The deployments exist, but this repository connection cannot inspect the Vercel project's active deployment, environment variables or runtime logs. The API previously returned a function invocation error on `/health` according to the maintainer's issue update; the current runtime response has not been rechecked. A deployment URL alone does not prove that the latest `main` revision is serving correctly.

## Production cutover

The intended cutover is tracked by [issue #76](https://github.com/AqarCode-Company/Profile-AqarCode-Ksa/issues/76). The locale-prefixed dashboard in `apps/web-next` has been removed; management belongs in `apps/admin`. The public app still uses direct Prisma reads and project/contact handlers until API parity and rollback are verified. Vercel deployment revisions and runtime logs remain unverified from this connection.

## Local development

- Install: `bun install --frozen-lockfile`
- Public site: `bun run --cwd apps/web-next dev` on port 3001.
- API: `bun run --cwd apps/api dev` on port 3002.
- Dashboard: `bun run --cwd apps/admin dev` on port 3004.

The API needs `DATABASE_URL` and `CORS_ORIGINS`. The dashboard needs `API_BASE_URL`. See [local setup](docs/development/LOCAL-SETUP.md) and [deployment](docs/development/deployment.md). Never put secrets in tracked example files.

## Verification

One command runs the repository gate:

```bash
bun install --frozen-lockfile
bun run check
```

`bun run check` runs formatting, builds `packages/contracts`, then typechecks and tests each app in turn, and stops at the first failure with the workspace named. CI runs the same script, so a local pass and a green pipeline mean the same checks.

It does not replace an app's production build, the scratch-database migration workflow or anything that needs a deployed host.

GitHub Actions also checks each app's build, security/dependency changes and Prisma migrations against a scratch database. See [testing](docs/development/testing.md).

## Documentation

Start at [docs/README.md](docs/README.md) for architecture, content ownership, API, security, development, operations and QA guidance.
