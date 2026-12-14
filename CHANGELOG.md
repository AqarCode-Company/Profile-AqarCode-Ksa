# Changelog

All notable changes to this repository are documented here.

## [1.0.0] - 2026-12-14

The first tagged release: the state the live site runs from, plus the container image and
the release automation that go with it.

### Added

- `Dockerfile` and `.dockerignore` building `apps/web-next` as a Next.js standalone image on
  `node:24-bookworm-slim`, run as a non-root user.
- `.github/workflows/docker.yml`: builds and pushes the image to GitHub Container Registry on
  every push to `main` and every `v*` tag, then runs the pushed image and reads pages from it.
- `output: "standalone"` in `apps/web-next/next.config.ts`, enabled only when
  `NEXT_OUTPUT_STANDALONE=1`, so the container build gets standalone output and the Vercel
  build is unchanged.

## [Unreleased]

### Changed

- Migrated the single application into a Bun workspace with `apps/web` as the implemented
  frontend.
- Moved frontend source into feature-based directories and thinned file routes.
- Replaced the former platform-specific build wrapper with official TanStack Start, React,
  Tailwind, and Nitro Vite plugins.
- Renamed runtime error reporting to application-owned modules while preserving SSR error
  capture, stack/cause serialization, global listeners, CSRF, and production error pages.
- Added shared Prettier configuration, root script delegation, Bun tests, build artifact
  verification, CI, and architecture/development/security/QA documentation.
- Corrected accessibility defects found in final review: inert collapsed navigation and role
  panels, valid disclosure button markup, labelled landmarks, descriptive portrait alt text,
  hidden duplicate marquee, caught view-transition rejection, and guarded hydration warning.
- Remediated all 28 inherited dependency advisories: upgraded TanStack Start/Router, Vite,
  ESLint/typescript-eslint, and applied reviewed transitive fixes. `bun audit --json` is empty.
- Removed stale root `.output/`, `.tanstack/`, and `.wrangler/` artifacts; generated output now
  stays under `apps/web/` and `.vercel/` CLI state is ignored.
- Fixed the live Vercel 404: the hardcoded `cloudflare-module` preset emitted a worker Vercel could
  not invoke. Vite `vercel` mode now selects Nitro's `vercel` preset and emits a Build Output API
  directory with an SSR function; the default build still emits the Cloudflare worker.
- Replaced the four illustrative portfolio entries with the six shipped products (Duset Hotels,
  Stayro, Dahab Hostel, Vingo Roll, New Cetris, Al Marsa Yacht). Each card now links to its public
  Vercel demo; private repo names, client codes and phone numbers are intentionally omitted.
- Normalized the previously untracked project screenshots in `apps/web/public/images` to lowercase
  kebab-case paths and removed the unused stock images from `src/assets`.

### Added

- Documentation-only `apps/api`, `apps/admin`, and `packages/contracts` placeholders.
- Architecture decision records, coding standards, security policy, `packages/README.md`, pull
  request template, `.nvmrc`, and an MIT `LICENSE`.
- Separate automation workflows for security auditing, dependency review, PR labeling, label
  sync, and tagged releases, with `.github/labels.yml` and `.github/labeler.yml` manifests.
- `vercel.json` (root and `apps/web`), `build:vercel` / `verify:vercel` scripts, Vercel build and
  verification tooling, a deployment ADR, and a deployment guide covering both root-directory
  configurations.
- A dedicated `project-content.test.ts` integrity suite covering demo URL schemes, screenshot
  paths, unique identities, filter coverage, and pagination completeness.

### Removed

- External app-platform configuration, runtime hooks, generated files, dependencies, and
  lockfile entries from the original single-app setup.
- Unused generated UI primitives, retaining only the button used by rendered pages.
