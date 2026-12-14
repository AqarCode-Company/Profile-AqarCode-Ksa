import { describe, expect, test } from "bun:test";

import { parsePageQuery } from "./page-query";

const SORTS = ["sortOrder", "title", "createdAt"] as const;
const DEFAULT = { field: "sortOrder", direction: "asc" } as const;

describe("page query", () => {
  test("missing values fall back to the first page and the default size", () => {
    const result = parsePageQuery({}, SORTS, DEFAULT);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.page).toBe(1);
      expect(result.value.pageSize).toBe(20);
      expect(result.value.skip).toBe(0);
      expect(result.value.sort).toEqual({ field: "sortOrder", direction: "asc" });
    }
  });

  test("page and pageSize become a skip and a take", () => {
    const result = parsePageQuery({ page: "3", pageSize: "9" }, SORTS, DEFAULT);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.skip).toBe(18);
      expect(result.value.take).toBe(9);
    }
  });

  test("a page size above the maximum is refused, not clamped", () => {
    expect(parsePageQuery({ pageSize: "1000" }, SORTS, DEFAULT)).toEqual({
      ok: false,
      error: "page_size_invalid",
    });
    expect(parsePageQuery({ pageSize: "0" }, SORTS, DEFAULT)).toEqual({
      ok: false,
      error: "page_size_invalid",
    });
  });

  test("a page below one or a non-integer is refused", () => {
    expect(parsePageQuery({ page: "0" }, SORTS, DEFAULT)).toEqual({
      ok: false,
      error: "page_invalid",
    });
    expect(parsePageQuery({ page: "2.5" }, SORTS, DEFAULT)).toEqual({
      ok: false,
      error: "page_invalid",
    });
  });

  test("a sort outside the allow-list is refused", () => {
    expect(parsePageQuery({ sort: "passwordHash" }, SORTS, DEFAULT)).toEqual({
      ok: false,
      error: "sort_invalid",
    });
  });

  test("order overrides the default direction and a bad order is refused", () => {
    const desc = parsePageQuery({ sort: "createdAt", order: "desc" }, SORTS, DEFAULT);
    expect(desc.ok && desc.value.sort).toEqual({ field: "createdAt", direction: "desc" });
    expect(parsePageQuery({ order: "sideways" }, SORTS, DEFAULT)).toEqual({
      ok: false,
      error: "order_invalid",
    });
  });
});
