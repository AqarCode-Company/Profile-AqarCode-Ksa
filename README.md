# AqarCode

A Bun monorepo for the Arabic and English public site, its CMS dashboard, and the NestJS API.

## Applications

| Workspace | Responsibility | Current deployment status |
| --- | --- | --- |
| `apps/web-next` | Public Next.js site, public routes and legacy Prisma-backed routes/admin retained during cutover | Vercel project `ms-real-estate` is configured; the currently served production revision has not been verified against `main` |
| `apps/admin` | Next.js dashboard; all reads and writes go through the API using a server-side bearer session | Dashboard code and Vercel project configuration exist; production login and API connectivity remain unverified |
| `apps/api` | NestJS API, authentication, CMS/project/contact operations, Prisma schema and migrations | API code and Vercel project configuration exist; the latest owner-reported health check returned a function error |
| `packages/contracts` | Shared request, response, permission and content rules | Workspace package |
| `packages/config` | Shared Prettier configuration | Workspace package |
| `packages/tokens` | Shared design tokens | Workspace package |

## Production status

The intended cutover is tracked by [issue #76](https://github.com/AqarCode-Company/Profile-AqarCode-Ksa/issues/76). As of 2026-12-14, the Vercel connection available to this repository could not access team `real-be8d`, Vercel checks reported the current plan's daily build-rate limit, and the maintainer reported `https://aqarcode-api.vercel.app/health` returning `FUNCTION_INVOCATION_FAILED`. These are blockers to production verification, not evidence that the latest code is deployed.

Until the API, dashboard, and public routes are verified together, `apps/web-next` still has direct Prisma access and legacy admin/contact paths. Keep them until cutover has a tested rollback; do not switch traffic or remove them based only on a successful build.

## Local development

~~~sh
bun install --frozen-lockfile
bun run --cwd apps/web-next dev   # http://localhost:3001
bun run --cwd apps/api dev        # http://localhost:3002
bun run --cwd apps/admin dev      # http://localhost:3004
~~~

The API needs `DATABASE_URL` and `CORS_ORIGINS`. The dashboard needs `API_BASE_URL`. See [local setup](docs/development/LOCAL-SETUP.md) and [deployment](docs/development/deployment.md) for environment details. Never put secrets in tracked example files.

## Verification

The root package provides formatting scripts only; it does not define a `check` command.

~~~sh
bun run format:check
bun run --cwd packages/contracts build
bun run --cwd apps/api typecheck
bun run --cwd apps/api test
bun run --cwd apps/admin typecheck
bun run --cwd apps/admin test
bun run --cwd apps/web-next typecheck
bun run --cwd apps/web-next test
~~~

GitHub Actions also checks each app's build, dependency/security changes, and Prisma migrations against a scratch database. See [testing](docs/development/testing.md).

## Documentation

Start at [docs/README.md](docs/README.md). It indexes architecture, content ownership, API, security, development, operations and QA guidance.