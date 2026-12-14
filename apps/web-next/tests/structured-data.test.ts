import { describe, expect, test } from "bun:test";

import {
  breadcrumbJsonLd,
  organizationJsonLd,
  serializeJsonLd,
  websiteJsonLd,
} from "@/lib/structured-data";

describe("structured data", () => {
  test("the organisation names the site, its logo and its verified profiles", () => {
    const node = organizationJsonLd("ar");
    expect(node["@type"]).toBe("Organization");
    expect(node["name"]).toBe("AqarCode");
    expect(String(node["url"])).toBe("https://aqarcode.vercel.app/ar");
    expect(String(node["logo"])).toBe("https://aqarcode.vercel.app/og-image.jpg");
    expect(node["sameAs"]).toContain("https://github.com/Mostafa-SAID7");
  });

  test("the website carries the locale's language tag and points at the organisation", () => {
    const node = websiteJsonLd("ar");
    expect(node["@type"]).toBe("WebSite");
    expect(node["inLanguage"]).toBe("ar-EG");
    expect(node["publisher"]).toEqual({ "@id": "https://aqarcode.vercel.app/#organization" });
  });

  test("breadcrumb positions start at one and keep the order given", () => {
    const node = breadcrumbJsonLd("en", [
      { name: "Home", path: "" },
      { name: "Services", path: "/services" },
    ]);
    const items = node["itemListElement"] as { position: number; item: string; name: string }[];

    expect(items.map((item) => item.position)).toEqual([1, 2]);
    expect(items[1]?.item).toBe("https://aqarcode.vercel.app/en/services");
    expect(items[0]?.name).toBe("Home");
  });

  test("a value containing a closing script tag cannot break out of the tag", () => {
    const serialized = serializeJsonLd({ "@type": "Thing", name: "</script><script>alert(1)" });
    expect(serialized).not.toContain("</script>");
    expect(JSON.parse(serialized).name).toBe("</script><script>alert(1)");
  });
});
