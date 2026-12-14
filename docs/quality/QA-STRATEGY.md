# QA strategy

## Current quality gates

GitHub Actions is the source of truth. The root workflow verifies formatting and shared contracts; app workflows run typechecks, tests and builds. Security/dependency workflows and a scratch-database migration/content smoke test run separately.

- Install all workspaces with `bun install --frozen-lockfile`.
- Run shared formatting with `bun run format:check`.
- `ci-contracts.yml` checks shared contract types.
- `ci-api.yml` checks NestJS typecheck, tests and production build.
- `ci-admin.yml` checks dashboard typecheck, tests and production build.
- `ci-web-next.yml` checks public-site typecheck, tests and production build.
- `ci-db.yml` applies Prisma migrations and content smoke checks to a scratch database.
- `security.yml` and `dependency-review.yml` check dependencies and security changes.

The root package does not define `bun run check` or `bun run lint`. See [testing](../development/testing.md) for exact commands. The scratch database uses no production credentials.

## Existing automated coverage

Current suites cover API authentication/session lifecycle, authorization, validation, CMS publish rules, project/content operations, public-site metadata/content helpers, and dashboard origin/session behavior. CI checks each app's build. The full responsive and accessibility matrix is not automated across every route and viewport.

## Manual regression and production evidence

After deployment, verify Arabic and English routes, contact submission, CMS preview/publish, keyboard behavior, reduced motion, viewport layout, Vercel routing and database readiness against the deployed revision. A passing source build does not provide Lighthouse/CrUX results or prove production behavior.

External verification remains tracked under #76, #77, #81, #83, #85, #86 and #89.
