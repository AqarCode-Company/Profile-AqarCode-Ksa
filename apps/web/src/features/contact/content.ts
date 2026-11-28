import { siteConfig } from "@/app/config/site";

export interface ContactChannel {
  readonly label: string;
  readonly value: string;
  readonly href: string;
}

export const contactChannels: readonly ContactChannel[] = [
  { label: "Email", value: siteConfig.email, href: `mailto:${siteConfig.email}` },
  { label: "Phone", value: siteConfig.phone, href: "tel:+201067358073" },
  {
    label: "LinkedIn",
    value: "in/mostafasamirsaid",
    href: "https://linkedin.com/in/mostafasamirsaid",
  },
  { label: "GitHub", value: "Mostafa-SAID7", href: "https://github.com/Mostafa-SAID7" },
];

export interface Engagement {
  readonly title: string;
  readonly note: string;
}

export const engagements: readonly Engagement[] = [
  {
    title: "Platform build",
    note: "Greenfield listing or brokerage product, architecture to launch.",
  },
  {
    title: "Rescue & scale",
    note: "Slow search, tangled tenancy, brittle deploys — triaged and rebuilt.",
  },
  {
    title: "Fractional lead",
    note: "Part-time senior ownership across backend and frontend delivery.",
  },
];

export const contactEmailHref = `mailto:${siteConfig.email}`;
export const contactPhoneHref = "tel:+201067358073";
