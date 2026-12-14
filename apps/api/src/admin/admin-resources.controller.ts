import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Res,
} from "@nestjs/common";
import {
  projectCategorySlugs,
  storedCategoriesFor,
  type AdminOverview,
  type AdminUserRow,
  type ProjectCategorySlug,
} from "@ms-realestate/contracts";
import type { AdminUser, Prisma } from "@prisma/client";
import type { Response } from "express";

import { parsePageQuery } from "../pagination/page-query";
import { PrismaService } from "../prisma/prisma.service";
import { parseStoryChapter, parseStoryChapterPatch } from "../story/story-input";
import { parseTechGroup, parseTechGroupPatch } from "../tech/tech-input";
import {
  parseAdminUserInput,
  parseAdminUserPatch,
  parseContactStatus,
  parseProjectInput,
  parseProjectPatch,
} from "./admin-input";
import {
  categoryFromSlug,
  toAdminMessage,
  toAdminProjectList,
  toAdminProject,
  toAdminStoryChapter,
  toAdminTechGroup,
  toAdminUserRow,
} from "./admin-shapes";
import { AuthService, hashPassword } from "./auth.service";
import { bearer } from "./bearer";
import { can, type Permission } from "./permissions";

type Failure = { readonly ok: false; readonly error: string };

/** Column allow-lists: the dashboard may order by these and by nothing else. */
const projectSorts = ["sortOrder", "slug", "titleEn", "titleAr", "createdAt", "updatedAt"] as const;
const messageSorts = ["createdAt", "name", "email", "status"] as const;
const userSorts = ["createdAt", "email", "role", "name"] as const;

/**
 * Everything the dashboard reads and writes beyond the session itself. Every method
 * resolves the bearer token first and checks the role second: hiding a button in the
 * dashboard is not authorization.
 */
