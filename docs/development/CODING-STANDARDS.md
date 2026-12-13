# Coding standards

These rules cover `apps/web-next`, `apps/admin` and `apps/api`. `apps/web` is retired: fix
nothing there beyond what CI needs.

## Shared

- TypeScript everywhere, strict, no `any` without a written reason next to it.
- Prettier decides formatting: `packages/config/prettier.config.mjs`, checked in CI.
- Import across a workspace boundary through `packages/contracts`, never from another app's
  source.
- Secrets stay out of the repository. `DATABASE_URL` and tokens come from the environment.

## `apps/web-next` and `apps/admin`

- Server components read data; client components take props.
- Use the `@/*` alias for the app's own `src/` or root, and relative imports in tests.
- Route handlers live in `app/api/<name>/route.ts` and validate input before touching the
  database.

## `apps/api`

- One module per area (`projects`, `contact`, `admin`), each with its controller, service and
  module file.
- Controllers stay thin: parse, authorise, delegate. Services own the Prisma calls.
- Prisma models live in `apps/api/prisma/schema.prisma`; a schema change ships with its
  migration in the same pull request.
