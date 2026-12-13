# QA Strategy

> **Note:** the early entries below record decisions about `apps/web`, the retired Vite
> site. They are kept as history. The live site is `apps/web-next`.

## Quality gates

> **Note:** the early entries below record decisions about `apps/web`, the retired Vite
> site. They are kept as history. The live site is `apps/web-next`.

Every change must pass the gates of the app it touches; each app has its own workflow:

| Gate                  | Command                         | Expected result                                                |
| --------------------- | ------------------------------- | -------------------------------------------------------------- |
| Clean install         | `bun install --frozen-lockfile` | No lockfile drift; workspace links resolve                     |
| Lint                  | `bun run lint`                  | Zero ESLint errors                                             |
| Types                 | `bun run typecheck`             | Zero TypeScript errors under strict settings                   |
| Format                | `bun run format:check`          | All checked files match shared Prettier config                 |
| Unit tests            | `bun run test`                  | All Bun test suites pass                                       |
| Production build      | `bun run build`                 | Client, SSR, and Nitro/cloudflare-module builds complete       |
| Artifact verification | `bun run verify:build`          | Assets, SSR service, error wrapper, and error page are emitted |
| Vercel build          | `bun run build:vercel`          | Build Output API v3 emitted at the Vercel project root         |
| Vercel verification   | `bun run verify:vercel`         | Routing, SSR handler, static assets, and 200 for `/`           |
| Full gate             | `bun run check`                 | Default gates in CI order; Vercel gates run separately         |

`bun audit` is enforced by `.github/workflows/security.yml` on pushes, pull requests, and a
weekly schedule, and dependency diffs are reviewed by `.github/workflows/dependency-review.yml`.
It remains a release-checklist command so a local run can confirm the lockfile before tagging.

## Automated coverage

- **Error formatting:** stack, cause chain, status metadata, depth cap, cyclic values.
- **Portfolio selection:** filtering, pagination, page clamping, empty results.
- **Site metadata:** SEO descriptors, site config, navigation anchors.
- **Build output:** hero/portrait assets, six project screenshots, CSS/JS emission, copy, SSR
  service, custom error normalization, production error page.
- **Project content:** six unique public demo URLs, public-folder screenshots, and populated
  filter categories.

Deliberately out of scope for this migration: API integration tests, admin tests, and browser
E2E tests, because those applications do not exist yet.

## Manual regression checklist

Verify after any frontend change:

1. `/` renders without hydration errors.
2. Section order is `Hero`, `Statistics`, `Projects`, `Expertise`, `Experience`, `About`,
   `Contact`, `Footer`, with nav and scroll progress intact.
3. Hero, portrait, and all six project screenshots load; every "View live demo" link opens the
   correct public Vercel demo in a new tab.
4. Theme toggle persists and initializes before paint without a flash.
5. Project filters show the correct cards and reset to page 1.
6. Pagination clamps at the boundaries and scrolls back to `#portfolio`.
7. Experience cards expand/collapse with correct `aria-expanded` state.
8. Unknown routes show the 404 page; a thrown boundary error shows the retry page.
9. Search engines receive the document title, description, and Open Graph tags in SSR HTML.
10. No external-platform runtime references remain in source or dependencies.
11. With the mobile menu closed, its links are not keyboard-focusable (`inert`) and the toggle
    exposes `aria-expanded` / `aria-controls`.
12. Collapsed role detail panels are not exposed to assistive technology; the disclosure button
    has valid span-only content and a heading outside it.
13. Main and footer navigation landmarks are labelled; the duplicated marquee copy and decorative
    icons are `aria-hidden`.

## Routing and generated-file checks

- `src/routeTree.gen.ts` changes only through the Router generator.
- Route files stay thin; composition lives in `app/layouts/HomePage.tsx`.
- `apps/web/src/styles/app.css` keeps the original design tokens and `@source` coverage.
- `@/*` imports resolve in dev, build, and type checking.

## Release checklist

```bash
bun install --frozen-lockfile
bun run check
bun run build:vercel
bun audit --json
git status --short
```

Then confirm the security assessment's open items are accepted by the release owner, review the
baseline headers in `vercel.json` and `apps/web/.output/public/_headers` at the deployment layer,
and perform the manual regression checklist against the deployed URL. For Vercel, follow
[the deployment guide](../development/deployment.md) and confirm `/` returns 200 with rendered
HTML rather than a platform `NOT_FOUND`. Publishing is handled by `.github/workflows/release.yml`:
push a `v*` tag (or dispatch the workflow), it re-runs every gate, packages `apps/web/.output`,
and creates a GitHub release with generated notes. The build artifact is attached to the release
for traceability.

## Evidence

Migration verification run on 2026-11-28 with Bun 1.4.4:

| Check                           | Result                                                                                         |
| ------------------------------- | ---------------------------------------------------------------------------------------------- |
| `bun install --frozen-lockfile` | Pass — 278 installs across 356 packages, no changes                                            |
| `bun run lint`                  | Pass — zero errors, zero warnings                                                              |
| `bun run typecheck`             | Pass — strict TypeScript, no errors                                                            |
| `bun run format:check`          | Pass — all matched files use the shared Prettier config                                        |
| `bun run test`                  | Pass — 14 tests, 0 failures, 100 assertions across 4 files                                     |
| `bun run build`                 | Pass — client (2393 modules), SSR (175 modules), and Nitro cloudflare-module builds            |
| `bun run verify:build`          | Pass — 14 artifact checks including all six screenshots and the custom SSR error wrapper       |
| `bun run check`                 | Pass — complete gate chain exited successfully                                                 |
| `bun audit --json`              | Pass — empty result (`{}`); inherited advisories remediated and lockfile frozen                |
| `bun run build:vercel`          | Pass — 22 checks: Build Output API v3, `__server.func`, six screenshots, and 200 for `/`       |
| SSR smoke via `bun run dev`     | Pass — `GET http://localhost:3000/` returned 200 with title, hero, portfolio, and contact copy |

A final principal-engineer review of `apps/web` confirmed thin routes, generated routing, complete
application-owned error handling, no broken imports or unused dependencies, and no component over
200 lines. It found six accessibility defects, all fixed and re-verified: invisible mobile-nav and
role-disclosure content is now `inert`, the disclosure button has valid content with a real
heading, landmarks are labelled, the portrait has a descriptive alt, the duplicated marquee is
hidden from assistive tech, and interrupted view transitions are caught. Hydration is guarded on
`<html>` because the theme bootstrap runs before React. SSR smoke after the fixes returned 200
and contained the new `aria-label`, `aria-controls`, `inert`, and portrait alt markup.

The dev server emits a non-blocking cloudflare-dev emulation warning when Wrangler is not
installed locally; it does not affect the served route or production build. Install Wrangler if
local Cloudflare emulation is required.

Do not replace a failed gate with a note; fix the failure or document it explicitly as open debt.
