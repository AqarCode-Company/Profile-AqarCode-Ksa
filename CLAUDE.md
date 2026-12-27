# CLAUDE.md

AqarCode KSA. A Bun monorepo holding the bilingual public site, the CMS dashboard that edits it, and the NestJS API behind both.

Read this before touching anything. It is the short version; `docs/README.md` is the long one.

## The shape

| Workspace                            | Owns                                                              | Must not own                   |
| ------------------------------------ | ----------------------------------------------------------------- | ------------------------------ |
| `apps/web-next`                      | Public pages, i18n, temporary direct-Prisma public routes         | Dashboard screens, shared DTOs |
| `apps/admin`                         | Dashboard screens, the server-side API client, the bearer session | Site pages, Prisma models      |
| `apps/api`                           | Controllers, use cases, Prisma schema, migrations, seeds          | UI, dashboard code             |
| `packages/contracts`                 | Types two or more apps exchange, built to `dist`                  | Business logic, Prisma models  |
| `packages/config`, `packages/tokens` | Shared Prettier config, design tokens                             | Runtime modules                |

Apps may depend on packages. Packages never depend on apps. Apps never import each other's source: `apps/admin` talks to `apps/api` over HTTP and shares types through `packages/contracts`.

## Commands

```bash
bun install --frozen-lockfile

bun run --cwd apps/web-next dev     # public site, port 3001
bun run --cwd apps/api dev          # API, port 3002
bun run --cwd apps/admin dev        # dashboard, port 3004
```

Verify the workspaces you touched. There is no root `bun run check`:

```bash
bun run format:check
bun run --cwd packages/contracts build
bun run --cwd apps/api typecheck && bun run --cwd apps/api test
bun run --cwd apps/admin typecheck && bun run --cwd apps/admin test
bun run --cwd apps/web-next typecheck && bun run --cwd apps/web-next test
```

Run an app's production build when you change its build path. A dependency change changes `bun.lock`; commit it with the change.

## Rules that fail CI, so do not skip them

- `apps/api/src/admin/authorization.test.ts` fails when a mutation exists without an authorization case. A new admin mutation needs its route added there.
- `apps/api/src/admin/error-codes.test.ts` fails when an error code is not documented in `docs/api/ERROR-CONTRACT.md`.
- `ci-db.yml` runs the Prisma migrations against a scratch database. A migration that does not apply cleanly on an empty database fails the build.
- `pr-labeler.yml` and `labels.yml` expect the repository's label vocabulary; keep new labels in `labels.yml`.

## The API layering rule

controller (HTTP adapter) -> use case (rules) -> data (Prisma). Dependencies point down.

The use case returns `{ ok: true, value } | { ok: false, status, error }`. The controller turns that into a response and nothing else. Error codes come from the use case and are documented in `docs/api/ERROR-CONTRACT.md`; the adapter never invents one.

A mutation that writes more than one row is one transaction, and its audit record is inside that transaction (`AuthService.recordAuditStrict`).

`docs/architecture/API-MODULES.md` has the full module map and the "how to add a resource" recipe. The `api-resource` skill walks it.

## How to make a change

1. Branch from the latest `main`. Do not rewrite published history.
2. Read the current file before patching it. Preserve what has been merged since your base.
3. Keep the behavior and its tests inside the owning workspace.
4. Run the checks for every affected app.
5. Open a PR with behavior, affected workspaces, CI evidence, and any deployment limitation stated plainly.

Arabic and English copy is reviewed together. Read `docs/content/COPY-GOVERNANCE.md` before changing public wording. Services, pricing and contact details are CMS records; page-level marketing copy and FAQs are code-owned. Do not invent claims or change business facts without the owner's review.

Security-sensitive changes (auth, sessions, CORS, proxy trust, audit) require `docs/security/THREAT-MODEL.md`, `CSRF-CORS-REVIEW.md` and `SECURITY-POLICY.md` first. The dashboard session cookie is `__Host-aq_admin_token`; always build its options with `sessionCookieOptions()`.

## Never

- Put a secret in a tracked file, an example file, a test, or a commit message.
- Restore `apps/web`, or the removed `apps/web-next/app/[locale]/admin` dashboard. Management belongs in `apps/admin`.
- Claim production health from CI. CI does not prove Vercel routing, the deployed revision, live CMS parity, or recovery objectives.

## What is still open

The API cutover (#76), responsive and accessibility QA (#81), Core Web Vitals budgets (#85), and automated backups with a proven point-in-time restore (#89). The public site keeps its direct-Prisma routes until #76's parity and rollback checks pass.

## Where to look

`docs/README.md` indexes architecture, content, API, security, development, operations and QA. `docs/development/AGENTS.md` explains how to work here as an agent.
