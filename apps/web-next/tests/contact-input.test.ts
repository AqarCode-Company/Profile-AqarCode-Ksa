import { describe, expect, test } from "bun:test";

import { MAX_MESSAGE, MAX_NAME, parseContactPayload } from "../src/lib/contact-input";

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

  test("requires a name, a real email and a message with substance", () => {
    expect(parseContactPayload({ ...good, name: "  " }).ok).toBe(false);
    expect(parseContactPayload({ ...good, email: "mostafa" }).ok).toBe(false);
    expect(parseContactPayload({ ...good, message: "hi" }).ok).toBe(false);
  });

  test("caps what it stores", () => {
    const parsed = parseContactPayload({
      ...good,
      name: "a".repeat(MAX_NAME + 50),
      message: "b".repeat(MAX_MESSAGE + 50),
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.name).toHaveLength(MAX_NAME);
    expect(parsed.value.message).toHaveLength(MAX_MESSAGE);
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
