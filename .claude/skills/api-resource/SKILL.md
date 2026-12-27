---
name: api-resource
description: Add or change a resource in apps/api - a new admin mutation, a public read endpoint, a field on an existing resource, or a rule inside one. Use whenever the work touches a controller, a use case, Prisma access from the API, or the error contract.
---

# Adding or changing an API resource

The full module map is `docs/architecture/API-MODULES.md`. This is the working recipe.

## Order of work

1. **Use case first.** Write the rule and its transaction in the owning service under `apps/api/src/<module>/`. It returns `{ ok: true, value } | { ok: false, status, error }` and never throws for an expected failure.
2. **One test per rule** beside it, `<service>.test.ts`. Tests run with `bun test`; they use no production credentials and no live database.
3. **Controller second.** Authorize, parse `@Body`/`@Query`/`@Param`, call the use case, map the result. No Prisma, no business rules, no audit call.
4. **Authorization case.** Add the route to `apps/api/src/admin/authorization.test.ts`. That test fails when a mutation exists without a case, so this is not optional.
5. **Error code.** Every new code goes in `docs/api/ERROR-CONTRACT.md`. `error-codes.test.ts` fails when a code is undocumented.
6. **Contract.** If a type crosses to `apps/admin` or `apps/web-next`, it belongs in `packages/contracts`, and that package builds to `dist` before a compiled service imports it.

## Transactions and audit

A mutation writing more than one row is one transaction, and the audit row is inside it: `AuthService.recordAuditStrict(client, input)`. The older `recordAudit(input)` is best-effort and outside a transaction; do not extend it to new code.

## Verification

```bash
bun run --cwd apps/api typecheck
bun run --cwd apps/api test
bun run --cwd packages/contracts build   # if a shared type changed
bun run format:check
```

## Pitfalls that have bitten here

- A controller reaching into another feature's service to borrow a rule. If two features need it, it belongs in one service and the other calls it, or it belongs in a package.
- An error code invented in the adapter. It comes from the use case.
- A read that takes a rule. Reads with no rules can stay inline - the overview counters do - but the moment a rule appears it moves down.
- Assuming the dashboard's five resource groups need five controllers. One controller serves them deliberately: they share a session and an error envelope.

## Known exceptions, not precedents

`admin.controller.ts` still calls Prisma directly for login and logout. `admin-resources.controller.ts` still runs the overview counters inline. Public `projects`/`story`/`tech` services keep their own query shapes. Do not copy these into new code; they are open work on #80.
