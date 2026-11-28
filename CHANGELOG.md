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

### Added

- Documentation-only `apps/api`, `apps/admin`, and `packages/contracts` placeholders.

### Removed

- External app-platform configuration, runtime hooks, generated files, dependencies, and
  lockfile entries from the original single-app setup.
- Unused generated UI primitives, retaining only the button used by rendered pages.
