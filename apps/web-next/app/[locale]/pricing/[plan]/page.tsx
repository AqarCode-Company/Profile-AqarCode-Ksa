import { notFound } from "next/navigation";

import { PlanDetails } from "@/features/pricing/PlanDetails";
import { planIds, type PlanId } from "@/features/pricing/prices";
import { projectsMetadata } from "@/features/projects/metadata";
import { ProjectsShell } from "@/features/projects/ProjectsShell";
import { getDictionary, isLocale, locales } from "@/i18n";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => planIds.map((plan) => ({ locale, plan })));
}

type PlanPageProps = { params: Promise<{ locale: string; plan: string }> };

function isPlanId(value: string): value is PlanId {
  return (planIds as readonly string[]).includes(value);
}

export async function generateMetadata({ params }: PlanPageProps) {
  const { locale, plan } = await params;
  if (!isLocale(locale) || !isPlanId(plan)) notFound();
  const detail = getDictionary(locale).studio.pricing.plans[plan];
  return projectsMetadata(locale, `/pricing/${plan}`, detail.title, detail.body);
}

export default async function PlanPage({ params }: PlanPageProps) {
  const { locale, plan } = await params;
  if (!isLocale(locale) || !isPlanId(plan)) notFound();

  return (
    <ProjectsShell innerPath={`/pricing/${plan}`}>
      <PlanDetails plan={plan} />
    </ProjectsShell>
  );
}
