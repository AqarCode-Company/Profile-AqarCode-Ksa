# Contributing

## Workflow

1. Create a focused branch from the latest `main`. Do not rewrite published history.
2. Inspect current files on the branch before applying a patch; preserve changes merged since its base.
3. Keep behavior and tests within the owning workspace.
4. Run `bun run check` at the root, which formats, builds the contracts package and typechecks and tests every app.
5. Open a pull request with behavior, affected workspaces, CI evidence and deployment limitations.

GitHub Actions is the source of truth for required checks. The root package defines `bun run check`, which runs the same gate locally and stops at the first failing workspace.

## Workspace ownership

- Public routes and site-only features belong in `apps/web-next`.
- Dashboard UI and its server-side API client belong in `apps/admin`.
- HTTP endpoints, business rules, Prisma schema and migrations belong in `apps/api`.
- Cross-app request, response and permission contracts belong in `packages/contracts`.
- Shared formatting and design tokens belong in `packages/config` and `packages/tokens`.

Do not add files under the retired `apps/web` path or restore the removed `apps/web-next/app/[locale]/admin` dashboard. Keep the public site's direct database routes only until issue #76's API cutover and rollback checks pass.

## Verification

- Run `bun run check` at the root. It runs `format:check`, builds `packages/contracts`, then runs `typecheck` and `test` for `apps/api`, `apps/admin` and `apps/web-next`, and stops at the first failure with the workspace named.
- Run a single workspace by hand when you are iterating: `bun run --cwd apps/api test`, for example.
- Run an app's production build when changing its build path.
- Database changes must pass the CI scratch-migration workflow.

## Dependency updates

Dependabot opens the dependency pull requests. `.github/dependabot.yml` groups minor and patch updates per ecosystem, and keeps every major update on its own branch.

- Minor and patch updates arrive grouped. The `Dependabot auto-merge` workflow enables auto-merge on them, so a group lands once the required checks pass.
- A major update is never auto-merged. It waits for a person to read the release notes, write in the pull request what the major changes and what it breaks, and merge it deliberately.
- A grouped pull request that fails a check does not auto-merge. Fix the failure, or close the group and let the next run open a fresh one.

## Review

`.github/CODEOWNERS` names the reviewer for the security-sensitive paths: the admin API, the rate limiter, the Prisma migrations, the workflows and the shared packages. A change to any of those needs a code owner's review before it merges, so do not merge your own change there without one. Everything else needs a review from whoever is available, and the checks in CI are the floor for both.

## Bilingual content

Arabic and English copy are reviewed together. Read [content ownership](docs/content/COPY-GOVERNANCE.md) before changing public wording. Services, pricing and contact details have CMS records; page-level marketing copy and FAQs remain code-owned pending the rest of the agreed CMS work. Do not invent claims or change business facts without owner review.

## Security-sensitive changes

Read the [threat model](docs/security/THREAT-MODEL.md), [CSRF/CORS review](docs/security/CSRF-CORS-REVIEW.md) and [security policy](docs/security/SECURITY-POLICY.md) before changing authentication, sessions, CORS, proxy trust or audit behavior. Production properties require evidence from the actual host.

The dashboard session cookie is `__Host-aq_admin_token`. Use `sessionCookieOptions()` so its Secure, Path, SameSite and lifetime settings stay aligned with the API session.

## Documentation

Update the relevant document when behavior, ownership, deployment or operational steps change. Start at [docs/README.md](docs/README.md).
