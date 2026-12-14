# Threat model

This document tracks verified security controls and open deployment risks for #86. It was
reviewed against `main` on 2026-12-14. It does not claim that production behavior was tested.

## Scope and assets

- Public site (`apps/web-next`), standalone dashboard (`apps/admin`), and NestJS API
  (`apps/api`).
- PostgreSQL data: admin credentials/sessions, contact messages, published content, and audit
  history.
- Hosting configuration and provider credentials are outside the repository and require a
  production review.

The main assets are live admin sessions, password hashes, contact messages and personal data,
published content, audit history, repository access, and deployment credentials.

## Trust boundaries

- **Browser to API:** the standalone dashboard sends a bearer token in the Authorization header.
  The API does not authenticate from cookies.
- **Public site to API:** reads are unauthenticated; the API contact endpoint accepts anonymous
  writes.
- **Public site to its legacy routes:** until #76 is complete, `apps/web-next` still has its own
  Prisma-backed contact route and admin actions. These bypass the standalone API controls.
- **API to database:** the application uses a database connection with broad privileges; a
  database-level least-privilege boundary and immutable audit store are not configured here.
- **Host to application:** proxy headers, instance count, secret configuration, and deployment
  topology are provider decisions.

## Verified controls in code

- API session tokens use 32 random bytes, are stored as SHA-256 hashes, and expire after seven
  days. The API, standalone dashboard, and legacy dashboard use the shared
  `ADMIN_SESSION_TTL_DAYS` constant.
- Passwords use Argon2id. Invalid or corrupt hashes return the same failed-login result.
- The standalone API and dashboard import the same role/permission rules from
  `packages/contracts/src/permissions.ts`. API mutations enforce permissions server-side, and
  the dashboard hides controls using the same `can()` function. Story and technology delete
  controls are now owner-only.
- The legacy `apps/web-next` dashboard still has a separate permission map and direct Prisma
  Server Actions. Its removal is part of #76.
- The standalone dashboard session cookie is HTTP-only, Secure, SameSite=Lax, and uses the
  `__Host-` prefix. Its Server Actions check the Origin header in
  `apps/admin/lib/origin.ts`.
- API CORS uses an explicit `CORS_ORIGINS` allow-list and disables credentialed CORS.
- The API writes audit records for mutations inside the same transaction as the data change.
  Its request context adds the client IP and user agent to audit detail. Login, failed-login, and
  logout events remain best-effort so an audit-store outage cannot block authentication; failed
  writes emit a structured operational log containing only the action, entity type, and error type.
  The log is a visibility fallback, not a durable copy of the audit event.

## Rate limits and client IP handling

The API limiter is process-local memory, so its counters reset on restart and are not shared across
instances. The API has:

- `POST /contact`: 5 requests per IP per 10 minutes.
- `POST /admin/login`: 20 requests per IP per 15 minutes, plus 8 failed attempts per email and IP
  per 15 minutes.

The legacy public site is still a separate path:

- `apps/web-next/app/api/contact/route.ts` applies a best-effort process-local limit of 5 valid submissions per IP per 10 minutes and returns `429` with `Retry-After`. The address is hashed before it is used as a map key. The bounded map can evict its oldest entry at capacity; this does not provide a shared quota across serverless instances.
- The legacy admin login uses an 8-failure email-and-IP in-memory counter, with no IP-wide limit.
- Its Server Action reads the first `X-Forwarded-For` value directly. Whether the host overwrites
  or accepts a client-supplied value has not been verified.

For the API, Express trusts one proxy hop only when `TRUST_PROXY=1`. This value must match the
actual Vercel/network topology. Until it is verified, IP-based limits and IP audit fields are not
a proven security boundary.

## Open risks

1. **Legacy route exposure:** the old public contact route and Prisma-backed admin remain usable
   until #76 completes. The contact route has no rate limit; the old login has only a per-email/IP
   process-local throttle.
2. **Distributed throttling:** the API counters are not shared across instances and reset on
   restart. They do not provide a global quota under Vercel serverless execution.
3. **Trusted proxy configuration:** the API's `TRUST_PROXY` value and the legacy route's forwarded
   header behavior have not been confirmed against the production host.
4. **Session replay:** a copied session remains valid for up to seven days unless its row is
   deleted. There is no token rotation or device binding.
5. **Audit storage:** application mutations require an audit insert, but the application database
   identity can still alter or delete audit rows. Retention and access-review policy are not set.
6. **Legacy authorization drift:** the legacy dashboard has a separate permission map and direct
   Prisma mutations. Its behavior must be retired with the public admin path, not assumed to match
   the API.
7. **Production verification:** cookie/TLS behavior, CORS origins, database permissions, proxy
   handling, session revocation, and rate limiting have not been verified on the live projects.

## Remaining work for #86

- Complete the #76 cutover, verify the API and dashboard in the production-like deployment, then
  remove the legacy admin and contact routes.
- Replace or otherwise share API and legacy throttling across serverless instances; use one
  trusted client-IP source and verify it at the host.
- Verify every mutation and role on the live API. Keep the dashboard's shared permission checks
  and API authorization as separate defense layers.
- Define audit retention and database access controls. Record any measured or reproducible finding
  separately and link its focused fix.
- Do not mark this issue complete until the host-dependent checks above have evidence.
