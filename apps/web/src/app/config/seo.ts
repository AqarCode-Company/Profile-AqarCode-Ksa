import { getDictionary, localeTags, locales, type Locale } from "@/i18n";
import { DEFAULT_LOCALE } from "@/i18n/locales";

import { siteConfig } from "./site";

/** Shared document descriptors — identical for every locale. */
export function createDocumentMeta() {
  return [
    { charSet: "utf-8" },
    { name: "viewport", content: "width=device-width, initial-scale=1" },
  ];
}

/** Locale-specific page descriptors, including Open Graph locale negotiation. */
export function createPageMeta(locale: Locale = DEFAULT_LOCALE) {
  const copy = getDictionary(locale).meta;
  const alternate = locales.find((candidate) => candidate !== locale) ?? DEFAULT_LOCALE;

  return [
    { title: copy.title },
    { name: "description", content: copy.description },
    { name: "author", content: copy.author },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: localeTags[locale] },
    { property: "og:locale:alternate", content: localeTags[alternate] },
    { property: "og:title", content: copy.title },
    { property: "og:description", content: copy.description },
    { property: "og:url", content: `${siteConfig.url}/${locale}` },
    { property: "og:image", content: `${siteConfig.url}${siteConfig.ogImage}` },
    { property: "og:image:alt", content: copy.ogImageAlt },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:image", content: `${siteConfig.url}${siteConfig.ogImage}` },
  ];
}

/** Canonical + hreflang links let search engines index both locales without duplication. */
export function createPageLinks(locale: Locale = DEFAULT_LOCALE) {
  return [
    { rel: "canonical", href: `${siteConfig.url}/${locale}` },
    ...locales.map((candidate) => ({
      rel: "alternate",
      // Lowercase key is emitted verbatim by the Start head serializer.
      hreflang: candidate,
      href: `${siteConfig.url}/${candidate}`,
    })),
    {
      rel: "alternate",
      hreflang: "x-default",
      href: `${siteConfig.url}/${DEFAULT_LOCALE}`,
    },
  ];
}
