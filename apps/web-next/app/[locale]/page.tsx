import { notFound } from "next/navigation";

import { HomePage } from "@/app/layouts/HomePage";
import { isLocale } from "@/i18n/locales";

export default async function LocaleHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return <HomePage />;
}
