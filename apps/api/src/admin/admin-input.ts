import type {
  AdminProjectErrorCode,
  AdminProjectInput,
  AdminProjectStatus,
  AdminRole,
  ContactStatus,
  ProjectCategorySlug,
} from "@ms-realestate/contracts";

/** Rules for what the dashboard may write, applied on the server before any query. */

export type Parse<T, E extends string> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

const SLUG_SHAPE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const MAX_SLUG = 80;
export const MAX_TITLE = 160;
export const MAX_SUMMARY = 600;
export const MAX_DESCRIPTION = 8000;
export const MAX_URL = 500;
export const MAX_STACK = 24;
export const MAX_STACK_ITEM = 40;
export const MIN_PASSWORD = 10;
export const MAX_PASSWORD = 200;

const CATEGORIES: readonly ProjectCategorySlug[] = ["hospitality", "marketplaces", "services"];
const STATUSES: readonly AdminProjectStatus[] = ["DRAFT", "PUBLISHED"];
const CONTACT_STATUSES: readonly ContactStatus[] = ["NEW", "READ", "REPLIED", "ARCHIVED"];
const ROLES: readonly AdminRole[] = ["OWNER", "EDITOR"];
const EMAIL_SHAPE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export type UserErrorCode =
  | "email_invalid"
  | "email_taken"
  | "name_required"
  | "password_short"
  | "role_invalid"
  | "not_found"
  | "last_owner"
  | "self_delete"
  | "self_demote";

function text(raw: unknown): string {
  return typeof raw === "string" ? raw.trim() : "";
}

function oneOf<T extends string>(raw: unknown, allowed: readonly T[]): T | null {
  const value = text(raw);
  return (allowed as readonly string[]).includes(value) ? (value as T) : null;
}

/** A stack arrives as a list or as one comma-separated line; both mean the same thing. */
export function parseStack(raw: unknown): readonly string[] {
  const parts = Array.isArray(raw)
    ? raw.filter((item): item is string => typeof item === "string")
    : text(raw).split(/[,،\n]/);

  const cleaned = parts
    .map((item) => item.trim())
    .filter((item) => item.length > 0 && item.length <= MAX_STACK_ITEM);

  return [...new Set(cleaned)].slice(0, MAX_STACK);
}

function optionalUrl(raw: unknown, max: number): string | null {
  const value = text(raw);
  if (!value) return null;
  return value.length > max ? null : value;
}

/** A whole project, as the create form and the edit form both submit it. */
export function parseProjectInput(raw: unknown): Parse<AdminProjectInput, AdminProjectErrorCode> {
  const body = (raw ?? {}) as Record<string, unknown>;

  const slug = text(body["slug"]).toLowerCase();
  if (!slug) return { ok: false, error: "slug_required" };
  if (slug.length > MAX_SLUG || !SLUG_SHAPE.test(slug)) return { ok: false, error: "slug_invalid" };

  const titleEn = text(body["titleEn"]);
  const titleAr = text(body["titleAr"]);
  if (!titleEn || !titleAr) return { ok: false, error: "title_required" };
  if (titleEn.length > MAX_TITLE || titleAr.length > MAX_TITLE) {
    return { ok: false, error: "title_required" };
  }

  const summaryEn = text(body["summaryEn"]);
  const summaryAr = text(body["summaryAr"]);
  if (!summaryEn || !summaryAr) return { ok: false, error: "summary_required" };
  if (summaryEn.length > MAX_SUMMARY || summaryAr.length > MAX_SUMMARY) {
    return { ok: false, error: "summary_required" };
  }

  const category = oneOf(body["category"], CATEGORIES);
  if (!category) return { ok: false, error: "category_invalid" };

  const coverImage = text(body["coverImage"]);
  if (!coverImage || coverImage.length > MAX_URL) return { ok: false, error: "cover_required" };

  const sortOrderRaw = body["sortOrder"];
  const sortOrder =
    typeof sortOrderRaw === "number" ? sortOrderRaw : Number.parseInt(text(sortOrderRaw), 10);
  if (!Number.isFinite(sortOrder) || Math.abs(sortOrder) > 100000) {
    return { ok: false, error: "sort_order_invalid" };
  }

  return {
    ok: true,
    value: {
      slug,
      titleEn,
      titleAr,
      summaryEn,
      summaryAr,
      descriptionEn: text(body["descriptionEn"]).slice(0, MAX_DESCRIPTION) || summaryEn,
      descriptionAr: text(body["descriptionAr"]).slice(0, MAX_DESCRIPTION) || summaryAr,
      category,
      stack: parseStack(body["stack"]),
      coverImage,
      demoUrl: optionalUrl(body["demoUrl"], MAX_URL),
      repoUrl: optionalUrl(body["repoUrl"], MAX_URL),
      featured: body["featured"] === true || body["featured"] === "on",
      sortOrder: Math.trunc(sortOrder),
      status: oneOf(body["status"], STATUSES) ?? "DRAFT",
    },
  };
}

