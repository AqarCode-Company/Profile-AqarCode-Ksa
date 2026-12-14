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
import type { AdminOverview, AdminUserRow } from "@ms-realestate/contracts";
import type { AdminUser } from "@prisma/client";
import type { Response } from "express";

import { PrismaService } from "../prisma/prisma.service";
import {
  toAdminMessage,
  toAdminProjectList,
  toAdminProject,
  toAdminStoryChapter,
  toAdminTechGroup,
  toAdminUserRow,
} from "./admin-shapes";
import { AuthService } from "./auth.service";
import { StoryChaptersService } from "./story-chapters.service";
import { AdminUsersService } from "./admin-users.service";
import { MessagesService } from "./messages.service";
import { ProjectsService } from "./projects.service";
import { TechGroupsService } from "./tech-groups.service";
import { bearer } from "./bearer";
import { can, type Permission } from "./permissions";

type Failure = { readonly ok: false; readonly error: string };

/** Column allow-lists: the dashboard may order by these and by nothing else. */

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
    private readonly chapters: StoryChaptersService,
    private readonly tech: TechGroupsService,
    private readonly messages: MessagesService,
    private readonly users: AdminUsersService,
    private readonly projects: ProjectsService,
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

    const result = await this.projects.list({
      page: pageRaw,
      pageSize: pageSizeRaw,
      sort: sortRaw,
      order: orderRaw,
      q: qRaw,
      status: statusRaw,
      category: categoryRaw,
    });
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }

    const page = result.value;
    return {
      ok: true,
      projects: page.rows.map(toAdminProjectList),
      page: page.page,
      pageSize: page.pageSize,
      total: page.total,
      totalPages: page.totalPages,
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

    const result = await this.projects.one(slug);
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }
    return { ok: true, project: toAdminProject(result.value) };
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

    const result = await this.projects.create(actor, body);
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }
    return { ok: true, project: toAdminProject(result.value) };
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

    const result = await this.projects.update(actor, slug, body);
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }
    return { ok: true, project: toAdminProject(result.value) };
  }

  @Delete("projects/:slug")
  async deleteProject(
    @Headers("authorization") header: string | undefined,
    @Param("slug") slug: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true } | Failure> {
    const actor = await this.actor(header, res, "project:delete");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const result = await this.projects.remove(actor, slug);
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }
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

    const result = await this.messages.list({
      status: statusRaw,
      page: pageRaw,
      pageSize: pageSizeRaw,
      limit: limitRaw,
      sort: sortRaw,
      order: orderRaw,
      q: qRaw,
    });
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }

    const page = result.value;
    return {
      ok: true,
      messages: page.rows.map(toAdminMessage),
      page: page.page,
      pageSize: page.pageSize,
      total: page.total,
      totalPages: page.totalPages,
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

    const result = await this.messages.updateStatus(actor, id, body);
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }
    return { ok: true, message: toAdminMessage(result.value) };
  }

  /* ---------- tech stack ---------- */

  @Get("tech-groups")
  async listTechGroups(
    @Headers("authorization") header: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; groups: readonly unknown[] } | Failure> {
    const actor = await this.actor(header, res);
    if (AdminResourcesController.isFailure(actor)) return actor;

    const rows = await this.tech.list();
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

    const result = await this.tech.create(actor, body);
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }
    return { ok: true, group: toAdminTechGroup(result.value) };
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

    const result = await this.tech.update(actor, id, body);
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }
    return { ok: true, group: toAdminTechGroup(result.value) };
  }

  @Delete("tech-groups/:id")
  async deleteTechGroup(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true } | Failure> {
    const actor = await this.actor(header, res, "project:delete");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const result = await this.tech.remove(actor, id);
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }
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

    const rows = await this.chapters.list();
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

    const result = await this.chapters.create(actor, body);
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }
    return { ok: true, chapter: toAdminStoryChapter(result.value) };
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

    const result = await this.chapters.update(actor, id, body);
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }
    return { ok: true, chapter: toAdminStoryChapter(result.value) };
  }

  @Delete("story-chapters/:id")
  async deleteStoryChapter(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true } | Failure> {
    const actor = await this.actor(header, res, "project:delete");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const result = await this.chapters.remove(actor, id);
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }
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

    const result = await this.users.list({
      page: pageRaw,
      pageSize: pageSizeRaw,
      sort: sortRaw,
      order: orderRaw,
      q: qRaw,
    });
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }

    const page = result.value;
    return {
      ok: true,
      users: page.rows.map(toAdminUserRow),
      page: page.page,
      pageSize: page.pageSize,
      total: page.total,
      totalPages: page.totalPages,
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

    const result = await this.users.create(actor, body);
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }
    return { ok: true, user: toAdminUserRow(result.value) };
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

    const result = await this.users.update(actor, id, body);
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }
    return { ok: true, user: toAdminUserRow(result.value) };
  }

  @Delete("users/:id")
  async deleteUser(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true } | Failure> {
    const actor = await this.actor(header, res, "admin:manage");
    if (AdminResourcesController.isFailure(actor)) return actor;

    const result = await this.users.remove(actor, id);
    if (!result.ok) {
      res.status(result.status);
      return { ok: false, error: result.error };
    }
    return { ok: true };
  }
}
