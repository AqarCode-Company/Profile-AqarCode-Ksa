import { notFound } from "next/navigation";

import { HomePage } from "@/app/layouts/HomePage";
import { isLocale } from "@/i18n/locales";
import { loadTechStack } from "@/features/tech-stack/data";
import { getPlanContent } from "@/lib/plans-content";
import { listPublishedProjects } from "@/lib/published-projects";

export const dynamic = "force-dynamic";

export default async function LocaleHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const projects = await listPublishedProjects(locale).catch((error: unknown) => {
    console.error("Home showcase could not load projects", error);
    return null;
  });

  const stack = await loadTechStack(locale, projects ?? []);
  const planContent = await getPlanContent(locale);

  return <HomePage projects={projects} locale={locale} stack={stack} planContent={planContent} />;
}
