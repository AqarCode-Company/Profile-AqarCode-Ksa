"use client";

import { useEffect } from "react";

import { cn } from "@/utils/cn";

import { restoreCurrency, setCurrency, useCurrency } from "./currency-store";
import { currencies } from "./prices";

/** Three currencies, in the order they are shown. */
export function CurrencySwitcher({
  label,
  className,
  tone = "light",
}: {
  label: string;
  className?: string;
  /** `dark` is the inverted mint band, where the ink foreground replaces the page's muted text. */
  tone?: "light" | "dark";
}) {
  const inverted = tone === "dark";
  const active = useCurrency();

  useEffect(() => {
    restoreCurrency();
  }, []);

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <span
        className={cn(
          "text-xs font-medium tracking-[0.16em] uppercase rtl:tracking-normal",
          inverted ? "text-primary-foreground/70" : "text-muted-foreground",
        )}
      >
        {label}
      </span>
      <div
        role="group"
        aria-label={label}
        className={cn(
          "inline-flex flex-wrap gap-1 rounded-full border p-1",
          inverted
            ? "border-primary-foreground/25 bg-primary-foreground/10"
            : "border-border bg-card/70",
        )}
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
                  : inverted
                    ? "text-primary-foreground/70 hover:text-primary-foreground"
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
