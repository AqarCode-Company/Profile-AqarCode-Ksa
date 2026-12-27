import { describe, expect, test } from "bun:test";

import {
  hashContentPreviewToken,
  lookupPreviewSession,
  redeemPreviewToken,
} from "./content-preview.service";

type Row = {
  tokenHash: string;
  sessionTokenHash: string | null;
  redeemedAt: Date | null;
  expiresAt: Date;
  contentType: "SERVICE" | "PLAN" | "CONTACT_DETAILS";
  contentId: string;
};

/** Just enough of the Prisma client to exercise the two statements the routes use. */
function fakePrisma(rows: Row[]) {
  return {
    contentPreviewToken: {
      updateMany: async (args: {
        where: { tokenHash: string };
        data: { sessionTokenHash: string; redeemedAt: Date };
      }) => {
        const row = rows.find((candidate) => candidate.tokenHash === args.where.tokenHash);
        const claimable =
          row &&
          row.sessionTokenHash === null &&
          row.redeemedAt === null &&
          row.expiresAt.getTime() > Date.now();
        if (!row || !claimable) return { count: 0 };
        row.sessionTokenHash = args.data.sessionTokenHash;
        row.redeemedAt = args.data.redeemedAt;
        return { count: 1 };
      },
      findUnique: async (args: { where: { sessionTokenHash?: string; tokenHash?: string } }) => {
        if (args.where.tokenHash) {
          return rows.find((row) => row.tokenHash === args.where.tokenHash) ?? null;
        }
        return rows.find((row) => row.sessionTokenHash === args.where.sessionTokenHash) ?? null;
      },
    },
  };
}

function row(overrides: Partial<Row> = {}): Row {
  return {
    tokenHash: hashContentPreviewToken("t".repeat(40)),
    sessionTokenHash: null,
    redeemedAt: null,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    contentType: "SERVICE",
    contentId: "design",
    ...overrides,
  };
}

describe("redeeming a preview token", () => {
  test("exchanges the token once and returns the grant", async () => {
    const rows = [row()];
    const prisma = fakePrisma(rows);

    const redeemed = await redeemPreviewToken(prisma, "t".repeat(40));
    expect(redeemed?.contentType).toBe("SERVICE");
    expect(redeemed?.contentId).toBe("design");
    expect(redeemed?.session.length).toBeGreaterThan(31);

    // The row now carries the session's hash, never the secret itself.
    expect(rows[0]?.sessionTokenHash).toBe(hashContentPreviewToken(redeemed?.session ?? ""));
    expect(rows[0]?.redeemedAt).toBeInstanceOf(Date);
  });

  test("a second caller gets nothing: the token is single use", async () => {
    const prisma = fakePrisma([row()]);
    expect(await redeemPreviewToken(prisma, "t".repeat(40))).not.toBeNull();
    expect(await redeemPreviewToken(prisma, "t".repeat(40))).toBeNull();
  });

  test("an expired token is refused", async () => {
    const prisma = fakePrisma([row({ expiresAt: new Date(Date.now() - 1000) })]);
    expect(await redeemPreviewToken(prisma, "t".repeat(40))).toBeNull();
  });

  test("a token that is too short or not a string is refused without a query", async () => {
    const prisma = fakePrisma([row()]);
    expect(await redeemPreviewToken(prisma, "short")).toBeNull();
    expect(await redeemPreviewToken(prisma, undefined as unknown as string)).toBeNull();
  });
});

describe("looking up a preview session", () => {
  test("finds the grant behind a redeemed session", async () => {
    const prisma = fakePrisma([row()]);
    const redeemed = await redeemPreviewToken(prisma, "t".repeat(40));

    const found = await lookupPreviewSession(prisma, redeemed?.session ?? "");
    expect(found?.contentType).toBe("SERVICE");
    expect(found?.contentId).toBe("design");
  });

  test("misses an unknown session, an unredeemed row and an expired one", async () => {
    const prisma = fakePrisma([row()]);
    const redeemed = await redeemPreviewToken(prisma, "t".repeat(40));
    expect(await lookupPreviewSession(prisma, "z".repeat(43))).toBeNull();

    const unredeemed = fakePrisma([
      row({ sessionTokenHash: hashContentPreviewToken("s".repeat(43)) }),
    ]);
    expect(await lookupPreviewSession(unredeemed, "s".repeat(43))).toBeNull();

    const expired = fakePrisma([
      row({
        sessionTokenHash: hashContentPreviewToken("e".repeat(43)),
        redeemedAt: new Date(),
        expiresAt: new Date(Date.now() - 1000),
      }),
    ]);
    expect(await lookupPreviewSession(expired, "e".repeat(43))).toBeNull();

    expect(redeemed).not.toBeNull();
  });
});
