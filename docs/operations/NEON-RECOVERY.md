# Neon PostgreSQL recovery runbook

This runbook records the recovery objectives selected for production. It does not mean that a Neon project, backup policy, alert, or restore drill has already been configured.

## Approved objectives

| Objective | Target | Evidence still required |
| --- | --- | --- |
| Recovery point objective (RPO) | At most 1 hour of data loss | Confirm the production Neon history window and alerting in the project console |
| Recovery time objective (RTO) | Restore service within 4 hours | Record a timed isolated restore drill, including validation and application cutover |
| Recovery history | 30 days | Configure 30 days in Neon; the current Neon documentation says 30 days requires the Scale plan |

Neon's history window is the period available for instant restore and historical branches. Neon currently documents instant restore history up to 6 hours on Free, 7 days on Launch, or 30 days on Scale. Confirm current plan limits and billing in the Neon console before relying on this target. A history window is not an independent export: maintain a separate encrypted logical backup if recovery must remain possible after project deletion, provider/account loss, or expiry of the history window.

## Owners and access

Before production, record the named primary and backup operators in the private on-call directory (never put personal credentials or recovery tokens in this repository). Grant Neon project access to the minimum number of named operators and require MFA. Keep Neon owner/admin access separate from the application runtime credentials. Store emergency contacts and the project identifier in the private incident runbook.

**Unresolved before production:** named primary operator, backup operator, production Neon project and plan, and private escalation contact.

## Configure and monitor

1. In the production Neon project, set the Postgres history window to 30 days and verify that the selected plan allows it.
2. Confirm Neon project and connection credential access is restricted to the operators who need it. Use separate runtime credentials for the application; do not reuse an owner credential.
3. Configure an independent scheduled encrypted `pg_dump` export to an organization controlled object store, if the business requires recovery beyond the Neon history window. Keep encryption keys outside the bucket and repository. Define object lock/deletion policy and test retrieval.
4. Configure alerts for backup/export failure, stale last-success time, remaining storage, and missed restore drills. Route them to the team's monitored on-call channel.
5. Record evidence of plan, history window, alert destinations, last successful backup, and access review in the private operations record.

The independent export cadence must meet the one-hour RPO if Neon history becomes unavailable. A nightly export alone does not satisfy that RPO.

## Incident recovery

1. Declare a database recovery incident, record the incident start time, identify the suspected data-loss time, and appoint an incident lead.
2. Stop or restrict writes if corruption or an accidental destructive operation may still be ongoing. Preserve relevant logs and avoid overwriting the source history.
3. In Neon, create a new branch from the production branch at the selected point in time, using branch creation from history. Do not use **Restore from history** against production for the initial investigation; that operation overwrites the selected branch. Keep production available for comparison and rollback. For suspected credential compromise, rotate the affected credentials and investigate access before reconnecting applications.
4. Validate the isolated branch before any production change:
   - Confirm the restored point is within the chosen one-hour RPO, allowing for the timestamp and transaction visibility of the incident.
   - Compare the schema with the deployed code's Prisma migrations. Use the repository's migration directory at `apps/api/prisma/migrations`; do not run migrations against the production branch as part of diagnosis.
   - Verify row counts and relationships for `Project`, `ProjectComponent`, `ProjectRelation`, `StoryChapter`, `TechGroup`, `TechItem`, `ContactMessage`, `AdminUser`, `AdminSession`, and `AuditLog`. Check bilingual content in both `*Ar` and `*En` fields and inspect representative published projects and recent contact messages.
   - Run read-only application smoke checks against the isolated database: public project listing/detail in Arabic and English; dashboard sign-in and project/content views; contact message visibility; and audit history. Do not submit real contact forms or send email during the drill.
5. Obtain owner approval for the recovery point and the production cutover. Update the production `DATABASE_URL` through the hosting secret manager to the approved restored branch, redeploy/restart the affected applications, and verify readiness and critical user flows. Never put the connection string in an issue, log, PR, or repository file.
6. Complete the cutover within four hours of incident declaration. If validation fails, keep the old production target unchanged, choose another restore point, and update stakeholders with the revised ETA.
7. Monitor errors, database connectivity, writes, and user flows after cutover. Revoke temporary credentials and branches when no longer needed; preserve evidence and incident notes according to the retention policy.

Production cutover is an explicit, reviewed action. Do not repoint application secrets to a restore branch until validation has passed and the owner has approved the selected recovery point.

## Restore drill and evidence

Run an isolated restore drill at least quarterly and after material database or hosting changes. Time every step from incident declaration through successful smoke checks. The drill must leave production untouched.

Record privately: date, operators, incident scenario, chosen recovery point, Neon plan/history-window evidence, backup age, restore duration, migrated schema version, table checks, bilingual/public/dashboard smoke-check results, issues found, and follow-up owner. A successful drill must demonstrate RPO <= 1 hour and RTO <= 4 hours. Re-run the drill after any remediation.

**Current state:** objectives are approved; provider configuration, named operators, encrypted export policy, monitoring and the first restore drill have not been verified. Keep issue #89 open until the evidence above is recorded and reviewed.

## References

- [Neon branching and recovery](https://neon.com/docs/introduction/branching)
- [Neon backup strategies](https://neon.com/docs/postgres/backup-restore/backups)
- [Neon instant restore](https://neon.com/docs/postgres/backup-restore/branch-restore)
- [Neon history window](https://neon.com/docs/postgres/backup-restore/history-window)
- [Neon automated pg_dump backups](https://neon.com/docs/manage/backup-pg-dump-automate)
