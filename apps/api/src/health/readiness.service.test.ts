import { describe, expect, test } from "bun:test";

import type { PrismaService } from "../prisma/prisma.service";
import { ReadinessService } from "./readiness.service";

function prismaWith(query: () => Promise<unknown>, onQuery?: () => void): PrismaService {
  return {
    $queryRaw: () => {
      onQuery?.();
      return query();
    },
  } as unknown as PrismaService;
}

describe("readiness", () => {
  test("ready while the database answers", async () => {
    const readiness = new ReadinessService(
      prismaWith(async () => [{ "?column?": 1 }]),
      20,
    );
    expect(await readiness.check()).toEqual({ ready: true });
  });

  test("not ready when the database refuses, and ready again after it recovers", async () => {
    let failing = true;
    const readiness = new ReadinessService(
      prismaWith(async () => {
        if (failing) throw new Error("connection refused");
        return [{ "?column?": 1 }];
      }),
      20,
    );

    expect(await readiness.check()).toEqual({ ready: false, reason: "database_unreachable" });

    failing = false;
    expect(await readiness.check()).toEqual({ ready: true });
  });

  test("not ready when the check outlives the timeout", async () => {
    const readiness = new ReadinessService(
      prismaWith(() => new Promise(() => undefined)),
      10,
    );
    expect(await readiness.check()).toEqual({ ready: false, reason: "database_unreachable" });
  });

  test("shutting down fails readiness without querying the database", async () => {
    let queries = 0;
    const readiness = new ReadinessService(
      prismaWith(
        async () => [{ "?column?": 1 }],
        () => {
          queries += 1;
        },
      ),
      20,
    );

    readiness.markShuttingDown();

    expect(readiness.isShuttingDown).toBe(true);
    expect(await readiness.check()).toEqual({ ready: false, reason: "shutting_down" });
    expect(queries).toBe(0);
  });
});
