import { describe, expect, test } from "bun:test";

import { runWithRequestContext } from "../observability/request-context";
import { AuthService } from "./auth.service";

/** A Prisma stand-in that keeps whatever the audit write was handed. */
function serviceRecording(rows: Record<string, unknown>[]): AuthService {
  const prisma = {
    auditLog: {
      create: async ({ data }: { data: Record<string, unknown> }) => {
        rows.push(data);
        return data;
      },
    },
  };
  return new AuthService(prisma as never);
}

describe("audit records carry where the request came from", () => {
  test("a mutation row records the client address and user agent", async () => {
    const rows: Record<string, unknown>[] = [];

    await runWithRequestContext({ ip: "203.0.113.9", userAgent: "Firefox" }, async () => {
      await serviceRecording(rows).recordAudit({
        adminUserId: "admin-1",
        action: "project.update",
        entity: "Project",
        entityId: "dahab-hostel",
        detail: { from: "DRAFT", to: "PUBLISHED" },
      });
    });

    expect(rows[0]?.["detail"]).toEqual({
      from: "DRAFT",
      to: "PUBLISHED",
      ip: "203.0.113.9",
      userAgent: "Firefox",
    });
  });

  test("a caller that names its own address keeps it", async () => {
    const rows: Record<string, unknown>[] = [];

    await runWithRequestContext({ ip: "203.0.113.9", userAgent: "Firefox" }, async () => {
      await serviceRecording(rows).recordAudit({
        adminUserId: null,
        action: "admin.login_failed",
        entity: "AdminUser",
        detail: { email: "someone@example.com", ip: "198.51.100.1" },
      });
    });

    const detail = rows[0]?.["detail"] as Record<string, unknown>;
    expect(detail["ip"]).toBe("198.51.100.1");
    expect(detail["email"]).toBe("someone@example.com");
  });

  test("outside a request the row is written without an address", async () => {
    const rows: Record<string, unknown>[] = [];

    await serviceRecording(rows).recordAudit({
      adminUserId: "admin-1",
      action: "project.create",
      entity: "Project",
      entityId: "new-slug",
    });

    expect(rows[0]?.["detail"]).toBeUndefined();
  });
});
