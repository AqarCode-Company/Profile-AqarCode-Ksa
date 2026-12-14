import { ADMIN_SESSION_TTL_DAYS } from "@ms-realestate/contracts";

/**
 * The dashboard's session cookie.
 *
 * The `__Host-` prefix is a promise the browser enforces: this cookie must be set with
 * `Secure`, with `Path=/`, and without a `Domain`, and in return no sibling subdomain can
 * write a cookie of the same name over it. It is set unconditionally - no environment
 * switch - because a prefix a flag can turn off is worse than no prefix: the protection
 * would silently depend on which environment someone believed they were in.
 *
 * The one cost: a dev server reached over plain HTTP on anything other than a local host
 * (a LAN address, say) will not receive the cookie. Use `localhost`.
 */
export const SESSION_COOKIE = "__Host-aq_admin_token";

/** The cookie's life, from the same constant the API session uses. */
export const SESSION_MAX_AGE_SECONDS = ADMIN_SESSION_TTL_DAYS * 24 * 60 * 60;

export interface SessionCookieOptions {
  readonly httpOnly: true;
  readonly sameSite: "lax";
  readonly secure: true;
  readonly path: "/";
  readonly maxAge: number;
}

/** What every set of the session cookie uses, so the flags cannot drift between callers. */
export function sessionCookieOptions(): SessionCookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
