import { notFound } from "next/navigation";
import { isPlanId, planPublishBlockers, priceSnapshot } from "@ms-realestate/contracts";

import { planPrices } from "@/features/pricing/prices";
import { getCurrentAdmin } from "@/lib/admin-session";
import { prisma } from "@/lib/prisma";

import { PlanForm } from "./plan-form";

export const dynamic = "force-dynamic";

export default async function EditPlanPage({
  params,
}: {
  params: Promise<{ locale: string; plan: string }>;
}) {
  const { locale, plan } = await params;
  if (!isPlanId(plan)) notFound();

  const admin = await getCurrentAdmin();
  const row = await prisma.planCopy.findUnique({ where: { id: plan } });

  // A plan with no record yet is offered the prices in code as a starting point, so the first save
  // cannot quietly zero a price the site is already showing.
  const initial = {
    nameEn: row?.nameEn ?? "",
    nameAr: row?.nameAr ?? "",
    descriptionEn: row?.descriptionEn ?? "",
    descriptionAr: row?.descriptionAr ?? "",
    featuresEn: row?.featuresEn ?? "",
    featuresAr: row?.featuresAr ?? "",
    deliveryEn: row?.deliveryEn ?? "",
    deliveryAr: row?.deliveryAr ?? "",
    priceEgp: row?.priceEgp ?? planPrices.EGP[plan],
    priceSar: row?.priceSar ?? planPrices.SAR[plan],
    priceUsd: row?.priceUsd ?? planPrices.USD[plan],
    sortOrder: row?.sortOrder ?? 0,
  };

  const blocker = row && admin ? planPublishBlockers(row, admin.role) : "not_saved";
  const approved = row ? row.approvedPrices?.trim() === priceSnapshot(row) : false;

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        {initial.nameEn || plan}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {plan} · {row ? row.status.toLowerCase() : "no record yet"} ·{" "}
        {approved ? "prices approved by the owner" : "prices not approved"}
        {row ? ` · last updated ${row.updatedAt.toISOString().slice(0, 10)}` : ""}
      </p>

      <PlanForm
        locale={locale}
        plan={plan}
        initial={initial}
        status={row?.status ?? "DRAFT"}
        blocker={blocker}
        approved={approved}
      />
    </div>
  );
}
