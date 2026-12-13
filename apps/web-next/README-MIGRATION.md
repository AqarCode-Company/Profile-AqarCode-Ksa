# AqarCode web on Next.js — migration drop

This folder is a Next.js App Router build of the AqarCode portfolio that renders the
same page as the current TanStack Start app. It is added next to `apps/web`; the
existing app is untouched, so nothing is lost and main does not change shape.

## Apply it (2 minutes)

From a clone of `AqarCode-Company/Profile-AqarCode-Ksa`:

```bash
git checkout -b nextjs-migration
unzip -o ~/Downloads/aqarcode-nextjs-migration.zip -d .
bun install                 # registers the new workspace and refreshes bun.lock
git add apps/web-next bun.lock
git commit -m "feat(web): Next.js App Router build of the portfolio"
git push -u origin nextjs-migration
```

## See it locally

```bash
bun run --cwd apps/web-next dev     # http://localhost:3001/en  (and /ar)
bun run --cwd apps/web-next build   # production build
```

## See it on Vercel

The current Vercel project builds the repo root, so a branch preview would still deploy
the old app. To preview the Next build, either point a Vercel project's Root Directory at
`apps/web-next`, or leave it local. Nothing here changes what main deploys.

## What is in here

- `app/[locale]/layout.tsx` — root layout: `html lang/dir`, theme init script, I18nProvider, metadata.
- `app/[locale]/page.tsx` — the home page (same section order as before).
- `app/[locale]/not-found.tsx`, `app/[locale]/error.tsx` — the existing 404 and error screens.
- `app/route.ts` — `/` negotiates Accept-Language and 307s to `/en` or `/ar`.
- `src/` — the existing source, copied unchanged apart from the edits below.
- `public/` — the existing assets, unchanged.
- `postcss.config.mjs`, `next.config.ts`, `tsconfig.json`, `package.json` — Next 16, React 19, Tailwind 4.

## The only source edits

1. `src/components/layout/SiteNav.tsx` — TanStack `Link to params` became `next/link href`.
2. `src/app/layouts/NotFoundPage.tsx` — same `Link` swap.
3. `"use client"` added at the top of 39 files that use hooks or context. Next requires it; it does not change rendering.
4. `src/app/layouts/ErrorPage.tsx` — rebuilt on `useRouter().refresh()` instead of TanStack's `router.invalidate()`.

Removed: `src/routes/*`, `src/router.tsx`, `src/server.ts`, `src/start.ts`, `src/routeTree.gen.ts`,
`src/i18n/detect.functions.ts`, `src/app/providers/QueryProvider.tsx` (React Query was wired but
nothing queried), and the Vite error-capture wrapper.

`src/styles/app.css` is byte-identical to the current app. Every dictionary, every section
component, every image is the same file.

## What was verified

- `next build` passes; `/en` and `/ar` are prerendered, `/` is dynamic.
- Compared against the live site at 1440 and 390 wide, light and dark, both locales:
  identical text, identical section order and count, identical element counts, identical
  document lang/dir, identical page height. Pixel diffs are within the noise floor measured
  by comparing the live site against itself.

## Known gap

The old app preloaded the active font files in `<head>`. Next hashes those URLs at build time,
so that preload is not restored yet. It is a first-paint hint only. Restore with `next/font` or
by copying the woff2 files into `public/fonts` before this replaces the current app.

## Not done here

The repo's package manager is still Bun. The pnpm switch, the CODEOWNERS file, the branch-name
check and the branch protection ruleset are separate changes on this branch.

## Deployment

The Vercel project `ms-real-estate` builds this app: its Root Directory is `apps/web-next`
and the framework preset is Next.js. Production deploys from `main`, and every branch gets a
preview. `DATABASE_URL` comes from the project environment variables.
