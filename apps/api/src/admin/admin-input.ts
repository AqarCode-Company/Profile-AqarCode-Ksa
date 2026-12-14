import { oneOf, slugOf, text, wholeNumber } from "../validation/primitives";
import { projectCategorySlugs } from "@ms-realestate/contracts";
import type {
  AdminProjectErrorCode,
  AdminProjectInput,
  AdminProjectStatus,
  AdminRole,
  ContactStatus,
} from "@ms-realestate/contracts";

/** Rules for what the dashboard may write, applied on the server before any query. */

export type Parse<T, E extends string> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

export const MAX_SLUG = 80;
export const MAX_TITLE = 160;
export const MAX_SUMMARY = 600;
export const MAX_DESCRIPTION = 8000;
export const MAX_URL = 500;
export const MAX_STACK = 24;
export const MAX_STACK_ITEM = 40;
export const MAX_VERSION = 20;
export const MAX_COMPONENTS = 20;
export const MAX_COMPONENT_NAME = 120;
export const MAX_COMPONENT_DESCRIPTION = 600;
export const MAX_COMPONENT_TECH = 80;
export const MAX_RELATED = 10;
export const MAX_RELATION_LABEL = 60;
export const MIN_PASSWORD = 10;
export const MAX_PASSWORD = 200;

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

/** A stack arrives as a list or as one comma-separated line; both mean the same thing. */
export function parseStack(raw: unknown): readonly string[] | null {
  if (raw === undefined || raw === null || raw === "") return [];
  const parts =
    typeof raw === "string"
      ? raw.split(/[,،\n]/)
      : Array.isArray(raw) && raw.every((item): item is string => typeof item === "string")
        ? raw
        : null;
  if (!parts) return null;

  const cleaned = parts.map((item) => item.trim()).filter(Boolean);
  if (cleaned.length > MAX_STACK || cleaned.some((item) => item.length > MAX_STACK_ITEM)) {
    return null;
  }
  return [...new Set(cleaned)];
}

