# Rate limits and the audit trail

Part of #86. Two questions: what stops one client from hammering the API, and what does the
repository record about who did what. Verified against `main` at a5956ee.

## Rate limits

| Where               | Limit                            | Key        | What it stops                            |
| ------------------- | -------------------------------- | ---------- | ---------------------------------------- |
| `POST /contact`     | 5 per 10 minutes                 | client IP  | a script filling the contact form        |
| `POST /admin/login` | 20 per 15 minutes                | client IP  | one host walking a list of emails        |
| `POST /admin/login` | 8 failed attempts per 15 minutes | email + IP | a run against one account (pre-existing) |

The first two are `@RateLimit({ limit, windowMs })` on the handler, enforced by
`RateLimitGuard` through `FixedWindowLimiter` (`apps/api/src/rate-limit/`). The guard is
registered globally but does nothing to a route that does not ask for it, so a route opts in.

A refusal is `429` with a `Retry-After` header and the body `{ ok: false, error: "rate_limited" }`.
The global exception filter normally flattens every client error to `request_failed`; it passes
this one code through because the exception body names it with `ok: false`, and a framework
exception's body never does, so no framework message can reach a client that way.

The login endpoint carries both limits on purpose: the per-email-and-IP throttle in `AuthService`
stops a run against one account, and the per-IP limit stops one host from trying many accounts
at full speed. The two counters are separate, and so are the counters for every other route.

### What these limits are not

- **They are per process.** Two API instances count separately, and a restart forgets. Without a
  shared store (Redis, or a table) this is a speed bump, not a quota. It is enough to stop one
  client from hammering one endpoint; it will not stop a distributed one.
- **They depend on the client address being real.** Behind a load balancer every request arrives
  from the proxy, which would collapse all clients into one bucket. Set `TRUST_PROXY=1` when one
  hop of forwarding is ours, and leave it unset when the API is reached directly. With it set
  wrongly, the limit is either global (too strict) or keyed on a header a client can forge
  (too loose).
- **Nothing is recorded when a limit trips.** The refusal appears in the request log and nowhere
  else, so a sustained attempt leaves no audit entry. If that matters, the next step is a counter
  on the refusal, not a row per refused request.

## The audit trail

Every row is `AuditLog`: actor (`adminUserId`, nullable), `action`, `entity`, `entityId`, a JSON
`detail`, and `createdAt`.

Recorded today:

| Action                                      | Written by               | Detail                             |
| ------------------------------------------- | ------------------------ | ---------------------------------- |
| `admin.login`                               | `AdminController.login`  | client IP                          |
| `admin.login_failed`                        | `AdminController.login`  | attempted email, reason, client IP |
| `admin.logout`                              | `AdminController.logout` | -                                  |
| `project.create`/`update`/`status`/`delete` | `ProjectsService`        | changed fields / status transition |
| `tech.create`/`update`/`delete`             | `TechGroupsService`      | group and items                    |
| `story.create`/`update`/`delete`            | `StoryChaptersService`   | chapter                            |
| `admin.create`/`update`/`password`/`delete` | `AdminUsersService`      | role and account changes           |
| `message.status`                            | `MessagesService`        | previous and new status            |

Every mutation writes its audit row **inside the same transaction** as the change
(`recordAuditStrict`), so a change that cannot be audited does not happen. Login bookkeeping uses
the best-effort `recordAudit`, because a failed audit must not fail a sign-in.

What this review changed: a failed sign-in against an address with no account used to record
`entityId: null`, which made a run through a list of emails invisible. It now records the attempted
address, whether the account exists, and the client IP, so the trail shows what was tried.

### Closed, decided, and open

1. **Closed: audit rows carried no client address.** A mutation's row said who, not from where.
   The request context (`AsyncLocalStorage`, opened by a middleware registered first in
   `main.ts`) now supplies the client address and user agent to `auditData`, so every row carries
   them without threading `ip` through six service signatures. The cost is honest: a row written
   outside a request - a seed, a script - has no address.

2. **Decided: an EDITOR keeps read access to `/admin/audit`.** `permissions.ts` documents the
   model in its own words: "Reads are open to any signed-in admin; the mutations below are the
   ones that change data or other accounts." The audit screen is a read. Closing it would mean a
   new permission (`audit:read`) that contradicts that sentence, and an EDITOR is trusted staff
   whose own changes are already in the trail - hiding it from them protects nothing the role
   model claims to protect. If the owner wants the trail to be owner-only, that is a policy
   change with a one-line implementation, and the sentence in `permissions.ts` should change with
   it.

3. **Open, and a policy call: no retention policy.** The table grows without bound. A monthly job,
   or a documented manual step, is a deployment decision.

4. **Open by design: contact submissions are not audited.** They are stored as messages and read
   there, and the honeypot deliberately writes nothing at all, so a bot leaves no row. The trade
   is that a submission refused by the rate limit is invisible too.
