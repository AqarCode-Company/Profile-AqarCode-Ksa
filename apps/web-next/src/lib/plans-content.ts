import { cache } from "react";
import {
  decodePricingAddons,
  decodePricingCatalogue,
  planContentFrom,
  type PlanContent,
} from "@/features/pricing/pricing-contract";
import type { Locale } from "@/i18n/locales";

export type { PlanContent, PlanPriceTable } from "@/features/pricing/pricing-contract";

const productionEndpoint = "https://aqar-crm-pink.vercel.app/api/db/website-pricing-public";

// React cache deduplicates metadata and page work within a request. Next/CDN caching is disabled:
// an edit in CRM must be visible on the next public page request without a build or revalidation.
const getPublicCatalogue = cache(async () => {
  try {
    const response = await fetch(process.env["CRM_WEBSITE_PRICING_URL"] || productionEndpoint, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
      redirect: "error",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`CRM pricing request failed: HTTP ${response.status}`);
    const payload: unknown = await response.json();
    const plans = decodePricingCatalogue(payload);
    try {
      return { plans, addons: decodePricingAddons(payload) };
    } catch (error) {
      console.error("Website add-ons unavailable", error);
      return { plans, addons: [] };
    }
  } catch (error) {
    console.error("Website pricing unavailable", error);
    return null;
  }
});

export async function getPlanContent(locale: Locale): Promise<PlanContent | null> {
  const rows = await getPublicCatalogue();
  return rows ? planContentFrom(rows.plans, locale, rows.addons) : null;
}
