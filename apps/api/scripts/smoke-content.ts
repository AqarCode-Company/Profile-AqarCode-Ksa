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
 *
 * The pricing table is then put through the same four steps plus the one that only exists there:
 * a price the owner has not approved never reaches the public read, whether it arrives by a
 * publish attempt or by an edit to a record that is already published.
 */

import { PrismaClient } from "@prisma/client";
import type { AdminUser } from "@prisma/client";

import { AuthService } from "../src/admin/auth.service";
import { ContentService } from "../src/content/content.service";
import { PlansService } from "../src/content/plans.service";
import { ContactDetailsService } from "../src/content/contact-details.service";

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
const plans = new PlansService(prisma as never, auth);
const contact = new ContactDetailsService(prisma as never, auth);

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

  const leftovers = await prisma.serviceCopy.count();
  check("nothing is left behind", leftovers === 0, `rows=${leftovers}`);

  await plansPath(admin);
  await contactPath(admin);

  await prisma.adminUser.deleteMany({ where: { id: admin.id } });
}

const PLAN_ID = "starter";

/**
 * The pricing table's own steps. The last two are the point of the whole gate: an editor may
 * edit copy while the approved prices stand, and a price change takes the record off the site
 * in the same save, so an unapproved figure cannot render even for a moment.
 */
