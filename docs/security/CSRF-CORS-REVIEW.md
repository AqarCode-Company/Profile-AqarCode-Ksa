# CSRF, CORS and dashboard token handling

Part of #86. This is a read-through of how a browser request turns into an authorised API call,
and what stops someone else's page from making that call on a signed-in admin's behalf.
Verified against `main` at 21c8e11.

## What the chain actually is

1. The dashboard signs in by posting credentials to the API from a **Server Action**
   (`apps/admin/app/actions/auth.ts`). The password never reaches the browser.
2. The API answers with a bearer token. The dashboard puts it in a cookie named `aq_admin_token`
   with `httpOnly`, `sameSite: "lax"`, `secure` in production, `path: "/"`, `maxAge` 7 days.
3. Every later dashboard request reads that cookie **on the server** (`apps/admin/lib/api.ts`)
   and sends it to the API as `Authorization: Bearer ...`. The browser never sees the token, and
   the API never sees a cookie.

That shape is what makes the usual CSRF story mostly moot: the API authenticates a header, not a
cookie, so a cross-site form post to the API has no credential to ride on.

## What was verified

| Question                                                              | Answer                                                                                                                                                   | Where                            |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Does the API accept cookies as credentials?                           | No. `bearer()` reads the `Authorization` header only.                                                                                                    | `apps/api/src/admin/bearer.ts`   |
| Is CORS a wildcard?                                                   | No. `origin` is the `CORS_ORIGINS` allow-list, empty by default, and `credentials: false`.                                                               | `apps/api/src/main.ts`           |
| Can a browser page read the dashboard's token?                        | No. `httpOnly`, and the token is only ever read server-side.                                                                                             | `apps/admin/lib/api.ts`          |
| Does the session cookie travel on a cross-site POST?                  | No. `sameSite: "lax"` sends it on top-level navigations only, not on cross-site form posts or fetches.                                                   | `apps/admin/app/actions/auth.ts` |
| Is the cookie sent over plain HTTP in production?                     | No. `secure` is set when `NODE_ENV === "production"`.                                                                                                    | same                             |
| Are Server Actions origin-checked?                                    | Yes, by Next.js. `next.config.ts` sets no `serverActions.allowedOrigins`, so the built-in check compares `Origin` against `Host` and rejects mismatches. | `apps/admin/next.config.ts`      |
| Does logout actually end the session?                                 | Yes. It calls `/admin/logout`, which deletes the session row, then clears the cookie. A copied token stops working.                                      | `apps/admin/app/actions/auth.ts` |
| Can a page other than the dashboard call the API with a stolen token? | Only if it can also make a cross-origin request with that header - which CORS blocks from any origin not on the allow-list.                              | `apps/api/src/main.ts`           |

## Attack walk-throughs

**Cross-site form POST to the API.** A form on `evil.example` posting to `/admin/projects/:slug`
carries no `Authorization` header and no cookie the API reads. Rejected with 401.

**Cross-site fetch from `evil.example`.** The browser sends no credentials, because there are
none to send: the token lives in an httpOnly cookie on the dashboard's own origin. Even with
`credentials: "include"`, CORS with an empty allow-list means the request is blocked before it
leaves.

**Cross-site Server Action invocation.** Server Actions are POSTs to the dashboard's own origin.
`SameSite=Lax` withholds the cookie on a cross-site POST, and Next's origin check rejects a
mismatched `Origin` header even if one were attached. Both have to fail for this to work.

**XSS inside the dashboard.** The token stays unreadable (`httpOnly`), but script running on the
dashboard's origin can act as the admin. That is true of any authenticated SPA; the control is
that there is no user-supplied HTML rendered in the dashboard, and inputs are validated on the
API side. Worth re-checking whenever the dashboard starts rendering submitted message bodies.

**Token in a log or a URL.** It is never placed in a URL, and the API's exception filter logs the
error name and route, never the message. The dashboard does not log it either.

## Findings

1. **The API session outlives the browser cookie by 23 days.** The cookie lives 7 days
   (`maxAge: 60 * 60 * 24 * 7`); the API session row lives 30 (`SESSION_TTL_DAYS = 30`). This
   fails closed for the browser - the dashboard signs the admin out after a week - but a token
   copied out of the cookie at any point stays valid on the API for 30 days. Shortening
   `SESSION_TTL_DAYS`, or tying the cookie's life to the API's answer, would make the two agree.
   Not changed here: it is a product decision about how long an admin should stay signed in.

2. **No `__Host-` cookie prefix.** Without it, a sibling subdomain that is ever compromised can
   set a cookie for the parent domain and shadow the real one. A `__Host-` prefix makes the
   browser refuse any such cookie. It requires `Secure`, `Path=/` and no `Domain` - all of which
   the app already satisfies in production, but not in local development over HTTP, so the rename
   needs a dev-mode branch.

3. **CSRF protection is a property of the framework, not of this code.** It rests on Next's
   Server Action origin check and on `SameSite=Lax`. Neither is asserted by a test here, and a
   future `serverActions.allowedOrigins` entry or a framework downgrade would weaken it silently.
   A short note in `CONTRIBUTING.md` would be cheaper than a test that cannot easily exist.

4. **`secure` depends on `NODE_ENV`.** Correct as written, but it means a production build served
   over plain HTTP would send the session cookie in the clear. The deployment must terminate TLS;
   that is a hosting property, not something this repository can enforce.

## What this review does not cover

- The rate limiter and forwarded-header handling: both need the hosting decision and are open on
  this issue.
- Anything at the edge: headers set by the platform, TLS configuration, DNS.
- A real browser test of the cross-site cases. Each walk-through above follows from the
  configuration as written; none of them was executed against a deployed environment.