/** Only the fields that were actually sent are validated, so a toggle sends one field. */
export function parseProjectPatch(
  raw: unknown,
): Parse<Partial<AdminProjectInput>, AdminProjectErrorCode> {
  const body = (raw ?? {}) as Record<string, unknown>;
  const patch: Partial<Record<keyof AdminProjectInput, unknown>> = {};

  const putText = (key: keyof AdminProjectInput, max: number): AdminProjectErrorCode | null => {
    if (!(key in body)) return null;
    const value = text(body[key]);
    if (!value || value.length > max) {
      return key === "titleEn" || key === "titleAr" ? "title_required" : "summary_required";
    }
    patch[key] = value;
    return null;
  };

  if ("category" in body) {
    const category = oneOf(body["category"], CATEGORIES);
    if (!category) return { ok: false, error: "category_invalid" };
    patch.category = category;
  }

  if ("status" in body) {
    const status = oneOf(body["status"], STATUSES);
    if (!status) return { ok: false, error: "category_invalid" };
    patch.status = status;
  }

  if ("coverImage" in body) {
    const cover = text(body["coverImage"]);
    if (!cover || cover.length > MAX_URL) return { ok: false, error: "cover_required" };
    patch.coverImage = cover;
  }

  if ("sortOrder" in body) {
    const parsed = Number.parseInt(text(body["sortOrder"]), 10);
    if (!Number.isFinite(parsed) || Math.abs(parsed) > 100000) {
      return { ok: false, error: "sort_order_invalid" };
    }
    patch.sortOrder = Math.trunc(parsed);
  }

  if ("stack" in body) patch.stack = parseStack(body["stack"]);
  if ("demoUrl" in body) patch.demoUrl = optionalUrl(body["demoUrl"], MAX_URL);
  if ("repoUrl" in body) patch.repoUrl = optionalUrl(body["repoUrl"], MAX_URL);
  if ("featured" in body) {
    patch.featured = body["featured"] === true || body["featured"] === "on";
  }

  for (const [key, max] of [
    ["titleEn", MAX_TITLE],
    ["titleAr", MAX_TITLE],
    ["summaryEn", MAX_SUMMARY],
    ["summaryAr", MAX_SUMMARY],
  ] as const) {
    const error = putText(key, max);
    if (error) return { ok: false, error };
  }

  for (const [key, max] of [
    ["descriptionEn", MAX_DESCRIPTION],
    ["descriptionAr", MAX_DESCRIPTION],
  ] as const) {
    if (key in body) patch[key] = text(body[key]).slice(0, max);
  }

  return { ok: true, value: patch as Partial<AdminProjectInput> };
}

export function parseContactStatus(raw: unknown): ContactStatus | null {
  return oneOf(raw, CONTACT_STATUSES);
}

export interface AdminUserInput {
  readonly email: string;
  readonly name: string;
  readonly role: AdminRole;
  readonly password: string;
}

export function parseAdminUserInput(raw: unknown): Parse<AdminUserInput, UserErrorCode> {
  const body = (raw ?? {}) as Record<string, unknown>;

  const email = text(body["email"]).toLowerCase();
  if (!email || email.length > 254 || !EMAIL_SHAPE.test(email)) {
    return { ok: false, error: "email_invalid" };
  }

  const name = text(body["name"]);
  if (!name || name.length > 120) return { ok: false, error: "name_required" };

  const password = typeof body["password"] === "string" ? body["password"] : "";
  if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) {
    return { ok: false, error: "password_short" };
  }

  const role = oneOf(body["role"], ROLES);
  if (!role) return { ok: false, error: "role_invalid" };

  return { ok: true, value: { email, name, role, password } };
}

export interface AdminUserPatch {
  readonly name?: string;
  readonly role?: AdminRole;
  readonly password?: string;
}

export function parseAdminUserPatch(raw: unknown): Parse<AdminUserPatch, UserErrorCode> {
  const body = (raw ?? {}) as Record<string, unknown>;
  const patch: { name?: string; role?: AdminRole; password?: string } = {};

  if ("name" in body) {
    const name = text(body["name"]);
    if (!name || name.length > 120) return { ok: false, error: "name_required" };
    patch.name = name;
  }

  if ("role" in body) {
    const role = oneOf(body["role"], ROLES);
    if (!role) return { ok: false, error: "role_invalid" };
    patch.role = role;
  }

  if ("password" in body) {
    const password = typeof body["password"] === "string" ? body["password"] : "";
    if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) {
      return { ok: false, error: "password_short" };
    }
    patch.password = password;
  }

  return { ok: true, value: patch };
}
