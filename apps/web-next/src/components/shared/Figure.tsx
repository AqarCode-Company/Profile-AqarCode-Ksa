"use client";

import { useI18n } from "@/i18n/use-i18n";
import { formatNumber } from "@/i18n/format";
import { useCountUp } from "@/hooks/use-count-up";
import { cn } from "@/utils/cn";

/**
 * Numeric display that counts up the first time it enters the viewport.
 * Source values stay in canonical ASCII ("1,000", "4+"); grouping and digits
 * are localized at render time with Intl (Arabic-Indic digits for Arabic).
 */
export function Figure({ value, className }: { value: string; className?: string }) {
  const { locale } = useI18n();
  const digits = Number(value.replace(/[^\d.]/g, "")) || 0;
  const suffix = value.replace(/[\d.,]/g, "");
  const { ref, display } = useCountUp<HTMLSpanElement>(digits);

  return (
    <span ref={ref} className={cn("font-display tabular-nums tracking-[-0.03em]", className)}>
      {formatNumber(display, locale)}
      {suffix}
    </span>
  );
}
