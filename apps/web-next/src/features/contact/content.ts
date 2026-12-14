import { siteConfig } from "@/app/config/site";

export interface ContactChannel {
  readonly key: "email" | "phone" | "linkedin" | "github";
  readonly value: string;
  readonly href: string;
}

/** The details the contact page shows, whichever source they came from. */
export interface ContactDetails {
  readonly email: string;
  readonly phone: string;
  readonly phoneHref: string;
  readonly whatsappHref: string;
  readonly linkedinHref: string;
  readonly githubHref: string;
  readonly availability: string | null;
}

/** What the page has always shown: the identity in code. */
export const siteContactDetails: ContactDetails = {
  email: siteConfig.email,
  phone: siteConfig.phone,
  phoneHref: siteConfig.phoneHref,
  whatsappHref: siteConfig.whatsappHref,
  linkedinHref: siteConfig.linkedinHref,
  githubHref: siteConfig.githubHref,
  availability: null,
};

const handle = (href: string): string => href.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");

export function channelsFrom(details: ContactDetails): readonly ContactChannel[] {
  return [
    { key: "email", value: details.email, href: `mailto:${details.email}` },
    { key: "phone", value: details.phone, href: details.phoneHref },
    { key: "linkedin", value: handle(details.linkedinHref), href: details.linkedinHref },
    { key: "github", value: handle(details.githubHref), href: details.githubHref },
  ];
}

export const contactChannels: readonly ContactChannel[] = channelsFrom(siteContactDetails);
export const contactEmailHref = `mailto:${siteConfig.email}`;
export const contactPhoneHref = siteConfig.phoneHref;
