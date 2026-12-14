import Link from "next/link";

import { buttonClass } from "@/components/ui/button";

export type PagerQuery = Record<string, string | undefined>;

/** Builds a URL with the current filters and one changed parameter. */
export function withParams(path: string, params: PagerQuery, change: PagerQuery): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...params, ...change })) {
    if (value !== undefined && value !== "") search.set(key, value);
  }
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

/**
 * Previous/next paging that keeps every other filter in the URL, so a page is bookmarkable
 * and a refresh lands on the same slice.
 */
export function Pager({
  path,
  params,
  page,
  totalPages,
  total,
  label,
}: {
  readonly path: string;
  readonly params: PagerQuery;
  readonly page: number;
  readonly totalPages: number;
  readonly total: number;
  readonly label: string;
}) {
  return (
    <nav aria-label={label} className="flex items-center justify-between gap-3 text-sm">
      <p className="text-xs text-muted-foreground tabular-nums">
        صفحة {page} من {totalPages} · {total} إجمالي
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link
            href={withParams(path, params, { page: String(page - 1) })}
            rel="prev"
            className={buttonClass("outline", "sm")}
          >
            السابق
          </Link>
        ) : (
          <span className={buttonClass("outline", "sm", "pointer-events-none opacity-40")}>
            السابق
          </span>
        )}
        {page < totalPages ? (
          <Link
            href={withParams(path, params, { page: String(page + 1) })}
            rel="next"
            className={buttonClass("outline", "sm")}
          >
            التالي
          </Link>
        ) : (
          <span className={buttonClass("outline", "sm", "pointer-events-none opacity-40")}>
            التالي
          </span>
        )}
      </div>
    </nav>
  );
}
