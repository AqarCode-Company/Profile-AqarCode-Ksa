/**
 * The content smoke test: the four steps a published record has to survive, against a real
 * database, with every step asserted.
 *
 * It runs only in CI, against a scratch schema the workflow creates and drops (see
 * `.github/workflows/ci-db.yml`), and it refuses to run anywhere else. That guard is deliberate:
 * this script writes rows, and the one thing it must never do is write them into production.
 *
 * Steps, each asserted:
 *   1. a draft exists and the public read does not return it
 *   2. publishing it is refused while a language is missing
 *   3. after publishing, the public read returns it with both languages
 *   4. after unpublishing and deleting, the public read is empty again
 */

import { PrismaClient } from "@prisma/client";

import { AuthService } from "../src/admin/auth.service";
import { ContentService } from "../src/content/content.service";

const url = process.env["DATABASE_URL"] ?? "";

/** Only a scratch schema: the workflow creates one per run and drops it afterwards. */
const SCRATCH = /[?&]schema=ci_[a-z0-9_]+/i;
if (!SCRATCH.test(url)) {
  console.error(
    "Refusing to run: DATABASE_URL must point at a scratch schema (schema=ci_...), never at production.",
  );
  process.exit(2);
}

const prisma = new PrismaClient();
const auth = new AuthService(prisma as never);
const content = new ContentService(prisma as never, auth);

let failures = 0;
function check(label: string, condition: boolean, detail = ""): void {
  if (condition) {
    console.log(`PASS ${label}${detail ? ` (${detail})` : ""}`);
    return;
  }
  failures += 1;
  console.log(`FAIL ${label}${detail ? ` (${detail})` : ""}`);
}

const SERVICE_ID = "business-websites";

async function main(): Promise<void> {
  const admin = await prisma.adminUser.create({
    data: {
      email: "smoke@ci.invalid",
      name: "CI smoke",
      passwordHash: "not-a-real-hash",
      role: "OWNER",
    },
  });

  // 1. A draft that is missing its Arabic copy.
  await content.saveDraft(admin, SERVICE_ID, {
    titleEn: "Business websites",
    titleAr: "",
    descriptionEn: "A fast bilingual site.",
    descriptionAr: "",
    audienceEn: "Owners who need to be found.",
    audienceAr: "",
    processEn: "Map.\nBuild.\nHand over.",
    processAr: "",
    deliverablesEn: "Design\nBuild\nHandover",
    deliverablesAr: "",
    sortOrder: 1,
  });

  const draftRow = await prisma.serviceCopy.findUnique({ where: { id: SERVICE_ID } });
  check("draft saved as DRAFT", draftRow?.status === "DRAFT", `status=${draftRow?.status}`);

  const publicAfterDraft = await content.listPublished();
  check(
    "draft is invisible to the public read",
    publicAfterDraft.every((row) => row.id !== SERVICE_ID),
    `published rows=${publicAfterDraft.length}`,
  );

  // 2. Publishing a half-translated record is refused.
  const refused = await content.publish(admin, SERVICE_ID);
  check(
    "publishing a half-translated record is refused",
    refused.ok === false && refused.error === "title_required",
    refused.ok ? "it published" : refused.error,
  );

  // 3. Complete it, publish, and read it back in both languages.
  await content.saveDraft(admin, SERVICE_ID, {
    titleEn: "Business websites",
    titleAr: "مواقع الأعمال",
    descriptionEn: "A fast bilingual site.",
    descriptionAr: "موقع سريع بلغتين.",
    audienceEn: "Owners who need to be found.",
    audienceAr: "أصحاب محتاجين عملاء يوصلوهم.",
    processEn: "Map.\nBuild.\nHand over.",
    processAr: "نرسم الخطة.\nنبني.\nنسلّم.",
    deliverablesEn: "Design\nBuild\nHandover",
    deliverablesAr: "تصميم\nتنفيذ\nتسليم",
    sortOrder: 1,
  });

  const published = await content.publish(admin, SERVICE_ID);
  check("publishing a complete record succeeds", published.ok === true);

  const publicAfterPublish = await content.listPublished();
  const row = publicAfterPublish.find((entry) => entry.id === SERVICE_ID);
  check("the published record is returned by the public read", row !== undefined);
  check("English copy is present", (row?.titleEn ?? "") === "Business websites");
  check("Arabic copy is present", (row?.titleAr ?? "") === "مواقع الأعمال");
  check("both locales are non-empty", Boolean(row?.titleEn.trim() && row?.titleAr.trim()));

  const audited = await prisma.auditLog.findFirst({
    where: { entityId: SERVICE_ID, action: "service.publish" },
  });
  check("the publish is audited", audited !== null, `actor=${audited?.adminUserId}`);

  // 4. Unpublish, delete, and confirm the public read is empty again.
  const unpublished = await content.unpublish(admin, SERVICE_ID);
  check("unpublishing succeeds", unpublished.ok === true);

  const publicAfterUnpublish = await content.listPublished();
  check(
    "the record is gone from the public read after unpublishing",
    publicAfterUnpublish.every((entry) => entry.id !== SERVICE_ID),
  );

  await prisma.serviceCopy.deleteMany({ where: { id: SERVICE_ID } });
  await prisma.auditLog.deleteMany({ where: { entityId: SERVICE_ID } });
  await prisma.adminUser.deleteMany({ where: { id: admin.id } });

  const leftovers = await prisma.serviceCopy.count();
  check("nothing is left behind", leftovers === 0, `rows=${leftovers}`);
}

try {
  await main();
} catch (error) {
  failures += 1;
  console.log(`FAIL smoke test threw: ${(error as Error).message}`);
} finally {
  await prisma.$disconnect();
}

if (failures > 0) {
  console.log(`\n${failures} assertion(s) failed`);
  process.exit(1);
}
console.log("\nall assertions passed");
