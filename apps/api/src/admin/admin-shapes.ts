import type {
  AdminMessage,
  AdminProject,
  AdminProjectStatus,
  AdminUserRow,
  AuditEntry,
  ContactStatus,
} from "@ms-realestate/contracts";
import type { AdminUser, ContactMessage, Project, ProjectCategory } from "@prisma/client";
import type { ProjectCategorySlug } from "@ms-realestate/contracts";

/** The database enum and the vocabulary the site and the dashboard share. */
export const categorySlug: Record<ProjectCategory, ProjectCategorySlug> = {
  HOSPITALITY: "hospitality",
  MARKETPLACES: "marketplaces",
  SERVICES: "services",
};

export const categoryFromSlug: Record<ProjectCategorySlug, ProjectCategory> = {
  hospitality: "HOSPITALITY",
  marketplaces: "MARKETPLACES",
  services: "SERVICES",
};

/** Dates travel as ISO strings: JSON has no date type and the client formats locally. */
function iso(value: Date): string {
  return value.toISOString();
}

export function toAdminProject(row: Project): AdminProject {
  return {
    id: row.id,
    slug: row.slug,
    titleEn: row.titleEn,
    titleAr: row.titleAr,
    summaryEn: row.summaryEn,
    summaryAr: row.summaryAr,
    descriptionEn: row.descriptionEn,
    descriptionAr: row.descriptionAr,
    category: categorySlug[row.category],
    stack: row.stack,
    coverImage: row.coverImage,
    demoUrl: row.demoUrl,
    repoUrl: row.repoUrl,
    featured: row.featured,
    sortOrder: row.sortOrder,
    status: row.status as AdminProjectStatus,
    createdAt: iso(row.createdAt),
    updatedAt: iso(row.updatedAt),
  };
}

export function toAdminMessage(row: ContactMessage): AdminMessage {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    subject: row.subject,
    message: row.message,
    locale: row.locale,
    sourcePage: row.sourcePage,
    status: row.status as ContactStatus,
    createdAt: iso(row.createdAt),
    readAt: row.readAt ? iso(row.readAt) : null,
  };
}

export function toAdminUserRow(row: AdminUser): AdminUserRow {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    lastLoginAt: row.lastLoginAt ? iso(row.lastLoginAt) : null,
    createdAt: iso(row.createdAt),
  };
}

/** Only the columns the audit screen reads, so any select shape that has them fits. */
export interface AuditRow {
  readonly id: string;
  readonly action: string;
  readonly entity: string;
  readonly entityId: string | null;
  readonly createdAt: Date;
  readonly adminUserId: string | null;
  readonly adminUser: { readonly name: string } | null;
}

export function toAuditEntry(row: AuditRow): AuditEntry {
  return {
    id: row.id,
    action: row.action,
    entity: row.entity,
    entityId: row.entityId,
    createdAt: iso(row.createdAt),
    adminUserId: row.adminUserId,
    adminName: row.adminUser?.name ?? null,
  };
}
