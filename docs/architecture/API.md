# API architecture boundaries

This page records the current NestJS API boundaries and the remaining work tracked by #80.
It describes the repository as reviewed on 2026-12-14; it does not claim that the production
cutover in #76 is complete.

## Dependency direction

```mermaid
flowchart TD
  Http[HTTP controllers]
  Validation[Feature parsers and shared validation primitives]
  Auth[Auth, permission and request-context services]
  UseCases[Feature services / transactional use cases]
  Prisma[PrismaService]
  DB[(PostgreSQL)]
  Contracts[packages/contracts]

  Http --> Validation
  Http --> Auth
  Http --> UseCases
  UseCases --> Auth
  UseCases --> Prisma
  Prisma --> DB
  Http --> Contracts
  UseCases --> Contracts
```

Controllers are the HTTP boundary: they read transport parameters, choose response status and
shape, and call feature services for workflows. Feature services own multi-step writes and
transactions. Prisma access is made through the injected `PrismaService`; it is not wrapped in a
generic repository layer.

## Module ownership

| Module               | Owns                                                                                                                                                                                   |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `projects`           | Public, published-project queries and response data; admin project validation, relation resolution, and transactional create/update/delete operations live in `admin/ProjectsService`. |
| `contact`            | Submission parsing, honeypot handling, throttling boundary, and persistence for the public contact form.                                                                               |
| `admin`              | Session authentication, role authorization, admin reads, account/message operations, and audit views. Mutating workflows are delegated to focused services where present.              |
| `story`              | Story chapter API module and persistence wiring; admin chapter mutations are owned by `StoryChaptersService`.                                                                          |
| `tech`               | Technology API module and persistence wiring; admin group replacement is owned by `TechGroupsService`.                                                                                 |
| `health`             | Process and database readiness reporting.                                                                                                                                              |
| `rate-limit`         | The opt-in global guard and process-local counters used by routes with `@RateLimit`.                                                                                                   |
| `prisma`             | Prisma client lifecycle and database access shared by API feature modules.                                                                                                             |
| `packages/contracts` | Shared public/admin response types, permissions, and cross-app contract constants. It does not own database access.                                                                    |
| `validation`         | Shared parsing primitives. Feature parsers retain their own schemas and field-specific limits.                                                                                         |

## Authorization and audit

Admin controllers resolve the bearer session and check the backend permission before protected
operations. Dashboard button visibility is not an authorization boundary. Admin account changes,
project writes, story changes, and technology replacements use focused services and write their
audit rows within the same Prisma transaction as the associated change. A transaction failure
therefore rejects the mutation.

Login, failed-login, and logout audit entries are best-effort so an audit-store outage does not
prevent authentication. A failed write emits a structured operational log with action, entity
type, and error type only. That signal is not durable audit storage; see #86 for the open audit
retention and access-control work.

## Current exceptions and remaining #80 work

- Dashboard resource reads and mutations pass through focused services; overview aggregation is
  owned by `AdminOverviewService`. `AuthService` owns admin lookup, login timestamp updates, and
  session persistence. `AdminAuditService` owns audit-list queries. HTTP controllers contain no
  direct Prisma queries.
- Controllers still own some transport-level authorization checks, status selection, and mapping.
  This is intentional at the HTTP boundary, but the implementation should continue to be reviewed
  for duplicated mapping or business rules.
- The public Next.js app still contains Prisma-backed project/contact routes and page data reads.
  The duplicate locale-prefixed dashboard has been removed. Move the remaining public data paths
  only after the production cutover, parity checks, and rollback plan in #76.
- Unit and integration coverage for all controller/service boundaries, every role, and transaction
  rollback remains incomplete. CI results alone do not establish those acceptance criteria.
- Production CORS, database permissions, proxy behavior, and the API/dashboard deployment remain
  host-dependent and unverified.

Do not add generic repositories or move simple reads solely to reduce controller line counts. Each
extraction should create a clear ownership or verification benefit.

## The public site's data source

The public site still reads its own database directly for projects and contact; #76 is the
cutover to the API and is not finished. While both paths exist, `apps/web-next` chooses between
them with one server-only variable:

- `PUBLIC_DATA_SOURCE=prisma` (default, and what an unset variable means) keeps the direct read.
- `PUBLIC_DATA_SOURCE=api` reads `GET /projects` and `GET /projects/:slug` from `apps/api`
  instead, at `API_BASE_URL`.

The two paths return the same shapes, so a page does not know which one answered, and the flag
is per deployment rather than per route. `scripts/parity-projects.mjs` compares the two on the
same database before a flip; it needs a site origin, an API origin and nothing else.
