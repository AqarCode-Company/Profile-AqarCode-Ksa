import { notFound } from "next/navigation";

import { JsonLd } from "@/components/shared/JsonLd";

import { PlanDetails } from "@/features/pricing/PlanDetails";
import { defaultCurrency, planIds, type PlanId } from "@/features/pricing/prices";
import { projectsMetadata } from "@/features/projects/metadata";
import { ProjectsShell } from "@/features/projects/ProjectsShell";
import { getDictionary, isLocale, locales } from "@/i18n";
import { getPlanContent } from "@/lib/plans-content";
import { serviceJsonLd } from "@/lib/structured-data";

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

  const detail = getDictionary(locale).studio.pricing.plans[plan];
  // The structured data takes its price from the same table the page renders.
  const planContent = await getPlanContent(locale);

  return (
    <ProjectsShell innerPath={`/pricing/${plan}`}>
      <JsonLd
        data={serviceJsonLd(locale, {
          id: plan,
          name: planContent.copy[plan]?.title ?? detail.title,
          description: planContent.copy[plan]?.body ?? detail.body,
          price: planContent.prices[defaultCurrency][plan],
          currency: defaultCurrency,
          from: plan === "custom",
        })}
      />
      <PlanDetails plan={plan} planContent={planContent} />
    </ProjectsShell>
  );
}
