"use client";

import { Eye, Save, Upload } from "lucide-react";
import { useActionState } from "react";
import { contactPublishBlockers } from "@ms-realestate/contracts";

import {
  publishContactDetailsAction,
  saveContactDetailsAction,
  unpublishContactDetailsAction,
  type ContactDetailsFormState,
} from "@/app/actions/contact-details";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

const initial: ContactDetailsFormState = {};

export interface ContactDetailsRecord {
  readonly status: "DRAFT" | "PUBLISHED";
  readonly email: string;
  readonly phone: string;
  readonly phoneHref: string;
  readonly whatsappHref: string;
  readonly linkedinHref: string;
  readonly githubHref: string;
  readonly availabilityEn: string;
  readonly availabilityAr: string;
}

const labels: Record<string, string> = {
  availability_required: "سطر الرد بالعربي والإنجليزي",
  email_invalid: "إيميل صحيح",
  phone_invalid: "رقم تليفون بسبع أرقام على الأقل",
  phone_link_invalid: "لينك تليفون بيبدأ بـ tel:",
  whatsapp_link_invalid: "لينك واتساب كامل بـ https",
  linkedin_link_invalid: "لينك لينكدإن كامل بـ https",
  github_link_invalid: "لينك جيتهب كامل بـ https",
};

/** The rule's reasons in Arabic, so the disabled publish always says why. */
function blockersFor(record: ContactDetailsRecord): string[] {
  const blocker = contactPublishBlockers(record);
  return blocker ? [labels[blocker] ?? "البيانات ناقصة"] : [];
}

export function ContactDetailsForm({
  record,
  previewHref,
}: {
  record: ContactDetailsRecord;
  previewHref?: string | undefined;
}) {
  const [saveState, save] = useActionState(saveContactDetailsAction, initial);
  const [publishState, publish] = useActionState(publishContactDetailsAction, initial);
  const [unpublishState, unpublish] = useActionState(unpublishContactDetailsAction, initial);

  const blockers = blockersFor(record);
  const published = record.status === "PUBLISHED";
  const error = saveState.error ?? publishState.error ?? unpublishState.error;
  const notice = saveState.notice ?? publishState.notice ?? unpublishState.notice;

  return (
    <Card>
      <CardHeader
        title="بيانات التواصل"
        description={`${published ? "منشورة على الموقع" : "مسودة - الموقع شايف البيانات اللي في الكود"}${blockers.length ? ` · النشر محتاج: ${blockers.join("، ")}` : ""}`}
        action={
          previewHref ? (
            <a
              href={previewHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground underline-offset-4 hover:underline"
            >
              <Eye className="size-3.5" />
              معاينة صفحة التواصل
            </a>
          ) : null
        }
      />
      <form action={save} className="space-y-4 p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="الإيميل">
            <Input name="email" type="email" defaultValue={record.email} dir="ltr" />
          </Field>
          <Field label="التليفون زي ما بيظهر">
            <Input name="phone" defaultValue={record.phone} dir="ltr" />
          </Field>
          <Field label="لينك التليفون (tel:)">
            <Input name="phoneHref" defaultValue={record.phoneHref} dir="ltr" />
          </Field>
          <Field label="لينك واتساب">
            <Input name="whatsappHref" defaultValue={record.whatsappHref} dir="ltr" />
          </Field>
          <Field label="لينك لينكدإن">
            <Input name="linkedinHref" defaultValue={record.linkedinHref} dir="ltr" />
          </Field>
          <Field label="لينك جيتهب">
            <Input name="githubHref" defaultValue={record.githubHref} dir="ltr" />
          </Field>
          <Field label="سطر الرد - عربي">
            <Input name="availabilityAr" defaultValue={record.availabilityAr} dir="rtl" />
          </Field>
          <Field label="Response line - English">
            <Input name="availabilityEn" defaultValue={record.availabilityEn} dir="ltr" />
          </Field>
        </div>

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
