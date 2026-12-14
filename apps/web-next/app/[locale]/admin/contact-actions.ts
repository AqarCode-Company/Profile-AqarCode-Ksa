"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { CONTACT_DETAILS_ID, contactPublishBlockers } from "@ms-realestate/contracts";

import { getCurrentAdmin } from "@/lib/admin-session";
import { can } from "@ms-realestate/contracts";
import { prisma } from "@/lib/prisma";

/**
 * The dashboard side of the contact details. Every rule comes from packages/contracts, the same
 * module the API enforces, and each publish writes its audit row inside the transaction that flips
 * the status.
 */

export interface ContactFormState {
  error?: string;
  notice?: string;
}

const LIMITS = { email: 120, phone: 40, href: 300, availability: 200 } as const;

const text = (formData: FormData, key: string, limit: number): string =>
  String(formData.get(key) ?? "")
    .trim()
    .slice(0, limit);

function explain(blocker: string): string {
  switch (blocker) {
    case "availability_required":
      return "Both languages need a response line.";
    case "email_invalid":
      return "That email address does not look like one.";
    case "phone_invalid":
      return "The phone number needs at least seven digits.";
    case "phone_link_invalid":
      return "The phone link must start with tel: and hold the number.";
    case "whatsapp_link_invalid":
      return "The WhatsApp link must be a full https address.";
    case "linkedin_link_invalid":
      return "The LinkedIn link must be a full https address.";
    case "github_link_invalid":
      return "The GitHub link must be a full https address.";
    default:
      return "These details cannot be published yet.";
  }
}

async function editor(locale: string) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect(`/${locale}/admin/login`);
  return can(admin.role, "content:update") ? admin : null;
}

function refresh(locale: string): void {
  revalidatePath(`/${locale}/admin/contact-details`);
  revalidatePath(`/${locale}/contact`);
}

export async function saveContactDetails(
  locale: string,
  _previous: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const admin = await editor(locale);
  if (!admin) return { error: "Your role cannot change the contact details." };

  const value = {
    email: text(formData, "email", LIMITS.email),
    phone: text(formData, "phone", LIMITS.phone),
    phoneHref: text(formData, "phoneHref", LIMITS.href),
    whatsappHref: text(formData, "whatsappHref", LIMITS.href),
    linkedinHref: text(formData, "linkedinHref", LIMITS.href),
    githubHref: text(formData, "githubHref", LIMITS.href),
    availabilityEn: text(formData, "availabilityEn", LIMITS.availability),
    availabilityAr: text(formData, "availabilityAr", LIMITS.availability),
  };

  const withdrawn = await prisma.$transaction(async (tx) => {
    const saved = await tx.contactDetail.upsert({
      where: { id: CONTACT_DETAILS_ID },
      create: { id: CONTACT_DETAILS_ID, ...value },
      update: value,
    });

    const blocker = saved.status === "PUBLISHED" ? contactPublishBlockers(saved) : null;
    const row = blocker
      ? await tx.contactDetail.update({
          where: { id: CONTACT_DETAILS_ID },
          data: { status: "DRAFT", publishedAt: null },
        })
      : saved;

    await tx.auditLog.create({
      data: {
        adminUser: { connect: { id: admin.id } },
        action: blocker ? "contact.withdraw" : "contact.draft",
        entity: "ContactDetail",
        entityId: CONTACT_DETAILS_ID,
        detail: blocker ? { reason: blocker } : { status: row.status },
      } satisfies Prisma.AuditLogCreateInput,
    });

    return blocker;
  });

  refresh(locale);
  return {
    notice: withdrawn
      ? `Saved as a draft. It came off the site because ${explain(withdrawn).toLowerCase()}`
      : "Draft saved.",
  };
}

export async function publishContactDetails(
  locale: string,
  _previous: ContactFormState,
  _formData: FormData,
): Promise<ContactFormState> {
  const admin = await editor(locale);
  if (!admin) return { error: "Your role cannot publish the contact details." };

  const existing = await prisma.contactDetail.findUnique({ where: { id: CONTACT_DETAILS_ID } });
  if (!existing) return { error: "Save the details once before publishing them." };

  const blocker = contactPublishBlockers(existing);
  if (blocker) return { error: explain(blocker) };

  await prisma.$transaction(async (tx) => {
    await tx.contactDetail.update({
      where: { id: CONTACT_DETAILS_ID },
      data: { status: "PUBLISHED", publishedAt: new Date() },
    });
    await tx.auditLog.create({
      data: {
        adminUser: { connect: { id: admin.id } },
        action: "contact.publish",
        entity: "ContactDetail",
        entityId: CONTACT_DETAILS_ID,
        detail: { email: existing.email, phone: existing.phone },
      },
    });
  });

  refresh(locale);
  return { notice: "Published. The contact page now reads these details." };
}

export async function unpublishContactDetails(
  locale: string,
  _previous: ContactFormState,
  _formData: FormData,
): Promise<ContactFormState> {
  const admin = await editor(locale);
  if (!admin) return { error: "Your role cannot unpublish the contact details." };

  const existing = await prisma.contactDetail.findUnique({ where: { id: CONTACT_DETAILS_ID } });
  if (!existing) return { error: "There is no record to unpublish." };

  await prisma.$transaction(async (tx) => {
    await tx.contactDetail.update({
      where: { id: CONTACT_DETAILS_ID },
      data: { status: "DRAFT", publishedAt: null },
    });
    await tx.auditLog.create({
      data: {
        adminUser: { connect: { id: admin.id } },
        action: "contact.unpublish",
        entity: "ContactDetail",
        entityId: CONTACT_DETAILS_ID,
        detail: { previousPublishedAt: existing.publishedAt?.toISOString() ?? null },
      },
    });
  });

  refresh(locale);
  return { notice: "Unpublished. The page falls back to the details in code." };
}
