import { describe, expect, test } from "bun:test";

import { parseServiceDraft } from "./content-input";
import { publishBlockers } from "./content.service";

const complete = {
  titleEn: "Business websites",
  titleAr: "مواقع الأعمال",
  descriptionEn: "A fast bilingual site.",
  descriptionAr: "موقع سريع بلغتين.",
  audienceEn: "Owners who need to be found.",
  audienceAr: "أصحاب محتاجين عملاء يوصلوهم.",
  processEn: "Map the process.\nBuild.\nHand over.",
  processAr: "نرسم الخطة.\nنبني.\nنسلّم.",
  deliverablesEn: "Design\nBuild\nHandover",
  deliverablesAr: "تصميم\nتنفيذ\nتسليم",
  sortOrder: 1,
};

describe("service draft parsing", () => {
  test("keeps both languages and normalizes the list fields", () => {
    const parsed = parseServiceDraft({ ...complete, processEn: "  Map.\n\n Build. \n" });
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.value.processEn).toBe("Map.\nBuild.");
      expect(parsed.value.titleAr).toBe("مواقع الأعمال");
      expect(parsed.value.sortOrder).toBe(1);
    }
  });

  test("a draft may be empty: that is what a draft is for", () => {
    const parsed = parseServiceDraft({});
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.value.titleEn).toBe("");
  });

  test("refuses a field too long to be a service", () => {
    const parsed = parseServiceDraft({ ...complete, titleEn: "x".repeat(121) });
    expect(parsed).toEqual({ ok: false, error: "title_too_long" });
  });
});

describe("publishing needs both languages", () => {
  test("a complete record has no blockers", () => {
    expect(publishBlockers(complete)).toBeNull();
  });

  test("English filled and Arabic empty is refused, field by field", () => {
    expect(publishBlockers({ ...complete, titleAr: "" })).toBe("title_required");
    expect(publishBlockers({ ...complete, descriptionAr: "   " })).toBe("description_required");
    expect(publishBlockers({ ...complete, audienceAr: "" })).toBe("audience_required");
    expect(publishBlockers({ ...complete, processAr: "" })).toBe("process_required");
    expect(publishBlockers({ ...complete, deliverablesAr: "" })).toBe("deliverables_required");
  });

  test("Arabic filled and English empty is refused the same way", () => {
    expect(publishBlockers({ ...complete, titleEn: "" })).toBe("title_required");
  });
});
