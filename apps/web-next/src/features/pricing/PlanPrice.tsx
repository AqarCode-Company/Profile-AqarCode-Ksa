"use client";

import { useMemo } from "react";

import type { Locale } from "@/i18n";
import type { PlanPriceTable } from "@/lib/plans-content";

import { useCurrency } from "./currency-store";
import { priceIn, type PlanId } from "./prices";

/**
 * One plan's price in the currency the visitor picked.
 *
 * The table comes from the page, which resolves published records against the prices in code.
 * Without one, the code table stands - so a caller that does not pass it keeps today's price.
 */
export function PlanPrice({
  plan,
  locale,
  fromLabel,
  prices,
}: {
  plan: PlanId;
  locale: Locale;
  fromLabel: string;
  prices?: PlanPriceTable | undefined;
}) {
  const currency = useCurrency();
  const formatted = useMemo(
    () =>
      new Intl.NumberFormat(`${locale}-SA`, {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }).format(prices ? prices[currency][plan] : priceIn(plan, currency)),
    [currency, locale, plan, prices],
  );

  return (
    <>
      {plan === "custom" ? (
        <span className="block text-xs text-muted-foreground">{fromLabel}</span>
      ) : null}
      <bdi className="font-display text-2xl tabular-nums">{formatted}</bdi>
    </>
  );
}
