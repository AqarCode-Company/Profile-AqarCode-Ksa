import { Injectable } from "@nestjs/common";
import type { AdminUser, Prisma } from "@prisma/client";
import {
  projectCategorySlugs,
  storedCategoriesFor,
  type ProjectCategorySlug,
} from "@ms-realestate/contracts";

import { parsePageQuery, type PageQueryResult } from "../pagination/page-query";
import { PrismaService } from "../prisma/prisma.service";
import { parseProjectInput, parseProjectPatch } from "./admin-input";
import { categoryFromSlug } from "./admin-shapes";
import { AuthService } from "./auth.service";

export type ProjectRefusal = {
  readonly ok: false;
  readonly status: 400 | 404 | 409;
  readonly error: string;
};

export type ProjectResult<T> = { readonly ok: true; readonly value: T } | ProjectRefusal;

/** Columns the dashboard may order projects by, and by nothing else. */
export const projectSorts = [
  "sortOrder",
  "slug",
  "titleEn",
  "titleAr",
  "createdAt",
  "updatedAt",
] as const;

export type ProjectQuery = {
  readonly page?: string | undefined;
  readonly pageSize?: string | undefined;
  readonly sort?: string | undefined;
  readonly order?: string | undefined;
  readonly q?: string | undefined;
  readonly status?: string | undefined;
  readonly category?: string | undefined;
};

const listSelect = {
  id: true,
  slug: true,
  titleEn: true,
  titleAr: true,
  summaryEn: true,
  summaryAr: true,
  descriptionEn: true,
  descriptionAr: true,
  category: true,
  stack: true,
  coverImage: true,
  demoUrl: true,
  repoUrl: true,
  featured: true,
  sortOrder: true,
  status: true,
  version: true,
  secondaryImage: true,
  createdAt: true,
  updatedAt: true,
} as const;

const fullInclude = {
  components: { orderBy: { sortOrder: "asc" as const } },
  relationsOut: { include: { target: true }, orderBy: { sortOrder: "asc" as const } },
} as const;

export type ProjectListRow = Prisma.ProjectGetPayload<{ select: typeof listSelect }>;
export type FullProject = Prisma.ProjectGetPayload<{ include: typeof fullInclude }>;

export type ProjectPage = {
  readonly rows: readonly ProjectListRow[];
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
  readonly totalPages: number;
};

type RelatedInput = readonly {
  readonly slug: string;
  readonly labelAr: string | null;
  readonly labelEn: string | null;
}[];

type RelationRow = { targetId: string; labelAr: string | null; labelEn: string | null };

/**
 * Projects: the dashboard's list, and the three mutations that own the most moving parts on
 * the admin surface - a project row, its component list and its relation list.
 *
 * The whole update is one transaction. It used to be a project update, then a second
 * transaction for the lists: a failure in between left the row changed and the lists stale,
 * which is the kind of half-applied edit nobody notices until the site shows it.
 */
