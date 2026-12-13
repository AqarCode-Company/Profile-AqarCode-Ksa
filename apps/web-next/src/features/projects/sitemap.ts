import { planIds } from "@/features/pricing/prices";
import { DEFAULT_LOCALE, locales, type Locale } from "@/i18n";

import { localizedProjectPath } from "./paths";

/** Both locale roots and standalone public pages. Every project page is added from the database. */
export const STATIC_SITEMAP_PATHS = [
  "",
  "/projects",
  "/about",
  "/contact",
  "/services",
] as const;

export function planSitemapPaths(): string[] {
  return planIds.map((plan) => `/pricing/${plan}`);
}

export interface SitemapEntry {
  readonly url: string;
  readonly changeFrequency: "monthly" | "weekly";
  readonly priority: number;
  readonly alternates: { readonly languages: Record<string, string> };
}

export function projectSitemapPaths(slugs: readonly string[]): string[] {
  return slugs.map((slug) => `/projects/${encodeURIComponent(slug)}`);
}

/**
 * One entry per locale for every path, each carrying the other locale and `x-default` as
 * alternates, so a crawler that finds one language finds the rest.
 */
export function sitemapEntries(baseUrl: string, slugs: readonly string[]): SitemapEntry[] {
  const paths: readonly string[] = [
    ...STATIC_SITEMAP_PATHS,
    ...planSitemapPaths(),
    ...projectSitemapPaths(slugs),
  ];

  return paths.flatMap((path) => {
    const languages: Record<string, string> = {};
    for (const locale of locales) {
      languages[locale] = absoluteUrl(baseUrl, locale, path);
    }
    languages["x-default"] = absoluteUrl(baseUrl, DEFAULT_LOCALE, path);

    return locales.map((locale) => ({
      url: absoluteUrl(baseUrl, locale, path),
      changeFrequency: path === "" ? ("monthly" as const) : ("weekly" as const),
      priority: path === "" ? 1 : path === "/projects" ? 0.8 : 0.6,
      alternates: { languages },
    }));
  });
}

function absoluteUrl(baseUrl: string, locale: Locale, path: string): string {
  return `${baseUrl}${localizedProjectPath(locale, path)}`;
}
