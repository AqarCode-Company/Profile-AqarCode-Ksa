import { describe, expect, test } from "bun:test";

import { ADMIN_SESSION_TTL_DAYS } from "@ms-realestate/contracts";

import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  sessionCookieOptions,
} from "@/lib/session-cookie";

/**
 * The cookie's flags and its life, pinned. Each of these was a finding in the security review:
 * the token outlived the cookie, the name carried no `__Host-` prefix, and `secure` depended on
 * NODE_ENV.
 */
describe("session cookie", () => {
  test("carries the __Host- prefix, which requires Secure, Path=/ and no Domain", () => {
    expect(SESSION_COOKIE.startsWith("__Host-")).toBe(true);

    const options = sessionCookieOptions();
    expect(options.secure).toBe(true);
    expect(options.path).toBe("/");
    expect("domain" in options).toBe(false);
  });

  test("is unreadable to script and withheld from cross-site posts", () => {
    const options = sessionCookieOptions();
    expect(options.httpOnly).toBe(true);
    expect(options.sameSite).toBe("lax");
  });

  test("lives exactly as long as the API session, so the token cannot outlive the cookie", () => {
    expect(sessionCookieOptions().maxAge).toBe(ADMIN_SESSION_TTL_DAYS * 24 * 60 * 60);
    expect(SESSION_MAX_AGE_SECONDS).toBe(7 * 24 * 60 * 60);
  });
});
