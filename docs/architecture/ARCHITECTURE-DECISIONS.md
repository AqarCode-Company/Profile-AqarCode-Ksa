# Architecture decisions

> **Note:** the early entries below record decisions about `apps/web`, the retired Vite
> site. They are kept as history. The live site is `apps/web-next`.

These are the decisions made during the monorepo migration, recorded so future changes can be
reviewed against their reasoning. New cross-cutting decisions should be appended here in the
same format.

## ADR-001 — Use official TanStack Start/Vite tooling

- **Context:** The pre-migration Vite configuration depended on an external app-platform
  config package that had to be removed.
- **Decision:** Use `tanstackStart()`, `viteReact()`, `tailwindcss()`, and `nitro()` directly in
  `apps/web/vite.config.ts`, with the existing `server.ts` entry kept as a custom Start server
  entry.
- **Consequences:** No vendor config dependency; the SSR bundle was verified to contain the
  custom error wrapper. The toolchain is owned by the repository.
- **Status:** Accepted.

## ADR-002 — One implemented app, two documented placeholders

- **Context:** The product needs a future ASP.NET Core API and Angular dashboard, but the
  current deliverable is the portfolio frontend.
- **Decision:** `apps/api` and `apps/admin` contain manifests and READMEs only. No C# or Angular
  scaffolding, controllers, dashboards, or fake build scripts are added.
- **Consequences:** CI has one real build target; no placeholder command can report false
  success. Implementation requires a separate approved initiative and an update to the
  placeholder policy in
  [`MONOREPO-STRUCTURE.md`](MONOREPO-STRUCTURE.md).
- **Status:** Accepted.

## ADR-003 — Feature-based frontend with thin routes

- **Context:** Page sections and content arrays originally lived close to route files, making
  routes large and business data hard to test.
- **Decision:** Routes own metadata and composition only. Page sections, content, and pure
  projection logic live in `features/<name>/`; cross-feature UI lives in `components/layout` or
  `components/shared`; global shell and pages live in `app/layouts`.
- **Consequences:** `features/projects/selection.ts` is unit-testable without a DOM, and the
  original section order is preserved in `app/layouts/HomePage.tsx`.
- **Status:** Accepted.

## ADR-004 — Keep the generated route tree generated

- **Context:** TanStack Router generates `src/routeTree.gen.ts` from file routes.
- **Decision:** The file is never hand-edited and is excluded from lint and formatting. Adding
  a route means letting the Vite plugin regenerate it.
- **Consequences:** Contributors need generator awareness; type errors after a new route are
  resolved by restarting the dev server or build, not by patching the generated file.
- **Status:** Accepted.

## ADR-005 — Application-owned error handling

- **Context:** Platform-specific error reporting had to be removed without losing working
  boundary, SSR, and capture behavior.
- **Decision:** Move reporting to `apps/web/src/lib/error-reporting.ts` with an optional
  registered sink; preserve stack/cause serialization, console interception, global listeners
  with TTL, h3 swallowed-error recovery, CSRF middleware, and fixed production error pages.
- **Consequences:** No third-party telemetry is bundled by default. A production sink must be
  chosen with a redaction policy before errors are aggregated.
- **Status:** Accepted; sink selection deferred.

## ADR-006 — Keep baseline dependency versions during structural work

- **Context:** `bun audit` reported 28 inherited advisories across 10 packages.
- **Decision:** Do not couple framework upgrades to the workspace move. Document verified
  advisories, reachability, and remediation in
  [`../security/SECURITY-RISK-ASSESSMENT.md`](../security/SECURITY-RISK-ASSESSMENT.md) and defer
  upgrades to a dedicated change.
- **Consequences:** The migration was reviewable as structure-only, and a dedicated follow-up
  upgraded the framework/tooling families, unblocked the two range-limited advisories, and
  returned `bun audit --json` to `{}`.
- **Status:** Accepted; remediation completed and guarded by the security workflow.

## ADR-007 — Root is the only supported orchestration layer

- **Context:** Keeping multiple package-level entry points invites drift between scripts and
  lockfiles.
- **Decision:** Root `package.json` is private with `workspaces: ["apps/*", "packages/*"]` and
  delegates every script to a real workspace script. Installs and gates run from the root with
  the shared Prettier config in `packages/config`.
- **Consequences:** There are no fake commands, and `bun install --frozen-lockfile` is the
  single install contract.
- **Status:** Accepted.

## ADR-008 — Preserve legacy footer anchor

- **Context:** The rendered portfolio section uses `id="portfolio"` while the footer link still
  points to `#projects`.
- **Decision:** Preserve the pre-existing anchor during migration and assert it in a test; fix it
  in a separate, approved UI change.
- **Consequences:** No visual or navigation regression is introduced by the refactor, but the
  anchor remains documented technical debt.
- **Status:** Accepted; fix deferred.

## ADR-009 — One concern per GitHub workflow

- **Context:** A single large pipeline hides which check failed and couples unrelated permissions
  (release publishing versus read-only auditing).
- **Decision:** Keep quality, security audit, dependency review, PR labeling, label sync, and
  release as separate workflow files. Label manifests live in `.github/labels.yml` and
  `.github/labeler.yml`; release publishes only from a verified `v*` tag or manual dispatch.
- **Consequences:** Each job has the minimum permissions it needs, failures are attributable, and
  releases cannot bypass `bun run check`.
- **Status:** Accepted.

## ADR-010 — Generated output stays inside its app

- **Context:** A pre-migration build left stale `.output/`, `.tanstack/`, and `.wrangler/`
  directories at the repository root, which looked like source to reviewers.
- **Decision:** Remove the stale root artifacts, ignore the whole generated directories rather
  than individual globs, and also ignore `.vercel/` CLI state. Build output belongs under
  `apps/web/`.
- **Consequences:** The repository root contains source and configuration only; `node_modules`
  remains a workspace-level install artifact and is ignored.
- **Status:** Accepted.

## ADR-011 — Platform-specific SSR build presets

- **Context:** A hardcoded `cloudflare-module` Nitro preset produced a worker that Vercel could not
  invoke. Vercel served static files only and returned its platform `NOT_FOUND` for `/`.
- **Decision:** Select the Nitro preset from the Vite mode. `vercel` mode emits the Vercel Build
  Output API (`.vercel/output` with an SSR function and static assets); all other modes keep
  `cloudflare-module`. `vercel.json` pins the workspace install/build commands and uses the
  "Other" framework preset for both supported root-directory settings.
- **Consequences:** One codebase supports both targets without depending on Vercel system
  environment variables, default builds and CI are unchanged, and a dedicated gate asserts the
  emitted handler serves `/` with 200.
- **Status:** Accepted.
