"use client";

import { siteConfig } from "@/app/config/site";

export interface ContactChannel {
  readonly key: "email" | "phone" | "linkedin" | "github";
  readonly value: string;
  readonly href: string;
}

export const contactChannels: readonly ContactChannel[] = [
  { key: "email", value: siteConfig.email, href: `mailto:${siteConfig.email}` },
  { key: "phone", value: siteConfig.phone, href: siteConfig.phoneHref },
  {
    key: "linkedin",
    value: "in/mostafasamirsaid",
    href: siteConfig.linkedinHref,
  },
  { key: "github", value: "Mostafa-SAID7", href: siteConfig.githubHref },
];

export const contactEmailHref = `mailto:${siteConfig.email}`;
export const contactPhoneHref = siteConfig.phoneHref;