@Controller("admin")
export class AdminResourcesController {
  constructor(
    private readonly auth: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  /** The signed-in admin, or the failure that answers the request. */
  private async actor(
    header: string | undefined,
    res: Response,
    permission?: Permission,
  ): Promise<AdminUser | Failure> {
    const admin = await this.auth.resolveSession(bearer(header));
    if (!admin) {
      res.status(401);
      return { ok: false, error: "not_signed_in" };
    }
    if (permission && !can(admin.role, permission)) {
      res.status(403);
      return { ok: false, error: "forbidden" };
    }
    return admin;
  }

  private static isFailure(value: AdminUser | Failure): value is Failure {
    return (value as Failure).ok === false;
  }

  /**
   * Turns the submitted related slugs into relation rows, refusing a link to itself and a
   * slug that is not in the catalogue. Runs before any write, so a bad link changes nothing.
   */
  private async targetsFor(
    related: readonly {
      readonly slug: string;
      readonly labelAr: string | null;
      readonly labelEn: string | null;
    }[],
    ownSlug: string,
  ): Promise<
    | {
        readonly ok: true;
        readonly rows: readonly {
          targetId: string;
          labelAr: string | null;
          labelEn: string | null;
        }[];
      }
    | Failure
  > {
    if (related.length === 0) return { ok: true, rows: [] };
    if (related.some((entry) => entry.slug === ownSlug)) {
      return { ok: false, error: "relation_self" };
    }

    const found = await this.prisma.project.findMany({
      where: { slug: { in: related.map((entry) => entry.slug) } },
      select: { id: true, slug: true },
    });

    const bySlug = new Map(found.map((row) => [row.slug, row.id]));
    const rows: { targetId: string; labelAr: string | null; labelEn: string | null }[] = [];
    for (const entry of related) {
      const targetId = bySlug.get(entry.slug);
      if (!targetId) return { ok: false, error: "relation_missing" };
      rows.push({ targetId, labelAr: entry.labelAr, labelEn: entry.labelEn });
    }
    return { ok: true, rows };
  }

  /** Reads one project back with its parts attached, the shape the dashboard edits. */
  private async fullProject(id: string) {
    return this.prisma.project.findUniqueOrThrow({
      where: { id },
      include: {
        components: { orderBy: { sortOrder: "asc" } },
        relationsOut: { include: { target: true }, orderBy: { sortOrder: "asc" } },
      },
    });
  }

  /* ---------- counters ---------- */

  @Get("overview")
  async overview(
    @Headers("authorization") header: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; overview: AdminOverview } | Failure> {
    const actor = await this.actor(header, res);
    if (AdminResourcesController.isFailure(actor)) return actor;

    const [total, published, featured, messages, unread, admins] = await Promise.all([
      this.prisma.project.count(),
      this.prisma.project.count({ where: { status: "PUBLISHED" } }),
      this.prisma.project.count({ where: { featured: true } }),
      this.prisma.contactMessage.count(),
      this.prisma.contactMessage.count({ where: { status: "NEW" } }),
      this.prisma.adminUser.count(),
    ]);

    return {
      ok: true,
      overview: {
        projects: { total, published, drafts: total - published, featured },
        messages: { total: messages, unread },
        admins,
      },
    };
  }

  /* ---------- projects ---------- */

  /** One page of projects, filtered by status and searched on the slug and both titles. */
  @Get("projects")
  async listProjects(
    @Headers("authorization") header: string | undefined,
    @Query("page") pageRaw: string | undefined,
    @Query("pageSize") pageSizeRaw: string | undefined,
    @Query("sort") sortRaw: string | undefined,
    @Query("order") orderRaw: string | undefined,
    @Query("q") qRaw: string | undefined,
    @Query("status") statusRaw: string | undefined,
    @Query("category") categoryRaw: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<
    | {
        ok: true;
        projects: readonly unknown[];
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
      }
    | Failure
  > {
    const actor = await this.actor(header, res);
    if (AdminResourcesController.isFailure(actor)) return actor;

    const parsed = parsePageQuery(
      { page: pageRaw, pageSize: pageSizeRaw, sort: sortRaw, order: orderRaw },
      projectSorts,
      { field: "sortOrder", direction: "asc" },
    );
    if (!parsed.ok) {
      res.status(400);
      return { ok: false, error: parsed.error };
    }

    const where: Prisma.ProjectWhereInput = {};
    const status = statusRaw?.trim().toUpperCase();
    if (status === "DRAFT" || status === "PUBLISHED") where.status = status;
    const category = categoryRaw?.trim();
    if (category) {
      if (!(projectCategorySlugs as readonly string[]).includes(category)) {
        res.status(400);
        return { ok: false, error: "category_invalid" };
      }
      where.category = { in: storedCategoriesFor(category as ProjectCategorySlug) as never };
    }
    const search = qRaw?.trim();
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
        orderBy: [
          { [parsed.value.sort.field]: parsed.value.sort.direction },
          { slug: "asc" },
        ] as Prisma.ProjectOrderByWithRelationInput[],
        skip: parsed.value.skip,
        take: parsed.value.take,
        // The list renders the row and its state only: no components, no relations, and an
        // explicit select so a column added later does not travel to the dashboard unasked.
        select: {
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
        },
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      ok: true,
      projects: rows.map(toAdminProjectList),
      page: parsed.value.page,
      pageSize: parsed.value.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / parsed.value.pageSize)),
    };
  }

  @Get("projects/:slug")
  async oneProject(
    @Headers("authorization") header: string | undefined,
    @Param("slug") slug: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; project: unknown } | Failure> {
    const actor = await this.actor(header, res);
    if (AdminResourcesController.isFailure(actor)) return actor;

    const row = await this.prisma.project.findUnique({
      where: { slug },
      include: {
        components: { orderBy: { sortOrder: "asc" } },
        relationsOut: { include: { target: true }, orderBy: { sortOrder: "asc" } },
      },
    });
    if (!row) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }
    return { ok: true, project: toAdminProject(row) };
  }

  @Post("projects")
  @HttpCode(201)
  async createProject(
    @Headers("authorization") header: string | undefined,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; project: unknown } | Failure> {
    const actor = await this.actor(header, res, "project:update");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const parsed = parseProjectInput(body);
    if (!parsed.ok) {
      res.status(400);
      return { ok: false, error: parsed.error };
    }

    const input = parsed.value;
    const existing = await this.prisma.project.findUnique({ where: { slug: input.slug } });
    if (existing) {
      res.status(409);
      return { ok: false, error: "slug_taken" };
    }

    const targets = await this.targetsFor(input.related, input.slug);
    if (!targets.ok) {
      res.status(400);
      return targets;
    }

    const created = await this.prisma.project.create({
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
          create: targets.rows.map((row, index) => ({
            targetId: row.targetId,
            labelAr: row.labelAr,
            labelEn: row.labelEn,
            sortOrder: index,
          })),
        },
      },
    });

    const row = await this.fullProject(created.id);

    await this.auth.recordAudit({
      adminUserId: actor.id,
      action: "project.create",
      entity: "Project",
      entityId: row.slug,
      detail: { status: row.status },
    });

    return { ok: true, project: toAdminProject(row) };
  }

  @Patch("projects/:slug")
  async updateProject(
    @Headers("authorization") header: string | undefined,
    @Param("slug") slug: string,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; project: unknown } | Failure> {
    const actor = await this.actor(header, res, "project:update");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const parsed = parseProjectPatch(body);
    if (!parsed.ok) {
      res.status(400);
      return { ok: false, error: parsed.error };
    }

    const existing = await this.prisma.project.findUnique({ where: { slug } });
    if (!existing) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }

    const patch = parsed.value;
    const targets =
      patch.related === undefined ? null : await this.targetsFor(patch.related, existing.slug);
    if (targets && !targets.ok) {
      res.status(400);
      return targets;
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

    const updated = await this.prisma.project.update({ where: { slug }, data });

    // The two lists are replaced wholesale when they are sent: an edit is the new truth.
    if (patch.components !== undefined || targets) {
      await this.prisma.$transaction(async (tx) => {
        if (patch.components !== undefined) {
          await tx.projectComponent.deleteMany({ where: { projectId: updated.id } });
          if (patch.components.length > 0) {
            await tx.projectComponent.createMany({
              data: patch.components.map((component, index) => ({
                projectId: updated.id,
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

        if (targets && targets.ok) {
          await tx.projectRelation.deleteMany({ where: { sourceId: updated.id } });
          if (targets.rows.length > 0) {
            await tx.projectRelation.createMany({
              data: targets.rows.map((row, index) => ({
                sourceId: updated.id,
                targetId: row.targetId,
                labelAr: row.labelAr,
                labelEn: row.labelEn,
                sortOrder: index,
              })),
            });
          }
        }
      });
    }

    const row = await this.fullProject(updated.id);

    await this.auth.recordAudit({
      adminUserId: actor.id,
      action: patch.status !== undefined ? "project.status" : "project.update",
      entity: "Project",
      entityId: row.slug,
      detail: patch.status !== undefined ? { status: row.status } : { fields: Object.keys(patch) },
    });

    return { ok: true, project: toAdminProject(row) };
  }

  @Delete("projects/:slug")
  async deleteProject(
    @Headers("authorization") header: string | undefined,
    @Param("slug") slug: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true } | Failure> {
    const actor = await this.actor(header, res, "project:delete");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const existing = await this.prisma.project.findUnique({ where: { slug } });
    if (!existing) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }

    await this.prisma.project.delete({ where: { slug } });
    await this.auth.recordAudit({
      adminUserId: actor.id,
      action: "project.delete",
      entity: "Project",
      entityId: slug,
    });

    return { ok: true };
  }

  /* ---------- contact messages ---------- */

  /**
   * One page of contact messages. `limit` is still honoured as a page size so the overview
   * card, which asks for five, keeps working without a second parameter name.
   */
  @Get("messages")
  async listMessages(
    @Headers("authorization") header: string | undefined,
    @Query("status") statusRaw: string | undefined,
    @Query("limit") limitRaw: string | undefined,
    @Query("page") pageRaw: string | undefined,
    @Query("pageSize") pageSizeRaw: string | undefined,
    @Query("sort") sortRaw: string | undefined,
    @Query("order") orderRaw: string | undefined,
    @Query("q") qRaw: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<
    | {
        ok: true;
        messages: readonly unknown[];
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
      }
    | Failure
  > {
    const actor = await this.actor(header, res);
    if (AdminResourcesController.isFailure(actor)) return actor;

    const parsed = parsePageQuery(
      { page: pageRaw, pageSize: pageSizeRaw ?? limitRaw, sort: sortRaw, order: orderRaw },
      messageSorts,
      { field: "createdAt", direction: "desc" },
    );
    if (!parsed.ok) {
      res.status(400);
      return { ok: false, error: parsed.error };
    }

    const status = statusRaw ? parseContactStatus(statusRaw) : null;
    const where: Prisma.ContactMessageWhereInput = status ? { status } : {};
    const search = qRaw?.trim();
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { subject: { contains: search, mode: "insensitive" } },
        { message: { contains: search, mode: "insensitive" } },
      ];
    }

    const [rows, total] = await Promise.all([
      this.prisma.contactMessage.findMany({
        where,
        orderBy: [
          { [parsed.value.sort.field]: parsed.value.sort.direction },
        ] as Prisma.ContactMessageOrderByWithRelationInput[],
        skip: parsed.value.skip,
        take: parsed.value.take,
      }),
      this.prisma.contactMessage.count({ where }),
    ]);

    return {
      ok: true,
      messages: rows.map(toAdminMessage),
      page: parsed.value.page,
      pageSize: parsed.value.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / parsed.value.pageSize)),
    };
  }

  @Patch("messages/:id")
  async updateMessage(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; message: unknown } | Failure> {
    const actor = await this.actor(header, res, "message:update");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const raw = (body ?? {}) as Record<string, unknown>;
    const status = parseContactStatus(raw["status"]);
    if (!status) {
      res.status(400);
      return { ok: false, error: "status_invalid" };
    }

    const existing = await this.prisma.contactMessage.findUnique({ where: { id } });
    if (!existing) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }

    const row = await this.prisma.contactMessage.update({
      where: { id },
      data: {
        status,
        // The first time anyone opens it, the timestamp is set and never moved again.
        ...(existing.readAt === null && status !== "NEW" ? { readAt: new Date() } : {}),
      },
    });

    await this.auth.recordAudit({
      adminUserId: actor.id,
      action: "message.status",
      entity: "ContactMessage",
      entityId: id,
      detail: { from: existing.status, to: status },
    });

    return { ok: true, message: toAdminMessage(row) };
  }

  /* ---------- tech stack ---------- */

  @Get("tech-groups")
  async listTechGroups(
    @Headers("authorization") header: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; groups: readonly unknown[] } | Failure> {
    const actor = await this.actor(header, res);
    if (AdminResourcesController.isFailure(actor)) return actor;

    const rows = await this.prisma.techGroup.findMany({
      orderBy: [{ sortOrder: "asc" }, { titleEn: "asc" }],
      include: { items: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] } },
    });
    return { ok: true, groups: rows.map(toAdminTechGroup) };
  }

  @Post("tech-groups")
  @HttpCode(201)
  async createTechGroup(
    @Headers("authorization") header: string | undefined,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; group: unknown } | Failure> {
    const actor = await this.actor(header, res, "project:update");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const parsed = parseTechGroup(body);
    if (!parsed.ok) {
      res.status(400);
      return { ok: false, error: parsed.error };
    }

    const input = parsed.value;
    const row = await this.prisma.techGroup.create({
      data: {
        titleAr: input.titleAr,
        titleEn: input.titleEn,
        descriptionAr: input.descriptionAr,
        descriptionEn: input.descriptionEn,
        sortOrder: input.sortOrder,
        items: {
          create: input.items.map((item, index) => ({
            name: item.name,
            nameAr: item.nameAr,
            iconKey: item.iconKey,
            isOther: item.isOther,
            sortOrder: index,
          })),
        },
      },
      include: { items: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] } },
    });

    await this.auth.recordAudit({
      adminUserId: actor.id,
      action: "tech.create",
      entity: "TechGroup",
      entityId: row.id,
      detail: { title: row.titleEn, items: row.items.length },
    });

    return { ok: true, group: toAdminTechGroup(row) };
  }

  @Patch("tech-groups/:id")
  async updateTechGroup(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; group: unknown } | Failure> {
    const actor = await this.actor(header, res, "project:update");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const parsed = parseTechGroupPatch(body);
    if (!parsed.ok) {
      res.status(400);
      return { ok: false, error: parsed.error };
    }

    const existing = await this.prisma.techGroup.findUnique({ where: { id } });
    if (!existing) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }

    const patch = parsed.value;
    const data: Prisma.TechGroupUpdateInput = {};
    if (patch.titleAr !== undefined) data.titleAr = patch.titleAr;
    if (patch.titleEn !== undefined) data.titleEn = patch.titleEn;
    if (patch.descriptionAr !== undefined) data.descriptionAr = patch.descriptionAr;
    if (patch.descriptionEn !== undefined) data.descriptionEn = patch.descriptionEn;
    if (patch.sortOrder !== undefined) data.sortOrder = patch.sortOrder;

    await this.prisma.$transaction(async (tx) => {
      await tx.techGroup.update({ where: { id }, data });
      if (patch.items !== undefined) {
        await tx.techItem.deleteMany({ where: { groupId: id } });
        if (patch.items.length > 0) {
          await tx.techItem.createMany({
            data: patch.items.map((item, index) => ({
              groupId: id,
              name: item.name,
              nameAr: item.nameAr,
              iconKey: item.iconKey,
              isOther: item.isOther,
              sortOrder: index,
            })),
          });
        }
      }
    });

    const row = await this.prisma.techGroup.findUniqueOrThrow({
      where: { id },
      include: { items: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] } },
    });

    await this.auth.recordAudit({
      adminUserId: actor.id,
      action: "tech.update",
      entity: "TechGroup",
      entityId: id,
      detail: { fields: Object.keys(patch) },
    });

    return { ok: true, group: toAdminTechGroup(row) };
  }

  @Delete("tech-groups/:id")
  async deleteTechGroup(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true } | Failure> {
    const actor = await this.actor(header, res, "project:update");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const existing = await this.prisma.techGroup.findUnique({ where: { id } });
    if (!existing) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }

    await this.prisma.techGroup.delete({ where: { id } });
    await this.auth.recordAudit({
      adminUserId: actor.id,
      action: "tech.delete",
      entity: "TechGroup",
      entityId: id,
      detail: { title: existing.titleEn },
    });

    return { ok: true };
  }

  /* ---------- about storyboard ---------- */

  @Get("story-chapters")
  async listStoryChapters(
    @Headers("authorization") header: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; chapters: readonly unknown[] } | Failure> {
    const actor = await this.actor(header, res);
    if (AdminResourcesController.isFailure(actor)) return actor;

    const rows = await this.prisma.storyChapter.findMany({
      orderBy: [{ sortOrder: "asc" }, { titleEn: "asc" }],
    });
    return { ok: true, chapters: rows.map(toAdminStoryChapter) };
  }

  @Post("story-chapters")
  @HttpCode(201)
  async createStoryChapter(
    @Headers("authorization") header: string | undefined,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; chapter: unknown } | Failure> {
    const actor = await this.actor(header, res, "project:update");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const parsed = parseStoryChapter(body);
    if (!parsed.ok) {
      res.status(400);
      return { ok: false, error: parsed.error };
    }

    const taken = await this.prisma.storyChapter.findUnique({
      where: { slug: parsed.value.slug },
      select: { id: true },
    });
    if (taken) {
      res.status(409);
      return { ok: false, error: "slug_taken" };
    }

    const row = await this.prisma.storyChapter.create({
      data: {
        ...parsed.value,
        projects: [...parsed.value.projects],
        stack: [...parsed.value.stack],
      },
    });

    await this.auth.recordAudit({
      adminUserId: actor.id,
      action: "story.create",
      entity: "StoryChapter",
      entityId: row.id,
      detail: { slug: row.slug, title: row.titleEn },
    });

    return { ok: true, chapter: toAdminStoryChapter(row) };
  }

  @Patch("story-chapters/:id")
  async updateStoryChapter(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; chapter: unknown } | Failure> {
    const actor = await this.actor(header, res, "project:update");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const parsed = parseStoryChapterPatch(body);
    if (!parsed.ok) {
      res.status(400);
      return { ok: false, error: parsed.error };
    }

    const existing = await this.prisma.storyChapter.findUnique({ where: { id } });
    if (!existing) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }

    const patch = parsed.value;
    if (patch.slug && patch.slug !== existing.slug) {
      const taken = await this.prisma.storyChapter.findUnique({
        where: { slug: patch.slug },
        select: { id: true },
      });
      if (taken) {
        res.status(409);
        return { ok: false, error: "slug_taken" };
      }
    }

    const data: Record<string, unknown> = {};
    for (const key of [
      "slug",
      "year",
      "sectorAr",
      "sectorEn",
      "titleAr",
      "titleEn",
      "bodyAr",
      "bodyEn",
      "projects",
      "stack",
      "published",
      "sortOrder",
    ] as const) {
      if (patch[key] !== undefined) data[key] = patch[key];
    }

    const row = await this.prisma.storyChapter.update({
      where: { id },
      data: data as Prisma.StoryChapterUpdateInput,
    });

    await this.auth.recordAudit({
      adminUserId: actor.id,
      action: "story.update",
      entity: "StoryChapter",
      entityId: id,
      detail: { fields: Object.keys(patch) },
    });

    return { ok: true, chapter: toAdminStoryChapter(row) };
  }

  @Delete("story-chapters/:id")
  async deleteStoryChapter(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true } | Failure> {
    const actor = await this.actor(header, res, "project:update");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const existing = await this.prisma.storyChapter.findUnique({ where: { id } });
    if (!existing) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }

    await this.prisma.storyChapter.delete({ where: { id } });
    await this.auth.recordAudit({
      adminUserId: actor.id,
      action: "story.delete",
      entity: "StoryChapter",
      entityId: id,
      detail: { slug: existing.slug, title: existing.titleEn },
    });

    return { ok: true };
  }

  /* ---------- admin users ---------- */

  @Get("users")
  async listUsers(
    @Headers("authorization") header: string | undefined,
    @Query("page") pageRaw: string | undefined,
    @Query("pageSize") pageSizeRaw: string | undefined,
    @Query("sort") sortRaw: string | undefined,
    @Query("order") orderRaw: string | undefined,
    @Query("q") qRaw: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<
    | {
        ok: true;
        users: readonly AdminUserRow[];
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
      }
    | Failure
  > {
    const actor = await this.actor(header, res);
    if (AdminResourcesController.isFailure(actor)) return actor;

    const parsed = parsePageQuery(
      { page: pageRaw, pageSize: pageSizeRaw, sort: sortRaw, order: orderRaw },
      userSorts,
      { field: "createdAt", direction: "asc" },
    );
    if (!parsed.ok) {
      res.status(400);
      return { ok: false, error: parsed.error };
    }

    const search = qRaw?.trim();
    const where: Prisma.AdminUserWhereInput = search
      ? { email: { contains: search, mode: "insensitive" } }
      : {};

    const [rows, total] = await Promise.all([
      this.prisma.adminUser.findMany({
        where,
        orderBy: [
          { [parsed.value.sort.field]: parsed.value.sort.direction },
        ] as Prisma.AdminUserOrderByWithRelationInput[],
        skip: parsed.value.skip,
        take: parsed.value.take,
      }),
      this.prisma.adminUser.count({ where }),
    ]);

    return {
      ok: true,
      users: rows.map(toAdminUserRow),
      page: parsed.value.page,
      pageSize: parsed.value.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / parsed.value.pageSize)),
    };
  }

  @Post("users")
  @HttpCode(201)
  async createUser(
    @Headers("authorization") header: string | undefined,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; user: AdminUserRow } | Failure> {
    const actor = await this.actor(header, res, "admin:manage");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const parsed = parseAdminUserInput(body);
    if (!parsed.ok) {
      res.status(400);
      return { ok: false, error: parsed.error };
    }

    const input = parsed.value;
    const existing = await this.prisma.adminUser.findUnique({ where: { email: input.email } });
    if (existing) {
      res.status(409);
      return { ok: false, error: "email_taken" };
    }

    const row = await this.prisma.adminUser.create({
      data: {
        email: input.email,
        name: input.name,
        role: input.role,
        passwordHash: await hashPassword(input.password),
      },
    });

    await this.auth.recordAudit({
      adminUserId: actor.id,
      action: "admin.create",
      entity: "AdminUser",
      entityId: row.id,
      detail: { email: row.email, role: row.role },
    });

    return { ok: true, user: toAdminUserRow(row) };
  }

  @Patch("users/:id")
  async updateUser(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; user: AdminUserRow } | Failure> {
    const actor = await this.actor(header, res, "admin:manage");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const parsed = parseAdminUserPatch(body);
    if (!parsed.ok) {
      res.status(400);
      return { ok: false, error: parsed.error };
    }

    const existing = await this.prisma.adminUser.findUnique({ where: { id } });
    if (!existing) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }

    const patch = parsed.value;
    if (patch.role !== undefined && patch.role !== "OWNER" && existing.role === "OWNER") {
      if (id === actor.id) {
        res.status(409);
        return { ok: false, error: "self_demote" };
      }
      const owners = await this.prisma.adminUser.count({ where: { role: "OWNER" } });
      if (owners <= 1) {
        res.status(409);
        return { ok: false, error: "last_owner" };
      }
    }

    const data: Prisma.AdminUserUpdateInput = {};
    if (patch.name !== undefined) data.name = patch.name;
    if (patch.role !== undefined) data.role = patch.role;
    if (patch.password !== undefined) data.passwordHash = await hashPassword(patch.password);

    const row = await this.prisma.adminUser.update({ where: { id }, data });

    await this.auth.recordAudit({
      adminUserId: actor.id,
      action: patch.password !== undefined ? "admin.password" : "admin.update",
      entity: "AdminUser",
      entityId: id,
      detail: {
        ...(patch.name !== undefined ? { name: row.name } : {}),
        ...(patch.role !== undefined ? { role: row.role } : {}),
      },
    });

    return { ok: true, user: toAdminUserRow(row) };
  }

  @Delete("users/:id")
  async deleteUser(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true } | Failure> {
    const actor = await this.actor(header, res, "admin:manage");
    if (AdminResourcesController.isFailure(actor)) return actor;

    if (id === actor.id) {
      res.status(409);
      return { ok: false, error: "self_delete" };
    }

    const existing = await this.prisma.adminUser.findUnique({ where: { id } });
    if (!existing) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }

    if (existing.role === "OWNER") {
      const owners = await this.prisma.adminUser.count({ where: { role: "OWNER" } });
      if (owners <= 1) {
        res.status(409);
        return { ok: false, error: "last_owner" };
      }
    }

    await this.prisma.adminUser.delete({ where: { id } });
    await this.auth.recordAudit({
      adminUserId: actor.id,
      action: "admin.delete",
      entity: "AdminUser",
      entityId: id,
      detail: { email: existing.email },
    });

    return { ok: true };
  }
}
