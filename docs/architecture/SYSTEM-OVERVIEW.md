# Architecture overview

Three applications, one shared type package and one shared formatting package, in a Bun
workspace. `apps/web-next` is the public site and the only thing deployed today. `apps/admin`
is the dashboard and `apps/api` is the service it talks to; neither has a host yet.

```
apps/web-next   Next.js site, Arabic + English, Vercel root directory
apps/admin      Next.js dashboard, bearer-token session against the API
apps/api        NestJS service, Prisma schema and migrations inside it
packages/contracts  shared request and response types, built to dist
packages/config     shared Prettier configuration
apps/web        the retired Vite site, kept in the tree, not deployed
```

## How the pieces talk today

- The browser loads `apps/web-next` from Vercel.
- `apps/web-next` reads and writes Postgres through Prisma, in its own route handlers and its
  own `/admin` server actions. The API is not in that path yet.
- `apps/admin` calls `apps/api` over HTTP with a bearer token, but neither is deployed, so this
  only runs locally.

## How they are meant to talk

```
browser -> apps/web-next (public pages)
browser -> apps/admin    (dashboard)
apps/admin -> apps/api   (projects, contact, admin sessions, audit log)
apps/api  -> Postgres    (Prisma)
```

The move happens once the API has a host. Until then the site keeps working exactly as it does
now, and the duplication is deliberate rather than accidental.
