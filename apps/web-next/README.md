# apps/web-next

The public AqarCode site: Next.js App Router, Arabic and English under `app/[locale]/`.

## What lives here

- `app/[locale]/` - the pages, server components by default.
- `app/api/projects`, `app/api/contact` - the site's own route handlers. They read and write
  Postgres through Prisma today. They move to `apps/api` once the API is deployed.
- `app/[locale]/admin/` - the admin screens that ship with the site for now, with server
  actions. The replacement is `apps/admin`.
- `src/features/`, `src/lib/` - components and helpers, including the Prisma client.

## Running it

```bash
bun run --cwd apps/web-next dev     # http://localhost:3001
bun run --cwd apps/web-next build
bun test --cwd apps/web-next
```

## Configuration

`DATABASE_URL` points at the Neon database, with `?schema=aqarcode` so the tables sit in their
own schema. The schema and its migrations live in `apps/api/prisma`; `db:generate`,
`db:migrate` and the seed scripts here reach into that path, and `postinstall` generates the
client so a build never typechecks without it.

## Deployment

Vercel project `ms-real-estate`, Root Directory `apps/web-next`. `vercel.json` in this
directory holds the build-skip command and the cache headers, because Vercel reads it from the
Root Directory rather than from the repository root.
