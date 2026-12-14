import { Injectable } from "@nestjs/common";
import type { AdminUser, ContactMessage, Prisma } from "@prisma/client";

import { parsePageQuery, type PageQueryResult } from "../pagination/page-query";
import { PrismaService } from "../prisma/prisma.service";
import { parseContactStatus } from "./admin-input";
import { AuthService } from "./auth.service";

export type MessageRefusal = {
  readonly ok: false;
  readonly status: 400 | 404;
  readonly error: string;
};

export type MessageResult<T> = { readonly ok: true; readonly value: T } | MessageRefusal;

export type MessagePage = {
  readonly rows: readonly ContactMessage[];
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
  readonly totalPages: number;
};

/** Columns the dashboard may order contact messages by, and by nothing else. */
export const messageSorts = ["createdAt", "name", "email", "status"] as const;

export type MessageQuery = {
  readonly status?: string | undefined;
  readonly page?: string | undefined;
  readonly pageSize?: string | undefined;
  readonly limit?: string | undefined;
  readonly sort?: string | undefined;
  readonly order?: string | undefined;
  readonly q?: string | undefined;
};

/**
 * The contact-message use case: the filtered page the dashboard lists, and the status change
 * that also stamps the first read.
 *
 * Both rules live here rather than in the controller: which columns may be ordered, which
 * fields a search covers, and the fact that `readAt` is written once and never moved.
 */
@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auth: AuthService,
  ) {}

  async list(query: MessageQuery): Promise<MessageResult<MessagePage>> {
    const parsed: PageQueryResult = parsePageQuery(
      {
        page: query.page,
        pageSize: query.pageSize ?? query.limit,
        sort: query.sort,
        order: query.order,
      },
      messageSorts,
      { field: "createdAt", direction: "desc" },
    );
    if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

    const where: Prisma.ContactMessageWhereInput = {};
    if (query.status) {
      const status = parseContactStatus(query.status);
      if (!status) return { ok: false, status: 400, error: "status_invalid" };
      where.status = status;
    }

    const search = query.q?.trim();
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
        orderBy: [{ [parsed.value.sort.field]: parsed.value.sort.direction }],
        skip: parsed.value.skip,
        take: parsed.value.take,
      }),
      this.prisma.contactMessage.count({ where }),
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

  async updateStatus(
    actor: AdminUser,
    id: string,
    body: unknown,
  ): Promise<MessageResult<ContactMessage>> {
    const raw = (body ?? {}) as Record<string, unknown>;
    const status = parseContactStatus(raw["status"]);
    if (!status) return { ok: false, status: 400, error: "status_invalid" };

    const outcome = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.contactMessage.findUnique({ where: { id } });
      if (!existing) return { row: null as ContactMessage | null, missing: true as const };

      const row = await tx.contactMessage.update({
        where: { id },
        data: {
          status,
          // The first time anyone opens it, the timestamp is set and never moved again.
          ...(existing.readAt === null && status !== "NEW" ? { readAt: new Date() } : {}),
        },
      });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "message.status",
        entity: "ContactMessage",
        entityId: id,
        detail: { from: existing.status, to: status },
      });
      return { row, missing: false as const };
    });

    if (!outcome.row) return { ok: false, status: 404, error: "not_found" };
    return { ok: true, value: outcome.row };
  }
}
