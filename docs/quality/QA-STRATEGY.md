# QA strategy

## Current quality gates

GitHub Actions is the source of truth for checks. The root workflow verifies formatting and shared contracts; app workflows run their own typechecks, tests and builds. Security/dependency workflows and a scratch-database migration/content smoke test run separately.

| Gate | Command or workflow | Scope |
| --- | --- | --- |
| Install | `bun install --frozen-lockfile` | All Bun workspaces |
| Format | `bun run format:check` | Shared Prettier config |
| Contracts | `ci-contracts.yml` | Shared type package |
| API | `ci-api.yml` | NestJS typecheck, tests and production build |
| Dashboard | `ci-admin.yml` | Next.js dashboard typecheck, tests and production build |
| Public site | `ci-web-next.yml` | Next.js site typecheck, tests and production build |
| Database | `ci-db.yml` | Prisma migrations and content smoke test on a scratch database |
| Security | `security.yml` and `dependency-review.yml` | Dependency audit and pull-request dependency review |

The root package does not define `bun run check` or `bun run lint`. See [testing](../development/testing.md) for exact commands. The CI database is isolated; no production credentials are required.

## Existing automated coverage

Current suites cover API authentication/session lifecycle, authorization, validation, CMS publish rules, project/content operations, public-site metadata/content helpers, and dashboard origin/session behavior. CI checks actual app builds. The full responsive and accessibility matrix is not automated across every route and viewport.

## Manual regression and production evidence

After deployment, verify Arabic and English routes, contact submission, CMS preview/publish, keyboard behavior, reduced motion, viewport layout, Vercel routing and database readiness against the deployed revision. A passing source build does not provide Lighthouse/CrUX results or prove production behavior.

External verification remains tracked under #76, #77, #81, #83, #85, #86 and #89.