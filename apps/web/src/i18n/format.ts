import { intlLocales, type Locale } from "./locales";

/** Locale-aware digit shaping (Arabic-Indic digits for Arabic, grouping for both). */
export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(intlLocales[locale], { maximumFractionDigits: 2 }).format(value);
}

const arabicDigits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"] as const;
const identifierMark = "\uE000";

/**
 * Shapes digits inside free-form copy (labels, dates, metrics, section numbers).
 * Technical identifiers such as .NET 8, AZ-900, WE3DS or UTC+3 stay Latin —
 * they are names, not quantities. Case refs are quantities, so they localize.
 * `Figure` handles standalone counters via Intl.
 */
export function localizeDigits(text: string, locale: Locale): string {
  if (locale === "en") return text;

  const identifiers: string[] = [];
  const parts = text
    .replace(
      /\.NET(?:\s+Core)?\s*\d*|\b[A-Za-z]+\d+[A-Za-z]*\b|\bAZ-\d+\b|\bUTC[+-]\d+\b/g,
      (match) => `${identifierMark}${identifiers.push(match) - 1}${identifierMark}`,
    )
    .split(identifierMark);

  return parts
    .map((part, index) =>
      index % 2 === 0
        ? part.replace(/\d/g, (digit) => arabicDigits[Number(digit)] ?? digit)
        : (identifiers[Number(part)] ?? ""),
    )
    .join("");
}