@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auth: AuthService,
  ) {}

  async list(query: ProjectQuery): Promise<ProjectResult<ProjectPage>> {
    const parsed: PageQueryResult = parsePageQuery(
      { page: query.page, pageSize: query.pageSize, sort: query.sort, order: query.order },
      projectSorts,
      { field: "sortOrder", direction: "asc" },
    );
    if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

    const where: Prisma.ProjectWhereInput = {};
    const status = query.status?.trim().toUpperCase();
    if (status === "DRAFT" || status === "PUBLISHED") where.status = status;

    const category = query.category?.trim();
    if (category) {
      if (!(projectCategorySlugs as readonly string[]).includes(category)) {
        return { ok: false, status: 400, error: "category_invalid" };
      }
      where.category = { in: storedCategoriesFor(category as ProjectCategorySlug) as never };
    }

    const search = query.q?.trim();
    if (search) {
      where.OR = [
        { slug: { contains: search, mode: "insensitive" } },
        { titleEn: { contains: search, mode: "insensitive" } },
        { titleAr: { contains: search, mode: "insensitive" } },
      ];
    }

    const [rows, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        orderBy: [{ [parsed.value.sort.field]: parsed.value.sort.direction }, { slug: "asc" }],
        skip: parsed.value.skip,
        take: parsed.value.take,
        select: listSelect,
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      ok: true,
      value: {
        rows,
        page: parsed.value.page,
        pageSize: parsed.value.pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / parsed.value.pageSize)),
      },
    };
  }

  async one(slug: string): Promise<ProjectResult<FullProject>> {
    const row = await this.prisma.project.findUnique({ where: { slug }, include: fullInclude });
    if (!row) return { ok: false, status: 404, error: "not_found" };
    return { ok: true, value: row };
  }

  async create(actor: AdminUser, body: unknown): Promise<ProjectResult<FullProject>> {
    const parsed = parseProjectInput(body);
    if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

    const input = parsed.value;
    const outcome = await this.prisma.$transaction(async (tx) => {
      const taken = await tx.project.findUnique({
        where: { slug: input.slug },
        select: { id: true },
      });
      if (taken) return { row: null as FullProject | null, reason: "slug_taken" as const };

      const related = await resolveRelated(tx, input.related, input.slug);
      if (!related.ok) return { row: null, reason: related.error };

      const created = await tx.project.create({
        data: {
          slug: input.slug,
          titleEn: input.titleEn,
          titleAr: input.titleAr,
          summaryEn: input.summaryEn,
          summaryAr: input.summaryAr,
          descriptionEn: input.descriptionEn,
          descriptionAr: input.descriptionAr,
          category: categoryFromSlug[input.category],
          stack: [...input.stack],
          coverImage: input.coverImage,
          demoUrl: input.demoUrl,
          repoUrl: input.repoUrl,
          featured: input.featured,
          sortOrder: input.sortOrder,
          status: input.status,
          version: input.version,
          secondaryImage: input.secondaryImage,
          components: {
            create: input.components.map((component, index) => ({
              nameAr: component.nameAr,
              nameEn: component.nameEn,
              descriptionAr: component.descriptionAr,
              descriptionEn: component.descriptionEn,
              tech: component.tech,
              sortOrder: index,
            })),
          },
          relationsOut: {
            create: related.rows.map((row, index) => ({
              targetId: row.targetId,
              labelAr: row.labelAr,
              labelEn: row.labelEn,
              sortOrder: index,
            })),
          },
        },
        include: fullInclude,
      });

      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "project.create",
        entity: "Project",
        entityId: created.slug,
        detail: { status: created.status },
      });
      return { row: created, reason: null };
    });

    if (!outcome.row) {
      // A slug collision is a conflict; a bad relation is bad input.
      const status = outcome.reason === "slug_taken" ? 409 : 400;
      return { ok: false, status, error: outcome.reason ?? "slug_taken" };
    }
    return { ok: true, value: outcome.row };
  }

  async update(actor: AdminUser, slug: string, body: unknown): Promise<ProjectResult<FullProject>> {
    const parsed = parseProjectPatch(body);
    if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

    const patch = parsed.value;
    const outcome = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.project.findUnique({
        where: { slug },
        select: { id: true, slug: true },
      });
      if (!existing) return { row: null as FullProject | null, reason: "not_found" as const };

      let related: readonly RelationRow[] | null = null;
      if (patch.related !== undefined) {
        const resolved = await resolveRelated(tx, patch.related, existing.slug);
        if (!resolved.ok) return { row: null, reason: resolved.error };
        related = resolved.rows;
      }

      const data: Prisma.ProjectUpdateInput = {};
      if (patch.titleEn !== undefined) data.titleEn = patch.titleEn;
      if (patch.titleAr !== undefined) data.titleAr = patch.titleAr;
      if (patch.summaryEn !== undefined) data.summaryEn = patch.summaryEn;
      if (patch.summaryAr !== undefined) data.summaryAr = patch.summaryAr;
      if (patch.descriptionEn !== undefined) data.descriptionEn = patch.descriptionEn;
      if (patch.descriptionAr !== undefined) data.descriptionAr = patch.descriptionAr;
      if (patch.category !== undefined) data.category = categoryFromSlug[patch.category];
      if (patch.stack !== undefined) data.stack = [...patch.stack];
      if (patch.coverImage !== undefined) data.coverImage = patch.coverImage;
      if (patch.demoUrl !== undefined) data.demoUrl = patch.demoUrl;
      if (patch.repoUrl !== undefined) data.repoUrl = patch.repoUrl;
      if (patch.featured !== undefined) data.featured = patch.featured;
      if (patch.sortOrder !== undefined) data.sortOrder = patch.sortOrder;
      if (patch.status !== undefined) data.status = patch.status;
      if (patch.version !== undefined) data.version = patch.version;
      if (patch.secondaryImage !== undefined) data.secondaryImage = patch.secondaryImage;

      await tx.project.update({ where: { slug }, data });

      // The lists are replaced wholesale when they are sent: an edit is the new truth.
      if (patch.components !== undefined) {
        await tx.projectComponent.deleteMany({ where: { projectId: existing.id } });
        if (patch.components.length > 0) {
          await tx.projectComponent.createMany({
            data: patch.components.map((component, index) => ({
              projectId: existing.id,
              nameAr: component.nameAr,
              nameEn: component.nameEn,
              descriptionAr: component.descriptionAr,
              descriptionEn: component.descriptionEn,
              tech: component.tech,
              sortOrder: index,
            })),
          });
        }
      }

      if (related !== null) {
        await tx.projectRelation.deleteMany({ where: { sourceId: existing.id } });
        if (related.length > 0) {
          await tx.projectRelation.createMany({
            data: related.map((row, index) => ({
              sourceId: existing.id,
              targetId: row.targetId,
              labelAr: row.labelAr,
              labelEn: row.labelEn,
              sortOrder: index,
            })),
          });
        }
      }

      const row = await tx.project.findUniqueOrThrow({
        where: { id: existing.id },
        include: fullInclude,
      });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: patch.status === undefined ? "project.update" : "project.status",
        entity: "Project",
        entityId: row.slug,
        detail:
          patch.status === undefined ? { fields: Object.keys(patch) } : { status: row.status },
      });
      return { row, reason: null };
    });

    if (!outcome.row) {
      const status = outcome.reason === "not_found" ? 404 : 400;
      return { ok: false, status, error: outcome.reason };
    }
    return { ok: true, value: outcome.row };
  }

  async remove(actor: AdminUser, slug: string): Promise<ProjectResult<true>> {
    const outcome = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.project.findUnique({ where: { slug }, select: { id: true } });
      if (!existing) return { removed: false as const };

      await tx.project.delete({ where: { slug } });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "project.delete",
        entity: "Project",
        entityId: slug,
      });
      return { removed: true as const };
    });

    if (!outcome.removed) return { ok: false, status: 404, error: "not_found" };
    return { ok: true, value: true };
  }
}

/**
 * Turns the submitted related slugs into relation rows, refusing a link to itself and a slug
 * that is not in the catalogue. Reads inside the caller's transaction, so a relation cannot be
 * validated against a project that is being deleted in the same breath.
 */
async function resolveRelated(
  tx: Prisma.TransactionClient,
  related: RelatedInput,
  ownSlug: string,
): Promise<{ ok: true; rows: readonly RelationRow[] } | { ok: false; error: string }> {
  if (related.length === 0) return { ok: true, rows: [] };
  if (related.some((entry) => entry.slug === ownSlug)) return { ok: false, error: "relation_self" };

  const found = await tx.project.findMany({
    where: { slug: { in: related.map((entry) => entry.slug) } },
    select: { id: true, slug: true },
  });
  const bySlug = new Map(found.map((row) => [row.slug, row.id]));

  const rows: RelationRow[] = [];
  for (const entry of related) {
    const targetId = bySlug.get(entry.slug);
    if (!targetId) return { ok: false, error: "relation_missing" };
    rows.push({ targetId, labelAr: entry.labelAr, labelEn: entry.labelEn });
  }
  return { ok: true, rows };
}
