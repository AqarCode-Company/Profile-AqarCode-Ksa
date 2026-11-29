import { describe, expect, test } from "bun:test";

import {
  DEFAULT_LOCALE,
  direction,
  getDictionary,
  localeFromPath,
  locales,
  localizedPath,
  negotiateLocale,
} from "../src/i18n";
import { ar } from "../src/i18n/dictionaries/ar";
import { en } from "../src/i18n/dictionaries/en";
import { formatNumber, localizeDigits } from "../src/i18n/format";
import { renderErrorPage } from "../src/lib/error-page";

function keys(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return [path, ...keys(child, path)];
  });
}

describe("i18n dictionaries", () => {
  test("all locales expose an identical key set", () => {
    expect(keys(ar).sort()).toEqual(keys(en).sort());
  });

  test("all locales resolve to a non-empty dictionary with localized metadata", () => {
    for (const locale of locales) {
      const copy = getDictionary(locale);
      expect(copy.meta.title.length).toBeGreaterThan(10);
      expect(copy.nav.cta.length).toBeGreaterThan(2);
      expect(copy.errors.errorTitle.length).toBeGreaterThan(2);
    }
    expect(getDictionary("zz" as "en")).toBe(en);
  });

  test("copy reads as a client story and carries no stale campaign dates", () => {
    expect(en.contact.availability).not.toMatch(/Q[1-4]/);
    expect(ar.contact.availability).not.toMatch(/Q[1-4]/);
    expect(ar.hero.title).toContain("نبني");
    expect(en.errors.notFoundEyebrow.length).toBeGreaterThan(3);
    expect(ar.errors.notFoundEyebrow.length).toBeGreaterThan(3);
  });
});

describe("locale routing helpers", () => {
  test("negotiates supported languages from weighted Accept-Language headers", () => {
    expect(negotiateLocale(null)).toBe(DEFAULT_LOCALE);
    expect(negotiateLocale("en-US,en;q=0.9")).toBe("en");
    expect(negotiateLocale("ar-EG,ar;q=0.9,en;q=0.8")).toBe("ar");
    expect(negotiateLocale("en;q=0.4,ar;q=0.9")).toBe("ar");
    expect(negotiateLocale("fr-FR,fr;q=0.9")).toBe(DEFAULT_LOCALE);
  });

  test("derives locale and direction from the URL and builds localized paths", () => {
    expect(localeFromPath("/en")).toBe("en");
    expect(localeFromPath("/ar")).toBe("ar");
    expect(localeFromPath("/unknown")).toBe(DEFAULT_LOCALE);
    expect(direction("en")).toBe("ltr");
    expect(direction("ar")).toBe("rtl");
    expect(localizedPath("ar", "#contact")).toBe("/ar#contact");
  });

  test("formats numbers with locale-aware digits and grouping", () => {
    expect(formatNumber(1000, "en")).toBe("1,000");
    expect(formatNumber(1000, "ar")).toBe("١٬٠٠٠");
  });

  test("shapes digits in Arabic copy while preserving technical identifiers", () => {
    const mixed = "01 / 4+ · CASE–01 · .NET 8 · AZ-900 · WE3DS · UTC+3";
    expect(localizeDigits(mixed, "en")).toBe(mixed);
    expect(localizeDigits(mixed, "ar")).toBe("٠١ / ٤+ · CASE–٠١ · .NET 8 · AZ-900 · WE3DS · UTC+3");
  });
});

describe("static error page", () => {
  test("renders the correct language and direction before React mounts", () => {
    const english = renderErrorPage("en");
    expect(english).toContain('lang="en"');
    expect(english).toContain('dir="ltr"');
    expect(english).toContain(en.errors.errorTitle);

    const arabic = renderErrorPage("ar");
    expect(arabic).toContain('lang="ar"');
    expect(arabic).toContain('dir="rtl"');
    expect(arabic).toContain(ar.errors.errorTitle);
    expect(arabic).toContain('href="/ar"');
  });
});
