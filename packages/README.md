# Shared packages

This directory contains code or configuration genuinely shared across executable workspaces.

- `packages/config` — shared Prettier configuration.
- `packages/contracts` — API request/response shapes, permission checks and reusable content rules.
- `packages/tokens` — shared design tokens used by the public site and dashboard.

## Ownership rules

- Packages must not import from `apps/*`.
- Applications may depend on shared packages; they must not import each other's source.
- Do not add runtime helpers here unless at least two applications need them. A helper used by one app belongs in that app.
- Build `packages/contracts` before the NestJS API typecheck/build so its CommonJS output and declarations exist.

See [Monorepo boundaries](../docs/architecture/MONOREPO-STRUCTURE.md) for workspace ownership.
