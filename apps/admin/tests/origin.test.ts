import { describe, expect, test } from "bun:test";

import { isSameOrigin } from "@/lib/origin";

/**
 * The assertion the security review said was missing: a cross-origin Server Action post is
 * refused, and only a post from the dashboard's own host is allowed through.
 */
describe("Server Action origin check", () => {
  test("a post from the dashboard's own host is allowed", () => {
    expect(isSameOrigin("https://admin.example.com", "admin.example.com")).toBe(true);
    expect(isSameOrigin("http://localhost:3004", "localhost:3004")).toBe(true);
  });

  test("a post from another origin is refused", () => {
    expect(isSameOrigin("https://evil.example", "admin.example.com")).toBe(false);
  });

  test("a different port or scheme on the same host is refused", () => {
    expect(isSameOrigin("http://admin.example.com", "admin.example.com")).toBe(false);
    expect(isSameOrigin("https://admin.example.com:8443", "admin.example.com")).toBe(false);
    expect(isSameOrigin("https://admin.example.com.evil.example", "admin.example.com")).toBe(false);
  });

  test("a missing, null or malformed origin is refused", () => {
    expect(isSameOrigin(null, "admin.example.com")).toBe(false);
    expect(isSameOrigin(undefined, "admin.example.com")).toBe(false);
    expect(isSameOrigin("", "admin.example.com")).toBe(false);
    expect(isSameOrigin("null", "admin.example.com")).toBe(false);
    expect(isSameOrigin("not a url", "admin.example.com")).toBe(false);
  });

  test("a missing host is refused, because there is nothing to compare against", () => {
    expect(isSameOrigin("https://admin.example.com", null)).toBe(false);
  });
});
