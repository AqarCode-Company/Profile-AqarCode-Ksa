# apps/web-next

The public AqarCode site: Next.js App Router, Arabic and English under `app/[locale]/`.

## What lives here

- `app/[locale]/` - the pages, server components by default.
- `app/api/projects`, `app/api/contact` - public route handlers that still use Prisma while #76's API cutover is verified.
- `app/api/content-preview` - the one-time CMS preview exchange used by the standalone dashboard.
- The old `app/[locale]/admin/` dashboard and its independent login/session code have been removed. Management lives in `apps/admin`, which uses `apps/api`.
- `src/features/`, `src/lib/` - components and helpers, including the Prisma client.

Old `/[locale]/admin` URLs now resolve to the locale-aware not-found page.

## Running it

```bash
bun run --cwd apps/web-next dev     # http://localhost:3001
bun run --cwd apps/web-next build
bun test --cwd apps/web-next
```

## Configuration

`DATABASE_URL` points at the Neon database with `?schema=aqarcode` while the public app still uses direct Prisma reads and route handlers. The schema and migrations live in `apps/api/prisma`. Generate the shared client with `bun run --cwd apps/web-next db:generate`; run migrations and seeds only from `apps/api`. `postinstall` generates the client for builds.

## Deployment

Vercel project `ms-real-estate`, Root Directory `apps/web-next`. `vercel.json` in this
directory holds the build-skip command and the cache headers, because Vercel reads it from the
Root Directory rather than from the repository root.

### Website pricing

AqarCode CRM owns the public catalogue. The website reads its versioned public endpoint on each page request. If that endpoint is unavailable or returns an incompatible snapshot, the website does not fall back to old numbers or publish a structured-data offer. EGP is the only market with a number. The Services page is not part of this feed.

For a staged rollout, set `CRM_WEBSITE_PRICING_URL` to the staging CRM's public catalogue endpoint. Deploy and check the CRM endpoint before switching the public site's reader. From this directory, verify both home pages and all eight plan detail pages, including visible prices and JSON-LD:

```sh
bun run test:pricing-live '<CRM public pricing endpoint URL>' '<public site origin>'
```

Run this against preview/staging before switching production, and again against production after the release. The script is read-only.
