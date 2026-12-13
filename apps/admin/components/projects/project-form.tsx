"use client";

import type { AdminProject } from "@ms-realestate/contracts";
import { ArrowRight, Save } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";

import {
  createProjectAction,
  updateProjectAction,
  type ProjectFormState,
} from "@/app/actions/projects";
import { buttonClass } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { categoryLabel } from "@/lib/labels";

import { ComponentsEditor } from "./components-editor";
import { RelatedPicker, type CatalogueEntry } from "./related-picker";

const initialState: ProjectFormState = {};

/**
 * One form for both creating and editing: the fields are the same, and so are the rules
 * the API applies to them. Arabic sits first because it is the site's first language.
 */
export function ProjectForm({
  project,
  catalogue,
}: {
  readonly project?: AdminProject;
  readonly catalogue: readonly CatalogueEntry[];
}) {
  const action = project ? updateProjectAction.bind(null, project.slug) : createProjectAction;
  const [state, formAction] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="المحتوى العربي" description="اللي الزائر بيقراه على الموقع." />
          <div className="space-y-4 p-4 sm:p-5">
            <Field label="العنوان بالعربي">
              <Input
                name="titleAr"
                defaultValue={project?.titleAr ?? ""}
                required
                maxLength={160}
              />
            </Field>
            <Field label="الملخص بالعربي" hint="سطر أو اتنين يظهروا في كارت المشروع.">
              <Textarea
                name="summaryAr"
                defaultValue={project?.summaryAr ?? ""}
                rows={3}
                required
                maxLength={600}
              />
            </Field>
            <Field label="الوصف بالعربي" hint="اتركه فاضي لو عايز الملخص يتكرر.">
              <Textarea
                name="descriptionAr"
                defaultValue={project?.descriptionAr ?? ""}
                rows={6}
                maxLength={8000}
              />
            </Field>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Content in English"
            description="The same copy, for the English site."
          />
          <div className="space-y-4 p-4 sm:p-5" dir="ltr">
            <Field label="Title">
              <Input
                name="titleEn"
                defaultValue={project?.titleEn ?? ""}
                required
                maxLength={160}
              />
            </Field>
            <Field label="Summary" hint="One or two lines, shown on the project card.">
              <Textarea
                name="summaryEn"
                defaultValue={project?.summaryEn ?? ""}
                rows={3}
                required
                maxLength={600}
              />
            </Field>
            <Field label="Description" hint="Falls back to the summary when left empty.">
              <Textarea
                name="descriptionEn"
                defaultValue={project?.descriptionEn ?? ""}
                rows={6}
                maxLength={8000}
              />
            </Field>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="التفاصيل" description="الرابط والتصنيف والصورة وترتيب الظهور." />
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
          <Field
            label="الـslug"
            hint={project ? "الـslug مش بيتغيّر بعد الإنشاء." : "حروف إنجليزي صغيرة وأرقام وشرطات."}
          >
            <Input
              name="slug"
              defaultValue={project?.slug ?? ""}
              required={!project}
              readOnly={Boolean(project)}
              dir="ltr"
              placeholder="almarsa-yacht"
              className={project ? "opacity-60" : ""}
            />
          </Field>

          <Field label="التصنيف">
            <Select name="category" defaultValue={project?.category ?? "hotels"}>
              {Object.entries(categoryLabel).map(([slug, label]) => (
                <option key={slug} value={slug}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="حالة النشر">
            <Select name="status" defaultValue={project?.status ?? "DRAFT"}>
              <option value="DRAFT">مسودة</option>
              <option value="PUBLISHED">منشور</option>
            </Select>
          </Field>

          <Field
            label="صورة الغلاف"
            hint="مسار داخل الموقع أو رابط كامل."
            className="sm:col-span-2"
          >
            <Input
              name="coverImage"
              defaultValue={project?.coverImage ?? "/images/"}
              required
              dir="ltr"
              maxLength={500}
            />
          </Field>

          <Field label="الترتيب" hint="الأصغر يظهر الأول.">
            <Input
              name="sortOrder"
              type="number"
              defaultValue={project?.sortOrder ?? 0}
              dir="ltr"
              className="tabular-nums"
            />
          </Field>

          <Field label="التقنيات" hint="افصل بينهم بفاصلة." className="sm:col-span-2 lg:col-span-1">
            <Input
              name="stack"
              defaultValue={(Array.isArray(project?.stack) ? project.stack : []).join(", ")}
              dir="ltr"
            />
          </Field>

          <Field label="رابط المعاينة">
            <Input
              name="demoUrl"
              defaultValue={project?.demoUrl ?? ""}
              dir="ltr"
              placeholder="https://"
              maxLength={500}
            />
          </Field>

          <Field label="رابط الكود">
            <Input
              name="repoUrl"
              defaultValue={project?.repoUrl ?? ""}
              dir="ltr"
              placeholder="https://github.com/…"
              maxLength={500}
            />
          </Field>

          <label className="flex items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5 text-sm sm:col-span-2 lg:col-span-1">
            <input
              name="featured"
              type="checkbox"
              defaultChecked={project?.featured ?? false}
              className="size-4 accent-[var(--color-accent)]"
            />
            <span className="text-foreground">مشروع مميّز</span>
          </label>

          <Field label="الإصدار" hint="بيظهر فوق لوجو المشروع عند المرور عليه. الافتراضي v1.">
            <Input
              name="version"
              defaultValue={project?.version ?? "v1"}
              dir="ltr"
              maxLength={20}
            />
          </Field>

          <Field
            label="الصورة الثانية"
            hint="بتتبدّل مكان صورة الغلاف على كروت الرئيسية عند المرور. فاضية يعني الغلاف يفضل زي ما هو."
            className="sm:col-span-2"
          >
            <Input
              name="secondaryImage"
              defaultValue={project?.secondaryImage ?? ""}
              dir="ltr"
              maxLength={500}
              placeholder="/images/name-hover.webp"
            />
          </Field>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="مكوّنات المشروع"
            description="اللي المشروع متكوّن منه، بالترتيب اللي هيظهر بيه في صفحة المشروع."
          />
          <div className="p-4 sm:p-5">
            <ComponentsEditor
              initial={(project?.components ?? []).map((component) => ({
                nameAr: component.nameAr,
                nameEn: component.nameEn,
                descriptionAr: component.descriptionAr,
                descriptionEn: component.descriptionEn,
                tech: component.tech ?? "",
              }))}
            />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="مشاريع مرتبطة"
            description="موقع ولوحة تحكم بتاعته، أو تطبيقين لنفس المنتج."
          />
          <div className="p-4 sm:p-5">
            <RelatedPicker
              initial={(project?.related ?? []).map((relation) => ({
                slug: relation.slug,
                labelAr: relation.labelAr ?? "",
                labelEn: relation.labelEn ?? "",
              }))}
              catalogue={catalogue}
            />
          </div>
        </Card>
      </div>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/95 px-4 py-3 shadow-[var(--shadow-soft)] backdrop-blur-xl">
        <div className="min-w-0 text-xs">
          {state.error ? (
            <p role="alert" className="text-destructive">
              {state.error}
            </p>
          ) : state.savedAt ? (
            <p role="status" className="text-primary">
              تم الحفظ.
            </p>
          ) : (
            <p className="text-muted-foreground">
              {project
                ? `آخر تحديث ${project.updatedAt.slice(0, 10)}`
                : "المشروع هيتحفظ كمسودة لو مش عايز تنشره دلوقتي."}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link href="/projects" className={buttonClass("ghost", "md")}>
            <ArrowRight className="size-4" />
            رجوع
          </Link>
          <SubmitButton pendingLabel="جارٍ الحفظ…">
            <Save className="size-4" />
            {project ? "حفظ التغييرات" : "إنشاء المشروع"}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
