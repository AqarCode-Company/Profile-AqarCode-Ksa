import type { AdminStoryChapterInput, StoryChapterErrorCode } from "@ms-realestate/contracts";

/** Rules for the About storyboard, applied on the server before any query. */

export type Parse<T, E extends string> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

export const MAX_SECTOR = 40;
export const MAX_TITLE = 120;
export const MAX_BODY = 600;
export const MAX_PROJECTS = 12;
export const MAX_STACK = 12;

function text(raw: unknown): string {
  return typeof raw === "string" ? raw.trim() : "";
}

function list(raw: unknown, max: number): string[] | null {
  if (raw === undefined || raw === null) return [];
  let value: unknown = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    value = trimmed.includes("[")
      ? (() => {
          try {
            return JSON.parse(trimmed) as unknown;
          } catch {
            return null;
          }
        })()
      : trimmed.split(/[\n,]+/);
  }
  if (!Array.isArray(value)) return null;
  const parsed = value.map((item) => text(item)).filter(Boolean);
  if (parsed.length > max) return null;
  return [...new Set(parsed)];
}

/** `2021` or empty. A year is a label here, not a date, so it stays a string. */
function year(raw: unknown): string | null | false {
  const value = text(raw);
  if (!value) return null;
  if (!/^\d{4}$/.test(value)) return false;
  return value;
}

function slug(raw: unknown): string | null {
  const value = text(raw).toLowerCase();
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 60 ? value : null;
}

function sortOrder(raw: unknown): number | null {
  const value = typeof raw === "number" ? raw : Number.parseInt(text(raw), 10);
  if (!Number.isFinite(value) || Math.abs(value) > 100000) return null;
  return Math.trunc(value);
}

export function parseStoryChapter(
  raw: unknown,
): Parse<AdminStoryChapterInput, StoryChapterErrorCode> {
  const body = (raw ?? {}) as Record<string, unknown>;

  const chapterSlug = slug(body["slug"]);
  if (!chapterSlug) return { ok: false, error: "slug_invalid" };

  const chapterYear = year(body["year"]);
  if (chapterYear === false) return { ok: false, error: "year_invalid" };

  const fields = {
    sectorAr: text(body["sectorAr"]),
    sectorEn: text(body["sectorEn"]),
    titleAr: text(body["titleAr"]),
    titleEn: text(body["titleEn"]),
    bodyAr: text(body["bodyAr"]),
    bodyEn: text(body["bodyEn"]),
  };
  for (const value of [fields.sectorAr, fields.sectorEn]) {
    if (!value || value.length > MAX_SECTOR) return { ok: false, error: "text_required" };
  }
  for (const value of [fields.titleAr, fields.titleEn]) {
    if (!value || value.length > MAX_TITLE) return { ok: false, error: "text_required" };
  }
  for (const value of [fields.bodyAr, fields.bodyEn]) {
    if (!value || value.length > MAX_BODY) return { ok: false, error: "text_required" };
  }

  const projects = list(body["projects"], MAX_PROJECTS);
  if (projects === null) return { ok: false, error: "projects_invalid" };
  for (const projectSlug of projects) {
    if (!slug(projectSlug)) return { ok: false, error: "projects_invalid" };
  }

  const stack = list(body["stack"], MAX_STACK);
  if (stack === null) return { ok: false, error: "stack_invalid" };

  const order = sortOrder(body["sortOrder"] ?? 0);
  if (order === null) return { ok: false, error: "sort_order_invalid" };

  return {
    ok: true,
    value: {
      slug: chapterSlug,
      year: chapterYear,
      ...fields,
      projects,
      stack,
      published: body["published"] !== false,
      sortOrder: order,
    },
  };
}

export function parseStoryChapterPatch(
  raw: unknown,
): Parse<Partial<AdminStoryChapterInput>, StoryChapterErrorCode> {
  const body = (raw ?? {}) as Record<string, unknown>;
  const patch: Record<string, unknown> = {};

  if ("slug" in body) {
    const value = slug(body["slug"]);
    if (!value) return { ok: false, error: "slug_invalid" };
    patch["slug"] = value;
  }
  if ("year" in body) {
    const value = year(body["year"]);
    if (value === false) return { ok: false, error: "year_invalid" };
    patch["year"] = value;
  }
  for (const key of ["sectorAr", "sectorEn", "titleAr", "titleEn", "bodyAr", "bodyEn"] as const) {
    if (!(key in body)) continue;
    const value = text(body[key]);
    const max = key.startsWith("body")
      ? MAX_BODY
      : key.startsWith("title")
        ? MAX_TITLE
        : MAX_SECTOR;
    if (!value || value.length > max) return { ok: false, error: "text_required" };
    patch[key] = value;
  }
  if ("projects" in body) {
    const value = list(body["projects"], MAX_PROJECTS);
    if (value === null) return { ok: false, error: "projects_invalid" };
    for (const projectSlug of value) {
      if (!slug(projectSlug)) return { ok: false, error: "projects_invalid" };
    }
    patch["projects"] = value;
  }
  if ("stack" in body) {
    const value = list(body["stack"], MAX_STACK);
    if (value === null) return { ok: false, error: "stack_invalid" };
    patch["stack"] = value;
  }
  if ("published" in body) patch["published"] = body["published"] !== false;
  if ("sortOrder" in body) {
    const value = sortOrder(body["sortOrder"]);
    if (value === null) return { ok: false, error: "sort_order_invalid" };
    patch["sortOrder"] = value;
  }

  return { ok: true, value: patch as Partial<AdminStoryChapterInput> };
}
