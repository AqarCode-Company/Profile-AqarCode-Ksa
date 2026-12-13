"use client";

import { useMemo } from "react";

import type { Locale } from "@/i18n";

import { useCurrency } from "./currency-store";
import { priceIn, type PlanId } from "./prices";

/** One plan's price in the currency the visitor picked. */
export function PlanPrice({
  plan,
  locale,
  fromLabel,
}: {
  plan: PlanId;
  locale: Locale;
  fromLabel: string;
}) {
  const currency = useCurrency();
  const formatted = useMemo(
    () =>
      new Intl.NumberFormat(`${locale}-SA`, {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }).format(priceIn(plan, currency)),
    [currency, locale, plan],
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
