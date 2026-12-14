# Frontend structure

Two Next.js apps.

## `apps/web-next`, the public site

Next.js App Router with `app/[locale]/` for Arabic and English. Pages are server components
that read through Prisma; interactive pieces are client components under `src/features/`. The
site still carries temporary public route handlers (`app/api/projects`, `app/api/contact`) and
direct Prisma reads while #76's API cutover is verified. The old `app/[locale]/admin/` screens
and their Server Actions have been removed; admin UI belongs in `apps/admin`.

Vercel builds it from the `apps/web-next` root directory. `apps/web-next/vercel.json` holds the
build-skip command and the cache headers, because that is the directory Vercel reads it from.

## `apps/admin`, the dashboard

Its own Next.js app on port 3004. `lib/api.ts` is the whole data layer: it calls the NestJS API
with a bearer token, and the token lives in an httpOnly cookie set by
`app/api/login/route.ts`. There is no Prisma in this app.
