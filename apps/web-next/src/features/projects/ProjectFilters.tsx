"use client";

import { useI18n } from "@/i18n/use-i18n";
import { cn } from "@/utils/cn";

import { projectFilters, type ProjectFilter } from "./types";

export function ProjectFilters({
  active,
  onSelect,
}: {
  active: ProjectFilter;
  onSelect: (filter: ProjectFilter) => void;
}) {
  const { t } = useI18n();

  const label = (filter: ProjectFilter) =>
    filter === "all" ? t.projects.all : t.projects.categories[filter];

  return (
    <div
      role="group"
      aria-label={t.projects.filterAria}
      className="flex flex-wrap gap-2 md:max-w-[15rem] md:justify-end"
    >
      {projectFilters.map((filter) => (
        <button
          key={filter}
          type="button"
          aria-pressed={active === filter}
          onClick={() => onSelect(filter)}
          className={cn(
            "rounded-full px-4 py-2 text-xs tracking-[0.1em] uppercase transition-all duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            active === filter
              ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]"
              : "border border-[var(--edge-line)] text-muted-foreground hover:bg-secondary hover:text-foreground",
          )}
        >
          {label(filter)}
        </button>
      ))}
    </div>
  );
}
