"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { buttonClass } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

export interface TechItemDraft {
  readonly name: string;
  readonly nameAr: string;
  readonly iconKey: string;
  readonly isOther: boolean;
}

const empty: TechItemDraft = { name: "", nameAr: "", iconKey: "", isOther: false };

/**
 * The technologies inside one group, in the order the home page reads them.
 * `isOther` moves an item to the round "other skills" row instead of the tag row.
 */
export function TechItemsEditor({ initial }: { readonly initial: readonly TechItemDraft[] }) {
  const [items, setItems] = useState<TechItemDraft[]>([...initial]);

  function update(index: number, patch: Partial<TechItemDraft>) {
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
    <div className="space-y-2">
      <input type="hidden" name="items" value={JSON.stringify(items)} />

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
          مفيش تقنيات في المجموعة دي بعد.
        </p>
      ) : null}

      <ul className="space-y-2">
        {items.map((item, index) => (
          <li
            key={index}
            className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background p-2"
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/15 text-[0.7rem] font-bold text-primary tabular-nums">
              {index + 1}
            </span>
            <Input
              value={item.name}
              onChange={(event) => update(index, { name: event.target.value })}
              placeholder="اسم التقنية، مثال: Next.js"
              maxLength={60}
              aria-label="اسم التقنية"
              className="mt-0 h-9 w-full flex-1 sm:w-auto"
            />
            <Input
              value={item.nameAr}
              onChange={(event) => update(index, { nameAr: event.target.value })}
              placeholder="الاسم بالعربي (اختياري)"
              maxLength={60}
              aria-label="الاسم بالعربي"
              className="mt-0 h-9 w-full flex-1 sm:w-auto"
            />
            <Input
              value={item.iconKey}
              onChange={(event) => update(index, { iconKey: event.target.value })}
              placeholder="مفتاح الأيقونة (اختياري)"
              maxLength={40}
              dir="ltr"
              aria-label="مفتاح الأيقونة"
              className="mt-0 h-9 w-full text-start sm:w-40"
            />
            <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={item.isOther}
                onChange={(event) => update(index, { isOther: event.target.checked })}
                className="size-4 accent-[var(--color-accent)]"
              />
              مهارة أخرى
            </label>
            <div className="flex shrink-0 gap-1">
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
                aria-label="حذف التقنية"
                className={buttonClass("ghost", "icon", "size-7 text-destructive")}
              >
                <Trash2 className="size-3.5" />
              </button>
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
        إضافة تقنية
      </button>
    </div>
  );
}
