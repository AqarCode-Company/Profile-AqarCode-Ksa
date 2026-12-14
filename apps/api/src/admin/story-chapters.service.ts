import { Injectable } from "@nestjs/common";
import type { AdminUser, Prisma, StoryChapter } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { parseStoryChapter, parseStoryChapterPatch } from "../story/story-input";
import { AuthService } from "./auth.service";

/** A refusal the use case decided on, carrying the status the HTTP adapter should answer. */
export type StoryChapterRefusal = {
  readonly ok: false;
  readonly status: 400 | 404 | 409;
  readonly error: string;
};

export type StoryChapterResult<T> = { readonly ok: true; readonly value: T } | StoryChapterRefusal;

/** Columns a patch may carry. Anything else in the body is ignored, not trusted. */
const patchable = [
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
] as const;

/**
 * The story-chapter use case: validation, uniqueness, the write and its audit record.
 *
 * The controller used to do all of this inline, which made the rules untestable without HTTP
 * and left the audit record outside the write. Each mutation now runs as one transaction, so a
 * change that cannot be audited is not made at all.
 */
@Injectable()
export class StoryChaptersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auth: AuthService,
  ) {}

  async list(): Promise<readonly StoryChapter[]> {
    return this.prisma.storyChapter.findMany({
      orderBy: [{ sortOrder: "asc" }, { titleEn: "asc" }],
    });
  }

  async create(actor: AdminUser, body: unknown): Promise<StoryChapterResult<StoryChapter>> {
    const parsed = parseStoryChapter(body);
    if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

    const outcome = await this.prisma.$transaction(async (tx) => {
      const taken = await tx.storyChapter.findUnique({
        where: { slug: parsed.value.slug },
        select: { id: true },
      });
      if (taken) return { row: null, reason: "slug_taken" as const };

      const row = await tx.storyChapter.create({
        data: {
          ...parsed.value,
          projects: [...parsed.value.projects],
          stack: [...parsed.value.stack],
        },
      });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "story.create",
        entity: "StoryChapter",
        entityId: row.id,
        detail: { slug: row.slug, title: row.titleEn },
      });
      return { row, reason: null };
    });

    if (!outcome.row) return { ok: false, status: 409, error: outcome.reason ?? "slug_taken" };
    return { ok: true, value: outcome.row };
  }

  async update(
    actor: AdminUser,
    id: string,
    body: unknown,
  ): Promise<StoryChapterResult<StoryChapter>> {
    const parsed = parseStoryChapterPatch(body);
    if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

    const outcome = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.storyChapter.findUnique({ where: { id } });
      if (!existing) return { row: null, reason: "not_found" as const };

      const patch = parsed.value;
      if (patch.slug && patch.slug !== existing.slug) {
        const taken = await tx.storyChapter.findUnique({
          where: { slug: patch.slug },
          select: { id: true },
        });
        if (taken) return { row: null, reason: "slug_taken" as const };
      }

      const data: Record<string, unknown> = {};
      for (const key of patchable) {
        if (patch[key] !== undefined) data[key] = patch[key];
      }

      const row = await tx.storyChapter.update({
        where: { id },
        data: data as Prisma.StoryChapterUpdateInput,
      });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "story.update",
        entity: "StoryChapter",
        entityId: id,
        detail: { fields: Object.keys(patch) },
      });
      return { row, reason: null };
    });

    if (!outcome.row) {
      return outcome.reason === "not_found"
        ? { ok: false, status: 404, error: "not_found" }
        : { ok: false, status: 409, error: "slug_taken" };
    }
    return { ok: true, value: outcome.row };
  }

  async remove(actor: AdminUser, id: string): Promise<StoryChapterResult<true>> {
    const outcome = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.storyChapter.findUnique({ where: { id } });
      if (!existing) return { removed: false as const };

      await tx.storyChapter.delete({ where: { id } });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "story.delete",
        entity: "StoryChapter",
        entityId: id,
        detail: { slug: existing.slug, title: existing.titleEn },
      });
      return { removed: true as const };
    });

    if (!outcome.removed) return { ok: false, status: 404, error: "not_found" };
    return { ok: true, value: true };
  }
}
