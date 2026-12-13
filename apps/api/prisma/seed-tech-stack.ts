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
 * The guarantees the work rests on, drawn from what the sixteen projects actually do. They
 * are items with isOther true, so they render as marks rather than tags, and each iconKey
 * is one the section's map resolves.
 */
const practices: readonly { readonly name: string; readonly iconKey: string }[] = [
  { name: "Arabic-first RTL", iconKey: "languages" },
  { name: "Roles and permissions", iconKey: "shield" },
  { name: "Schema migrations", iconKey: "git" },
  { name: "Search and filters", iconKey: "search" },
  { name: "Real-time updates", iconKey: "workflow" },
  { name: "Admin dashboards", iconKey: "dashboard" },
  { name: "Safe deployment", iconKey: "deploy" },
];

/** Adds any missing practice row to the group that carries them; safe to run again. */
async function ensurePractices(): Promise<number> {
  const group =
    (await prisma.techGroup.findFirst({ where: { titleEn: "DevOps and security" } })) ??
    (await prisma.techGroup.findFirst({ orderBy: { sortOrder: "desc" } }));
  if (!group) return 0;

  // A row with no iconKey cannot be a mark, so anything flagged as a practice without a
  // key is a tool that belongs in the tag wall instead.
  await prisma.techItem.updateMany({
    where: { isOther: true, iconKey: null },
    data: { isOther: false },
  });

  const existing = await prisma.techItem.findMany({
    where: { groupId: group.id, isOther: true },
    select: { name: true },
  });
  const have = new Set(existing.map((item) => item.name));

  let written = 0;
  for (const [index, practice] of practices.entries()) {
    if (have.has(practice.name)) continue;
    await prisma.techItem.create({
      data: {
        groupId: group.id,
        name: practice.name,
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
