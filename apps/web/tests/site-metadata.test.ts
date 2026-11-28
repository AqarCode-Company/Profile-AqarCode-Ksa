import { describe, expect, test } from "bun:test";

import { createDocumentMeta, createPageMeta } from "../src/app/config/seo";
import { siteConfig } from "../src/app/config/site";
import { footerNavigation, primaryNavigation } from "../src/app/constants/navigation";

describe("site metadata", () => {
  test("exposes document and page descriptors without touching the DOM", () => {
    const documentMeta = createDocumentMeta();
    const pageMeta = createPageMeta();

    expect(documentMeta).toContainEqual({ charSet: "utf-8" });
    expect(documentMeta).toContainEqual({
      name: "viewport",
      content: "width=device-width, initial-scale=1",
    });
    expect(pageMeta).toContainEqual({ title: siteConfig.title });
    expect(pageMeta).toContainEqual({
      property: "og:description",
      content: siteConfig.description,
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
  });

  test("records the legacy footer anchor intentionally", () => {
    expect(footerNavigation[0]).toEqual({ label: "Portfolio", href: "#projects" });
  });
});
