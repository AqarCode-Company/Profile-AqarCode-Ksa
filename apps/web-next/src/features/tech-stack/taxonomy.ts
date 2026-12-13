import type { Locale } from "@/i18n/locales";

/**
 * The stack section's grouping. Every tool in it comes from a shipped project's own stack
 * (the union of the sixteen published projects), so nothing here is aspirational.
 */
export type GroupKey = "frontend" | "backend" | "data" | "delivery";

export const techGroupOrder: readonly GroupKey[] = ["frontend", "backend", "data", "delivery"];

type GroupCopy = {
  readonly en: { readonly title: string; readonly detail: string };
  readonly ar: { readonly title: string; readonly detail: string };
};

export const techGroups: Record<GroupKey, GroupCopy> = {
  frontend: {
    en: {
      title: "Frontend & interfaces",
      detail: "Screens that stay quick on a phone, and read right to left without a rewrite.",
    },
    ar: {
      title: "الواجهة والتفاعل",
      detail: "شاشات سريعة على الموبايل، وتقرأ من اليمين لليسار من غير ما تتبني تاني.",
    },
  },
  backend: {
    en: {
      title: "Backend & APIs",
      detail: "Typed endpoints and one domain layer, so the rules live in a single place.",
    },
    ar: {
      title: "الباك إند والـ API",
      detail: "واجهات مكتوبة بالأنواع وطبقة واحدة للقواعد، فالقواعد في مكان واحد.",
    },
  },
  data: {
    en: {
      title: "Data & storage",
      detail: "Schemas, migrations and queries that keep their shape as the rows grow.",
    },
    ar: {
      title: "البيانات والتخزين",
      detail: "سكيما وترحيلات واستعلامات تفضل متماسكة مع نمو البيانات.",
    },
  },
  delivery: {
    en: {
      title: "Build & delivery",
      detail: "Boring deploys: one build, one migration step, one URL that stays up.",
    },
    ar: {
      title: "البناء والنشر",
      detail: "نشر ممل بالمعنى الحلو: بناء واحد، خطوة ترحيل واحدة، ورابط شغال.",
    },
  },
};

/** Tool → group. Anything unlisted still shows, under the group it belongs to by name. */
const toolGroups: Record<string, GroupKey> = {
  React: "frontend",
  "Next.js": "frontend",
  Vue: "frontend",
  Angular: "frontend",
  "Tailwind CSS": "frontend",
  "Three.js": "frontend",
  "TanStack Start": "frontend",
  ".NET": "backend",
  "ASP.NET": "backend",
  "ASP.NET Core": "backend",
  NestJS: "backend",
  Express: "backend",
  PostgreSQL: "data",
  "SQL Server": "data",
  SQLite: "data",
  Prisma: "data",
  Supabase: "data",
  Firebase: "data",
  Vite: "delivery",
  Cloudflare: "delivery",
};

/** Used only when the dashboard has no rows and no project carries a stack. */
export const fallbackTools: readonly string[] = [
  "Next.js",
  "React",
  "Vue",
  "Angular",
  "Tailwind CSS",
  "Three.js",
  ".NET",
  "ASP.NET Core",
  "NestJS",
  "Express",
  "PostgreSQL",
  "SQL Server",
  "Prisma",
  "Supabase",
  "Firebase",
  "Vite",
  "Cloudflare",
];

/**
 * The second row: the practices that hold across the work rather than a product name.
 * Each one is something the shipped projects actually do.
 */
export const practices: readonly {
  readonly en: string;
  readonly ar: string;
  readonly group: GroupKey;
}[] = [
  { en: "Bilingual & RTL", group: "frontend", ar: "عربي وإنجليزي مع RTL" },
  { en: "Multi-tenant data", group: "data", ar: "بيانات متعددة المستأجرين" },
  { en: "Roles & permissions", group: "backend", ar: "أدوار وصلاحيات" },
  { en: "Search & filters", group: "data", ar: "بحث وفلاتر" },
  { en: "Migrations & deploys", group: "delivery", ar: "ترحيلات ونشر" },
  { en: "Dashboards & reporting", group: "frontend", ar: "لوحات وتقارير" },
];

export function groupFor(tool: string): GroupKey {
  return toolGroups[tool] ?? "frontend";
}

export function groupTitle(key: GroupKey, locale: Locale): string {
  return techGroups[key][locale].title;
}

export function groupDetail(key: GroupKey, locale: Locale): string {
  return techGroups[key][locale].detail;
}
