"use client";

import { Eye, Save, Upload } from "lucide-react";
import { useActionState } from "react";

import {
  publishServiceAction,
  saveServiceAction,
  unpublishServiceAction,
  type ServiceFormState,
} from "@/app/actions/services";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

const initial: ServiceFormState = {};

export interface ServiceRecord {
  readonly id: string;
  readonly status: "DRAFT" | "PUBLISHED";
  readonly titleEn: string;
  readonly titleAr: string;
  readonly descriptionEn: string;
  readonly descriptionAr: string;
  readonly audienceEn: string;
  readonly audienceAr: string;
  readonly processEn: string;
  readonly processAr: string;
  readonly deliverablesEn: string;
  readonly deliverablesAr: string;
  readonly sortOrder: number;
}

const empty: ServiceRecord = {
  id: "",
  status: "DRAFT",
  titleEn: "",
  titleAr: "",
  descriptionEn: "",
  descriptionAr: "",
  audienceEn: "",
  audienceAr: "",
  processEn: "",
  processAr: "",
  deliverablesEn: "",
  deliverablesAr: "",
  sortOrder: 0,
};

/** Which fields still stop this record from being published, said plainly. */
function publishBlockers(record: ServiceRecord): string[] {
  const pairs: readonly (readonly [string, string, string])[] = [
    ["العنوان", record.titleEn, record.titleAr],
    ["الوصف", record.descriptionEn, record.descriptionAr],
    ["لمين الخدمة", record.audienceEn, record.audienceAr],
    ["خطوات الشغل", record.processEn, record.processAr],
    ["اللي بتسلّمه", record.deliverablesEn, record.deliverablesAr],
  ];
  return pairs.filter(([, en, ar]) => !en.trim() || !ar.trim()).map(([label]) => label);
}

/**
 * One service: both languages side by side, a save that only ever writes a draft, and a
 * publish that the server refuses while a field is missing in either language.
 */
export function ServiceForm({
  record,
  previewHref,
}: {
  record?: ServiceRecord;
  previewHref?: string | undefined;
}) {
  const service = record ?? empty;
  const [saveState, save] = useActionState(saveServiceAction.bind(null, service.id), initial);
  const [publishState, publish] = useActionState(
    publishServiceAction.bind(null, service.id),
    initial,
  );
  const [unpublishState, unpublish] = useActionState(
    unpublishServiceAction.bind(null, service.id),
    initial,
  );

  const missing = publishBlockers(service);
  const published = service.status === "PUBLISHED";
  const error = saveState.error ?? publishState.error ?? unpublishState.error;

  return (
    <Card>
      <CardHeader
        title={service.titleAr || "خدمة جديدة"}
        description={`${published ? "منشورة على الموقع" : "مسودة - مش ظاهرة للزوار"}${
          missing.length ? ` · ناقص: ${missing.join("، ")}` : ""
        }`}
        action={
          previewHref ? (
            <a
              href={previewHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground underline-offset-4 hover:underline"
            >
              <Eye className="size-3.5" />
              معاينة الصفحة
            </a>
          ) : null
        }
      />
      <form action={save} className="space-y-4 p-4">
        <input type="hidden" name="sortOrder" value={String(service.sortOrder)} />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="العنوان - عربي">
            <Input name="titleAr" defaultValue={service.titleAr} dir="rtl" />
          </Field>
          <Field label="Title - English">
            <Input name="titleEn" defaultValue={service.titleEn} dir="ltr" />
          </Field>

          <Field label="الوصف - عربي">
            <Textarea
              name="descriptionAr"
              defaultValue={service.descriptionAr}
              dir="rtl"
              rows={3}
            />
          </Field>
          <Field label="Description - English">
            <Textarea
              name="descriptionEn"
              defaultValue={service.descriptionEn}
              dir="ltr"
              rows={3}
            />
          </Field>

          <Field label="لمين الخدمة - عربي">
            <Textarea name="audienceAr" defaultValue={service.audienceAr} dir="rtl" rows={2} />
          </Field>
          <Field label="Who it is for - English">
            <Textarea name="audienceEn" defaultValue={service.audienceEn} dir="ltr" rows={2} />
          </Field>

          <Field label="خطوات الشغل - عربي (سطر لكل خطوة)">
            <Textarea name="processAr" defaultValue={service.processAr} dir="rtl" rows={3} />
          </Field>
          <Field label="How it runs - English (one step per line)">
            <Textarea name="processEn" defaultValue={service.processEn} dir="ltr" rows={3} />
          </Field>

          <Field label="اللي بتسلّمه - عربي (سطر لكل بند)">
            <Textarea
              name="deliverablesAr"
              defaultValue={service.deliverablesAr}
              dir="rtl"
              rows={3}
            />
          </Field>
          <Field label="What you get - English (one per line)">
            <Textarea
              name="deliverablesEn"
              defaultValue={service.deliverablesEn}
              dir="ltr"
              rows={3}
            />
          </Field>
        </div>

        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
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
            disabled={missing.length > 0 || published}
          >
            {published ? "منشورة" : "نشر على الموقع"}
          </SubmitButton>
        </form>
        <form action={unpublish}>
          <SubmitButton variant="ghost" disabled={!published}>
            إلغاء النشر
          </SubmitButton>
        </form>
        {missing.length > 0 ? (
          <span className="text-xs text-muted-foreground">
            النشر محتاج اللغتين كاملين: {missing.join("، ")}.
          </span>
        ) : null}
      </div>
    </Card>
  );
}
