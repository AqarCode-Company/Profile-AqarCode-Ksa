import { Injectable, Optional } from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";

/** A readiness probe that waits longer than this is treated as a failure. */
export const DEFAULT_READINESS_TIMEOUT_MS = 2000;

export type Readiness =
  | { readonly ready: true }
  | { readonly ready: false; readonly reason: "shutting_down" | "database_unreachable" };

/**
 * Answers one question: can this process serve database-backed requests right now?
 * Liveness (`GET /health`) stays a process check that never touches the database, so a
 * database outage does not make an orchestrator restart a healthy process.
 */
@Injectable()
export class ReadinessService {
  private shuttingDown = false;

  constructor(
    private readonly prisma: PrismaService,
    @Optional()
    private readonly timeoutMs: number = DEFAULT_READINESS_TIMEOUT_MS,
  ) {}

  /** Called on SIGTERM/SIGINT so the probe fails before the server stops taking traffic. */
  markShuttingDown(): void {
    this.shuttingDown = true;
  }

  get isShuttingDown(): boolean {
    return this.shuttingDown;
  }

  async check(): Promise<Readiness> {
    if (this.shuttingDown) return { ready: false, reason: "shutting_down" };

    try {
      await this.withTimeout(this.prisma.$queryRaw`SELECT 1`);
      return { ready: true };
    } catch {
      return { ready: false, reason: "database_unreachable" };
    }
  }

  private withTimeout(work: Promise<unknown>): Promise<unknown> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("readiness_timeout")), this.timeoutMs);
      work.then(
        (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        (error: unknown) => {
          clearTimeout(timer);
          reject(error);
        },
      );
    });
  }
}
