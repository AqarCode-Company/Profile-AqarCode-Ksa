import { describe, expect, test } from "bun:test";

import { parsePlanDraft } from "./plan-input";
import { planPublishBlockers, planSaveWithdrawal, priceSnapshot } from "@ms-realestate/contracts";

const complete = {
  nameEn: "Starter",
  nameAr: "البداية",
  descriptionEn: "One focused release.",
  descriptionAr: "إصدار واحد مركّز.",
  featuresEn: "Design\nBuild",
  featuresAr: "تصميم\nتنفيذ",
  deliveryEn: "5-7",
  deliveryAr: "٥-٧",
  priceEgp: 10000,
  priceSar: 3500,
  priceUsd: 500,
  sortOrder: 1,
};

const approved = { ...complete, approvedPrices: priceSnapshot(complete) };

describe("plan draft parsing", () => {
  test("reads whole prices and normalizes the feature list", () => {
    const parsed = parsePlanDraft({ ...complete, featuresEn: " Design \n\n Build \n" });
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.value.featuresEn).toBe("Design\nBuild");
      expect(parsed.value.priceEgp).toBe(10000);
    }
  });

  test("a negative price is refused and a fractional one is truncated to whole units", () => {
    expect(parsePlanDraft({ ...complete, priceEgp: -1 })).toEqual({
      ok: false,
      error: "price_invalid",
    });
    const parsed = parsePlanDraft({ ...complete, priceUsd: 500.5 });
    expect(parsed.ok && parsed.value.priceUsd).toBe(500);
  });
});

describe("publishing a plan", () => {
  test("an editor cannot publish a price the owner has not approved", () => {
    expect(planPublishBlockers(complete, "EDITOR")).toBe("owner_approval_required");
  });

  test("an owner can publish, which is what records the approval", () => {
    expect(planPublishBlockers(complete, "OWNER")).toBeNull();
  });

  test("an editor can publish once the prices match the owner's approval", () => {
    expect(planPublishBlockers(approved, "EDITOR")).toBeNull();
  });

  test("changing a price after approval puts the editor back at the wall", () => {
    const raised = { ...approved, priceEgp: 12000 };
    expect(planPublishBlockers(raised, "EDITOR")).toBe("owner_approval_required");
    expect(planPublishBlockers(raised, "OWNER")).toBeNull();
  });

  test("a plan missing a language or a price cannot be published by anyone", () => {
    expect(planPublishBlockers({ ...approved, nameAr: "" }, "OWNER")).toBe("name_required");
    expect(planPublishBlockers({ ...approved, priceUsd: 0 }, "OWNER")).toBe("price_required");
  });
});

describe("saving a published plan", () => {
  const published = { ...approved, status: "PUBLISHED" as const };

  test("a copy edit that leaves the approved prices alone stays published", () => {
    expect(planSaveWithdrawal({ ...published, nameEn: "Starter, reworded" })).toBeNull();
  });

  test("an editor's price change takes the record out of published", () => {
    expect(planSaveWithdrawal({ ...published, priceEgp: 12000 })).toBe("owner_approval_required");
  });

  test("clearing a language on a published record takes it out of published", () => {
    expect(planSaveWithdrawal({ ...published, nameAr: "" })).toBe("name_required");
  });

  test("a draft is never published by a save, so nothing to withdraw", () => {
    expect(planSaveWithdrawal({ ...approved, status: "DRAFT", priceEgp: 99000 })).toBeNull();
  });
});
