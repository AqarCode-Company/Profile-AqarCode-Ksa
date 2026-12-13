"use client";

import { useEffect } from "react";

import { cn } from "@/utils/cn";

import { restoreCurrency, setCurrency, useCurrency } from "./currency-store";
import { currencies } from "./prices";

/** Three currencies, in the order they are shown. */
export function CurrencySwitcher({ label, className }: { label: string; className?: string }) {
  const active = useCurrency();

  useEffect(() => {
    restoreCurrency();
  }, []);

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <span className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase rtl:tracking-normal">
        {label}
      </span>
      <div
        role="group"
        aria-label={label}
        className="inline-flex flex-wrap gap-1 rounded-full border border-border bg-card/70 p-1"
      >
        {currencies.map((currency) => {
          const selected = currency === active;
          return (
            <button
              key={currency}
              type="button"
              aria-pressed={selected}
              onClick={() => setCurrency(currency)}
              className={cn(
                "min-h-9 rounded-full px-3 text-xs font-medium tabular-nums transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                selected
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {currency}
            </button>
          );
        })}
      </div>
    </div>
  );
}
