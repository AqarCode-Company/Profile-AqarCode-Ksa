## Summary

<!-- What changed and why? Reference an issue when applicable. -->

## Scope check

- [ ] `apps/web` is the only workspace with runtime changes, or the change is explicitly about tooling/docs.
- [ ] Routes remain thin; business logic and content stay in `features` / `app`.
- [ ] `routeTree.gen.ts` was not hand-edited.
- [ ] No vendor-specific platform configuration, reporting, or environment references were introduced.
- [ ] `apps/api` and `apps/admin` remain documentation-only.
- [ ] Assets and visual behavior were preserved, or visual changes are called out below.

## Verification

- [ ] `bun install --frozen-lockfile`
- [ ] `bun run check` (lint, typecheck, format, tests, build, artifact verification)
- [ ] Dev server smoke check if UI or routing changed

## Risks and debt

<!-- List new risks, changed technical debt, or "None". Update docs/security/SECURITY-RISK-ASSESSMENT.md when relevant. -->
