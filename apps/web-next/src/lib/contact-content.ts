import { cache } from "react";

import type { ContactDetails } from "@/features/contact/content";
import { siteContactDetails } from "@/features/contact/content";
import type { Locale } from "@/i18n/locales";

import { contentSource, fetchContentJson } from "./content-source";
import { prisma } from "./prisma";
import { getContentPreview } from "./content-preview";

/**
 * The contact page reads published details from the dashboard and falls back to the identity in
 * code, exactly as the services and pricing screens do. An unreachable database is the same as no
 * record: the page shows what it shows today.
 */

export type ContactRow = {
  email: string;
  phone: string;
  phoneHref: string;
  whatsappHref: string;
  linkedinHref: string;
  githubHref: string;
  availabilityEn: string;
  availabilityAr: string;
};

const clean = (value: string | null | undefined): string => (value ?? "").trim();

/** One published record as the page shows it, or the code copy when a field is empty. */
export function toContactDetails(row: ContactRow | null, locale: Locale): ContactDetails {
  if (!row) return siteContactDetails;

  const availability = locale === "ar" ? clean(row.availabilityAr) : clean(row.availabilityEn);

  return {
    email: clean(row.email) || siteContactDetails.email,
    phone: clean(row.phone) || siteContactDetails.phone,
    phoneHref: clean(row.phoneHref) || siteContactDetails.phoneHref,
    whatsappHref: clean(row.whatsappHref) || siteContactDetails.whatsappHref,
    linkedinHref: clean(row.linkedinHref) || siteContactDetails.linkedinHref,
    githubHref: clean(row.githubHref) || siteContactDetails.githubHref,
    availability: availability || clean(row.availabilityEn) || null,
  };
}

export const publishedContactRow = cache(async (): Promise<ContactRow | null> => {
  if (contentSource() === "api") {
    try {
      // The API answers the same row, and null when it is not published, which is the rule
      // this read applies today.
      const body = await fetchContentJson<{ details: ContactRow | null }>("/contact-details");
      return body.details ?? null;
    } catch {
      // An unreachable API is the same as no published record: the page shows its own copy.
      return null;
    }
  }

  try {
    const row = await prisma.contactDetail.findUnique({ where: { id: "site" } });
    return row && row.status === "PUBLISHED" ? row : null;
  } catch {
    return null;
  }
});

export async function getContactDetails(locale: Locale): Promise<ContactDetails> {
  const preview = await getContentPreview();
  if (preview?.type === "CONTACT_DETAILS" && preview.id === "site") {
    try {
      const draft = await prisma.contactDetail.findUnique({ where: { id: "site" } });
      if (draft) return toContactDetails(draft, locale);
    } catch {
      // Keep the published page available if preview data cannot be read.
    }
  }
  return toContactDetails(await publishedContactRow(), locale);
}
