import { intlLocales, type Locale } from "./locales";

/** Locale-aware digit shaping (Arabic-Indic digits for Arabic, grouping for both). */
export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(intlLocales[locale], { maximumFractionDigits: 2 }).format(value);
}
