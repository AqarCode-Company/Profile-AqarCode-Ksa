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
      `${base}/en/pricing/starter`,
      `${base}/ar/pricing/starter`,
      `${base}/en/pricing/mid`,
      `${base}/ar/pricing/mid`,
      `${base}/en/pricing/expanded`,
      `${base}/ar/pricing/expanded`,
      `${base}/en/pricing/custom`,
      `${base}/ar/pricing/custom`,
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
      `${base}/en/pricing/starter`,
      `${base}/ar/pricing/starter`,
      `${base}/en/pricing/mid`,
      `${base}/ar/pricing/mid`,
      `${base}/en/pricing/expanded`,
      `${base}/ar/pricing/expanded`,
      `${base}/en/pricing/custom`,
      `${base}/ar/pricing/custom`,
    ]);
  });

  test("encodes slugs and ranks the home page first", () => {
    const entries = sitemapEntries(base, ["a project"]);
    expect(entries.map((entry) => entry.url)).toContain(`${base}/en/projects/a%20project`);
    expect(entries[0]?.priority).toBe(1);
  });
});
