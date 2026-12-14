import { siteConfig } from "@/app/config/site";
import { intlLocales, type Locale } from "@/i18n/locales";

/**
 * schema.org blocks emitted as JSON-LD. Every builder is pure so the tests can assert the
 * exact graph a crawler sees, and every URL is absolute: a relative `@id` is not usable by
 * a crawler reading the page from anywhere but the canonical host.
 */

export type JsonLdNode = Record<string, unknown>;

export function absoluteUrl(path: string): string {
  return new URL(path, siteConfig.url).toString();
}

/** The business itself: name, site, logo, the profiles that verify it, and how to reach it. */
export function organizationJsonLd(locale: Locale): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteConfig.url}/#organization`,
    name: siteConfig.name,
    url: absoluteUrl(`/${locale}`),
    logo: absoluteUrl(siteConfig.ogImage),
    image: absoluteUrl(siteConfig.ogImage),
    email: siteConfig.email,
    telephone: siteConfig.phone,
    founder: { "@type": "Person", name: siteConfig.author },
    sameAs: [siteConfig.linkedinHref, siteConfig.githubHref],
  };
}

/** The locale root plus a route inside it, always absolute. */
function routeUrl(locale: Locale, path: string): string {
  return absoluteUrl(`/${locale}${path === "/" ? "" : path}`);
}

/** The site as one entity per locale, tied back to the organisation. */
export function websiteJsonLd(locale: Locale): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${routeUrl(locale, "")}#website`,
    name: siteConfig.name,
    url: routeUrl(locale, ""),
    inLanguage: intlLocales[locale],
    publisher: { "@id": `${siteConfig.url}/#organization` },
  };
}

export type Crumb = { readonly name: string; readonly path: string };

/** A breadcrumb trail in page order; positions start at 1, as schema.org requires. */
export function breadcrumbJsonLd(locale: Locale, crumbs: readonly Crumb[]): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: routeUrl(locale, crumb.path),
    })),
  };
}

/**
 * Serialised for a `<script type="application/ld+json">` tag. `<` is escaped so a value
 * containing `</script>` cannot close the tag early.
 */
export function serializeJsonLd(nodes: JsonLdNode | readonly JsonLdNode[]): string {
  return JSON.stringify(nodes).replace(/</g, "\\u003c");
}
