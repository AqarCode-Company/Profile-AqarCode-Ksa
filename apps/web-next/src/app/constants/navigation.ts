import type { NavigationLink } from "@/types/navigation";

export const primaryNavigation = [
  { key: "portfolio", href: "#portfolio" },
  { key: "expertise", href: "#expertise" },
  { key: "trackRecord", href: "#experience" },
  { key: "about", href: "#about" },
] as const satisfies readonly NavigationLink[];

export const mobileNavigation = [
  ...primaryNavigation,
  { key: "contact", href: "#contact" },
] as const satisfies readonly NavigationLink[];

export const footerNavigation = [
  { key: "portfolio", href: "#portfolio" },
  { key: "expertise", href: "#expertise" },
  { key: "trackRecord", href: "#experience" },
  { key: "about", href: "#about" },
] as const satisfies readonly NavigationLink[];
