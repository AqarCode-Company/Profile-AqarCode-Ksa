# Testing guide

Unit tests run on `bun test`, inside the app that owns them.

| Suite  | Command                        | What it covers                                        |
| ------ | ------------------------------ | ----------------------------------------------------- |
| API    | `bun test --cwd apps/api`      | Admin auth, the permission matrix, input parsing      |
| Site   | `bun test --cwd apps/web-next` | Projects shaping, contact validation, route behaviour |
| Legacy | `bun run test`                 | `apps/web`, kept alive by `ci.yml`                    |

`apps/admin` has no suite yet; its gate is `typecheck` and `build` in `ci-admin.yml`.

Put a test next to the app it tests, under that app's `tests/` directory. Tests do not reach for
a live database: stub the Prisma call.

Each app has its own workflow, so a failure names the app: `ci-api.yml`, `ci-web-next.yml`,
`ci-admin.yml`, `ci-contracts.yml`. `ci.yml` keeps the legacy `apps/web` gates.
