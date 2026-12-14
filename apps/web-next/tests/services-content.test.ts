import { describe, expect, test } from "bun:test";

import { mergeServiceEntries, toServiceEntry, type ServiceRow } from "../src/lib/services-content";
import { getServiceEntries } from "../src/features/services/catalog";

const row = (overrides: Partial<ServiceRow> = {}): ServiceRow => ({
  id: "business-websites",
  titleEn: "Websites, published",
  titleAr: "مواقع، منشورة",
  descriptionEn: "From the dashboard.",
  descriptionAr: "من اللوحة.",
  audienceEn: "Owners",
  audienceAr: "أصحاب",
  processEn: "One\nTwo",
  processAr: "واحد\nاتنين",
  deliverablesEn: "A\nB",
  deliverablesAr: "أ\nب",
  ...overrides,
});

describe("services content", () => {
  test("a record renders in the reader's language, lists split by line", () => {
    const en = toServiceEntry(row(), "en");
    expect(en?.title).toBe("Websites, published");
    expect(en?.process).toEqual(["One", "Two"]);

    const ar = toServiceEntry(row(), "ar");
    expect(ar?.title).toBe("مواقع، منشورة");
    expect(ar?.deliverables).toEqual(["أ", "ب"]);
  });

  test("a record with no title in this language falls back to the other one", () => {
    const entry = toServiceEntry(row({ titleAr: "" }), "ar");
    expect(entry?.title).toBe("Websites, published");
  });

  test("no records means the code copy, unchanged", () => {
    const base = getServiceEntries("en");
    expect(mergeServiceEntries(base, [], "en")).toBe(base);
  });

  test("a published record replaces its code entry and leaves the rest alone", () => {
    const base = getServiceEntries("en");
    const merged = mergeServiceEntries(base, [row()], "en");

    expect(merged).toHaveLength(base.length);
    expect(merged[0]?.title).toBe("Websites, published");
    expect(merged[1]?.title).toBe(base[1]?.title);
  });

  test("a record the code does not know about is appended, not dropped", () => {
    const base = getServiceEntries("en");
    const merged = mergeServiceEntries(base, [row({ id: "new-service" })], "en");

    expect(merged).toHaveLength(base.length + 1);
    expect(merged.at(-1)?.title).toBe("Websites, published");
  });
});
