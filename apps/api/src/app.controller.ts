import { Controller, Get } from "@nestjs/common";

/** Root status endpoint so GET / returns 200 instead of a NestJS 404. */
@Controller()
export class AppController {
  @Get()
  root(): { status: "ok"; service: string } {
    return { status: "ok", service: "@ms-realestate/api" };
  }
}
