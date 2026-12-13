# Shared packages

This directory is for code and configuration that is genuinely shared across applications. It is
not a place for app-specific business logic.

| Package              | Status      | Purpose                                                                |
| -------------------- | ----------- | ---------------------------------------------------------------------- |
| `packages/config`    | Implemented | Shared Prettier config and the base `tsconfig` every package extends   |
| `packages/contracts` | Implemented | Project, contact and admin shapes shared by the site and the dashboard |

## Ownership rules

- Packages must not import from `apps/*`.
- Applications may depend on `packages/config` for configuration files and on
  `packages/contracts` for the API shapes they share with another app.
- Do not add runtime helpers here unless at least two applications actually need them. A helper
  used only by `apps/web` belongs in `apps/web/src/lib` or `apps/web/src/utils`.
- Do not add build or test scripts to a documentation-only package to make CI look complete.

See [`../docs/architecture/MONOREPO-STRUCTURE.md`](../docs/architecture/MONOREPO-STRUCTURE.md)
for workspace boundaries and the placeholder policy.
