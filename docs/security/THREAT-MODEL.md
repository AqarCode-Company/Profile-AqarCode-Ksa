# Threat model

This document tracks verified code controls and open deployment risks for #86. The source review
covers the cleanup and API adapter changes in this pull request; production behavior still needs
evidence from the hosting provider.

## Scope and assets

- Public site (apps/web-next), standalone dashboard (apps/admin), and NestJS API (apps/api).
- PostgreSQL data: admin credentials and sessions, contact messages, published content, and audit
  history.
- Hosting configuration and provider credentials are outside the repository.

The main assets are live admin sessions, password hashes, contact messages and personal data,
published content, audit history, repository access, and deployment credentials.

## Trust boundaries

- Browser to API: the standalone dashboard sends a bearer token in the Authorization header. The
  API does not authenticate from cookies.
- Public site to API: reads are unauthenticated; the API contact endpoint accepts anonymous writes.
- Public site to PostgreSQL: web-next still has public project/contact handlers and page data
  readers using Prisma while the #76 production cutover is pending. The CMS preview exchange also
  remains on the public app. The duplicate locale-prefixed dashboard and its Server Actions have
  been removed; there is one admin application at apps/admin.
- API to database: the API uses a database connection with broad privileges. A database-level
  least-privilege boundary and immutable audit store are not configured here.
- Host to application: secret configuration, instance count, proxy topology, and deployment
  revisions require provider verification.

## Verified controls in code

- API session tokens use 32 random bytes, are stored as SHA-256 hashes, and expire after seven
  days. The API and standalone dashboard share the ADMIN_SESSION_TTL_DAYS contract.
- Passwords use Argon2id. Invalid or corrupt hashes return the same failed-login result.
- The API and standalone dashboard import the same role and permission rules from
  packages/contracts/src/permissions.ts. API mutations enforce permissions server-side, while
  dashboard controls use the same can() function. Story and technology delete controls are
  owner-only.
- The standalone dashboard session cookie is HTTP-only, Secure, SameSite=Lax, and uses the
  __Host- prefix. Its Server Actions check the Origin header in apps/admin/lib/origin.ts.
- API CORS uses the CORS_ORIGINS allow-list and disables credentialed CORS.
- API business mutations write audit records in the same transaction as their changes. Login,
  failed-login, and logout events remain best-effort; failed writes emit a structured operational
  log without secrets or personal data.
- The Vercel API adapter shares request context, sanitized error handling, and request logging
  with the normal Nest bootstrap. It trusts one forwarded proxy hop based on Vercel's documented
  X-Forwarded-For behavior; verify the live deployment configuration.

## Rate limits and client IP handling

The API limiter uses process-local memory. Counters reset on restart and are not shared across
instances. The API has:

- POST /contact: 5 requests per IP per 10 minutes.
- POST /admin/login: 20 requests per IP per 15 minutes, plus 8 failed attempts per email and IP
  per 15 minutes.

The public site's temporary contact handler also has a process-local limit of 5 valid submissions
per IP per 10 minutes. It hashes the address for its map key, but this does not provide a shared
quota across serverless instances. The old dashboard login throttle and its direct X-Forwarded-For
parsing were removed with the duplicate dashboard.

## Open risks

1. Public cutover: project/contact handlers and page reads in web-next still connect directly to
   PostgreSQL. The duplicate admin routes are gone, but #76 remains open until public API paths,
   preview behavior, production revisions, and rollback are verified.
2. Distributed throttling: API counters are not shared across instances and reset on restart. They
   do not provide a global quota under Vercel serverless execution.
3. Production verification: live CORS origins, proxy behavior, database privileges, session
   revocation, rate limits, and key rotation need deployment evidence.
4. Session replay: a copied session remains valid for up to seven days unless its database row is
   deleted. There is no token rotation or device binding.
5. Audit storage: the application database identity can still alter or delete audit rows.
   Retention and access-review policy are not set.

## Remaining work for #86

- Complete the #76 public data cutover and verify API/dashboard flows on the production-like
  deployment.
- Replace or otherwise share API throttling across serverless instances, using the verified
  client-IP source.
- Verify every mutation and role on the live API. Keep dashboard permission checks and API
  authorization as separate defense layers.
- Define audit retention and database access controls. Record any measured or reproducible finding
  separately and link its focused fix.
- Do not mark this issue complete until host-dependent checks have evidence.
