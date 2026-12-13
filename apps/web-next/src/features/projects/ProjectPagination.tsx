import Link from "next/link";

import { getDictionary, type Locale } from "@/i18n";
import { localizeDigits } from "@/i18n/format";

import { localizedProjectPath, projectsPath } from "./paths";
import type { ProjectFilter } from "./types";

const pageLinkClass =
  "inline-flex min-h-10 items-center rounded-full border border-[var(--edge-line)] px-4 py-2 text-xs tracking-[0.1em] uppercase text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none rtl:tracking-normal";

export function ProjectPagination({
  current,
  pageCount,
  locale,
  active,
}: {
  current: number;
  pageCount: number;
  locale: Locale;
  active: ProjectFilter;
}) {
  const copy = getDictionary(locale).projects;
  const href = (page: number) => localizedProjectPath(locale, projectsPath(active, page));

  return (
    <nav
      aria-label={copy.paginationAria}
      className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--edge-line)] pt-6"
    >
      <p className="text-xs tracking-[0.14em] uppercase text-muted-foreground rtl:tracking-normal">
        {copy.page} {localizeDigits(String(current), locale)} /{" "}
        {localizeDigits(String(pageCount), locale)}
      </p>
      <div className="flex items-center gap-2">
        {current > 1 ? (
          <Link rel="prev" href={href(current - 1)} className={pageLinkClass}>
            {copy.prev}
          </Link>
        ) : null}
        {current < pageCount ? (
          <Link rel="next" href={href(current + 1)} className={pageLinkClass}>
            {copy.next}
          </Link>
        ) : null}
      </div>
    </nav>
  );
}
