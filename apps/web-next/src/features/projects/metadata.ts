import type { Metadata } from "next";

import { DEFAULT_LOCALE, localeTags, locales, type Locale } from "@/i18n";

import { localizedProjectPath } from "./paths";

export function projectsMetadata(
  locale: Locale,
  path: string,
  title: string,
  description: string,
  image?: string,
): Metadata {
  return {
    title: `${title} | AqarCode`,
    description,
    alternates: {
      canonical: localizedProjectPath(locale, path),
      languages: {
        ...Object.fromEntries(
          locales.map((candidate) => [candidate, localizedProjectPath(candidate, path)]),
        ),
        "x-default": localizedProjectPath(DEFAULT_LOCALE, path),
      },
    },
    openGraph: {
      title,
      description,
      url: localizedProjectPath(locale, path),
      ...(image ? { images: [{ url: image, alt: title }] } : {}),
      locale: localeTags[locale],
      alternateLocale: locales
        .filter((candidate) => candidate !== locale)
        .map((candidate) => localeTags[candidate]),
    },
    ...(image
      ? { twitter: { card: "summary_large_image" as const, title, description, images: [image] } }
      : {}),
  };
}
