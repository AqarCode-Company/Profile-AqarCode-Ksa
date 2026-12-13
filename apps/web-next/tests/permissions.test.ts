import { describe, expect, test } from "bun:test";

import {
  MAX_EMAIL_LENGTH,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  normalizeEmail,
  validateCredentials,
} from "../src/lib/auth-input";
import { can } from "../src/lib/permissions";

describe("sign-in input", () => {
  test("normalizes a usable address", () => {
    expect(normalizeEmail("  Admin@AqarCode.dev ")).toBe("admin@aqarcode.dev");
  });

  test("rejects malformed or oversized addresses", () => {
    expect(normalizeEmail("admin")).toBe("");
    expect(normalizeEmail("admin@localhost")).toBe("");
    expect(normalizeEmail("admin @aqarcode.dev")).toBe("");
    expect(normalizeEmail(`${"a".repeat(MAX_EMAIL_LENGTH)}@aqarcode.dev`)).toBe("");
    expect(normalizeEmail(undefined)).toBe("");
  });

  test("enforces the password length window", () => {
    const short = validateCredentials("admin@aqarcode.dev", "x".repeat(MIN_PASSWORD_LENGTH - 1));
    expect(short.ok).toBe(false);

    const long = validateCredentials("admin@aqarcode.dev", "x".repeat(MAX_PASSWORD_LENGTH + 1));
    expect(long.ok).toBe(false);

    const good = validateCredentials(" Admin@AqarCode.dev ", "x".repeat(MIN_PASSWORD_LENGTH));
    expect(good.ok).toBe(true);
    if (good.ok) expect(good.credentials.email).toBe("admin@aqarcode.dev");
  });

  test("reports a bad email before looking at the password", () => {
    const result = validateCredentials("not-an-email", "x".repeat(MIN_PASSWORD_LENGTH));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("valid email");
  });
});

describe("role matrix", () => {
  test("editors can work on projects and messages but not delete or manage admins", () => {
    expect(can("EDITOR", "project:update")).toBe(true);
    expect(can("EDITOR", "message:update")).toBe(true);
    expect(can("EDITOR", "project:delete")).toBe(false);
    expect(can("EDITOR", "admin:manage")).toBe(false);
  });

  test("owners can do everything the matrix defines", () => {
    const permissions = [
      "project:update",
      "project:delete",
      "message:update",
      "admin:manage",
    ] as const;
    for (const permission of permissions) {
      expect(can("OWNER", permission)).toBe(true);
    }
  });
});
