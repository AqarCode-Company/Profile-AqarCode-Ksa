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

// Preserved from the original site: this legacy anchor does not match the
// portfolio section id (#portfolio). See SECURITY-RISK-ASSESSMENT.md -> technical debt.
export const footerNavigation = [
  { key: "portfolio", href: "#projects" },
  { key: "expertise", href: "#expertise" },
  { key: "trackRecord", href: "#experience" },
  { key: "about", href: "#about" },
] as const satisfies readonly NavigationLink[];
