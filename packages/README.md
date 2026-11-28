# Shared packages

This directory is for code and configuration that is genuinely shared across applications. It is
not a place for app-specific business logic.

| Package              | Status             | Purpose                                                           |
| -------------------- | ------------------ | ----------------------------------------------------------------- |
| `packages/config`    | Implemented        | Shared Prettier config consumed by root format scripts and ESLint |
| `packages/contracts` | Documentation only | Reserved boundary for future typed API contracts                  |

## Ownership rules

- Packages must not import from `apps/*`.
- Applications may depend on `packages/config` for configuration files and, once an API exists,
  on `packages/contracts` for generated or hand-authored shared types.
- Do not add runtime helpers here unless at least two applications actually need them. A helper
  used only by `apps/web` belongs in `apps/web/src/lib` or `apps/web/src/utils`.
- Do not add build or test scripts to a documentation-only package to make CI look complete.

See [`../docs/architecture/MONOREPO-STRUCTURE.md`](../docs/architecture/MONOREPO-STRUCTURE.md)
for workspace boundaries and the placeholder policy.
