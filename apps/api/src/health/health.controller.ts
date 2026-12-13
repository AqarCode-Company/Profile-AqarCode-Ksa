import { Controller, Get } from "@nestjs/common";

/** Cheap liveness probe: no database, no auth, nothing that can be slow. */
@Controller("health")
export class HealthController {
  @Get()
  check(): { status: "ok" } {
    return { status: "ok" };
  }
}
