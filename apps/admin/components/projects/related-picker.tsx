"use client";

import { Link2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { buttonClass } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

export interface RelatedDraft {
  readonly slug: string;
  readonly labelAr: string;
  readonly labelEn: string;
}

export interface CatalogueEntry {
  readonly slug: string;
  readonly title: string;
}

/**
 * Links from this project to other catalogue entries: a site and its dashboard, two apps
 * of one product, or the same client's next build. Directed, and each link can say how.
 */
export function RelatedPicker({
  initial,
  catalogue,
}: {
  readonly initial: readonly RelatedDraft[];
  readonly catalogue: readonly CatalogueEntry[];
}) {
  const [items, setItems] = useState<RelatedDraft[]>([...initial]);
  const [pick, setPick] = useState("");

  const chosen = new Set(items.map((item) => item.slug));
  const available = catalogue.filter((entry) => !chosen.has(entry.slug));

  function add() {
    if (!pick || chosen.has(pick)) return;
    setItems((current) => [...current, { slug: pick, labelAr: "", labelEn: "" }]);
    setPick("");
  }

  return (
    <div className="space-y-3">
      <input type="hidden" name="related" value={JSON.stringify(items)} />

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
          مفيش مشاريع مرتبطة. لو المشروع ده ليه توأم — موقع ولوحة تحكم، أو تطبيقين لنفس المنتج —
          اربطه هنا.
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((item, index) => {
            const entry = catalogue.find((candidate) => candidate.slug === item.slug);
            return (
              <li
                key={item.slug}
                className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background p-2.5"
              >
                <Link2 className="size-3.5 shrink-0 text-primary" />
                <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                  {entry?.title ?? item.slug}
                  <span className="ms-2 text-[0.7rem] text-muted-foreground" dir="ltr">
                    {item.slug}
                  </span>
                </span>
                <Input
                  value={item.labelAr}
                  onChange={(event) =>
                    setItems((current) =>
                      current.map((row, i) =>
                        i === index ? { ...row, labelAr: event.target.value } : row,
                      ),
                    )
                  }
                  placeholder="نوع العلاقة بالعربي"
                  maxLength={60}
                  aria-label="نوع العلاقة بالعربي"
                  className="mt-0 h-9 w-full sm:w-44"
                />
                <Input
                  value={item.labelEn}
                  onChange={(event) =>
                    setItems((current) =>
                      current.map((row, i) =>
                        i === index ? { ...row, labelEn: event.target.value } : row,
                      ),
                    )
                  }
                  placeholder="Relation in English"
                  maxLength={60}
                  dir="ltr"
                  aria-label="Relation label in English"
                  className="mt-0 h-9 w-full text-start sm:w-44"
                />
                <button
                  type="button"
                  onClick={() => setItems((current) => current.filter((_, i) => i !== index))}
                  aria-label="إزالة الربط"
                  className={buttonClass("ghost", "icon", "size-8 text-destructive")}
                >
                  <Trash2 className="size-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={pick}
          onChange={(event) => setPick(event.target.value)}
          aria-label="اختار مشروع للربط"
          className="h-9 min-w-0 flex-1 cursor-pointer rounded-full border border-border bg-background px-3 text-sm text-foreground focus-visible:border-primary focus-visible:outline-none"
        >
          <option value="">اختار مشروع…</option>
          {available.map((entry) => (
            <option key={entry.slug} value={entry.slug}>
              {entry.title}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={add}
          disabled={!pick}
          className={buttonClass("outline", "sm", "shrink-0")}
        >
          <Plus className="size-3.5" />
          ربط
        </button>
      </div>
    </div>
  );
}
