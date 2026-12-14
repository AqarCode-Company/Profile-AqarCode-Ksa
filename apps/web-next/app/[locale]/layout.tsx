import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { siteConfig } from "@/app/config/site";
import { JsonLd } from "@/components/shared/JsonLd";
import { themeInitScript } from "@/app/config/theme";
import { getDictionary } from "@/i18n";
import { organizationJsonLd, websiteJsonLd } from "@/lib/structured-data";
import { I18nProvider } from "@/i18n/context";
import {
  DEFAULT_LOCALE,
  direction,
  isLocale,
  localeTags,
  locales,
  type Locale,
} from "@/i18n/locales";

import "@/styles/app.css";

/** Only the two supported locales exist; anything else is a 404, as before. */
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

type LocaleParams = { params: Promise<{ locale: string }> };

function resolveLocale(raw: string): Locale {
  return isLocale(raw) ? raw : DEFAULT_LOCALE;
}

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);
  const copy = getDictionary(locale).meta;
  const alternate = locales.find((candidate) => candidate !== locale) ?? DEFAULT_LOCALE;

  return {
    metadataBase: new URL(siteConfig.url),
    title: copy.title,
    description: copy.description,
    authors: [{ name: copy.author }],
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ...Object.fromEntries(locales.map((candidate) => [candidate, `/${candidate}`])),
        "x-default": `/${DEFAULT_LOCALE}`,
      },
    },
    openGraph: {
      type: "website",
      locale: localeTags[locale],
      alternateLocale: [localeTags[alternate]],
      title: copy.title,
      description: copy.description,
      url: `/${locale}`,
      siteName: siteConfig.name,
      images: [
        {
          url: siteConfig.ogImage,
          width: 1200,
          height: 630,
          alt: copy.ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: [siteConfig.ogImage],
    },
    icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }] },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleParams & { children: ReactNode }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();

  return (
    <html lang={raw} dir={direction(raw)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <JsonLd data={[organizationJsonLd(raw), websiteJsonLd(raw)]} />
        <I18nProvider locale={raw}>{children}</I18nProvider>
      </body>
    </html>
  );
}
