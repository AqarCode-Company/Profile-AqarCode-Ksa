"use client";

import { Images } from "lucide-react";
import { useState } from "react";

import { useI18n } from "@/i18n/use-i18n";

import { projectPreviewImages } from "./preview-images";

// Missing screenshots intentionally leave the verified cover in place.
export function ProjectPreview({ slug }: { slug: string }) {
  const { t } = useI18n();
  const source = projectPreviewImages[slug];
  const [selected, setSelected] = useState(false);
  if (!source) return null;
  return (
    <>
      <img
        aria-hidden="true"
        alt=""
        data-selected={selected || undefined}
        className="project-preview-image pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-0"
        src={source}
        loading="lazy"
        decoding="async"
        width={1280}
        height={720}
      />
      <button
        type="button"
        aria-label={t.studio.projectPreview}
        aria-pressed={selected}
        onClick={() => setSelected((value) => !value)}
        className="project-preview-toggle absolute end-3 top-3 z-10 grid size-11 place-items-center rounded-full border border-border bg-card/95 text-foreground shadow-[var(--shadow-soft)] outline-none hover:text-accent focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Images className="size-4" aria-hidden="true" />
      </button>
    </>
  );
}
