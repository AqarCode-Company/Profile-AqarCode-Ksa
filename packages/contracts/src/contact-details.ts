/**
 * What the contact page may show, and what stops it going live.
 *
 * Shared by the API and the dashboard for the same reason the pricing rules are: the screen must
 * refuse exactly what the API refuses. These are the details a visitor uses to reach the studio, so
 * a record with a broken link is worse than no record at all - the site keeps its own copy until a
 * complete one is published.
 */

export const CONTACT_DETAILS_ID = "site" as const;

export type ContactDetailFields = {
  readonly email: string;
  readonly phone: string;
  readonly phoneHref: string;
  readonly whatsappHref: string;
  readonly linkedinHref: string;
  readonly githubHref: string;
  readonly availabilityEn: string;
  readonly availabilityAr: string;
};

const digits = (value: string): number => value.replace(/\D/g, "").length;

const isEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const isWebLink = (value: string): boolean => /^https:\/\/[^\s]+$/i.test(value);

/** What stops the contact details from being published, or null when nothing does. */
export function contactPublishBlockers(row: ContactDetailFields): string | null {
  if (!row.availabilityEn.trim() || !row.availabilityAr.trim()) return "availability_required";
  if (!isEmail(row.email.trim())) return "email_invalid";
  if (digits(row.phone) < 7) return "phone_invalid";
  if (!/^tel:\+?[0-9]{7,}$/.test(row.phoneHref.trim())) return "phone_link_invalid";
  if (!isWebLink(row.whatsappHref.trim())) return "whatsapp_link_invalid";
  if (!isWebLink(row.linkedinHref.trim())) return "linkedin_link_invalid";
  if (!isWebLink(row.githubHref.trim())) return "github_link_invalid";
  return null;
}
