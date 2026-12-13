import Link from "next/link";

import type { Dictionary } from "@/i18n";
import { cn } from "@/utils/cn";

import type { ProjectFilter } from "./types";

type FilterAction =
  | { onSelect: (filter: ProjectFilter) => void; hrefFor?: never }
  | { hrefFor: (filter: ProjectFilter) => string; onSelect?: never };

export function ProjectFilters({
  active,
  copy,
  filters,
  onSelect,
  hrefFor,
}: {
  active: ProjectFilter;
  copy: Dictionary["projects"];
  filters: readonly ProjectFilter[];
} & FilterAction) {
  return (
    <div role="group" aria-label={copy.filterAria} className="flex flex-wrap gap-2">
      {filters.map((filter) => {
        const selected = active === filter;
        const label = filter === "all" ? copy.all : copy.categories[filter];
        const className = cn(
          "inline-flex min-h-10 items-center rounded-full px-4 py-2 text-xs tracking-[0.1em] uppercase transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none rtl:tracking-normal",
          selected
            ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]"
            : "border border-[var(--edge-line)] text-muted-foreground hover:bg-secondary hover:text-foreground",
        );
        return hrefFor ? (
          <Link
            key={filter}
            href={hrefFor(filter)}
            aria-current={selected ? "true" : undefined}
            className={className}
          >
            {label}
          </Link>
        ) : (
          <button
            key={filter}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(filter)}
            className={className}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
