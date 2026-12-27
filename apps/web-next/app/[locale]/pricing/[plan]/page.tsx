import { notFound } from "next/navigation";

import { JsonLd } from "@/components/shared/JsonLd";

import { PlanDetails } from "@/features/pricing/PlanDetails";
import { defaultCurrency, isPlanId } from "@/features/pricing/prices";
import { projectsMetadata } from "@/features/projects/metadata";
import { ProjectsShell } from "@/features/projects/ProjectsShell";
import { getDictionary, isLocale } from "@/i18n";
import { getPlanContent } from "@/lib/plans-content";
import { serviceJsonLd } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

type PlanPageProps = { params: Promise<{ locale: string; plan: string }> };

export async function generateMetadata({ params }: PlanPageProps) {
  const { locale, plan } = await params;
  if (!isLocale(locale) || !isPlanId(plan)) notFound();
  const detail = getDictionary(locale).studio.pricing.plans[plan];
  const planContent = await getPlanContent(locale);
  return projectsMetadata(
    locale,
    `/pricing/${plan}`,
    planContent?.copy[plan].title ?? detail.title,
    detail.body,
  );
}

export default async function PlanPage({ params }: PlanPageProps) {
  const { locale, plan } = await params;
  if (!isLocale(locale) || !isPlanId(plan)) notFound();

  const detail = getDictionary(locale).studio.pricing.plans[plan];
  // The structured data takes its price from the same table the page renders.
  const planContent = await getPlanContent(locale);
  return (
    <ProjectsShell innerPath={`/pricing/${plan}`}>
      <JsonLd
        data={serviceJsonLd(locale, {
          id: plan,
          name: planContent?.copy[plan].title ?? detail.title,
          description: detail.body,
          price: planContent?.prices[defaultCurrency][plan] ?? null,
          currency: defaultCurrency,
        })}
      />
      <PlanDetails plan={plan} planContent={planContent} />
    </ProjectsShell>
  );
}
