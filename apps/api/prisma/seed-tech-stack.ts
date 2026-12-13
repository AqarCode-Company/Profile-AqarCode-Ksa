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

async function main(): Promise<void> {
  const existing = await prisma.techGroup.count();
  if (existing > 0) {
    console.log(`skipped: ${existing} groups already exist`);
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

  console.log(`wrote ${groups.length} groups`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
