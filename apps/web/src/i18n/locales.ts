/** Supported UI locales. The URL segment is the single source of truth. */
export const locales = ["en", "ar"] as const;

export type Locale = (typeof locales)[number];

export const DEFAULT_LOCALE: Locale = "en";

/** BCP 47 tags used by Intl and Open Graph. */
export const localeTags: Record<Locale, string> = {
  en: "en_US",
  ar: "ar_EG",
};

export const intlLocales: Record<Locale, string> = {
  en: "en-US",
  ar: "ar-EG",
};

export function isLocale(value: string | null | undefined): value is Locale {
  return value === "en" || value === "ar";
}

/** `dir` for the document element and for CSS logical-property overrides. */
export function direction(locale: Locale): "ltr" | "rtl" {
  return locale === "ar" ? "rtl" : "ltr";
}

/** Derives the locale from `/en`, `/ar`, or any other path (falling back to English). */
export function localeFromPath(pathname: string): Locale {
  const segment = pathname.split("/")[1];
  return isLocale(segment) ? segment : DEFAULT_LOCALE;
}

/** Builds the localized home URL, optionally preserving an in-page anchor. */
export function localizedPath(locale: Locale, hash = ""): string {
  return `/${locale}${hash.startsWith("#") ? hash : ""}`;
}

/**
 * Negotiates the initial locale from `Accept-Language` using quality values.
 * Unknown languages are ignored so the site never redirects to an unsupported URL.
 */
export function negotiateLocale(header: string | null | undefined): Locale {
  if (!header) return DEFAULT_LOCALE;

  const entries = header
    .split(",")
    .map((part, index) => {
      const [tag = "", ...params] = part.trim().split(";");
      const qParam = params.map((param) => param.trim().match(/^q=([0-9.]+)$/i)).find(Boolean);
      const quality = qParam ? Number(qParam[1]) : 1;
      const [language = ""] = tag.split("-");
      return { primary: language.toLowerCase(), quality, index };
    })
    .filter((entry) => Number.isFinite(entry.quality) && entry.quality > 0)
    .sort((a, b) => b.quality - a.quality || a.index - b.index);

  for (const entry of entries) {
    if (entry.primary === "ar") return "ar";
    if (entry.primary === "en") return "en";
  }

  return DEFAULT_LOCALE;
}
