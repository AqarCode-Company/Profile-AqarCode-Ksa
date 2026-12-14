import type { Metadata } from "next";
import { PLAN_IDS } from "@ms-realestate/contracts";

import { PlanForm, type PlanRecord } from "@/components/plans/plan-form";
import { PageHeader } from "@/components/ui/page-header";
import { apiFetch, sessionToken } from "@/lib/api";
import { requireAdmin } from "@/lib/session";
import { createContentPreviewHref } from "@/lib/content-preview";

export const metadata: Metadata = { title: "الخطط" };
export const dynamic = "force-dynamic";

/** Where a plan's preview opens: the site's own plan page. */
function previewHref(id: string): string {
  const base = (process.env["SITE_BASE_URL"] ?? "http://127.0.0.1:3001").replace(/\/+$/, "");
  return `${base}/ar/pricing/${id}`;
}

const label: Record<string, string> = {
  starter: "Starter",
  mid: "Mid",
  expanded: "Expanded",
  custom: "Custom",
};

export default async function PlansPage() {
  const admin = await requireAdmin();
  const token = await sessionToken();
  const result = await apiFetch<{ ok: boolean; plans: readonly PlanRecord[] }>("/admin/plans", {
    token,
  });
  const byId = new Map((result.data?.plans ?? []).map((plan) => [plan.id, plan]));

  return (
    <div className="space-y-6">
      <PageHeader
        title="الخطط"
        description="جدول الأسعار. أي خطة مش منشورة، الموقع بيرسمها من الأسعار والكلام اللي في الكود، فالموقع مش معتمد على الشاشة دي."
      />

      {result.failure === "unreachable" ? (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          تعذّر الوصول إلى الـAPI، فالخطط مش محدّثة.
        </p>
      ) : null}

      <div className="grid gap-4">
        {(
          await Promise.all(
            PLAN_IDS.map(async (id) => ({
              id,
              previewHref: await createContentPreviewHref("PLAN", id),
            })),
          )
        ).map(({ id, previewHref }) => {
          const record = byId.get(id);
          return (
            <PlanForm
              key={id}
              role={admin.role}
              previewHref={previewHref ?? undefined}
              record={
                record ?? {
                  id,
                  status: "DRAFT",
                  nameEn: label[id] ?? id,
                  nameAr: "",
                  descriptionEn: "",
                  descriptionAr: "",
                  featuresEn: "",
                  featuresAr: "",
                  deliveryEn: "",
                  deliveryAr: "",
                  priceEgp: 0,
                  priceSar: 0,
                  priceUsd: 0,
                  approvedPrices: null,
                  sortOrder: 0,
                }
              }
            />
          );
        })}
      </div>
    </div>
  );
}
