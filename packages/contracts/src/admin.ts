import type { ProjectCategorySlug } from "./projects";

/**
 * How long an admin session lasts, in days. The dashboard's cookie and the API's session row
 * both read this one value, so the browser session and the token behind it cannot drift apart.
 */
export const ADMIN_SESSION_TTL_DAYS = 7;

/** Roles the dashboard can act as, mirroring the database enum. */
export const adminRoles = ["OWNER", "EDITOR"] as const;

export type AdminRole = (typeof adminRoles)[number];

/** The signed-in admin as the session resolves them. Never carries the password hash. */
export interface AdminIdentity {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: AdminRole;
}

/* ---------- The dashboard's own shapes ----------
   The public site reads `PublicProject`, already resolved to one locale. The dashboard
   has to edit both locales at once, so it reads and writes these shapes instead. */

export const adminProjectStatuses = ["DRAFT", "PUBLISHED"] as const;

export type AdminProjectStatus = (typeof adminProjectStatuses)[number];

/** One project as the dashboard sees it: every locale, the ordering, the publish state. */
/** One part of a project, as the dashboard edits it: the copy in both locales. */
export interface AdminProjectComponent {
  readonly nameAr: string;
  readonly nameEn: string;
  readonly descriptionAr: string;
  readonly descriptionEn: string;
  readonly tech: string | null;
}

/** One link from this project to another catalogue entry. */
export interface AdminProjectRelation {
  readonly slug: string;
  readonly title: string;
  readonly labelAr: string | null;
  readonly labelEn: string | null;
}

/**
 * A project as the list screen needs it: the row and its state, without the components and
 * related entries the edit screen loads for one project at a time.
 */
export type AdminProjectListRow = Omit<AdminProject, "components" | "related">;

export interface AdminProject {
  readonly id: string;
  readonly slug: string;
  readonly titleEn: string;
  readonly titleAr: string;
  readonly summaryEn: string;
  readonly summaryAr: string;
  readonly descriptionEn: string;
  readonly descriptionAr: string;
  readonly category: ProjectCategorySlug;
  readonly stack: readonly string[];
  readonly coverImage: string;
  readonly demoUrl: string | null;
  readonly repoUrl: string | null;
  readonly featured: boolean;
  readonly sortOrder: number;
  readonly status: AdminProjectStatus;
  readonly version: string;
  readonly secondaryImage: string | null;
  readonly components: readonly AdminProjectComponent[];
  readonly related: readonly AdminProjectRelation[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** What the project form submits. `slug` is the identity and never changes on update. */
export interface AdminProjectInput {
  readonly slug: string;
  readonly titleEn: string;
  readonly titleAr: string;
  readonly summaryEn: string;
  readonly summaryAr: string;
  readonly descriptionEn: string;
  readonly descriptionAr: string;
  readonly category: ProjectCategorySlug;
  readonly stack: readonly string[];
  readonly coverImage: string;
  readonly demoUrl: string | null;
  readonly repoUrl: string | null;
  readonly featured: boolean;
  readonly sortOrder: number;
  readonly status: AdminProjectStatus;
  readonly version: string;
  readonly secondaryImage: string | null;
  readonly components: readonly AdminProjectComponent[];
  readonly related: readonly {
    readonly slug: string;
    readonly labelAr: string | null;
    readonly labelEn: string | null;
  }[];
}

/** Why the API refused a project: one code, rendered by the form in the reader's language. */
export type AdminProjectErrorCode =
  | "slug_required"
  | "slug_invalid"
  | "slug_taken"
  | "title_required"
  | "summary_required"
  | "category_invalid"
  | "cover_required"
  | "cover_invalid"
  | "url_invalid"
  | "description_too_long"
  | "stack_invalid"
  | "sort_order_invalid"
  | "version_invalid"
  | "component_invalid"
  | "relation_invalid"
  | "relation_self"
  | "relation_missing"
  | "not_found";

export const contactStatuses = ["NEW", "READ", "REPLIED", "ARCHIVED"] as const;

export type ContactStatus = (typeof contactStatuses)[number];

/** A contact submission in the dashboard inbox. */
export interface AdminMessage {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly phone: string | null;
  readonly subject: string | null;
  readonly message: string;
  readonly locale: string;
  readonly sourcePage: string | null;
  readonly status: ContactStatus;
  readonly createdAt: string;
  readonly readAt: string | null;
}

/** An admin account as the team screen lists it. Never carries the password hash. */
export interface AdminUserRow {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: AdminRole;
  readonly lastLoginAt: string | null;
  readonly createdAt: string;
}

/** One line of the audit trail, with the actor's name resolved for reading. */
export interface AuditEntry {
  readonly id: string;
  readonly action: string;
  readonly entity: string;
  readonly entityId: string | null;
  readonly createdAt: string;
  readonly adminUserId: string | null;
  readonly adminName: string | null;
}

/** The counters on the dashboard's first screen, computed by the API in one pass. */
export interface AdminOverview {
  readonly projects: {
    readonly total: number;
    readonly published: number;
    readonly drafts: number;
    readonly featured: number;
  };
  readonly messages: {
    readonly total: number;
    readonly unread: number;
  };
  readonly admins: number;
}
