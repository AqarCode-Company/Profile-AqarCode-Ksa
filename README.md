# AqarCode

A Bun workspace for the AqarCode real-estate site, the dashboard that edits it, and the API
behind both.

## What runs where

| Path                 | What it is                                                                 | Runs on                      |
| -------------------- | -------------------------------------------------------------------------- | ---------------------------- |
| `apps/web-next`      | The public site: Next.js App Router, Arabic and English, the live domain   | Vercel, root `apps/web-next` |
| `apps/admin`         | The dashboard: its own Next.js app, sign-in and projects on a bearer token | Nothing yet                  |
| `apps/api`           | The API: NestJS, projects, contact and admin, with Prisma inside it        | Nothing yet                  |
| `apps/web`           | The retired Vite site, still in the tree and still checked by CI           | Nothing                      |
| `packages/contracts` | Types the API and the apps share, compiled to `dist`                       | Library                      |
| `packages/config`    | The shared Prettier configuration                                          | Library                      |
| `docs`               | Architecture, development, security and quality notes                      | -                            |
| `scripts`            | Build and deployment verification helpers                                  | -                            |

## What is not done yet

`apps/api` has no host. Until it has one, `apps/web-next` still serves its own `/api/projects`
and `/api/contact` routes and its own `/admin` screens, talking to Postgres through Prisma
directly. Those move to the API and to `apps/admin` once the API is deployed. Do not point the
site at an API that is not running: that takes the projects list and the contact form down.

## Working in the repo

```bash
bun install --frozen-lockfile      # one install at the root covers every workspace
```

| Command                            | What it does                                        |
| ---------------------------------- | --------------------------------------------------- |
| `bun run --cwd apps/web-next dev`  | The site on <http://localhost:3001>                 |
| `bun run --cwd apps/admin dev`     | The dashboard on <http://localhost:3004>            |
| `bun run --cwd apps/api dev`       | The API on <http://localhost:3002>                  |
| `bun run --cwd apps/web-next test` | The site's unit tests                               |
| `bun run --cwd apps/api test`      | The API's unit tests                                |
| `bun run format` / `format:check`  | Prettier with `packages/config/prettier.config.mjs` |

The root `bun run dev`, `build`, `lint`, `typecheck` and `test` scripts still point at
`apps/web`, the retired Vite site, and `ci.yml` runs them for that app. They are not the
commands for the live site.

## Where a new file belongs

- A page, layout or route handler for the public site: `apps/web-next/app/`.
- A screen, form or client for the dashboard: `apps/admin/app/`.
- An endpoint, a service or a Prisma model: `apps/api/src/` and `apps/api/prisma/`.
- A type two or more apps send to each other: `packages/contracts/`.
- A tool both apps format with: `packages/config/`.

A new package is only justified when two or more apps need it. One app needing something is
that app's own file.

## CI

One workflow per concern, each named for what it checks: `ci.yml` (the legacy `apps/web`
quality gates), `ci-web-next.yml`, `ci-admin.yml`, `ci-api.yml`, `ci-contracts.yml`, plus
`security.yml`, `dependency-review.yml`, `labels.yml`, `pr-labeler.yml` and `release.yml`.
