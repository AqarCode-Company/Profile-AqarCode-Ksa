"use client";

import type { AdminTechGroup } from "@ms-realestate/contracts";
import { Save, Trash2 } from "lucide-react";
import { useActionState } from "react";

import {
  createTechGroupAction,
  deleteTechGroupAction,
  updateTechGroupAction,
  type TechFormState,
} from "@/app/actions/tech";
import { Card, CardHeader } from "@/components/ui/card";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Field, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

import { TechItemsEditor } from "./items-editor";

const initialState: TechFormState = {};

/** One stack group: the bilingual title and line, the order, and the technologies in it. */
export function TechGroupForm({
  group,
  canDelete = false,
}: {
  readonly group?: AdminTechGroup;
  readonly canDelete?: boolean;
}) {
  const action = group ? updateTechGroupAction.bind(null, group.id) : createTechGroupAction;
  const [state, formAction] = useActionState(action, initialState);

  return (
    <Card>
      <CardHeader
        title={group ? group.titleAr : "مجموعة جديدة"}
        description={group ? `${group.items.length} تقنية` : "أضف مجموعة زي: هندسة الباك إند."}
        action={
          group && canDelete ? (
            <form action={deleteTechGroupAction.bind(null, group.id)}>
              <ConfirmSubmit
                message={`تحذف مجموعة "${group.titleAr}" وكل تقنياتها؟`}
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
          <Field label="العنوان بالعربي">
            <Input name="titleAr" defaultValue={group?.titleAr ?? ""} required maxLength={80} />
          </Field>
          <Field label="Title in English">
            <Input
              name="titleEn"
              defaultValue={group?.titleEn ?? ""}
              required
              maxLength={80}
              dir="ltr"
              className="text-start"
            />
          </Field>
          <Field label="سطر الوصف بالعربي">
            <Textarea
              name="descriptionAr"
              defaultValue={group?.descriptionAr ?? ""}
              required
              rows={2}
              maxLength={240}
            />
          </Field>
          <Field label="Line in English">
            <Textarea
              name="descriptionEn"
              defaultValue={group?.descriptionEn ?? ""}
              required
              rows={2}
              maxLength={240}
              dir="ltr"
              className="text-start"
            />
          </Field>
        </div>

        <Field label="الترتيب" hint="الأصغر يظهر الأول." className="max-w-32">
          <Input
            name="sortOrder"
            type="number"
            defaultValue={group?.sortOrder ?? 0}
            dir="ltr"
            className="tabular-nums"
          />
        </Field>

        <div>
          <p className="mb-2 text-sm font-medium text-foreground">التقنيات</p>
          <TechItemsEditor
            initial={(group?.items ?? []).map((item) => ({
              name: item.name,
              nameAr: item.nameAr ?? "",
              iconKey: item.iconKey ?? "",
              isOther: item.isOther,
            }))}
          />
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
          {group ? "حفظ المجموعة" : "إضافة المجموعة"}
        </SubmitButton>
      </form>
    </Card>
  );
}
