# Frontend structure

Two Next.js apps, and one retired Vite app.

## `apps/web-next`, the public site

Next.js App Router with `app/[locale]/` for Arabic and English. Pages are server components
that read through Prisma; interactive pieces are client components under `src/features/`. The
site also carries its own route handlers (`app/api/projects`, `app/api/contact`) and its own
admin screens (`app/[locale]/admin/`) with server actions.

Vercel builds it from the `apps/web-next` root directory. `apps/web-next/vercel.json` holds the
build-skip command and the cache headers, because that is the directory Vercel reads it from.

## `apps/admin`, the dashboard

Its own Next.js app on port 3004. `lib/api.ts` is the whole data layer: it calls the NestJS API
with a bearer token, and the token lives in an httpOnly cookie set by
`app/api/login/route.ts`. There is no Prisma in this app.

## `apps/web`, retired

The earlier Vite and TanStack Start site. It is still in the tree and `ci.yml` still lints,
typechecks, tests and builds it, but nothing deploys it and no new work belongs there.
