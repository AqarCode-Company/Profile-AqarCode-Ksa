# Contributing

## Workflow

1. Create a focused branch from the latest `main`. Do not rewrite published history.
2. Inspect current files on the branch before applying a patch; preserve changes merged since its base.
3. Keep behavior and tests within the owning workspace.
4. Run the checks for each affected app and `bun run format:check`.
5. Open a pull request with behavior, affected workspaces, CI evidence and deployment limitations.

The GitHub Actions workflows are the source of truth for required checks. The root package does not define `bun run check`.

## Workspace ownership

- Public routes and site-only features: `apps/web-next`.
- Dashboard UI and server-side API client: `apps/admin`.
- HTTP endpoints, business rules, Prisma schema and migrations: `apps/api`.
- Cross-app request, response and permission contracts: `packages/contracts`.
- Shared formatting and design tokens: `packages/config` and `packages/tokens`.

Do not add files under the retired `apps/web` path. Keep the legacy admin and direct database routes in `apps/web-next` until issue #76's production cutover and rollback checks pass.

## Formatting and verification

~~~sh
bun run format:check
bun run --cwd packages/contracts build
bun run --cwd apps/api typecheck
bun run --cwd apps/api test
bun run --cwd apps/admin typecheck
bun run --cwd apps/admin test
bun run --cwd apps/web-next typecheck
bun run --cwd apps/web-next test
~~~

Run each app's `build` script when changing its production build path. Database changes must pass the CI scratch-migration workflow. Add tests beside the app that owns the behavior.

## Bilingual content

Arabic and English copy are reviewed together. Read [content ownership](docs/content/COPY-GOVERNANCE.md) before changing public wording. Current services, pricing and contact details have CMS records; page-level marketing copy and FAQs remain code-owned pending the rest of the agreed CMS work. Do not invent claims or change business facts without owner review.

## Security-sensitive changes

Read the current [threat model](docs/security/THREAT-MODEL.md), [CSRF/CORS review](docs/security/CSRF-CORS-REVIEW.md) and [security policy](docs/security/SECURITY-POLICY.md) before changing authentication, sessions, CORS, proxy trust or audit behavior. Production properties require evidence from the actual host.

The dashboard session cookie is `__Host-aq_admin_token`. Use `sessionCookieOptions()` so its Secure, Path, SameSite and lifetime settings stay aligned with the API session.

## Documentation

Update the relevant document when behavior, ownership, deployment or operational steps change. The documentation index is [docs/README.md](docs/README.md).