function validUrl(value: string, allowPath: boolean): boolean {
  if (!value || /[\\\u0000-\u001f\u007f]/.test(value)) return false;
  if (allowPath && value.startsWith("/") && !value.startsWith("//")) return true;

  try {
    const url = new URL(value);
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

function optionalUrl(
  raw: unknown,
  max: number,
  allowPath = false,
): { readonly ok: true; readonly value: string | null } | { readonly ok: false } {
  const value = text(raw);
  if (!value) return { ok: true, value: null };
  if (value.length > max || !validUrl(value, allowPath)) return { ok: false };
  return { ok: true, value };
}

/** Components arrive as a list or as one JSON string from a hidden field; both mean the same. */
export function parseComponents(raw: unknown): AdminProjectInput["components"] | null {
  if (raw === undefined) return [];
  const list = typeof raw === "string" ? safeJson(raw) : raw;
  if (!Array.isArray(list)) return null;

  const parsed: {
    nameAr: string;
    nameEn: string;
    descriptionAr: string;
    descriptionEn: string;
    tech: string | null;
  }[] = [];
  for (const item of list) {
    if (!item || typeof item !== "object") return null;
    const entry = item as Record<string, unknown>;
    const nameAr = text(entry["nameAr"]);
    const nameEn = text(entry["nameEn"]);
    const descriptionAr = text(entry["descriptionAr"]);
    const descriptionEn = text(entry["descriptionEn"]);
    const tech = text(entry["tech"]);
    if (!nameAr || !nameEn) return null;
    if (nameAr.length > MAX_COMPONENT_NAME || nameEn.length > MAX_COMPONENT_NAME) return null;
    if (!descriptionAr || !descriptionEn) return null;
    if (
      descriptionAr.length > MAX_COMPONENT_DESCRIPTION ||
      descriptionEn.length > MAX_COMPONENT_DESCRIPTION
    ) {
      return null;
    }
    if (tech.length > MAX_COMPONENT_TECH) return null;
    parsed.push({ nameAr, nameEn, descriptionAr, descriptionEn, tech: tech || null });
    if (parsed.length > MAX_COMPONENTS) return null;
  }
  return parsed;
}

/** Related entries arrive as a list of slugs (with an optional label) or as JSON. */
export function parseRelated(raw: unknown):
  | readonly {
      readonly slug: string;
      readonly labelAr: string | null;
      readonly labelEn: string | null;
    }[]
  | null {
  if (raw === undefined) return [];
  const list = typeof raw === "string" ? safeJson(raw) : raw;
  if (!Array.isArray(list)) return null;

  const parsed: { slug: string; labelAr: string | null; labelEn: string | null }[] = [];
  for (const item of list) {
    const entry =
      typeof item === "string"
        ? { slug: item, labelAr: "", labelEn: "" }
        : item && typeof item === "object"
          ? (item as Record<string, unknown>)
          : null;
    if (!entry) return null;
    const slug = slugOf(entry["slug"], MAX_SLUG);
    const labelAr = text(entry["labelAr"]);
    const labelEn = text(entry["labelEn"]);
    if (!slug) return null;
    if (labelAr.length > MAX_RELATION_LABEL || labelEn.length > MAX_RELATION_LABEL) return null;
    if (parsed.some((existing) => existing.slug === slug)) continue;
    parsed.push({ slug, labelAr: labelAr || null, labelEn: labelEn || null });
    if (parsed.length > MAX_RELATED) return null;
  }
  return parsed;
}

function safeJson(raw: string): unknown {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
}

/** A whole project, as the create form and the edit form both submit it. */
export function parseProjectInput(raw: unknown): Parse<AdminProjectInput, AdminProjectErrorCode> {
  const body = (raw ?? {}) as Record<string, unknown>;

  const rawSlug = text(body["slug"]);
  if (!rawSlug) return { ok: false, error: "slug_required" };
  const slug = slugOf(rawSlug, MAX_SLUG);
  if (!slug) return { ok: false, error: "slug_invalid" };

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

  const category = oneOf(body["category"], projectCategorySlugs);
  if (!category) return { ok: false, error: "category_invalid" };

  const coverImage = text(body["coverImage"]);
  if (!coverImage) return { ok: false, error: "cover_required" };
  if (coverImage.length > MAX_URL || !validUrl(coverImage, true)) {
    return { ok: false, error: "cover_invalid" };
  }

  const descriptionEn = text(body["descriptionEn"]);
  const descriptionAr = text(body["descriptionAr"]);
  if (descriptionEn.length > MAX_DESCRIPTION || descriptionAr.length > MAX_DESCRIPTION) {
    return { ok: false, error: "description_too_long" };
  }

  const stack = parseStack(body["stack"]);
  if (stack === null) return { ok: false, error: "stack_invalid" };

  const demoUrl = optionalUrl(body["demoUrl"], MAX_URL);
  const repoUrl = optionalUrl(body["repoUrl"], MAX_URL);
  const secondaryImage = optionalUrl(body["secondaryImage"], MAX_URL, true);
  if (!demoUrl.ok || !repoUrl.ok || !secondaryImage.ok) {
    return { ok: false, error: "url_invalid" };
  }

  const sortOrder = wholeNumber(body["sortOrder"]);
  if (sortOrder === null) {
    return { ok: false, error: "sort_order_invalid" };
  }

  const version = text(body["version"]) || "v1";
  if (version.length > MAX_VERSION) return { ok: false, error: "version_invalid" };

  const components = parseComponents(body["components"]);
  if (components === null) return { ok: false, error: "component_invalid" };

  const related = parseRelated(body["related"]);
  if (related === null) return { ok: false, error: "relation_invalid" };

  return {
    ok: true,
    value: {
      slug,
      titleEn,
      titleAr,
      summaryEn,
      summaryAr,
      descriptionEn: descriptionEn || summaryEn,
      descriptionAr: descriptionAr || summaryAr,
      category,
      stack,
      coverImage,
      demoUrl: demoUrl.value,
      repoUrl: repoUrl.value,
      featured: body["featured"] === true || body["featured"] === "on",
      sortOrder: Math.trunc(sortOrder),
      status: oneOf(body["status"], STATUSES) ?? "DRAFT",
      version,
      secondaryImage: secondaryImage.value,
      components,
      related,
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
    const category = oneOf(body["category"], projectCategorySlugs);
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
    if (!cover) return { ok: false, error: "cover_required" };
    if (cover.length > MAX_URL || !validUrl(cover, true)) {
      return { ok: false, error: "cover_invalid" };
    }
    patch.coverImage = cover;
  }

  if ("sortOrder" in body) {
    const parsed = Number.parseInt(text(body["sortOrder"]), 10);
    if (!Number.isFinite(parsed) || Math.abs(parsed) > 100000) {
      return { ok: false, error: "sort_order_invalid" };
    }
    patch.sortOrder = Math.trunc(parsed);
  }

  if ("version" in body) {
    const version = text(body["version"]) || "v1";
    if (version.length > MAX_VERSION) return { ok: false, error: "version_invalid" };
    patch.version = version;
  }

  if ("secondaryImage" in body) {
    const result = optionalUrl(body["secondaryImage"], MAX_URL, true);
    if (!result.ok) return { ok: false, error: "url_invalid" };
    patch.secondaryImage = result.value;
  }

  if ("components" in body) {
    const components = parseComponents(body["components"]);
    if (components === null) return { ok: false, error: "component_invalid" };
    patch.components = components;
  }

  if ("related" in body) {
    const related = parseRelated(body["related"]);
    if (related === null) return { ok: false, error: "relation_invalid" };
    patch.related = related;
  }

  if ("stack" in body) {
    const stack = parseStack(body["stack"]);
    if (stack === null) return { ok: false, error: "stack_invalid" };
    patch.stack = stack;
  }
  for (const key of ["demoUrl", "repoUrl"] as const) {
    if (!(key in body)) continue;
    const result = optionalUrl(body[key], MAX_URL);
    if (!result.ok) return { ok: false, error: "url_invalid" };
    patch[key] = result.value;
  }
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

  for (const key of ["descriptionEn", "descriptionAr"] as const) {
    if (!(key in body)) continue;
    const value = text(body[key]);
    if (value.length > MAX_DESCRIPTION) {
      return { ok: false, error: "description_too_long" };
    }
    patch[key] = value;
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
