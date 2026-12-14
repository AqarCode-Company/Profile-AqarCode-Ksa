"use client";

import { Eye, Save, Upload } from "lucide-react";
import { useActionState } from "react";
import { planPublishBlockers, priceSnapshot, type AdminRole } from "@ms-realestate/contracts";

import {
  publishPlanAction,
  savePlanAction,
  unpublishPlanAction,
  type PlanFormState,
} from "@/app/actions/plans";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

const initial: PlanFormState = {};

export interface PlanRecord {
  readonly id: string;
  readonly status: "DRAFT" | "PUBLISHED";
  readonly nameEn: string;
  readonly nameAr: string;
  readonly descriptionEn: string;
  readonly descriptionAr: string;
  readonly featuresEn: string;
  readonly featuresAr: string;
  readonly deliveryEn: string;
  readonly deliveryAr: string;
  readonly priceEgp: number;
  readonly priceSar: number;
  readonly priceUsd: number;
  readonly approvedPrices: string | null;
  readonly sortOrder: number;
}

const empty: PlanRecord = {
  id: "",
  status: "DRAFT",
  nameEn: "",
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
};

/** The rule's own reasons, said plainly in Arabic, so the button is never disabled silently. */
function blockersFor(record: PlanRecord, role: AdminRole): string[] {
  const blocker = planPublishBlockers({ ...record, approvedPrices: record.approvedPrices }, role);
  if (!blocker) return [];
  const labels: Record<string, string> = {
    name_required: "اسم الخطة بالعربي والإنجليزي",
    description_required: "وصف الخطة بالعربي والإنجليزي",
    features_required: "قائمة اللي بتشمله الخطة بالعربي والإنجليزي",
    price_required: "الأسعار التلاتة لازم تكون أكبر من صفر",
    owner_approval_required: "الأسعار دي مش معتمدة من المالك",
  };
  return [labels[blocker] ?? "البيانات ناقصة"];
}

/**
 * One plan: both languages, the three market prices, a save that only ever writes a draft, and a
 * publish the API refuses when the shared rule says so.
 */
export function PlanForm({
  record,
  role,
  previewHref,
}: {
  record: PlanRecord;
  role: AdminRole;
  previewHref?: string | undefined;
}) {
  const plan = record.id ? record : empty;
  const [saveState, save] = useActionState(savePlanAction.bind(null, record.id), initial);
  const [publishState, publish] = useActionState(publishPlanAction.bind(null, record.id), initial);
  const [unpublishState, unpublish] = useActionState(
    unpublishPlanAction.bind(null, record.id),
    initial,
  );

  const blockers = blockersFor(plan, role);
  const published = plan.status === "PUBLISHED";
  const approved = plan.approvedPrices?.trim() === priceSnapshot(plan);
  const error = saveState.error ?? publishState.error ?? unpublishState.error;
  const notice = saveState.notice ?? publishState.notice ?? unpublishState.notice;

  return (
    <Card>
      <CardHeader
        title={plan.nameAr || plan.nameEn || plan.id}
        description={`${published ? "منشورة على الموقع" : "مسودة - مش ظاهرة للزوار"} · ${
          approved ? "الأسعار معتمدة من المالك" : "الأسعار مش معتمدة"
        }${blockers.length ? ` · النشر محتاج: ${blockers.join("، ")}` : ""}`}
        action={
          previewHref ? (
            <a
              href={previewHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground underline-offset-4 hover:underline"
            >
              <Eye className="size-3.5" />
              معاينة الخطة
            </a>
          ) : null
        }
      />
      <form action={save} className="space-y-4 p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="اسم الخطة - عربي">
            <Input name="nameAr" defaultValue={plan.nameAr} dir="rtl" />
          </Field>
          <Field label="Plan name - English">
            <Input name="nameEn" defaultValue={plan.nameEn} dir="ltr" />
          </Field>
          <Field label="الوصف - عربي">
            <Textarea name="descriptionAr" defaultValue={plan.descriptionAr} dir="rtl" rows={3} />
          </Field>
          <Field label="Description - English">
            <Textarea name="descriptionEn" defaultValue={plan.descriptionEn} dir="ltr" rows={3} />
          </Field>
          <Field label="اللي بتشمله الخطة - عربي (بند في كل سطر)">
            <Textarea name="featuresAr" defaultValue={plan.featuresAr} dir="rtl" rows={5} />
          </Field>
          <Field label="What it includes - English (one per line)">
            <Textarea name="featuresEn" defaultValue={plan.featuresEn} dir="ltr" rows={5} />
          </Field>
          <Field label="مدة التسليم - عربي">
            <Input name="deliveryAr" defaultValue={plan.deliveryAr} dir="rtl" />
          </Field>
          <Field label="Delivery - English">
            <Input name="deliveryEn" defaultValue={plan.deliveryEn} dir="ltr" />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="السعر - جنيه">
            <Input name="priceEgp" type="number" min={0} defaultValue={plan.priceEgp} dir="ltr" />
          </Field>
          <Field label="السعر - ريال">
            <Input name="priceSar" type="number" min={0} defaultValue={plan.priceSar} dir="ltr" />
          </Field>
          <Field label="السعر - دولار">
            <Input name="priceUsd" type="number" min={0} defaultValue={plan.priceUsd} dir="ltr" />
          </Field>
          <Field label="الترتيب">
            <Input name="sortOrder" type="number" defaultValue={plan.sortOrder} dir="ltr" />
          </Field>
        </div>
        <p className="text-xs text-muted-foreground">
          الأسعار بتتحدد لكل سوق لوحده، مش محوّلة. تغيير سعر على خطة منشورة بيشيلها من الموقع لحد ما
          المالك ينشرها تاني.
        </p>

        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        {notice && !error ? (
          <p role="status" className="text-sm text-accent">
            {notice}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <SubmitButton icon={<Save className="size-4" />}>حفظ كمسودة</SubmitButton>
          <span className="text-xs text-muted-foreground">
            الحفظ بيكتب مسودة بس. النشر خطوة تانية.
          </span>
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-2 border-t border-border p-4">
        <form action={publish}>
          <SubmitButton
            icon={<Upload className="size-4" />}
            disabled={blockers.length > 0 || published}
          >
            {published ? "منشورة" : "نشر على الموقع"}
          </SubmitButton>
        </form>
        <form action={unpublish}>
          <SubmitButton variant="ghost" disabled={!published}>
            إلغاء النشر
          </SubmitButton>
        </form>
        {blockers.length > 0 ? (
          <span className="text-xs text-muted-foreground">النشر محتاج: {blockers.join("، ")}.</span>
        ) : null}
      </div>
    </Card>
  );
}
