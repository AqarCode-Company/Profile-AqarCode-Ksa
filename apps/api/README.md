# `@ms-realestate/api`

The AqarCode API, on NestJS, with Prisma as the single schema owner.

- `GET /projects?locale=en|ar` returns the published projects in the shape `packages/contracts` defines.
- `POST /contact` validates a submission with the same rules the site uses, stores it, and answers 201 with its id, or 400 with the contract's error code.
- Boots on `PORT` (default 3002). `CORS_ORIGINS` is a comma-separated list of allowed origins.

Scripts: `dev`, `build` (tsc), `start`, `typecheck`, `db:generate`, `db:migrate`, `db:seed`, `db:seed:admin`.

The Prisma schema lives in `apps/web-next/prisma` until the site stops reading the database directly; the scripts point there on purpose, and it moves into this app in the web-next cleanup PR.

`packages/contracts` compiles to `dist` before the api typechecks, so `bun run --cwd packages/contracts build` is part of the api CI job.
