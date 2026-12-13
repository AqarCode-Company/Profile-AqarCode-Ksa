import type { NavigationLink } from "@/types/navigation";
import type { Locale } from "@/i18n";

export const primaryNavigation = [
  { key: "portfolio", href: "#portfolio" },
  { key: "services", href: "/services" },
  { key: "pricing", href: "/pricing" },
  { key: "trackRecord", href: "#experience" },
  { key: "about", href: "/about" },
] as const satisfies readonly NavigationLink[];

export const mobileNavigation = [
  ...primaryNavigation,
  { key: "contact", href: "/contact" },
] as const satisfies readonly NavigationLink[];

export const footerNavigation = mobileNavigation;

export function navigationHref(locale: Locale, href: string, fromHome: boolean) {
  return href.startsWith("#") && fromHome ? href : `/${locale}${href}`;
}
