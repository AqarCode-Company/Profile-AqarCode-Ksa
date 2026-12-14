# Threat model

Written for #86. It describes what the repository protects, where the trust boundaries are, and
which abuse cases are already handled in code versus which are open. Everything marked verified
was read in the code at the commit named below; nothing here assumes a vulnerability without a
reproducible finding.

Verified against `main` at ad3d31d.

## Scope

- The public site (`apps/web-next`) and the admin dashboard (`apps/admin`).
- The API (`apps/api`): bearer-token admin surface, public read surface, contact intake.
- The database and the audit log.

Out of scope for now, because they depend on the hosting decision that is still open: the
rate-limiter's backing store across instances, and trusted-proxy/IP handling at the edge. Both
are called out below as open rather than assumed safe.

## Assets

| Asset                             | Why it matters                                                                               | Where it lives                         |
| --------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------- |
| Admin sessions                    | A live session is full control of every project, story chapter, tech group and admin account | `AdminSession.tokenHash`               |
| Admin credentials                 | Password reuse makes a leak a wider problem                                                  | `AdminUser.passwordHash` (argon2id)    |
| Contact messages                  | Names, emails, phone numbers and free text from the public                                   | `ContactMessage`                       |
| Published content                 | The site's only output; wrong or deleted content is a business problem                       | `Project`, `StoryChapter`, `TechGroup` |
| Audit log                         | The only record of who changed what                                                          | `AuditLog`                             |
| Repository and deploy credentials | Not in this codebase; held by the host and the owner                                         | outside the app                        |

## Actors

1. **Anonymous visitor** - reads the site, may submit the contact form.
2. **Signed-in editor** - may edit content, may not delete or manage accounts.
3. **Signed-in owner** - may do everything the admin surface offers.
4. **Attacker with a stolen session token** - holds whatever the token's role holds.
5. **Attacker with database read access** - holds hashes, not plaintext.
6. **Insider** - a legitimate admin acting outside the rules; the audit log is the control.

## Trust boundaries

- **Browser to API.** The only credential is a bearer token in the `Authorization` header. The
  API trusts nothing else in the request.
- **Public site to API.** Public reads are unauthenticated by design; the contact form is the
  only anonymous write.
- **API to database.** One connection string, full privileges; there is no per-role database
  account, so an injection or an over-broad query is not contained by the database.
- **Host to application.** Edge behaviour, forwarded headers and instance count are decided by
  the host, not by this repository.

## Verified controls

| Control                   | Where                                              | What it does                                                                                                                                                       |
| ------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Session token generation  | `apps/api/src/admin/auth.service.ts`               | 32 random bytes, base64url, 256 bits                                                                                                                               |
| Token storage             | same                                               | only `sha256(token)` is stored; a database leak does not yield live sessions                                                                                       |
| Password storage          | same                                               | argon2id via `@node-rs/argon2`; a corrupt hash verifies as false, not as an error                                                                                  |
| Session expiry            | same                                               | 7-day TTL, from `ADMIN_SESSION_TTL_DAYS` in the contracts package - the same value the dashboard cookie uses; an expired row is deleted the moment it is presented |
| Session revocation        | same                                               | `deleteSession` removes by token hash; logout and admin-initiated revocation share it                                                                              |
| Login throttle            | same                                               | 8 failed attempts per email+IP per 15 minutes, plus 20 requests per IP per 15 minutes, in memory                                                                   |
| Public endpoint limit     | `apps/api/src/rate-limit/`                         | `@RateLimit` on the handler, enforced by a global guard: 5 contact submissions per IP per 10 minutes                                                               |
| Role model                | `apps/api/src/admin/permissions.ts`                | two roles, four permissions; `can()` is the single check                                                                                                           |
| Server-side authorization | `apps/api/src/admin/admin-resources.controller.ts` | every mutation resolves the session and checks a permission before touching anything                                                                               |
| Audit trail               | `apps/api/src/admin/auth.service.ts`               | `recordAuditStrict` writes inside the caller's transaction, so an unaudited change cannot commit                                                                   |
| Authorization coverage    | `apps/api/src/admin/authorization.test.ts`         | every mutation x {no session, editor, owner}, asserted from the rules rather than the implementation                                                               |

