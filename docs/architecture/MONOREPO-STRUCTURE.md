# Monorepo boundaries

## Root package

The root `package.json` is private and declares `workspaces: ["apps/*", "packages/*"]`. It owns
no application source: it holds the legacy `apps/web` scripts, the shared Prettier dependency
and the Bun engine range.

One install at the root covers every workspace, and `bun install --frozen-lockfile` must
succeed against the committed `bun.lock`. A change to any workspace's dependencies changes that
lockfile, so commit it with the change.

## Workspace ownership

| Workspace            | Owns                                                                    | Must not own                       |
| -------------------- | ----------------------------------------------------------------------- | ---------------------------------- |
| `apps/web-next`      | Public pages, i18n, the site's route handlers and its current admin UI  | Another app's screens, shared DTOs |
| `apps/admin`         | Dashboard screens, the API client, the bearer-token session             | Site pages, Prisma models          |
| `apps/api`           | Controllers, services, Prisma schema, migrations and seeds              | UI, dashboard code                 |
| `apps/web`           | The retired Vite site                                                   | New features                       |
| `packages/contracts` | Types two or more apps exchange, built to `dist` for CommonJS consumers | Business logic, Prisma models      |
| `packages/config`    | Shared Prettier configuration                                           | Runtime modules                    |

## The package rule

A package exists only for what two or more apps share. If one app needs it, it is that app's
file. `packages/contracts` earns its place because the API compiles to CommonJS and the apps
compile to ESM, and both import the same request and response types.

## Dependency direction

Apps may depend on packages. Packages never depend on apps. Apps never import each other's
source: `apps/admin` talks to `apps/api` over HTTP, and shares types through
`packages/contracts`.

`packages/contracts` must build to `dist` before a compiled service imports it. A source-only
package is enough for Next.js and not enough for the NestJS build.
