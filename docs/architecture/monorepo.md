# Monorepo boundaries

## Root package

The root `package.json` is private and declares:

```json
{
  "workspaces": ["apps/*", "packages/*"]
}
```

It owns no application source. It owns the shared scripts, the `prettier` dev dependency,
the `rolldown` override required by the tested Vite toolchain, and the Bun engine range.

Installs and all quality gates start at the repository root. `bun install --frozen-lockfile`
must succeed against `bun.lock`.

## Workspace ownership

| Workspace            | Owns                                                      | Must not own                                  |
| -------------------- | --------------------------------------------------------- | --------------------------------------------- |
| `apps/web`           | React app, routes, features, assets, SSR entry, app tests | API or admin code, shared cross-app DTOs      |
| `apps/api`           | Documentation describing a future .NET API                | Controllers, services, EF migrations, builds  |
| `apps/admin`         | Documentation describing a future Angular dashboard       | Components, fake dashboards, builds           |
| `packages/config`    | Formatting/tooling config                                 | Runtime modules                               |
| `packages/contracts` | Reserved contract boundary and its documentation          | Implementations or app-specific business code |

## Dependency direction

```text
apps/web ──┐
           ├──> packages/contracts (future, generated types only)
apps/admin ┘

apps/* ─────> packages/config (configuration files only)
apps/api ────> packages/contracts (future server contract producer)
```

`packages/contracts` must not import from any app. `apps/web` must not import from
`apps/api` or `apps/admin`.

## Adding a workspace

1. Create `apps/<name>/package.json` with `"private": true`.
2. Add a real README that states whether the workspace is implemented or documentation-only.
3. Add root delegation scripts only when a concrete script exists in that workspace.
4. Re-run `bun install` from the root and commit the updated `bun.lock`.
5. Update this document and the root README.

## Placeholder policy

`apps/api` and `apps/admin` are intentionally empty of runtime code. Their package manifests
declare no scripts. Adding an implementation is a separate architectural decision that must
update this document, the relevant future blueprint, and the CI matrix in the same change.
