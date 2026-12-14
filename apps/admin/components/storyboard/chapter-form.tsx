"use client";

import type { AdminStoryChapter } from "@ms-realestate/contracts";
import { Save, Trash2 } from "lucide-react";
import { useActionState } from "react";

import {
  createChapterAction,
  deleteChapterAction,
  updateChapterAction,
  type ChapterFormState,
} from "@/app/actions/storyboard";
import { Card, CardHeader } from "@/components/ui/card";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Field, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

const initialState: ChapterFormState = {};

/** One storyboard chapter: the year, the sector, both locales, the projects and the stack. */
export function ChapterForm({
  chapter,
  canDelete = false,
}: {
  readonly chapter?: AdminStoryChapter;
  readonly canDelete?: boolean;
}) {
  const action = chapter ? updateChapterAction.bind(null, chapter.id) : createChapterAction;
  const [state, formAction] = useActionState(action, initialState);

  return (
    <Card>
      <CardHeader
        title={chapter ? chapter.titleAr : "لقطة جديدة"}
        description={
          chapter
            ? `${chapter.sectorAr} · ${chapter.projects.length} مشروع${chapter.published ? "" : " · مسودة"}`
            : "أضف لقطة زي: الضيافة، أو السفر."
        }
        action={
          chapter && canDelete ? (
            <form action={deleteChapterAction.bind(null, chapter.id)}>
              <ConfirmSubmit
                message={`تحذف لقطة "${chapter.titleAr}" من الستوري بورد؟`}
                className="gap-1.5"
              >
                <Trash2 className="size-3.5" />
                حذف
              </ConfirmSubmit>
            </form>
          ) : null
        }
      />

      <form action={formAction} className="space-y-3 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="المعرّف" hint="حروف إنجليزية صغيرة وشرطات، ومش بتتكرر.">
            <Input
              name="slug"
              defaultValue={chapter?.slug ?? ""}
              required
              maxLength={60}
              dir="ltr"
              className="text-start"
              placeholder="hospitality"
            />
          </Field>
          <Field label="السنة" hint="اتركها فاضية لو مش معروفة — مش هتظهر.">
            <Input
              name="year"
              defaultValue={chapter?.year ?? ""}
              inputMode="numeric"
              maxLength={4}
              dir="ltr"
              className="text-start tabular-nums"
              placeholder="2021"
            />
          </Field>
          <Field label="القطاع بالعربي">
            <Input name="sectorAr" defaultValue={chapter?.sectorAr ?? ""} required maxLength={40} />
          </Field>
          <Field label="Sector in English">
            <Input
              name="sectorEn"
              defaultValue={chapter?.sectorEn ?? ""}
              required
              maxLength={40}
              dir="ltr"
              className="text-start"
            />
          </Field>
          <Field label="العنوان بالعربي">
            <Input name="titleAr" defaultValue={chapter?.titleAr ?? ""} required maxLength={120} />
          </Field>
          <Field label="Title in English">
            <Input
              name="titleEn"
              defaultValue={chapter?.titleEn ?? ""}
              required
              maxLength={120}
              dir="ltr"
              className="text-start"
            />
          </Field>
          <Field label="النص بالعربي">
            <Textarea
              name="bodyAr"
              defaultValue={chapter?.bodyAr ?? ""}
              required
              rows={3}
              maxLength={600}
            />
          </Field>
          <Field label="Body in English">
            <Textarea
              name="bodyEn"
              defaultValue={chapter?.bodyEn ?? ""}
              required
              rows={3}
              maxLength={600}
              dir="ltr"
              className="text-start"
            />
          </Field>
          <Field label="المشاريع" hint="slug لكل مشروع في سطر، زي: duset-hotels.">
            <Textarea
              name="projects"
              defaultValue={(chapter?.projects ?? []).join("\n")}
              rows={3}
              dir="ltr"
              className="text-start font-mono text-xs"
            />
          </Field>
          <Field label="التقنيات" hint="اسم في كل سطر، أو مفصولة بفاصلة.">
            <Textarea
              name="stack"
              defaultValue={(chapter?.stack ?? []).join(", ")}
              rows={3}
              dir="ltr"
              className="text-start font-mono text-xs"
            />
          </Field>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <Field label="الترتيب" hint="الأصغر يظهر الأول." className="max-w-32">
            <Input
              name="sortOrder"
              type="number"
              defaultValue={chapter?.sortOrder ?? 0}
              dir="ltr"
              className="tabular-nums"
            />
          </Field>
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input
              type="checkbox"
              name="published"
              defaultChecked={chapter?.published ?? true}
              className="size-4 rounded border-border"
            />
            منشورة على الموقع
          </label>
        </div>

        {state.error ? (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {state.error}
          </p>
        ) : null}
        {state.savedAt ? (
          <p role="status" className="rounded-xl bg-primary/10 px-3 py-2 text-sm text-primary">
            تم الحفظ.
          </p>
        ) : null}

        <SubmitButton pendingLabel="جارٍ الحفظ…" className="w-full sm:w-auto">
          <Save className="size-4" />
          {chapter ? "حفظ اللقطة" : "إضافة اللقطة"}
        </SubmitButton>
      </form>
    </Card>
  );
}