async function plansPath(owner: AdminUser): Promise<void> {
  const editor = await prisma.adminUser.create({
    data: {
      email: "editor@ci.invalid",
      name: "CI editor",
      passwordHash: "not-a-real-hash",
      role: "EDITOR",
    },
  });

  const draft = {
    nameEn: "Starter",
    nameAr: "البداية",
    descriptionEn: "One focused release.",
    descriptionAr: "إصدار واحد مركّز.",
    featuresEn: "Design\nBuild",
    featuresAr: "تصميم\nتنفيذ",
    deliveryEn: "5-7",
    deliveryAr: "٥-٧",
    priceEgp: 10000,
    priceSar: 3500,
    priceUsd: 500,
    sortOrder: 1,
  };

  // 1. A draft with prices, which the public read does not return.
  const savedDraft = await plans.saveDraft(editor, PLAN_ID, draft);
  check("plan draft saved", savedDraft.ok === true);

  const draftRow = await prisma.planCopy.findUnique({ where: { id: PLAN_ID } });
  check("plan draft is DRAFT", draftRow?.status === "DRAFT", `status=${draftRow?.status}`);

  const publicAfterDraft = await plans.listPublished();
  check(
    "the plan draft is invisible to the public read",
    publicAfterDraft.every((row) => row.id !== PLAN_ID),
    `published rows=${publicAfterDraft.length}`,
  );

  // 2. An editor cannot publish a price the owner has not approved.
  const refused = await plans.publish(editor, PLAN_ID);
  check(
    "an editor cannot publish a price the owner has not approved",
    refused.ok === false && refused.error === "owner_approval_required",
    refused.ok ? "it published" : refused.error,
  );

  // 3. The owner publishes, which is what records the approval.
  const published = await plans.publish(owner, PLAN_ID);
  check("the owner publishes the plan", published.ok === true);

  const approvedRow = await prisma.planCopy.findUnique({ where: { id: PLAN_ID } });
  check(
    "the approval records the exact prices",
    approvedRow?.approvedPrices === "10000,3500,500",
    `approved=${approvedRow?.approvedPrices}`,
  );

  const publicAfterPublish = await plans.listPublished();
  const planRow = publicAfterPublish.find((row) => row.id === PLAN_ID);
  check("the published plan is returned by the public read", planRow !== undefined);
  check(
    "the plan carries both languages",
    Boolean(planRow?.nameEn.trim() && planRow?.nameAr.trim()),
  );
  check(
    "the plan carries all three prices",
    planRow?.priceEgp === 10000 && planRow?.priceSar === 3500 && planRow?.priceUsd === 500,
  );

  // 4. An editor may still publish copy edits while the prices stand.
  await plans.saveDraft(editor, PLAN_ID, {
    ...draft,
    descriptionEn: "One focused release, reworded.",
  });
  const afterCopyEdit = await prisma.planCopy.findUnique({ where: { id: PLAN_ID } });
  check(
    "a copy edit leaves the record published",
    afterCopyEdit?.status === "PUBLISHED",
    `status=${afterCopyEdit?.status}`,
  );

  // 5. An editor changing a price takes the record off the site in the same save.
  await plans.saveDraft(editor, PLAN_ID, { ...draft, priceEgp: 12000 });
  const withdrawn = await prisma.planCopy.findUnique({ where: { id: PLAN_ID } });
  check(
    "an editor's price change takes the plan out of published",
    withdrawn?.status === "DRAFT",
    `status=${withdrawn?.status}`,
  );

  const publicAfterWithdraw = await plans.listPublished();
  check(
    "the unapproved price is not on the site",
    publicAfterWithdraw.every((row) => row.id !== PLAN_ID),
  );

  // 6. Delete, and confirm nothing is left behind.
  const deleted = await prisma.planCopy.deleteMany({ where: { id: PLAN_ID } });
  check("the plan row is deleted", deleted.count === 1);

  await prisma.auditLog.deleteMany({ where: { entityId: PLAN_ID } });
  await prisma.adminUser.deleteMany({ where: { id: editor.id } });

  const leftovers = await prisma.planCopy.count();
  check("no plan rows are left behind", leftovers === 0, `rows=${leftovers}`);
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

/**
 * The contact details: one row, and the same four steps as the other content, with the extra that a
 * published record whose channel breaks on a later save comes off the site in the same save.
 */
async function contactPath(owner: AdminUser): Promise<void> {
  const complete = {
    email: "m.ssaid356@gmail.com",
    phone: "+20 10 2629 6173",
    phoneHref: "tel:+201026296173",
    whatsappHref: "https://wa.me/201026296173",
    linkedinHref: "https://linkedin.com/in/mostafasamirsaid",
    githubHref: "https://github.com/Mostafa-SAID7",
    availabilityEn: "Replies within one working day.",
    availabilityAr: "برد خلال يوم عمل.",
  };

  // 1. A draft missing its Arabic line, which the public read does not return.
  const saved = await contact.saveDraft(owner, { ...complete, availabilityAr: "" });
  check("contact draft saved", saved.ok === true);
  check(
    "the public contact read is empty while the record is a draft",
    (await contact.published()) === null,
  );

  // 2. Publishing an incomplete record is refused.
  const refused = await contact.publish(owner);
  check(
    "publishing the contact details without both languages is refused",
    refused.ok === false && refused.error === "availability_required",
    refused.ok ? "it published" : refused.error,
  );

  // 3. Complete it and publish.
  await contact.saveDraft(owner, complete);
  const published = await contact.publish(owner);
  check("publishing complete contact details succeeds", published.ok === true);

  const live = await contact.published();
  check("the published contact details are returned by the public read", live !== null);
  check(
    "both languages are present",
    Boolean(live?.availabilityEn.trim() && live?.availabilityAr.trim()),
  );
  check(
    "the email and phone survived the round trip",
    live?.email === complete.email && live?.phone === complete.phone,
  );

  const audited = await prisma.auditLog.findFirst({
    where: { entityId: "site", action: "contact.publish" },
  });
  check("the publish is audited", audited !== null, `actor=${audited?.adminUserId}`);

  // 4. A later save that breaks a channel takes the record off the site in the same save.
  await contact.saveDraft(owner, { ...complete, email: "not-an-email" });
  const withdrawn = await prisma.contactDetail.findUnique({ where: { id: "site" } });
  check(
    "a broken channel takes the contact details out of published",
    withdrawn?.status === "DRAFT",
    `status=${withdrawn?.status}`,
  );
  check("the site falls back while the record is a draft", (await contact.published()) === null);

  // 5. Unpublish, delete, nothing left behind.
  await contact.saveDraft(owner, complete);
  const republished = await contact.publish(owner);
  check("publishing again after the fix succeeds", republished.ok === true);
  const unpublished = await contact.unpublish(owner);
  check("unpublishing the contact details succeeds", unpublished.ok === true);
  check("the public read is empty after unpublishing", (await contact.published()) === null);

  await prisma.contactDetail.deleteMany({ where: { id: "site" } });
  await prisma.auditLog.deleteMany({ where: { entityId: "site" } });
  const leftovers = await prisma.contactDetail.count();
  check("no contact rows are left behind", leftovers === 0, `rows=${leftovers}`);
}
