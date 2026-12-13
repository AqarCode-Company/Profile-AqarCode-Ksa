import { describe, expect, test } from "bun:test";

import {
  MAX_EMAIL,
  MAX_MESSAGE,
  MAX_NAME,
  MAX_PHONE,
  MAX_SUBJECT,
  parseContactPayload,
} from "../src/lib/contact-input";

const good = {
  name: "Mostafa",
  email: " Mostafa@AqarCode.dev ",
  message: "We need a booking site for four hotels.",
  locale: "ar",
  phone: "",
  subject: "New project",
};

describe("parseContactPayload", () => {
  test("accepts a filled form and normalises it", () => {
    const parsed = parseContactPayload(good);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.email).toBe("mostafa@aqarcode.dev");
    expect(parsed.value.locale).toBe("ar");
    expect(parsed.value.phone).toBeNull();
    expect(parsed.value.subject).toBe("New project");
  });

  test("returns stable validation codes for required fields", () => {
    expect(parseContactPayload({ ...good, name: "  " })).toEqual({
      ok: false,
      error: "name_required",
    });
    expect(parseContactPayload({ ...good, email: "mostafa" })).toEqual({
      ok: false,
      error: "email_invalid",
    });
    expect(parseContactPayload({ ...good, message: "hi" })).toEqual({
      ok: false,
      error: "message_too_short",
    });
  });

  test("rejects over-limit values instead of silently truncating them", () => {
    const cases = [
      [{ ...good, name: "a".repeat(MAX_NAME + 1) }, "name_too_long"],
      [{ ...good, email: "a".repeat(MAX_EMAIL - 4) + "@x.io" }, "email_too_long"],
      [{ ...good, phone: "1".repeat(MAX_PHONE + 1) }, "phone_too_long"],
      [{ ...good, subject: "s".repeat(MAX_SUBJECT + 1) }, "subject_too_long"],
      [{ ...good, message: "m".repeat(MAX_MESSAGE + 1) }, "message_too_long"],
      [{ ...good, sourcePage: "/".repeat(301) }, "source_page_too_long"],
    ] as const;

    for (const [payload, error] of cases) {
      expect(parseContactPayload(payload)).toEqual({ ok: false, error });
    }
  });

  test("accepts values exactly at their documented limits", () => {
    const parsed = parseContactPayload({
      ...good,
      name: "n".repeat(MAX_NAME),
      email: "a".repeat(MAX_EMAIL - 5) + "@x.io",
      phone: "1".repeat(MAX_PHONE),
      subject: "s".repeat(MAX_SUBJECT),
      message: "m".repeat(MAX_MESSAGE),
    });
    expect(parsed.ok).toBe(true);
  });

  test("flags the honeypot instead of failing loudly", () => {
    const parsed = parseContactPayload({ ...good, honeypot: "bot" });
    expect(parsed.ok).toBe(true);
    expect(parsed.honeypot).toBe(true);
  });

  test("falls back to en for an unknown locale", () => {
    const parsed = parseContactPayload({ ...good, locale: "fr" });
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.value.locale).toBe("en");
  });
});
