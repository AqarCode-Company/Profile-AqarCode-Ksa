import { Injectable } from "@nestjs/common";
import type { AdminUser } from "@prisma/client";
import { CONTACT_DETAILS_ID, contactPublishBlockers } from "@ms-realestate/contracts";

import { AuthService } from "../admin/auth.service";
import { PrismaService } from "../prisma/prisma.service";
import type { ContentResult } from "./content.service";

/** Field limits, so a pasted essay cannot become a link. */
export const CONTACT_LIMITS = { email: 120, phone: 40, href: 300, availability: 200 } as const;

export type ContactFields = {
  readonly email: string;
  readonly phone: string;
  readonly phoneHref: string;
  readonly whatsappHref: string;
  readonly linkedinHref: string;
  readonly githubHref: string;
  readonly availabilityEn: string;
  readonly availabilityAr: string;
};

/** What the dashboard may save: strings, trimmed and capped, with no rule applied yet. */
export function parseContactDetails(body: unknown): ContactFields {
  const raw = (body ?? {}) as Record<string, unknown>;
  const text = (key: keyof ContactFields, limit: number): string => {
    const value = raw[key];
    return typeof value === "string" ? value.trim().slice(0, limit) : "";
  };
  return {
    email: text("email", CONTACT_LIMITS.email),
    phone: text("phone", CONTACT_LIMITS.phone),
    phoneHref: text("phoneHref", CONTACT_LIMITS.href),
    whatsappHref: text("whatsappHref", CONTACT_LIMITS.href),
    linkedinHref: text("linkedinHref", CONTACT_LIMITS.href),
    githubHref: text("githubHref", CONTACT_LIMITS.href),
    availabilityEn: text("availabilityEn", CONTACT_LIMITS.availability),
    availabilityAr: text("availabilityAr", CONTACT_LIMITS.availability),
  };
}

/**
 * The contact details as content: one row, published only when every channel a visitor uses is
 * complete and well formed. A save that would leave a published row unpublishable takes it off the
 * site in the same transaction, exactly as the pricing table does.
 */
@Injectable()
export class ContactDetailsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auth: AuthService,
  ) {}

  /** What the site may render: the row only while it is published. */
  async published() {
    const row = await this.prisma.contactDetail.findUnique({ where: { id: CONTACT_DETAILS_ID } });
    return row && row.status === "PUBLISHED" ? row : null;
  }

  async forDashboard() {
    return this.prisma.contactDetail.findUnique({ where: { id: CONTACT_DETAILS_ID } });
  }

  async saveDraft(actor: AdminUser, body: unknown): Promise<ContentResult<unknown>> {
    const value = parseContactDetails(body);

    const row = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.contactDetail.upsert({
        where: { id: CONTACT_DETAILS_ID },
        create: { id: CONTACT_DETAILS_ID, ...value },
        update: value,
      });

      const blocker = saved.status === "PUBLISHED" ? contactPublishBlockers(saved) : null;
      const next = blocker
        ? await tx.contactDetail.update({
            where: { id: CONTACT_DETAILS_ID },
            data: { status: "DRAFT", publishedAt: null },
          })
        : saved;

      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: blocker ? "contact.withdraw" : "contact.draft",
        entity: "ContactDetail",
        entityId: CONTACT_DETAILS_ID,
        detail: blocker ? { reason: blocker } : { status: next.status },
      });
      return next;
    });

    return { ok: true, value: row };
  }

  async publish(actor: AdminUser): Promise<ContentResult<unknown>> {
    const existing = await this.prisma.contactDetail.findUnique({
      where: { id: CONTACT_DETAILS_ID },
    });
    if (!existing) return { ok: false, status: 404, error: "not_found" };

    const blocker = contactPublishBlockers(existing);
    if (blocker) return { ok: false, status: 400, error: blocker };

    const row = await this.prisma.$transaction(async (tx) => {
      const published = await tx.contactDetail.update({
        where: { id: CONTACT_DETAILS_ID },
        data: { status: "PUBLISHED", publishedAt: new Date() },
      });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "contact.publish",
        entity: "ContactDetail",
        entityId: CONTACT_DETAILS_ID,
        detail: { email: published.email, phone: published.phone },
      });
      return published;
    });

    return { ok: true, value: row };
  }

  async unpublish(actor: AdminUser): Promise<ContentResult<unknown>> {
    const existing = await this.prisma.contactDetail.findUnique({
      where: { id: CONTACT_DETAILS_ID },
    });
    if (!existing) return { ok: false, status: 404, error: "not_found" };

    const row = await this.prisma.$transaction(async (tx) => {
      const draft = await tx.contactDetail.update({
        where: { id: CONTACT_DETAILS_ID },
        data: { status: "DRAFT", publishedAt: null },
      });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "contact.unpublish",
        entity: "ContactDetail",
        entityId: CONTACT_DETAILS_ID,
        detail: { previousPublishedAt: existing.publishedAt?.toISOString() ?? null },
      });
      return draft;
    });

    return { ok: true, value: row };
  }
}
