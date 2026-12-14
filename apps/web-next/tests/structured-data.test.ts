import { describe, expect, test } from "bun:test";

import {
  breadcrumbJsonLd,
  organizationJsonLd,
  projectJsonLd,
  serviceJsonLd,
  serializeJsonLd,
  websiteJsonLd,
  type JsonLdNode,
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

/** Every url in a node must be absolute, and no field may be empty. */
function assertComplete(node: JsonLdNode, path = "@"): void {
  for (const [key, value] of Object.entries(node)) {
    if (key === "@context") continue;
    const here = `${path}.${key}`;
    if (value === null || value === undefined || value === "") {
      throw new Error(`${here} is empty`);
    }
    if (
      typeof value === "string" &&
      (key === "url" || key === "item" || key === "image" || key === "logo")
    ) {
      if (!value.startsWith("https://")) throw new Error(`${here} is not absolute: ${value}`);
    }
    if (Array.isArray(value))
      value.forEach(
        (entry) => typeof entry === "object" && entry && assertComplete(entry as JsonLdNode, here),
      );
    else if (typeof value === "object") assertComplete(value as JsonLdNode, here);
  }
}

describe("structured data completeness", () => {
  test("organisation, website and breadcrumb nodes carry no empty field and only absolute urls", () => {
    for (const node of [
      organizationJsonLd("en"),
      organizationJsonLd("ar"),
      websiteJsonLd("en"),
      websiteJsonLd("ar"),
      breadcrumbJsonLd("ar", [
        { name: "AqarCode", path: "" },
        { name: "الأعمال", path: "/projects" },
        { name: "دوست هوتيلز", path: "/projects/duset-hotels" },
      ]),
    ]) {
      assertComplete(node);
    }
  });

  test("a project is a CreativeWork with its own url, image and language", () => {
    const node = projectJsonLd("ar", {
      slug: "duset-hotels",
      title: "دوست هوتيلز",
      summary: "حجوزات فندقية",
      coverImage: "/images/duset-hotels.webp",
      demoUrl: "https://duset-hotels.vercel.app",
    });

    assertComplete(node);
    expect(node["@type"]).toBe("CreativeWork");
    expect(node["url"]).toBe("https://aqarcode.vercel.app/ar/projects/duset-hotels");
    expect(node["image"]).toBe("https://aqarcode.vercel.app/images/duset-hotels.webp");
    expect(node["inLanguage"]).toBe("ar-EG");
    expect(node["sameAs"]).toBe("https://duset-hotels.vercel.app");
    expect(node["isPartOf"]).toEqual({ "@id": "https://aqarcode.vercel.app/ar#website" });
  });

  test("a project without a live demo omits sameAs rather than emitting null", () => {
    const node = projectJsonLd("en", {
      slug: "new-cetris",
      title: "New Cetris",
      summary: "summary",
      coverImage: "/images/new-cetris.webp",
      demoUrl: null,
    });
    expect("sameAs" in node).toBe(false);
    assertComplete(node);
  });
});

describe("pricing structured data", () => {
  test("a fixed-price plan carries its price in the currency the page shows", () => {
    const node = serviceJsonLd("en", {
      id: "mid",
      name: "Mid",
      description: "The plan most projects start on.",
      price: 20000,
      currency: "EGP",
      from: false,
    });

    assertComplete(node);
    expect(node["@type"]).toBe("Service");
    expect(node["url"]).toBe("https://aqarcode.vercel.app/en/pricing/mid");
    expect(node["provider"]).toEqual({ "@id": "https://aqarcode.vercel.app/#organization" });
    const offers = node["offers"] as Record<string, unknown>;
    expect(offers["price"]).toBe(20000);
    expect(offers["priceCurrency"]).toBe("EGP");
    expect("priceSpecification" in offers).toBe(false);
  });

  test("a plan priced from a minimum carries a minimum, not a fixed price", () => {
    const node = serviceJsonLd("ar", {
      id: "custom",
      name: "خطة مخصصة",
      description: "للمشاريع الكبيرة.",
      price: 75000,
      currency: "EGP",
      from: true,
    });

    assertComplete(node);
    const offers = node["offers"] as Record<string, unknown>;
    expect("price" in offers).toBe(false);
    expect(offers["priceSpecification"]).toEqual({
      "@type": "PriceSpecification",
      minPrice: 75000,
      priceCurrency: "EGP",
    });
  });

  test("every plan the site renders gets the same shape", async () => {
    const { planIds, planPrices, defaultCurrency } = await import("@/features/pricing/prices");
    for (const plan of planIds) {
      const node = serviceJsonLd("en", {
        id: plan,
        name: plan,
        description: "plan",
        price: planPrices[defaultCurrency][plan],
        currency: defaultCurrency,
        from: plan === "custom",
      });
      assertComplete(node);
    }
  });
});
