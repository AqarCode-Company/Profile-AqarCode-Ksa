import { Injectable } from "@nestjs/common";
import type { AdminUser, Prisma } from "@prisma/client";

import { parsePageQuery, type PageQueryResult } from "../pagination/page-query";
import { PrismaService } from "../prisma/prisma.service";
import { parseAdminUserInput, parseAdminUserPatch } from "./admin-input";
import { AuthService, hashPassword } from "./auth.service";

export type AdminUserRefusal = {
  readonly ok: false;
  readonly status: 400 | 404 | 409;
  readonly error: string;
};

export type AdminUserResult<T> = { readonly ok: true; readonly value: T } | AdminUserRefusal;

export type AdminUserPage = {
  readonly rows: readonly AdminUser[];
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
  readonly totalPages: number;
};

/** Columns the dashboard may order admin accounts by, and by nothing else. */
export const userSorts = ["createdAt", "email", "role", "name"] as const;

export type AdminUserQuery = {
  readonly page?: string | undefined;
  readonly pageSize?: string | undefined;
  readonly sort?: string | undefined;
  readonly order?: string | undefined;
  readonly q?: string | undefined;
};

/**
 * Admin accounts: the list, and the three mutations that can lock everyone out of the
 * dashboard if they are wrong.
 *
 * The guards that matter - you cannot demote yourself, you cannot delete yourself, and the
 * last owner cannot be demoted or removed - are checked inside the same transaction as the
 * write. Counting owners and then writing in a separate statement leaves a window where two
 * concurrent requests each see two owners and both proceed.
 */
@Injectable()
export class AdminUsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auth: AuthService,
  ) {}

  async list(query: AdminUserQuery): Promise<AdminUserResult<AdminUserPage>> {
    const parsed: PageQueryResult = parsePageQuery(
      { page: query.page, pageSize: query.pageSize, sort: query.sort, order: query.order },
      userSorts,
      { field: "createdAt", direction: "asc" },
    );
    if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

    const search = query.q?.trim();
    const where: Prisma.AdminUserWhereInput = search
      ? { email: { contains: search, mode: "insensitive" } }
      : {};

    const [rows, total] = await Promise.all([
      this.prisma.adminUser.findMany({
        where,
        orderBy: [{ [parsed.value.sort.field]: parsed.value.sort.direction }],
        skip: parsed.value.skip,
        take: parsed.value.take,
      }),
      this.prisma.adminUser.count({ where }),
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

  async create(actor: AdminUser, body: unknown): Promise<AdminUserResult<AdminUser>> {
    const parsed = parseAdminUserInput(body);
    if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

    const input = parsed.value;
    const passwordHash = await hashPassword(input.password);

    const outcome = await this.prisma.$transaction(async (tx) => {
      const taken = await tx.adminUser.findUnique({ where: { email: input.email } });
      if (taken) return { row: null as AdminUser | null, reason: "email_taken" as const };

      const row = await tx.adminUser.create({
        data: {
          email: input.email,
          name: input.name,
          role: input.role,
          passwordHash,
        },
      });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "admin.create",
        entity: "AdminUser",
        entityId: row.id,
        detail: { email: row.email, role: row.role },
      });
      return { row, reason: null };
    });

    if (!outcome.row) return { ok: false, status: 409, error: "email_taken" };
    return { ok: true, value: outcome.row };
  }

  async update(actor: AdminUser, id: string, body: unknown): Promise<AdminUserResult<AdminUser>> {
    const parsed = parseAdminUserPatch(body);
    if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

    const patch = parsed.value;
    const passwordHash =
      patch.password === undefined ? undefined : await hashPassword(patch.password);

    const outcome = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.adminUser.findUnique({ where: { id } });
      if (!existing) return { row: null as AdminUser | null, reason: "not_found" as const };

      const demoting =
        patch.role !== undefined && patch.role !== "OWNER" && existing.role === "OWNER";
      if (demoting) {
        if (id === actor.id) return { row: null, reason: "self_demote" as const };
        const owners = await tx.adminUser.count({ where: { role: "OWNER" } });
        if (owners <= 1) return { row: null, reason: "last_owner" as const };
      }

      const data: Prisma.AdminUserUpdateInput = {};
      if (patch.name !== undefined) data.name = patch.name;
      if (patch.role !== undefined) data.role = patch.role;
      if (passwordHash !== undefined) data.passwordHash = passwordHash;

      const row = await tx.adminUser.update({ where: { id }, data });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: patch.password === undefined ? "admin.update" : "admin.password",
        entity: "AdminUser",
        entityId: id,
        detail: {
          ...(patch.name === undefined ? {} : { name: row.name }),
          ...(patch.role === undefined ? {} : { role: row.role }),
        },
      });
      return { row, reason: null };
    });

    if (!outcome.row) {
      const status = outcome.reason === "not_found" ? 404 : 409;
      return { ok: false, status, error: outcome.reason };
    }
    return { ok: true, value: outcome.row };
  }

  async remove(actor: AdminUser, id: string): Promise<AdminUserResult<true>> {
    if (id === actor.id) return { ok: false, status: 409, error: "self_delete" };

    const outcome = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.adminUser.findUnique({ where: { id } });
      if (!existing) return { removed: false as const, reason: "not_found" as const };

      if (existing.role === "OWNER") {
        const owners = await tx.adminUser.count({ where: { role: "OWNER" } });
        if (owners <= 1) return { removed: false, reason: "last_owner" as const };
      }

      // Sessions cascade with the account, so a deleted admin cannot keep using a live token.
      await tx.adminUser.delete({ where: { id } });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "admin.delete",
        entity: "AdminUser",
        entityId: id,
        detail: { email: existing.email },
      });
      return { removed: true as const, reason: null };
    });

    if (!outcome.removed) {
      return outcome.reason === "not_found"
        ? { ok: false, status: 404, error: "not_found" }
        : { ok: false, status: 409, error: "last_owner" };
    }
    return { ok: true, value: true };
  }
}
