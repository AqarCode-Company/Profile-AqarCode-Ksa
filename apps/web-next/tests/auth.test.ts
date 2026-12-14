import { describe, expect, test } from "bun:test";

import { ADMIN_SESSION_TTL_DAYS } from "@ms-realestate/contracts";

import {
  SESSION_COOKIE,
  clearAttempts,
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  noteFailedAttempt,
  sessionCookieOptions,
  tooManyAttempts,
  verifyPassword,
} from "../src/lib/auth";

describe("password hashing", () => {
  test("verifies the right password and rejects a wrong one", async () => {
    const passwordHash = await hashPassword("correct horse battery staple");
    expect(passwordHash.startsWith("$argon2id$")).toBe(true);
    expect(await verifyPassword(passwordHash, "correct horse battery staple")).toBe(true);
    expect(await verifyPassword(passwordHash, "wrong password")).toBe(false);
  });

  test("a corrupt hash is a rejection, not a crash", async () => {
    expect(await verifyPassword("not-a-hash", "anything")).toBe(false);
  });

  test("the same password hashes differently every time", async () => {
    const a = await hashPassword("same-password");
    const b = await hashPassword("same-password");
    expect(a).not.toBe(b);
  });
});

describe("session tokens", () => {
  test("tokens are unique and long enough", () => {
    const tokens = new Set(Array.from({ length: 50 }, () => generateSessionToken()));
    expect(tokens.size).toBe(50);
    for (const token of tokens) expect(token.length).toBeGreaterThanOrEqual(40);
  });

  test("only the hash is stable, and it is a sha256 hex digest", () => {
    const token = generateSessionToken();
    expect(hashSessionToken(token)).toBe(hashSessionToken(token));
    expect(hashSessionToken(token)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashSessionToken(token)).not.toContain(token);
  });
});

describe("login throttle", () => {
  test("counts failures up to the limit, then blocks", () => {
    const key = "test:blocked@example.com";
    clearAttempts(key);
    expect(tooManyAttempts(key)).toBe(false);
    for (let i = 0; i < 8; i += 1) noteFailedAttempt(key);
    expect(tooManyAttempts(key)).toBe(true);
    clearAttempts(key);
    expect(tooManyAttempts(key)).toBe(false);
  });
});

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

  test("lives as long as the API's admin session, from the shared constant", () => {
    expect(sessionCookieOptions().maxAge).toBe(ADMIN_SESSION_TTL_DAYS * 24 * 60 * 60);
    expect(ADMIN_SESSION_TTL_DAYS).toBe(7);
  });
});
