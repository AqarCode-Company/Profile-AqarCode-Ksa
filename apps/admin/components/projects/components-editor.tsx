"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { buttonClass } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";

export interface ComponentDraft {
  readonly nameAr: string;
  readonly nameEn: string;
  readonly descriptionAr: string;
  readonly descriptionEn: string;
  readonly tech: string;
}

const empty: ComponentDraft = {
  nameAr: "",
  nameEn: "",
  descriptionAr: "",
  descriptionEn: "",
  tech: "",
};

/**
 * The parts a project is made of, in the order the detail page reads them, with the copy
 * in both locales the way every other field on this form is edited. The list lives in
 * component state and posts as one JSON field, so reordering never needs a round trip.
 */
export function ComponentsEditor({ initial }: { readonly initial: readonly ComponentDraft[] }) {
  const [items, setItems] = useState<ComponentDraft[]>([...initial]);

  function update(index: number, patch: Partial<ComponentDraft>) {
    setItems((current) => current.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function move(index: number, delta: number) {
    setItems((current) => {
      const next = [...current];
      const target = index + delta;
      if (target < 0 || target >= next.length) return current;
      const [row] = next.splice(index, 1);
      if (row) next.splice(target, 0, row);
      return next;
    });
  }

  return (
    <div className="space-y-3">
      <input type="hidden" name="components" value={JSON.stringify(items)} />

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
          مفيش مكوّنات بعد. ضيف اللي المشروع متكوّن منه: الواجهة، الـAPI، لوحة التحكم…
        </p>
      ) : null}

      <ul className="space-y-3">
        {items.map((item, index) => (
          <li key={index} className="rounded-xl border border-border bg-background p-3">
            <div className="flex items-start gap-2">
              <span className="mt-2 grid size-6 shrink-0 place-items-center rounded-full bg-primary/15 text-[0.7rem] font-bold text-primary tabular-nums">
                {index + 1}
              </span>

              <div className="grid min-w-0 flex-1 gap-2">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={item.nameAr}
                    onChange={(event) => update(index, { nameAr: event.target.value })}
                    placeholder="الاسم بالعربي"
                    maxLength={120}
                    className="mt-0"
                    aria-label="اسم المكوّن بالعربي"
                  />
                  <Input
                    value={item.nameEn}
                    onChange={(event) => update(index, { nameEn: event.target.value })}
                    placeholder="Name in English"
                    maxLength={120}
                    dir="ltr"
                    className="mt-0 text-start"
                    aria-label="Component name in English"
                  />
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <Textarea
                    value={item.descriptionAr}
                    onChange={(event) => update(index, { descriptionAr: event.target.value })}
                    placeholder="وصف المكوّن بالعربي."
                    rows={2}
                    maxLength={600}
                    className="mt-0"
                    aria-label="وصف المكوّن بالعربي"
                  />
                  <Textarea
                    value={item.descriptionEn}
                    onChange={(event) => update(index, { descriptionEn: event.target.value })}
                    placeholder="Description in English."
                    rows={2}
                    maxLength={600}
                    dir="ltr"
                    className="mt-0 text-start"
                    aria-label="Component description in English"
                  />
                </div>

                <Input
                  value={item.tech}
                  onChange={(event) => update(index, { tech: event.target.value })}
                  placeholder="التقنية (اختياري)، مثال: Next.js"
                  maxLength={80}
                  dir="ltr"
                  className="mt-0 text-start"
                  aria-label="تقنية المكوّن"
                />
              </div>

              <div className="flex shrink-0 flex-col gap-1">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  aria-label="لأعلى"
                  className={buttonClass("ghost", "icon", "size-7 disabled:opacity-30")}
                >
                  <ArrowUp className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === items.length - 1}
                  aria-label="لأسفل"
                  className={buttonClass("ghost", "icon", "size-7 disabled:opacity-30")}
                >
                  <ArrowDown className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setItems((current) => current.filter((_, i) => i !== index))}
                  aria-label="حذف المكوّن"
                  className={buttonClass("ghost", "icon", "size-7 text-destructive")}
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => setItems((current) => [...current, empty])}
        className={buttonClass("outline", "sm")}
      >
        <Plus className="size-3.5" />
        إضافة مكوّن
      </button>
    </div>
  );
}
