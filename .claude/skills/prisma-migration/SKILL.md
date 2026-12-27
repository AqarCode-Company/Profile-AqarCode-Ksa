---
name: prisma-migration
description: Change the Prisma schema or add a migration in apps/api. Use whenever the database shape changes - a model, a field, an index, a constraint, a backfill, or a seed.
---

# Schema changes and migrations

The schema lives in `apps/api/prisma/schema.prisma`. Migrations live beside it and are applied with `prisma migrate deploy`.

## Order of work

1. **Say what the change is for.** A migration with no stated reason is a migration nobody can review.
2. **Edit the schema, then generate the migration** rather than hand-writing SQL for a shape change. Hand-written SQL is for what Prisma cannot express: a backfill, a constraint it will not model, an index with a condition.
3. **Think about existing rows before new ones.** A new non-null column on a populated table needs a default or a two-step change. A backfill goes in the same migration as the column it fills, or the deployment is briefly wrong.
4. **Migrations are append-only.** Never edit a migration that has already been applied anywhere. If it is wrong, add another one.
5. **Seeds are a write path too.** `bun prisma/seed.ts` and `seed-admin.ts` follow the same rules as a handler: same constraints, same validation, and a test if the data has structure worth holding.

## Verification

```bash
bun run --cwd apps/api typecheck
bun run --cwd apps/api test
```

Then the one that matters: `ci-db.yml` applies the migrations to a scratch database on an empty schema. A migration that only works on your local database - because of an assumption about existing data - fails there, which is the point. If you cannot run it locally, say so in the PR and let CI be the evidence rather than claiming it works.

## Rules

- No destructive change without a stated plan for the data. Dropping a column or a table in the same release that stops writing it is a two-step change, not one.
- No secrets, dumps or production rows in a migration or a seed.
- Tests never use production credentials or a live production database.
- A migration that changes a constraint on a large table should say whether it locks and for how long.

## Recovery

`docs/operations/NEON-RECOVERY.md` covers the database side. Automated backups and a proven point-in-time restore are still open on #89 - do not describe them as existing.
