import type {
  AdminMessage,
  AdminProject,
  AdminProjectListRow,
  AdminProjectStatus,
  AdminStoryChapter,
  AdminTechGroup,
  AdminUserRow,
  AuditEntry,
  ContactStatus,
} from "@ms-realestate/contracts";
import type {
  AdminUser,
  ContactMessage,
  Prisma,
  Project,
  ProjectCategory,
  ProjectComponent,
  ProjectRelation,
  TechGroup,
  TechItem,
} from "@prisma/client";
import { resolveStoredProjectCategory, type ProjectCategorySlug } from "@ms-realestate/contracts";

/** The database enum and the vocabulary the site and the dashboard share. */
export const categoryFromSlug: Record<ProjectCategorySlug, ProjectCategory> = {
  hotels: "HOTELS",
  travel: "TRAVEL",
  "real-estate": "REAL_ESTATE",
  services: "SERVICES",
  accessories: "ACCESSORIES",
};

/** A project row with the parts the dashboard edits attached. */
export type ProjectWithParts = Prisma.ProjectGetPayload<{
  include: {
    components: true;
    relationsOut: { include: { target: true } };
  };
}> & {
  readonly components: readonly ProjectComponent[];
  readonly relationsOut: readonly (ProjectRelation & { readonly target: Project })[];
};

/** Dates travel as ISO strings: JSON has no date type and the client formats locally. */
function iso(value: Date): string {
  return value.toISOString();
}

/** The list projection: the same fields minus the parts the list does not render. */
export function toAdminProjectList(
  row: Omit<ProjectWithParts, "components" | "relationsOut">,
): AdminProjectListRow {
  const full = toAdminProject({ ...row, components: [], relationsOut: [] });
  const { components: _components, related: _related, ...rest } = full;
  return rest;
}

export function toAdminProject(row: ProjectWithParts): AdminProject {
  return {
    id: row.id,
    slug: row.slug,
    titleEn: row.titleEn,
    titleAr: row.titleAr,
    summaryEn: row.summaryEn,
    summaryAr: row.summaryAr,
    descriptionEn: row.descriptionEn,
    descriptionAr: row.descriptionAr,
    category: resolveStoredProjectCategory(row.category, row.slug),
    stack: row.stack,
    coverImage: row.coverImage,
    demoUrl: row.demoUrl,
    repoUrl: row.repoUrl,
    featured: row.featured,
    sortOrder: row.sortOrder,
    status: row.status as AdminProjectStatus,
    version: row.version,
    secondaryImage: row.secondaryImage,
    components: row.components.map((component) => ({
      nameAr: component.nameAr,
      nameEn: component.nameEn,
      descriptionAr: component.descriptionAr,
      descriptionEn: component.descriptionEn,
      tech: component.tech,
    })),
    related: row.relationsOut.map((relation) => ({
      slug: relation.target.slug,
      title: relation.target.titleAr,
      labelAr: relation.labelAr,
      labelEn: relation.labelEn,
    })),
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

/** One stack group with its items, the shape the dashboard edits. */
export function toAdminTechGroup(
  row: TechGroup & { readonly items: readonly TechItem[] },
): AdminTechGroup {
  return {
    id: row.id,
    titleAr: row.titleAr,
    titleEn: row.titleEn,
    descriptionAr: row.descriptionAr,
    descriptionEn: row.descriptionEn,
    sortOrder: row.sortOrder,
    items: row.items.map((item) => ({
      id: item.id,
      name: item.name,
      nameAr: item.nameAr,
      iconKey: item.iconKey,
      isOther: item.isOther,
    })),
  };
}

export function toAdminStoryChapter(row: {
  readonly id: string;
  readonly slug: string;
  readonly year: string | null;
  readonly sectorAr: string;
  readonly sectorEn: string;
  readonly titleAr: string;
  readonly titleEn: string;
  readonly bodyAr: string;
  readonly bodyEn: string;
  readonly projects: readonly string[];
  readonly stack: readonly string[];
  readonly published: boolean;
  readonly sortOrder: number;
}): AdminStoryChapter {
  return {
    id: row.id,
    slug: row.slug,
    year: row.year,
    sectorAr: row.sectorAr,
    sectorEn: row.sectorEn,
    titleAr: row.titleAr,
    titleEn: row.titleEn,
    bodyAr: row.bodyAr,
    bodyEn: row.bodyEn,
    projects: row.projects,
    stack: row.stack,
    published: row.published,
    sortOrder: row.sortOrder,
  };
}
