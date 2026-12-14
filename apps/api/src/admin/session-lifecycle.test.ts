import { afterEach, describe, expect, setSystemTime, test } from "bun:test";
import type { AdminUser } from "@prisma/client";

import type { PrismaService } from "../prisma/prisma.service";
import { AuthService, SESSION_TTL_DAYS, hashSessionToken } from "./auth.service";

/**
 * The session lifecycle, against a Prisma stand-in that stores rows in a map. These are the
 * paths that decide whether a stolen or abandoned token still works: expiry, revocation,
 * logout, and two sessions on one account living independently.
 */

const admin = { id: "admin_1", email: "sara@aqarcode.dev", role: "OWNER" } as AdminUser;
const otherAdmin = { id: "admin_2", email: "omar@aqarcode.dev", role: "EDITOR" } as AdminUser;
const accounts = new Map([
  [admin.id, admin],
  [otherAdmin.id, otherAdmin],
]);

type Row = {
  id: string;
  tokenHash: string;
  adminUserId: string;
  expiresAt: Date;
  createdIp: string | null;
  userAgent: string | null;
  createdAt: Date;
};

function harness() {
  const rows = new Map<string, Row>();
  let nextId = 0;

  const adminSession = {
    create: async (args: { data: Omit<Row, "id"> }) => {
      nextId += 1;
      const row: Row = { id: `s_${nextId}`, ...args.data };
      rows.set(row.tokenHash, row);
      return row;
    },
    findUnique: async (args: { where: { tokenHash: string } }) => {
      const row = rows.get(args.where.tokenHash);
      if (!row) return null;
      return { ...row, adminUser: accounts.get(row.adminUserId) ?? admin };
    },
    delete: async (args: { where: { id: string } }) => {
      for (const [hash, row] of rows) if (row.id === args.where.id) rows.delete(hash);
      return { id: args.where.id };
    },
    deleteMany: async (args: { where: { tokenHash: string } }) => {
      const had = rows.delete(args.where.tokenHash);
      return { count: had ? 1 : 0 };
    },
  };

  const prisma = { adminSession } as unknown as PrismaService;
  return { auth: new AuthService(prisma), rows };
}

afterEach(() => {
  setSystemTime();
});

describe("session lifecycle", () => {
  test("a live session resolves to its admin", async () => {
    const { auth } = harness();
    const { token } = await auth.createSession(admin.id);

    expect((await auth.resolveSession(token))?.id).toBe(admin.id);
  });

  test("an unknown or absent token resolves to nobody", async () => {
    const { auth } = harness();

    expect(await auth.resolveSession(undefined)).toBeNull();
    expect(await auth.resolveSession("")).toBeNull();
    expect(await auth.resolveSession("not-a-real-token")).toBeNull();
  });

  test("an expired session resolves to nobody and is deleted on sight", async () => {
    const { auth, rows } = harness();
    const { token } = await auth.createSession(admin.id);
    expect(rows.size).toBe(1);

    setSystemTime(new Date(Date.now() + (SESSION_TTL_DAYS + 1) * 24 * 60 * 60 * 1000));

    expect(await auth.resolveSession(token)).toBeNull();
    expect(rows.size).toBe(0);
  });

  test("logout removes that token and leaves a second session working", async () => {
    const { auth, rows } = harness();
    const first = await auth.createSession(admin.id);
    const second = await auth.createSession(admin.id);
    expect(rows.size).toBe(2);

    await auth.deleteSession(first.token);

    expect(await auth.resolveSession(first.token)).toBeNull();
    expect((await auth.resolveSession(second.token))?.id).toBe(admin.id);
  });

  test("revoking one session does not touch another account's session", async () => {
    const { auth } = harness();
    const mine = await auth.createSession(admin.id);
    const theirs = await auth.createSession(otherAdmin.id);

    await auth.deleteSession(mine.token);

    expect(await auth.resolveSession(mine.token)).toBeNull();
    expect((await auth.resolveSession(theirs.token))?.id).toBe(otherAdmin.id);
  });

  test("only the hash is stored, never the token", async () => {
    const { auth, rows } = harness();
    const { token } = await auth.createSession(admin.id);

    expect(rows.has(token)).toBe(false);
    expect(rows.has(hashSessionToken(token))).toBe(true);
  });
});

describe("login throttle", () => {
  test("blocks after eight failures in the window, and clears on success", () => {
    const { auth } = harness();
    for (let attempt = 0; attempt < 8; attempt += 1) auth.noteFailedAttempt("ip:1.2.3.4");

    expect(auth.tooManyAttempts("ip:1.2.3.4")).toBe(true);
    expect(auth.tooManyAttempts("ip:5.6.7.8")).toBe(false);

    auth.clearAttempts("ip:1.2.3.4");
    expect(auth.tooManyAttempts("ip:1.2.3.4")).toBe(false);
  });

  test("the window expires on its own", () => {
    const { auth } = harness();
    for (let attempt = 0; attempt < 8; attempt += 1) auth.noteFailedAttempt("ip:9.9.9.9");
    expect(auth.tooManyAttempts("ip:9.9.9.9")).toBe(true);

    setSystemTime(new Date(Date.now() + 16 * 60 * 1000));
    expect(auth.tooManyAttempts("ip:9.9.9.9")).toBe(false);
  });
});
