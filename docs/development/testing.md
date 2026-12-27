# Testing guide

Unit tests run with Bun inside the app that owns them. CI also runs app typechecks/builds, security/dependency checks, and a scratch database migration/content smoke test.

- API: `bun test --cwd apps/api` covers authentication, authorization, admin operations, input rules, CMS and public endpoints.
- Dashboard: `bun test --cwd apps/admin` covers session-cookie and Server Action origin behavior.
- Public site: `bun test --cwd apps/web-next` covers content shaping, routes, metadata, SEO and accessibility helpers.

For a change of any size, run the repository gate from the root:

```bash
bun install --frozen-lockfile
bun run check
```

`bun run check` runs `format:check`, builds `packages/contracts`, then runs `typecheck` and `test` for `apps/api`, `apps/admin` and `apps/web-next` in that order. It stops at the first failure and prints the workspace that failed, so a red run names one place to look. CI's repository-wide workflow calls the same script, so the local gate and the pipeline cannot drift apart.

For a tighter loop, run one workspace directly:

- `bun run --cwd apps/api typecheck` and `bun run --cwd apps/api test`
- `bun run --cwd apps/admin typecheck` and `bun run --cwd apps/admin test`
- `bun run --cwd apps/web-next typecheck` and `bun run --cwd apps/web-next test`
- `bun run format:check` for formatting alone

Run each app's production build when changing its build path. Database changes must pass the CI scratch-migration workflow. Tests do not use production credentials or a live production database.

CI does not prove production health, Vercel routing, browser behavior against the deployed revision, live CMS parity or recovery objectives; those remain tracked under issues #76, #81, #83, #85 and #89.
