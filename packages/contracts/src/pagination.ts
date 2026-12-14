/** Paging rules shared by every list endpoint, so a caller cannot ask for an unbounded page. */
export const pageSizeLimits = { min: 1, default: 20, max: 100 } as const;

/** What a list response says about the slice it returned. */
export interface PageMeta {
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
  readonly totalPages: number;
}

export function pageMeta(page: number, pageSize: number, total: number): PageMeta {
  return {
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}
