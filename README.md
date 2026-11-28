# MS-RealEstate

A Bun workspace for the MS-RealEstate portfolio. The repository currently ships one
production application (`apps/web`) and two documented future workspaces (`apps/api` and
`apps/admin`) that intentionally contain no implementation.

`apps/web` is a React 19 + TypeScript single-page portfolio rendered with TanStack Start,
TanStack Router, TanStack Query, Tailwind CSS 4, and Vite. It preserves the original
visual design, file-based routing, SSR shell, assets, and page order.

## Workspace map

| Path                 | Purpose                                                        | Status             |
| -------------------- | -------------------------------------------------------------- | ------------------ |
| `apps/web`           | Marketing/portfolio frontend and SSR server                    | Implemented        |
| `apps/api`           | Reserved ASP.NET Core REST API                                 | Documentation only |
| `apps/admin`         | Reserved Angular admin dashboard                               | Documentation only |
| `packages/config`    | Shared Prettier configuration                                  | Implemented        |
| `packages/contracts` | Reserved cross-application API contracts                       | Documentation only |
| `docs`               | Architecture, development, security, and quality documentation | Maintained         |
| `scripts`            | Real build-verification tooling                                | Implemented        |
| `.github/workflows`  | Separate CI, security, label, and release workflows            | Implemented        |

## Quick start

Requires Bun `>= 1.2.0` (see `.bun-version` for the tested version). `.nvmrc` pins Node 24 for
editor and third-party tooling only; the application itself runs on Bun.

```bash
bun install --frozen-lockfile
bun run dev
```

The frontend is served at <http://localhost:3000>.

## Root commands

| Command                 | What it does                                               |
| ----------------------- | ---------------------------------------------------------- |
| `bun run dev`           | Starts the frontend dev server                             |
| `bun run build`         | Builds the frontend for production (Cloudflare worker)     |
| `bun run build:vercel`  | Builds and verifies Vercel SSR output at the project root  |
| `bun run build:dev`     | Builds the frontend in development mode                    |
| `bun run preview`       | Previews the built frontend                                |
| `bun run lint`          | ESLint for `apps/web`                                      |
| `bun run lint:fix`      | ESLint with automatic fixes                                |
| `bun run typecheck`     | Strict TypeScript check for `apps/web`                     |
| `bun run format`        | Prettier write using `packages/config/prettier.config.mjs` |
| `bun run format:check`  | Prettier check using the shared config                     |
| `bun run test`          | Bun unit tests in `apps/web/tests`                         |
| `bun run verify:build`  | Verifies emitted assets, SSR bundle, and error handling    |
| `bun run verify:vercel` | Verifies Vercel Build Output API and SSR handler           |
| `bun run check`         | Runs the default gates in CI order                         |

Every root script delegates to a real workspace script; there are no placeholder commands.

## Automation

Each concern has its own workflow so a failure is attributable without reading a monolithic
pipeline:

| Workflow                | Trigger                                    | Job                                                   |
| ----------------------- | ------------------------------------------ | ----------------------------------------------------- |
| `ci.yml`                | Push to `main`, pull requests              | Lint, typecheck, format, tests, build, artifact check |
| `security.yml`          | Push, pull requests, weekly schedule       | `bun audit` fails on any advisory                     |
| `dependency-review.yml` | Pull requests                              | Reviews the dependency diff                           |
| `pr-labeler.yml`        | Opened/synchronized/reopened pull requests | Path-based labels from `.github/labeler.yml`          |
| `labels.yml`            | Label manifest changes, manual dispatch    | Reconciles labels from `.github/labels.yml`           |
| `release.yml`           | `v*` tags, manual dispatch                 | Verify all gates, build, publish release with asset   |

Only generated/ignored directories (`node_modules`, per-app `.output`, `.wrangler`, `.tanstack`,
`.vercel`) are created by tooling. `bun run build:vercel` intentionally writes a Build Output API
directory to the root `.vercel/output` because that is where Vercel reads it. The repository root
otherwise contains source and configuration only; no legacy single-app build output remains.

## Documentation

- [System overview](docs/architecture/SYSTEM-OVERVIEW.md)
- [Monorepo structure](docs/architecture/MONOREPO-STRUCTURE.md)
- [Frontend architecture](docs/architecture/FRONTEND-ARCHITECTURE.md)
- [Architecture decisions](docs/architecture/ARCHITECTURE-DECISIONS.md)
- [Routing and SSR](docs/architecture/routing-and-ssr.md)
- [Future API blueprint](docs/architecture/future-api.md)
- [Future admin blueprint](docs/architecture/future-admin.md)
- [Local setup](docs/development/LOCAL-SETUP.md)
- [Coding standards](docs/development/CODING-STANDARDS.md)
- [Testing guide](docs/development/testing.md)
- [Deployment](docs/development/deployment.md)
- [Security policy](docs/security/SECURITY-POLICY.md)
- [Security risk assessment](docs/security/SECURITY-RISK-ASSESSMENT.md)
- [QA strategy](docs/quality/QA-STRATEGY.md)

## Important boundaries

- `src/routeTree.gen.ts` is generated by TanStack Router. Never hand-edit it.
- `apps/api` and `apps/admin` remain documentation-only until their own approved initiatives.
- Cross-application types belong in `packages/contracts`, not in `apps/web`.
- Dependency advisories inherited during migration are all remediated; status and evidence are
  in the security assessment. Any new `bun audit` finding is release-blocking.

## License and history

Released under the [MIT License](LICENSE). See [`SECURITY.md`](SECURITY.md) for vulnerability
reporting.

The migration was prepared on `refactor/monorepo-architecture` and fast-forwarded into `main`.
Existing commits were preserved; no history rewrite was performed.
