/**
 * Seeds the Project table from the content the site already ships, so the dashboard
 * starts from the same six products instead of an empty list.
 *
 * Run with: bun prisma/seed.ts   (needs DATABASE_URL in the environment)
 * The seed only creates rows. Projects that already exist are left untouched, so
 * rerunning it during a deploy never overwrites what an admin edited.
 */
import { PrismaClient } from "@prisma/client";

import { projects as projectRows } from "./seed-projects";
import { planSeed, type SeedProject } from "./seed-plan";
import { seedCopy as ar } from "./seed-copy-ar";
import { seedCopy as en } from "./seed-copy-en";

const prisma = new PrismaClient();

async function main() {
  let order = 0;
  const rows: SeedProject[] = [];

  for (const project of projectRows) {
    order += 1;
    const english = en[project.id];
    const arabic = ar[project.id];

    if (!english || !arabic) {
      throw new Error(`Missing dictionary copy for project ${project.id}`);
    }

    const data: Omit<SeedProject, "slug"> = {
      titleEn: english.title,
      titleAr: arabic.title,
      summaryEn: english.summary,
      summaryAr: arabic.summary,
      descriptionEn: english.description,
      descriptionAr: arabic.description,
      category: project.category,
      stack: [...project.stack],
      coverImage: project.image,
      demoUrl: project.demoUrl,
      featured: order <= 3,
      sortOrder: order,
      status: "PUBLISHED" as const,
    };

    rows.push({ slug: project.id, ...data });
  }

  const existing = await prisma.project.findMany({ select: { slug: true } });
  const plan = planSeed(
    rows,
    existing.map((row) => row.slug),
  );

  for (const row of plan.create) {
    await prisma.project.create({ data: row });
    console.log(`seeded ${row.slug}`);
  }

  for (const slug of plan.skipped) {
    console.log(`kept ${slug} as it is`);
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
