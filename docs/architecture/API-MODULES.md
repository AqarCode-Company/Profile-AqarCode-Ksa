# API modules and dependency direction

How `apps/api` is put together after the #80 refactor, and the rule that keeps it that way.

## The three layers

```
controller  (HTTP adapter)   parse transport input, authorize, map the result to a status
    |
    v
use case    (service)        the rules: validation, uniqueness, guards, transactions, audit
    |
    v
data        (Prisma)         reads and writes, one row or one set, no rules of its own
```

Dependencies point down and never up. A service never imports a controller, and a controller
never reaches into another feature's service to borrow a rule.

## What belongs where

| Layer      | Owns                                                                                                                                              | Does not own                                                              |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Controller | Resolving the bearer token, checking the permission, reading `@Body`/`@Query`/`@Param`, mapping a result to an HTTP status and the error envelope | Business rules, transactions, Prisma calls, audit records                 |
| Use case   | Validation of the parsed input, uniqueness and state guards, the transaction boundary, the audit record, the shape of the failure                 | HTTP status codes as a concept - it returns a status hint, not a response |
| Data       | Prisma queries, `include`/`select` shapes                                                                                                         | Rules about what may be written                                           |

The use case returns a discriminated result:

```ts
{ ok: true, value } | { ok: false, status: 400 | 404 | 409, error: "code" }
```

The controller turns that into a response and nothing more. That is why the error codes are
stable: they are produced by the use case, documented in
[`../api/ERROR-CONTRACT.md`](../api/ERROR-CONTRACT.md), and never invented by the adapter.

## Module ownership

| Module                    | Controller                            | Use cases                         | Tables                                           |
| ------------------------- | ------------------------------------- | --------------------------------- | ------------------------------------------------ |
| Admin session             | `admin/admin.controller.ts`           | `admin/auth.service.ts`           | `AdminUser`, `AdminSession`, `AuditLog`          |
| Projects (admin)          | `admin/admin-resources.controller.ts` | `admin/projects.service.ts`       | `Project`, `ProjectComponent`, `ProjectRelation` |
| Story chapters (admin)    | same controller                       | `admin/story-chapters.service.ts` | `StoryChapter`                                   |
| Technology groups (admin) | same controller                       | `admin/tech-groups.service.ts`    | `TechGroup`, `TechItem`                          |
| Contact messages (admin)  | same controller                       | `admin/messages.service.ts`       | `ContactMessage`                                 |
| Admin accounts            | same controller                       | `admin/admin-users.service.ts`    | `AdminUser`, `AdminSession`                      |
| Projects (public)         | `projects/projects.controller.ts`     | `projects/projects.service.ts`    | `Project` and its parts                          |
| Story (public)            | `story/story.controller.ts`           | `story/story.service.ts`          | `StoryChapter`                                   |
| Technology (public)       | `tech/tech.controller.ts`             | `tech/tech.service.ts`            | `TechGroup`, `TechItem`                          |
| Contact intake            | `contact/contact.controller.ts`       | `contact/contact.service.ts`      | `ContactMessage`                                 |
| Health                    | `health/health.controller.ts`         | `health/readiness.service.ts`     | none (a `SELECT 1`)                              |

One controller serving five resources is a deliberate exception: the dashboard's five resource
groups share a single bearer session and one error envelope, and splitting them into five
controllers would duplicate that. The rule they follow is the same - the controller is an
adapter and the rules live in the use cases.

## Transactions

A mutation that writes more than one row is one transaction, and the audit record is inside it:

- a project plus its component and relation lists,
- a technology group plus its items,
- a status change plus its audit row,
- an account change plus its audit row, including the owner-count guard.

`AuthService.recordAuditStrict(client, input)` is the audit call for these. The older
`recordAudit(input)` is best-effort and outside any transaction; it is still used by login,
logout and by paths not yet moved, and whether that is right anywhere is open on #80.

## Known exceptions

- `admin/admin.controller.ts` still calls Prisma directly for login and logout. It is the
  session module's own adapter and its reads are one row each; moving it is small but not done.
- `admin/admin-resources.controller.ts` still runs the overview counters (six `count` calls)
  inline. Reads with no rules, and the cheapest thing in the file to leave alone.
- Public `projects`/`story`/`tech` services keep their own query shapes; they are read-only and
  do not share the admin use cases.

## How to add a resource

1. Write the use case first, with its rules and its transaction, and a test per rule.
2. Add the controller method: authorize, parse, call, map. No Prisma.
3. Add the route to `apps/api/src/admin/authorization.test.ts` - it fails if a mutation exists
   without a case.
4. Add any new code to `docs/api/ERROR-CONTRACT.md` - the test there fails if a code is
   undocumented.
