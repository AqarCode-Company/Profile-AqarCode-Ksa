/**
 * The home page's tech stack section.
 *
 * Every technology here appears in at least one of the sixteen project repositories, in
 * the package.json, the .csproj, the README's stack table or the migration folder. Nothing
 * aspirational. Left out on purpose: anything seen once in a demo-only build and nothing
 * else (the browser-localStorage editor in New Cetris, the preserved but unused ASP.NET
 * project in the same repo), and any tool that no repository names.
 *
 * No counters, no proficiency: the reference section's percentage is not modelled.
 *
 * Run once after the migration: `bun prisma/seed-tech-stack.ts`. Safe to run twice: it
 * skips entirely when any group already exists.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface Item {
  readonly name: string;
  readonly iconKey?: string;
  readonly isOther?: boolean;
}

interface Group {
  readonly titleAr: string;
  readonly titleEn: string;
  readonly descriptionAr: string;
  readonly descriptionEn: string;
  readonly items: readonly Item[];
}

const groups: readonly Group[] = [
  {
    titleAr: "هندسة الباك إند",
    titleEn: "Backend engineering",
    descriptionAr: "خدمات وواجهات برمجية شغّالة في مشاريع حقيقية، من NestJS لـASP.NET Core.",
    descriptionEn: "Services and APIs that ship, from NestJS to ASP.NET Core.",
    items: [
      { name: "Node.js", iconKey: "nodejs" },
      { name: "Express", iconKey: "express" },
      { name: "NestJS", iconKey: "nestjs" },
      { name: "ASP.NET Core", iconKey: "dotnet" },
      { name: "Prisma", iconKey: "prisma" },
      { name: "EF Core" },
      { name: "Zod" },
      { name: "Drizzle", isOther: true },
      { name: "Bun", isOther: true },
      { name: "Swagger", isOther: true },
    ],
  },
  {
    titleAr: "تطوير الواجهة",
    titleEn: "Frontend development",
    descriptionAr: "واجهات عربي وإنجليزي بـRTL، من Next.js لـVue لـAngular.",
    descriptionEn: "Arabic-first RTL interfaces, from Next.js to Vue to Angular.",
    items: [
      { name: "React", iconKey: "react" },
      { name: "Next.js", iconKey: "nextjs" },
      { name: "Vue 3", iconKey: "vue" },
      { name: "Angular", iconKey: "angular" },
      { name: "TypeScript", iconKey: "typescript" },
      { name: "Tailwind CSS", iconKey: "tailwind" },
      { name: "Vite", iconKey: "vite" },
      { name: "React Router", isOther: true },
      { name: "Zustand", isOther: true },
      { name: "TanStack Start", isOther: true },
      { name: "Three.js", isOther: true },
    ],
  },
  {
    titleAr: "البيانات والأداء",
    titleEn: "Data and performance",
    descriptionAr: "قواعد بيانات وطبقات تخزين، وواجهات ثلاثية الأبعاد بتشتغل في المتصفح.",
    descriptionEn: "Databases and storage layers, plus 3D that runs in the browser.",
    items: [
      { name: "PostgreSQL", iconKey: "postgres" },
      { name: "SQL Server", iconKey: "sqlserver" },
      { name: "Supabase", iconKey: "supabase" },
      { name: "Firebase", iconKey: "firebase" },
      { name: "Cloudflare D1", isOther: true },
      { name: "SQLite", isOther: true },
    ],
  },
  {
    titleAr: "الـDevOps والأمان",
    titleEn: "DevOps and security",
    descriptionAr: "نشر ودخول آمن على استضافات حقيقية.",
    descriptionEn: "Deployment and safe sign-in on real hosts.",
    items: [
      { name: "Vercel", iconKey: "vercel" },
      { name: "Cloudflare Pages", iconKey: "cloudflare" },
      { name: "JWT sessions" },
      { name: "RBAC" },
      { name: "Supabase RLS", isOther: true },
      { name: "Google Sign-In", isOther: true },
      { name: "Pages Functions", isOther: true },
    ],
  },
];

/**
 * The second row of each group: what the work guarantees, one set per group so no panel is a
 * bare tag wall. Each line is something the sixteen projects actually do (a shared contracts
 * package, admin consoles behind auth, Prisma migrations, indexes in the schema, Cloudflare
 * Pages Functions in beit-el-saad), phrased as what is built rather than what is promised.
 * No uptime numbers, no monitoring claims, and no backups: there is no backup path to point at.
 *
 * These rows are seed-owned: a re-run replaces the whole set, so edit them here rather than
 * only in the dashboard, or a later seed will overwrite the change.
 */
interface Practice {
  readonly group: string;
  readonly name: string;
  readonly nameAr: string;
  readonly iconKey: string;
}

