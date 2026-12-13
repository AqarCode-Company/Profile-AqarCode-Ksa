import { notFound } from "next/navigation";

import { HomePage } from "@/app/layouts/HomePage";
import { isLocale } from "@/i18n/locales";
import { listPublishedProjects } from "@/lib/published-projects";

export const dynamic = "force-dynamic";

export default async function LocaleHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const projects = await listPublishedProjects(locale).catch((error: unknown) => {
    console.error("Home showcase could not load projects", error);
    return null;
  });

  return <HomePage projects={projects} locale={locale} />;
}
