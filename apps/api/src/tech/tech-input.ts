import type { AdminTechGroupInput, TechErrorCode } from "@ms-realestate/contracts";

/** Rules for the tech stack section, applied on the server before any query. */

export type Parse<T, E extends string> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

export const MAX_TECH_TITLE = 80;
export const MAX_TECH_DESCRIPTION = 240;
export const MAX_TECH_ITEMS = 40;
export const MAX_TECH_ITEM_NAME = 60;
export const MAX_TECH_ICON = 40;

function text(raw: unknown): string {
  return typeof raw === "string" ? raw.trim() : "";
}

function items(raw: unknown): AdminTechGroupInput["items"] | null {
  if (raw === undefined) return [];
  let list = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      list = JSON.parse(trimmed);
    } catch {
      return null;
    }
  }
  if (!Array.isArray(list)) return null;
  if (list.length > MAX_TECH_ITEMS) return null;

  const parsed: {
    name: string;
    nameAr: string | null;
    iconKey: string | null;
    isOther: boolean;
  }[] = [];
  for (const item of list) {
    if (!item || typeof item !== "object") return null;
    const entry = item as Record<string, unknown>;
    const name = text(entry["name"]);
    const nameAr = text(entry["nameAr"]);
    const iconKey = text(entry["iconKey"]);
    if (!name || name.length > MAX_TECH_ITEM_NAME) return null;
    if (nameAr.length > MAX_TECH_ITEM_NAME) return null;
    if (iconKey.length > MAX_TECH_ICON) return null;
    parsed.push({
      name,
      nameAr: nameAr || null,
      iconKey: iconKey || null,
      isOther: entry["isOther"] === true,
    });
  }
  return parsed;
}

export function parseTechGroup(raw: unknown): Parse<AdminTechGroupInput, TechErrorCode> {
  const body = (raw ?? {}) as Record<string, unknown>;

  const titleAr = text(body["titleAr"]);
  const titleEn = text(body["titleEn"]);
  if (!titleAr || !titleEn) return { ok: false, error: "title_required" };
  if (titleAr.length > MAX_TECH_TITLE || titleEn.length > MAX_TECH_TITLE) {
    return { ok: false, error: "title_required" };
  }

  const descriptionAr = text(body["descriptionAr"]);
  const descriptionEn = text(body["descriptionEn"]);
  if (!descriptionAr || !descriptionEn) return { ok: false, error: "description_required" };
  if (descriptionAr.length > MAX_TECH_DESCRIPTION || descriptionEn.length > MAX_TECH_DESCRIPTION) {
    return { ok: false, error: "description_required" };
  }

  const parsedItems = items(body["items"]);
  if (parsedItems === null) return { ok: false, error: "item_invalid" };

  const sortOrderRaw = body["sortOrder"];
  const sortOrder =
    typeof sortOrderRaw === "number" ? sortOrderRaw : Number.parseInt(text(sortOrderRaw), 10);
  if (!Number.isFinite(sortOrder) || Math.abs(sortOrder) > 100000) {
    return { ok: false, error: "sort_order_invalid" };
  }

  return {
    ok: true,
    value: {
      titleAr,
      titleEn,
      descriptionAr,
      descriptionEn,
      sortOrder: Math.trunc(sortOrder),
      items: parsedItems,
    },
  };
}

export function parseTechGroupPatch(
  raw: unknown,
): Parse<Partial<AdminTechGroupInput>, TechErrorCode> {
  const body = (raw ?? {}) as Record<string, unknown>;
  const patch: {
    titleAr?: string;
    titleEn?: string;
    descriptionAr?: string;
    descriptionEn?: string;
    sortOrder?: number;
    items?: AdminTechGroupInput["items"];
  } = {};

  for (const key of ["titleAr", "titleEn"] as const) {
    if (!(key in body)) continue;
    const value = text(body[key]);
    if (!value || value.length > MAX_TECH_TITLE) return { ok: false, error: "title_required" };
    patch[key] = value;
  }

  for (const key of ["descriptionAr", "descriptionEn"] as const) {
    if (!(key in body)) continue;
    const value = text(body[key]);
    if (!value || value.length > MAX_TECH_DESCRIPTION) {
      return { ok: false, error: "description_required" };
    }
    patch[key] = value;
  }

  if ("sortOrder" in body) {
    const parsed = Number.parseInt(text(body["sortOrder"]), 10);
    if (!Number.isFinite(parsed) || Math.abs(parsed) > 100000) {
      return { ok: false, error: "sort_order_invalid" };
    }
    patch.sortOrder = Math.trunc(parsed);
  }

  if ("items" in body) {
    const parsedItems = items(body["items"]);
    if (parsedItems === null) return { ok: false, error: "item_invalid" };
    patch.items = parsedItems;
  }

  return { ok: true, value: patch };
}
