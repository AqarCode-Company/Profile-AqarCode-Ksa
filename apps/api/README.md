# `@ms-realestate/api`

The AqarCode API, on NestJS, with Prisma as the single schema owner.

- `GET /projects?locale=en|ar` returns the published projects in the shape `packages/contracts` defines.
- `POST /contact` validates a submission with the same rules the site uses, stores it, and answers 201 with its id, or 400 with the contract's error code.
- Boots on `PORT` (default 3002). `CORS_ORIGINS` is a comma-separated list of allowed origins.

Scripts: `dev`, `build` (tsc), `start`, `typecheck`, `db:generate`, `db:migrate`, `db:seed`, `db:seed:admin`.

The Prisma schema and migrations live in `apps/api/prisma`. The public web app also uses this schema.

`packages/contracts` compiles to `dist` before the api typechecks, so `bun run --cwd packages/contracts build` is part of the api CI job.

Run `bun run --cwd apps/api db:migrate` before allowing new taxonomy writes in the dashboard. This migration only adds enum values and does not update existing rows. New readers show the new categories even for legacy rows. Do not reseed production to change categories. Do not publish projects stored with a new enum value while an older public web or API deployment still reads this database. After all readers are upgraded, a separate migration can backfill the rows and remove the unused enum values.

## Deployment

Vercel builds this app only when a push touches `apps/api`, `packages/contracts`, the lockfile or the root `package.json`; anything else is skipped by `scripts/vercel-ignore-changed.sh`. A production build runs `prisma migrate deploy` before `tsc`, so the migrations in `prisma/migrations` reach the database with the deploy that needs them.