## Abuse cases

| Abuse case                                        | Status                                                | Notes                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Credential stuffing against `/admin/login`        | Partly mitigated                                      | Two in-memory counters: 8 failures per email+IP, and 20 requests per IP, both per 15 minutes. They slow one client and stop one host walking a list of emails. Neither survives a restart or is shared between instances, so this is a speed bump, not a control. **Open pending the hosting decision.**                                                                                         |
| Stolen bearer token replayed                      | Mitigated by expiry only                              | 7-day TTL, the same window as the browser cookie it was copied from, with no rotation and no device binding. A stolen token is good for up to 7 days. A "sign out everywhere" is still missing.                                                                                                                                                                                                  |
| Editor escalating to owner                        | Blocked                                               | `admin:manage` is owner-only, enforced server-side and covered by tests                                                                                                                                                                                                                                                                                                                          |
| Editor deleting content                           | Blocked at the API; dashboard still offers the button | Tech-group and story-chapter deletes were guarded by `project:update` and now require `project:delete`, found by the authorization test rather than by reading the code. The storyboard and tech pages still render the delete button for every role, unlike the projects page, so an editor now gets a refusal instead of a silent delete. Hiding those two buttons for editors is a follow-up. |
| IDOR on admin resources                           | Not applicable in the current shape                   | Admin resources are addressed by id or slug with no per-user ownership; authorization is by role, so there is no "someone else's row" to reach. Revisit if content ever becomes per-tenant.                                                                                                                                                                                                      |
| Contact-form abuse (spam, flooding)               | Partly mitigated                                      | A honeypot field, input length limits and now 5 submissions per IP per 10 minutes. The limit is per process, so a distributed flood still gets through. **Partly open pending the hosting decision.**                                                                                                                                                                                            |
| Reading another visitor's contact message         | Blocked for the public surface                        | No public endpoint lists messages; the admin list requires a session.                                                                                                                                                                                                                                                                                                                            |
| CSRF against cookie-authenticated actions         | Mitigated, with a test                                | The API authenticates with a bearer header, which a cross-site form cannot set. The dashboard's own Server Actions are origin-checked by Next and again by `apps/admin/lib/origin.ts`, and asserted in `apps/admin/tests/origin.test.ts`. See [CSRF-CORS-REVIEW.md](CSRF-CORS-REVIEW.md).                                                                                                        |
| Spoofed `X-Forwarded-For` polluting audit records | Partly addressed                                      | `TRUST_PROXY=1` makes Express take the client address from one hop of forwarding; unset, it uses the socket address and ignores the header. Which is right depends on the host's proxy behaviour. **Open pending the hosting decision.**                                                                                                                                                         |
| Audit log tampering                               | Unverified                                            | The log is append-only in application code, but the API's database user can update or delete it. No trigger or separate schema guards it.                                                                                                                                                                                                                                                        |
| Secrets in logs or error responses                | Partly verified                                       | Error bodies are stable codes (`not_found`, `slug_taken`, ...) rather than exception text. Logs were not audited line by line.                                                                                                                                                                                                                                                                   |
| SQL injection                                     | Not present                                           | Prisma parameterises every query; the only raw SQL in `apps/api/src` is a parameterless `SELECT 1` readiness probe.                                                                                                                                                                                                                                                                              |

## Open questions this document does not answer

1. **Rate limiting across instances** - needs the host decision (single instance or shared store).
2. **Trusted proxy handling** - needs the host decision; until then `createdIp` and any future
   IP-based throttle are advisory.
3. **Dashboard cookie handling** - answered: the token lives in an `httpOnly`, `__Host-`-prefixed,
   `Secure`, `SameSite=Lax` cookie, read server-side and never in the browser's reach. See
   [CSRF-CORS-REVIEW.md](CSRF-CORS-REVIEW.md). The remaining question is the older
   Prisma-backed dashboard in `apps/web-next`, which keeps its own cookie and its own 30-day
   session.
4. **Session lifetime** - now 7 days on both dashboards and the API, from one constant, but still
   with no rotation and no "sign out everywhere".
5. **Audit retention and access** - who can read the log, and for how long, is not defined.

Each of these should become its own narrowly scoped issue rather than a paragraph here.
