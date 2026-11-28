# Testing guide

## Unit tests

Tests run with Bun's built-in test runner:

```bash
bun run test
```

This delegates to `bun test` inside `apps/web`. Current suites:

| File                              | Covers                                                                  |
| --------------------------------- | ----------------------------------------------------------------------- |
| `tests/error-formatting.test.ts`  | Error stack/cause/status serialization, brief formatting, cyclic input  |
| `tests/project-selection.test.ts` | Portfolio filtering, pagination, page clamping, empty results           |
| `tests/site-metadata.test.ts`     | SEO descriptors, site config, navigation anchors (including legacy one) |

Tests import source files with relative paths. `bun-types` is included in
`apps/web/tsconfig.json`, so tests are type-checked with the application.

## Adding a test

1. Add `apps/web/tests/<area>.test.ts`.
2. Import `describe`, `expect`, and `test` from `bun:test`.
3. Prefer testing pure modules (for example `features/projects/selection.ts`) over mounting
   React components; no DOM test environment is installed.
4. Run `bun run test` and `bun run typecheck`.

## Build verification

`bun run verify:build` runs `scripts/verify-build.mjs`. It checks that:

- Production CSS and client JavaScript were emitted.
- Portfolio copy, the hero/portrait assets, and all six project screenshots are present in
  `apps/web/.output/public`.
- The SSR service is registered in `apps/web/.output/server`.
- The custom SSR error normalization and production error page are bundled.

This catches configuration regressions where the app builds but the custom server entry is
silently dropped.

## SSR smoke check

After a successful build, a manual smoke test can start the dev server and fetch the route:

```bash
bun run dev
curl -I http://localhost:3000/
curl http://localhost:3000/ | Select-String "Mostafa Samir"
```

Verify in a browser that the hero image, portrait, project cards, theme toggle, project
filters, pagination, and expandable experience cards still work.

## CI

`.github/workflows/ci.yml` runs install, lint, typecheck, format check, tests, build, and build
verification on pushes and pull requests. A green CI run is required before merge.

Dependency auditing runs in its own workflow (`.github/workflows/security.yml`) on pushes, pull
requests, and a weekly schedule; `.github/workflows/dependency-review.yml` reviews dependency
diffs in pull requests. Label, label-sync, and release workflows are also separate so failures
are attributable. Run `bun audit --json` locally before tagging a release; remediation status
is documented in
[`docs/security/SECURITY-RISK-ASSESSMENT.md`](../security/SECURITY-RISK-ASSESSMENT.md).
