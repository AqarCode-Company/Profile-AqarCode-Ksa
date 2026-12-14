import { pageSizeLimits } from "@ms-realestate/contracts";

/** A sort the endpoint allows, with the direction it takes by default. */
export type SortSpec = { readonly field: string; readonly direction: "asc" | "desc" };

/** A validated slice request: what to skip, how many to take, and how to order. */
export interface PageQuery {
  readonly page: number;
  readonly pageSize: number;
  readonly skip: number;
  readonly take: number;
  readonly sort: SortSpec;
}

export type PageQueryError =
  "page_invalid" | "page_size_invalid" | "sort_invalid" | "order_invalid";

export type PageQueryResult =
  | { readonly ok: true; readonly value: PageQuery }
  | { readonly ok: false; readonly error: PageQueryError };

export interface RawPageQuery {
  readonly page?: string | undefined;
  readonly pageSize?: string | undefined;
  readonly sort?: string | undefined;
  readonly order?: string | undefined;
}

function whole(value: string | undefined, fallback: number): number | null {
  if (value === undefined || value.trim() === "") return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : null;
}

/**
 * Reads `page`, `pageSize`, `sort` and `order` against an allow-list. Anything outside the
 * allow-list is an error rather than a silent fallback: a caller that asks for a column the
 * endpoint does not expose should be told, not given a different order than it thinks.
 */
export function parsePageQuery(
  raw: RawPageQuery,
  allowedSorts: readonly string[],
  defaultSort: SortSpec,
): PageQueryResult {
  const page = whole(raw.page, 1);
  if (page === null || page < 1) return { ok: false, error: "page_invalid" };

  const pageSize = whole(raw.pageSize, pageSizeLimits.default);
  if (pageSize === null || pageSize < pageSizeLimits.min || pageSize > pageSizeLimits.max) {
    return { ok: false, error: "page_size_invalid" };
  }

  const field = raw.sort?.trim() || defaultSort.field;
  if (!allowedSorts.includes(field)) return { ok: false, error: "sort_invalid" };

  const order = raw.order?.trim().toLowerCase();
  if (order !== undefined && order !== "" && order !== "asc" && order !== "desc") {
    return { ok: false, error: "order_invalid" };
  }

  return {
    ok: true,
    value: {
      page,
      pageSize,
      skip: (page - 1) * pageSize,
      take: pageSize,
      sort: {
        field,
        direction: order === "asc" || order === "desc" ? order : defaultSort.direction,
      },
    },
  };
}
