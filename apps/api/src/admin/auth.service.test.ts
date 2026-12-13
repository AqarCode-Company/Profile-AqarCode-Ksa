import { describe, expect, test } from "bun:test";

import {
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from "./auth.service";

describe("session tokens", () => {
  test("two tokens are different and URL-safe", () => {
    const a = generateSessionToken();
    const b = generateSessionToken();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  test("hashing is stable and does not return the token", () => {
    const token = generateSessionToken();
    expect(hashSessionToken(token)).toBe(hashSessionToken(token));
    expect(hashSessionToken(token)).not.toContain(token);
    expect(hashSessionToken(token)).toHaveLength(64);
  });
});

describe("passwords", () => {
  test("a hash verifies its own password and rejects another", async () => {
    const hash = await hashPassword("correct horse battery staple");
    expect(await verifyPassword(hash, "correct horse battery staple")).toBe(true);
    expect(await verifyPassword(hash, "wrong")).toBe(false);
  });

  test("a corrupt hash is a false, not a throw", async () => {
    expect(await verifyPassword("not-a-hash", "anything")).toBe(false);
  });
});
