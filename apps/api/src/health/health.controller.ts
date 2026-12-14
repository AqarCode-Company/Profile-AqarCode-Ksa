import { Controller, Get, HttpCode, Res } from "@nestjs/common";
import type { Response } from "express";

import { ReadinessService } from "./readiness.service";

@Controller("health")
export class HealthController {
  constructor(private readonly readiness: ReadinessService) {}

  /** Liveness: cheap, no database, no auth. A failing database must not restart the process. */
  @Get()
  check(): { status: "ok" } {
    return { status: "ok" };
  }

  /** Readiness: 200 only while the database answers and the process is not shutting down. */
  @Get("ready")
  @HttpCode(200)
  async ready(
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ status: "ready" } | { status: "not_ready"; reason: string }> {
    const result = await this.readiness.check();
    if (result.ready) return { status: "ready" };

    res.status(503);
    return { status: "not_ready", reason: result.reason };
  }
}
