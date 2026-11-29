import { describe, expect, test } from "bun:test";

import { createDocumentMeta, createPageLinks, createPageMeta } from "../src/app/config/seo";
import { footerNavigation, primaryNavigation } from "../src/app/constants/navigation";
import { getDictionary } from "../src/i18n";

describe("site metadata", () => {
  test("exposes document and page descriptors without touching the DOM", () => {
    const documentMeta = createDocumentMeta();
    const pageMeta = createPageMeta("en");

    expect(documentMeta).toContainEqual({ charSet: "utf-8" });
    expect(documentMeta).toContainEqual({
      name: "viewport",
      content: "width=device-width, initial-scale=1",
    });
    expect(pageMeta).toContainEqual({ title: getDictionary("en").meta.title });
    expect(pageMeta).toContainEqual({
      property: "og:description",
      content: getDictionary("en").meta.description,
    });
    expect(pageMeta).toContainEqual({
      property: "og:image",
      content: "https://aqarcode.vercel.app/og-image.jpg",
    });
    expect(pageMeta).toContainEqual({ property: "og:image:width", content: "1200" });
    expect(pageMeta).toContainEqual({ property: "og:image:height", content: "630" });
  });

  test("localizes metadata and emits canonical plus hreflang links", () => {
    const arabic = createPageMeta("ar");

    expect(arabic).toContainEqual({ property: "og:locale", content: "ar_EG" });
    expect(arabic).toContainEqual({ property: "og:locale:alternate", content: "en_US" });
    expect(arabic).toContainEqual({ title: getDictionary("ar").meta.title });

    const links = createPageLinks("ar");
    expect(links).toContainEqual({
      rel: "canonical",
      href: "https://aqarcode.vercel.app/ar",
    });
    expect(links).toContainEqual({
      rel: "alternate",
      hreflang: "en",
      href: "https://aqarcode.vercel.app/en",
    });
    expect(links).toContainEqual({
      rel: "alternate",
      hreflang: "x-default",
      href: "https://aqarcode.vercel.app/en",
    });
  });
});

describe("navigation constants", () => {
  test("keeps the primary anchors aligned with the rendered sections", () => {
    expect(primaryNavigation.map((link) => link.href)).toEqual([
      "#portfolio",
      "#expertise",
      "#experience",
      "#about",
    ]);
    expect(primaryNavigation.every((link) => typeof link.key === "string")).toBe(true);
  });

  test("records the legacy footer anchor intentionally", () => {
    expect(footerNavigation[0]).toEqual({ key: "portfolio", href: "#projects" });
  });
});