const practices: readonly Practice[] = [
  // Backend engineering
  {
    group: "Backend engineering",
    name: "APIs behind every site",
    nameAr: "واجهات برمجية خلف كل موقع",
    iconKey: "server",
  },
  {
    group: "Backend engineering",
    name: "Shared typed contracts",
    nameAr: "عقود أنواع مشتركة",
    iconKey: "code",
  },
  {
    group: "Backend engineering",
    name: "Session-based sign-in",
    nameAr: "دخول بجلسات",
    iconKey: "lock",
  },
  {
    group: "Backend engineering",
    name: "Admin consoles behind auth",
    nameAr: "لوحات إدارة محمية بالدخول",
    iconKey: "users",
  },

  // Frontend development
  {
    group: "Frontend development",
    name: "Arabic-first RTL",
    nameAr: "عربي أولاً بـRTL",
    iconKey: "languages",
  },
  {
    group: "Frontend development",
    name: "Bilingual copy",
    nameAr: "محتوى بلغتين",
    iconKey: "globe",
  },
  {
    group: "Frontend development",
    name: "Booking and enquiry flows",
    nameAr: "مسارات حجز واستفسار",
    iconKey: "workflow",
  },
  {
    group: "Frontend development",
    name: "Operations dashboards",
    nameAr: "لوحات تشغيل",
    iconKey: "dashboard",
  },
  {
    group: "Frontend development",
    name: "Responsive layouts",
    nameAr: "تصميم متجاوب",
    iconKey: "layers",
  },

  // Data and performance
  {
    group: "Data and performance",
    name: "Schema migrations",
    nameAr: "ترحيلات قاعدة البيانات",
    iconKey: "git",
  },
  {
    group: "Data and performance",
    name: "Indexed queries",
    nameAr: "استعلامات مفهرسة",
    iconKey: "database",
  },
  {
    group: "Data and performance",
    name: "Search and filters",
    nameAr: "بحث وفلاتر",
    iconKey: "search",
  },
  {
    group: "Data and performance",
    name: "Cached reads",
    nameAr: "قراءات مخزّنة",
    iconKey: "chart",
  },

  // DevOps and security
  {
    group: "DevOps and security",
    name: "Roles and permissions",
    nameAr: "أدوار وصلاحيات",
    iconKey: "shield",
  },
  { group: "DevOps and security", name: "Safe deployment", nameAr: "نشر آمن", iconKey: "deploy" },
  {
    group: "DevOps and security",
    name: "Secrets in the host",
    nameAr: "أسرار في الاستضافة",
    iconKey: "lock",
  },
  {
    group: "DevOps and security",
    name: "Environment separation",
    nameAr: "فصل البيئات",
    iconKey: "branch",
  },
  {
    group: "DevOps and security",
    name: "Edge functions",
    nameAr: "دوال على الحافة",
    iconKey: "cloud",
  },
];

/**
 * Writes the practice rows, one set per group, replacing whatever practice rows exist.
 * Safe to run again: the result is the same set in the same order.
 */
async function ensurePractices(): Promise<number> {
  const groups = await prisma.techGroup.findMany({ select: { id: true, titleEn: true } });
  if (!groups.length) return 0;

  // A row with no iconKey cannot be a mark, so anything flagged as a practice without a key
  // is a tool that belongs in the tag wall instead.
  await prisma.techItem.updateMany({
    where: { isOther: true, iconKey: null },
    data: { isOther: false },
  });

  await prisma.techItem.deleteMany({ where: { isOther: true } });

  let written = 0;
  for (const [index, practice] of practices.entries()) {
    const group = groups.find((row) => row.titleEn === practice.group);
    if (!group) continue;
    await prisma.techItem.create({
      data: {
        groupId: group.id,
        name: practice.name,
        nameAr: practice.nameAr,
        iconKey: practice.iconKey,
        isOther: true,
        sortOrder: 100 + index,
      },
    });
    written += 1;
  }
  return written;
}

async function main(): Promise<void> {
  const existing = await prisma.techGroup.count();
  if (existing > 0) {
    const added = await ensurePractices();
    console.log(`skipped: ${existing} groups already exist; practices written: ${added}`);
    return;
  }

  for (const [index, group] of groups.entries()) {
    await prisma.techGroup.create({
      data: {
        titleAr: group.titleAr,
        titleEn: group.titleEn,
        descriptionAr: group.descriptionAr,
        descriptionEn: group.descriptionEn,
        sortOrder: index,
        items: {
          create: group.items.map((item, itemIndex) => ({
            name: item.name,
            iconKey: item.iconKey ?? null,
            isOther: item.isOther ?? false,
            sortOrder: itemIndex,
          })),
        },
      },
    });
  }

  const added = await ensurePractices();
  console.log(`wrote ${groups.length} groups; practices written: ${added}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
