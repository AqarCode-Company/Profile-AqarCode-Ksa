"use client";

import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import { cn } from "@/utils/cn";

export function ProjectPagination({
  current,
  pageCount,
  onGoTo,
}: {
  current: number;
  pageCount: number;
  onGoTo: (page: number) => void;
}) {
  const { locale, t } = useI18n();

  return (
    <nav
      aria-label={t.projects.paginationAria}
      className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--edge-line)] pt-6"
    >
      <p className="text-xs tracking-[0.14em] uppercase text-muted-foreground">
        {t.projects.page} {localizeDigits(String(current), locale)} /{" "}
        {localizeDigits(String(pageCount), locale)}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onGoTo(current - 1);
          }}
          disabled={current === 1}
          className="border border-[var(--edge-line)] rounded-full px-4 py-2 text-xs tracking-[0.1em] uppercase text-muted-foreground transition-colors duration-300 hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {t.projects.prev}
        </button>
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            type="button"
            aria-current={page === current ? "page" : undefined}
            onClick={(e) => {
              e.preventDefault();
              onGoTo(page);
            }}
            className={cn(
              "font-display tabular-nums tracking-[-0.03em] h-9 w-9 rounded-full text-xs transition-all duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              page === current
                ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]"
                : "border border-[var(--edge-line)] text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            {localizeDigits(String(page).padStart(2, "0"), locale)}
          </button>
        ))}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onGoTo(current + 1);
          }}
          disabled={current === pageCount}
          className="border border-[var(--edge-line)] rounded-full px-4 py-2 text-xs tracking-[0.1em] uppercase text-muted-foreground transition-colors duration-300 hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {t.projects.next}
        </button>
      </div>
    </nav>
  );
}
