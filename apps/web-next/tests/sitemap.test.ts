import { describe, expect, test } from "bun:test";

import { sitemapEntries } from "../src/features/projects/sitemap";

const base = "https://aqarcode.vercel.app";

describe("sitemap entries", () => {
  test("covers both locales for the roots, the archive and every project", () => {
    const entries = sitemapEntries(base, ["duset-hotels", "almarsa-yacht"]);
    expect(entries.map((entry) => entry.url)).toEqual([
      `${base}/en`,
      `${base}/ar`,
      `${base}/en/projects`,
      `${base}/ar/projects`,
      `${base}/en/about`,
      `${base}/ar/about`,
      `${base}/en/contact`,
      `${base}/ar/contact`,
      `${base}/en/services`,
      `${base}/ar/services`,
      `${base}/en/pricing/design`,
      `${base}/ar/pricing/design`,
      `${base}/en/pricing/start`,
      `${base}/ar/pricing/start`,
      `${base}/en/pricing/dashboard`,
      `${base}/ar/pricing/dashboard`,
      `${base}/en/pricing/store`,
      `${base}/ar/pricing/store`,
      `${base}/en/projects/duset-hotels`,
      `${base}/ar/projects/duset-hotels`,
      `${base}/en/projects/almarsa-yacht`,
      `${base}/ar/projects/almarsa-yacht`,
    ]);
  });

  test("gives every entry both languages plus x-default", () => {
    const entries = sitemapEntries(base, ["stayro"]);
    const detail = entries.find((entry) => entry.url === `${base}/ar/projects/stayro`);
    expect(detail?.alternates.languages).toEqual({
      en: `${base}/en/projects/stayro`,
      ar: `${base}/ar/projects/stayro`,
      "x-default": `${base}/en/projects/stayro`,
    });
    const home = entries[0];
    expect(home?.alternates.languages).toEqual({
      en: `${base}/en`,
      ar: `${base}/ar`,
      "x-default": `${base}/en`,
    });
  });

  test("still lists both locales when the database has no published projects", () => {
    expect(sitemapEntries(base, []).map((entry) => entry.url)).toEqual([
      `${base}/en`,
      `${base}/ar`,
      `${base}/en/projects`,
      `${base}/ar/projects`,
      `${base}/en/about`,
      `${base}/ar/about`,
      `${base}/en/contact`,
      `${base}/ar/contact`,
      `${base}/en/services`,
      `${base}/ar/services`,
      `${base}/en/pricing/design`,
      `${base}/ar/pricing/design`,
      `${base}/en/pricing/start`,
      `${base}/ar/pricing/start`,
      `${base}/en/pricing/dashboard`,
      `${base}/ar/pricing/dashboard`,
      `${base}/en/pricing/store`,
      `${base}/ar/pricing/store`,
    ]);
  });

  test("encodes slugs and ranks the home page first", () => {
    const entries = sitemapEntries(base, ["a project"]);
    expect(entries.map((entry) => entry.url)).toContain(`${base}/en/projects/a%20project`);
    expect(entries[0]?.priority).toBe(1);
  });
});

describe("sitemap and robots validation", () => {
  test("every sitemap url is absolute on the site host, and none is an admin route", () => {
    const entries = sitemapEntries(base, ["duset-hotels"]);
    for (const entry of entries) {
      expect(entry.url.startsWith(`${base}/`)).toBe(true);
      expect(entry.url).not.toContain("/admin");
      expect(entry.url).not.toContain("?");
    }
    expect(new Set(entries.map((entry) => entry.url)).size).toBe(entries.length);
  });

  test("every sitemap url carries both locales and x-default for its own path", () => {
    const entries = sitemapEntries(base, ["duset-hotels"]);
    for (const entry of entries) {
      const languages = entry.alternates.languages;
      expect(Object.keys(languages).sort()).toEqual(["ar", "en", "x-default"]);
      const path = entry.url.slice(base.length);
      expect(languages["en"]).toBe(`${base}${path.replace(/^\/ar(?=\/|$)/, "/en")}`);
      expect(languages["ar"]).toBe(`${base}${path.replace(/^\/en(?=\/|$)/, "/ar")}`);
      expect(languages["x-default"]).toBe(languages["en"]);
    }
  });

  test("robots allows the public site, closes the admin routes and points at the sitemap", async () => {
    const { default: robots } = await import("../app/robots");
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];

    for (const rule of rules) {
      expect(rule.allow).toBe("/");
      expect(rule.disallow).toEqual(["/en/admin", "/ar/admin"]);
      const disallowed = String(rule.disallow);
      expect(disallowed).not.toContain("/_next");
      expect(disallowed).not.toContain("/images");
    }
    expect(result.sitemap).toBe(`${base}/sitemap.xml`);
  });
});
