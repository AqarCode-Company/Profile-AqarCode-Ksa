# Development setup

## Prerequisites

- Bun, at the version in `.bun-version`.
- Node 24 for editor tooling only; the apps run on Bun.
- A Postgres database with the `aqarcode` schema, for anything that touches Prisma. The
  connection string goes in `DATABASE_URL` and is never committed.

```bash
bun install --frozen-lockfile
```

## Running an app

| Command                           | Serves                                   |
| --------------------------------- | ---------------------------------------- |
| `bun run --cwd apps/web-next dev` | the site on <http://localhost:3001>      |
| `bun run --cwd apps/admin dev`    | the dashboard on <http://localhost:3004> |
| `bun run --cwd apps/api dev`      | the API on <http://localhost:3002>       |

`apps/admin` needs `API_BASE_URL` pointing at the API (default `http://localhost:3000`), and
the API needs `DATABASE_URL`.

## Database

The schema lives in `apps/api/prisma`.

```bash
bun run --cwd apps/api db:generate     # prisma generate
bun run --cwd apps/api db:migrate      # prisma migrate deploy
bun run --cwd apps/api db:seed         # projects
bun run --cwd apps/api db:seed:admin   # the first admin user
```

`apps/web-next` still has the same commands, pointed at `../../apps/api/prisma`, for as long as
it reads the database itself.

## Checks before pushing

```bash
bun run --cwd apps/web-next typecheck && bun run --cwd apps/web-next test
bun run --cwd apps/admin typecheck && bun run --cwd apps/admin build
bun run --cwd apps/api typecheck && bun run --cwd apps/api test
bun run format:check
```

## Common problems

| Symptom                                    | Cause                                                                |
| ------------------------------------------ | -------------------------------------------------------------------- |
| `@prisma/client` has no types              | `bun run --cwd apps/api db:generate`, then restart the dev server    |
| Prisma cannot find the schema              | The schema is in `apps/api/prisma`; pass `--schema` from another app |
| The admin app signs in but every call 401s | `API_BASE_URL` points nowhere, or the API is not running             |
