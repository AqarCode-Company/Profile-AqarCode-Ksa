# `@ms-realestate/config`

Shared tooling configuration for the workspace.

- `prettier.config.mjs` is the single source of truth for formatting. Root `format` and
  `format:check` scripts pass it explicitly with `--config`.
- `tsconfig.base.json` holds the compiler options every package shares. A package extends it
  with a relative path, `"extends": "../config/tsconfig.base.json"`.
- Package consumers may import it as `@ms-realestate/config/prettier` if a workspace
  package needs the same rules locally.

This package contains configuration only; it has no runtime code or build output.
