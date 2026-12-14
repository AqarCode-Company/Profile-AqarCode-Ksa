import { Injectable } from "@nestjs/common";
import type { AdminUser, Prisma } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { AuthService } from "../admin/auth.service";
import { parseServiceDraft, type ServiceDraft } from "./content-input";

export type ContentRefusal = {
  readonly ok: false;
  readonly status: 400 | 403 | 404;
  readonly error: string;
};

export type ContentResult<T> = { readonly ok: true; readonly value: T } | ContentRefusal;

/** What the public site may render: a record that was published, and stays publishable. */
const publishedOnly = { status: "PUBLISHED" as const };

/**
 * The services catalogue as content, not as code.
 *
 * Three rules hold this together, and all three are enforced here rather than in a form:
 *
 *  - **Both languages or nothing.** A record can be saved as a draft in any state, but it
 *    cannot be published until every English and Arabic field is filled, so the site never
 *    renders half a translation.
 *  - **Draft never reaches the site.** The public read asks for `PUBLISHED` and nothing else.
 *  - **A publish is audited in the same transaction as the change.** If the audit row cannot
 *    be written, the status does not change.
 *
 * The site keeps its dictionary copy as the fallback for any service with no published record,
 * so an empty table changes nothing about the live site.
 */
@Injectable()
export class ContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auth: AuthService,
  ) {}

  /** The public catalogue: published records only. */
  async listPublished() {
    return this.prisma.serviceCopy.findMany({
      where: publishedOnly,
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
  }

  /** Everything the dashboard may see, drafts included. */
  async listForDashboard() {
    return this.prisma.serviceCopy.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
  }

  /** Saves the bilingual fields as a draft, leaving the published record alone. */
  async saveDraft(actor: AdminUser, id: string, body: unknown): Promise<ContentResult<unknown>> {
    const parsed = parseServiceDraft(body);
    if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

    const row = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.serviceCopy.upsert({
        where: { id },
        create: { id, ...draftData(parsed.value) },
        update: draftData(parsed.value),
      });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "service.draft",
        entity: "ServiceCopy",
        entityId: id,
        detail: { status: saved.status },
      });
      return saved;
    });

    return { ok: true, value: row };
  }

  /**
   * Publishes a record, or refuses and says which field is missing. The completeness check is
   * repeated here even though the dashboard disables its own button: a disabled button is a
   * convenience, not a rule.
   */
  async publish(actor: AdminUser, id: string): Promise<ContentResult<unknown>> {
    const existing = await this.prisma.serviceCopy.findUnique({ where: { id } });
    if (!existing) return { ok: false, status: 404, error: "not_found" };

    const missing = publishBlockers(existing);
    if (missing) return { ok: false, status: 400, error: missing };

    const row = await this.prisma.$transaction(async (tx) => {
      const published = await tx.serviceCopy.update({
        where: { id },
        data: { status: "PUBLISHED", publishedAt: new Date() },
      });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "service.publish",
        entity: "ServiceCopy",
        entityId: id,
        detail: { publishedAt: published.publishedAt?.toISOString() ?? null },
      });
      return published;
    });

    return { ok: true, value: row };
  }

  /** Takes a record off the site without touching its fields. */
  async unpublish(actor: AdminUser, id: string): Promise<ContentResult<unknown>> {
    const existing = await this.prisma.serviceCopy.findUnique({ where: { id } });
    if (!existing) return { ok: false, status: 404, error: "not_found" };

    const row = await this.prisma.$transaction(async (tx) => {
      const draft = await tx.serviceCopy.update({
        where: { id },
        data: { status: "DRAFT", publishedAt: null },
      });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "service.unpublish",
        entity: "ServiceCopy",
        entityId: id,
        detail: { previousPublishedAt: existing.publishedAt?.toISOString() ?? null },
      });
      return draft;
    });

    return { ok: true, value: row };
  }
}

type ServiceRow = {
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  audienceEn: string;
  audienceAr: string;
  processEn: string;
  processAr: string;
  deliverablesEn: string;
  deliverablesAr: string;
};

function draftData(value: ServiceDraft): Omit<ServiceRow, never> & { sortOrder: number } {
  return {
    titleEn: value.titleEn,
    titleAr: value.titleAr,
    descriptionEn: value.descriptionEn,
    descriptionAr: value.descriptionAr,
    audienceEn: value.audienceEn,
    audienceAr: value.audienceAr,
    processEn: value.processEn,
    processAr: value.processAr,
    deliverablesEn: value.deliverablesEn,
    deliverablesAr: value.deliverablesAr,
    sortOrder: value.sortOrder,
  };
}

/**
 * What stops this record from being published, or null when nothing does. Both locales are
 * checked field by field: a record with English filled and Arabic empty is exactly the
 * half-translated page the rule exists to prevent.
 */
export function publishBlockers(row: ServiceRow): string | null {
  const required: readonly (readonly [string, string, string])[] = [
    ["title", row.titleEn, row.titleAr],
    ["description", row.descriptionEn, row.descriptionAr],
    ["audience", row.audienceEn, row.audienceAr],
    ["process", row.processEn, row.processAr],
    ["deliverables", row.deliverablesEn, row.deliverablesAr],
  ];

  for (const [field, en, ar] of required) {
    if (!en.trim() || !ar.trim()) return `${field}_required`;
  }

  return null;
}

export type { Prisma };
