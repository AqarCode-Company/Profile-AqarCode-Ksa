"use client";

import { useMemo } from "react";

import type { Locale } from "@/i18n";
import type { PlanPriceTable } from "@/lib/plans-content";

import { useCurrency } from "./currency-store";
import type { PlanId } from "./prices";

/**
 * One tier's price in the currency the visitor picked.
 *
 * The table comes from the CRM catalogue. A market without a published figure shows the
 * quoted label instead of a number: the studio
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
  prices: PlanPriceTable;
}) {
  const currency = useCurrency();
  const amount = prices[currency][plan];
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
    return (
      <span className="block text-sm leading-relaxed text-muted-foreground">{quotedLabel}</span>
    );
  }

  return <bdi className="font-display text-2xl tabular-nums">{formatted}</bdi>;
}
