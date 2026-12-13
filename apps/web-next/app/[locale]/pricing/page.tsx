import { notFound, permanentRedirect } from "next/navigation";

import { isLocale } from "@/i18n";

type PricingRedirectProps = { params: Promise<{ locale: string }> };

/**
 * The plan list now lives on the home page. Old links keep working by landing on that
 * section, while every plan still has its own detail page at /pricing/[plan].
 */
export default async function PricingRedirect({ params }: PricingRedirectProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  permanentRedirect(`/${locale}#pricing`);
}
