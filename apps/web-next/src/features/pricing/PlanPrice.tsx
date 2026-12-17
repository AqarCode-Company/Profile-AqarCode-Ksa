"use client";

import { useMemo } from "react";

import type { Locale } from "@/i18n";
import type { PlanPriceTable } from "@/lib/plans-content";

import { useCurrency } from "./currency-store";
import { priceIn, type PlanId } from "./prices";

/**
 * One tier's price in the currency the visitor picked.
 *
 * The table comes from the page, which resolves published records against the prices in code.
 * A market the kit has no figure for shows the quoted label instead of a number: the studio
 * prices in Egyptian pounds and quotes the other markets at the proposal stage.
 */
export function PlanPrice({
  plan,
  locale,
  quotedLabel,
  prices,
}: {
  plan: PlanId;
  locale: Locale;
  quotedLabel: string;
  prices?: PlanPriceTable | undefined;
}) {
  const currency = useCurrency();
  const amount = prices ? prices[currency][plan] : priceIn(plan, currency);
  const formatted = useMemo(
    () =>
      amount === null
        ? null
        : new Intl.NumberFormat(`${locale}-SA`, {
            style: "currency",
            currency,
            maximumFractionDigits: 0,
          }).format(amount),
    [amount, currency, locale],
  );

  if (formatted === null) {
    return <span className="block text-sm leading-relaxed text-muted-foreground">{quotedLabel}</span>;
  }

  return <bdi className="font-display text-2xl tabular-nums">{formatted}</bdi>;
}
