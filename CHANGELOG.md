# Changelog

All notable changes to this repository are documented here.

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

### Added

- Documentation-only `apps/api`, `apps/admin`, and `packages/contracts` placeholders.
- Architecture decision records, coding standards, security policy, `packages/README.md`, pull
  request template, `.nvmrc`, and an MIT `LICENSE`.
- Separate automation workflows for security auditing, dependency review, PR labeling, label
  sync, and tagged releases, with `.github/labels.yml` and `.github/labeler.yml` manifests.

### Removed

- External app-platform configuration, runtime hooks, generated files, dependencies, and
  lockfile entries from the original single-app setup.
- Unused generated UI primitives, retaining only the button used by rendered pages.
