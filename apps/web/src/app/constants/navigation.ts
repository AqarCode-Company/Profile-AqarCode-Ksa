import type { NavigationLink } from "@/types/navigation";

export const primaryNavigation = [
  { label: "Portfolio", href: "#portfolio" },
  { label: "Expertise", href: "#expertise" },
  { label: "Track Record", href: "#experience" },
  { label: "About", href: "#about" },
] as const satisfies readonly NavigationLink[];

export const mobileNavigation = [
  ...primaryNavigation,
  { label: "Contact", href: "#contact" },
] as const satisfies readonly NavigationLink[];

// Preserved from the original site: this legacy anchor does not match the
// portfolio section id (#portfolio). See SECURITY-RISK-ASSESSMENT.md -> technical debt.
export const footerNavigation = [
  { label: "Portfolio", href: "#projects" },
  { label: "Expertise", href: "#expertise" },
  { label: "Track record", href: "#experience" },
  { label: "About", href: "#about" },
] as const satisfies readonly NavigationLink[];
