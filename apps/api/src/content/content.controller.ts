import { Body, Controller, Get, Headers, HttpCode, Param, Post, Put, Res } from "@nestjs/common";
import type { AdminIdentity } from "@ms-realestate/contracts";
import type { Response } from "express";

import { AuthService } from "../admin/auth.service";
import { bearer } from "../admin/bearer";
import { can, type Permission } from "../admin/permissions";
import { ContentService, type ContentResult } from "./content.service";
import { PlansService } from "./plans.service";
import { ContactDetailsService } from "./contact-details.service";
import { isPlanId } from "./plan-input";
import { isServiceId } from "./content-input";

type Failure = { readonly ok: false; readonly error: string };

/** Publishing marketing copy is an editor's job; the role map is the only check. */
const CONTENT_PERMISSION: Permission = "content:update";

/**
 * The services the public site reads. Published records only, and the fallback for everything
 * else lives in the site's own copy, so an empty table is not an empty page.
 */
@Controller("services")
export class ServicesController {
  constructor(private readonly content: ContentService) {}

  @Get()
  async list(): Promise<{ ok: true; services: readonly unknown[] }> {
    return { ok: true, services: await this.content.listPublished() };
  }
}

/** The plans the public site reads. Published records only; the site falls back to its own copy. */
@Controller("plans")
export class PlansController {
  constructor(private readonly plans: PlansService) {}

  @Get()
  async list(): Promise<{ ok: true; plans: readonly unknown[] }> {
    return { ok: true, plans: await this.plans.listPublished() };
  }
}

/** The dashboard's side: drafts, publish, unpublish. Every action is audited by the service. */
@Controller("admin/services")
export class AdminServicesController {
  constructor(
    private readonly content: ContentService,
    private readonly auth: AuthService,
  ) {}

  private async actor(
    header: string | undefined,
    res: Response,
    permission: Permission = CONTENT_PERMISSION,
  ): Promise<AdminIdentity | Failure> {
    const admin = await this.auth.resolveSession(bearer(header));
    if (!admin) {
      res.status(401);
      return { ok: false, error: "not_signed_in" };
    }
    if (!can(admin.role, permission)) {
      res.status(403);
      return { ok: false, error: "forbidden" };
    }
    return admin;
  }

  private static isFailure(value: AdminIdentity | Failure): value is Failure {
    return (value as Failure).ok === false;
  }

  private answer<T>(res: Response, result: ContentResult<T>): T | Failure {
    if (result.ok) return result.value;
    res.status(result.status);
    return { ok: false, error: result.error };
  }

  @Get()
  async list(
    @Headers("authorization") header: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; services: readonly unknown[] } | Failure> {
    const actor = await this.actor(header, res);
    if (AdminServicesController.isFailure(actor)) return actor;
    return { ok: true, services: await this.content.listForDashboard() };
  }

  @Put(":id")
  async save(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<unknown> {
    const actor = await this.actor(header, res);
    if (AdminServicesController.isFailure(actor)) return actor;
    if (!isServiceId(id)) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }
    const row = await this.content.saveDraft(actor as never, id, body);
    return this.answer(res, row);
  }

  @Post(":id/publish")
  @HttpCode(200)
  async publish(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<unknown> {
    const actor = await this.actor(header, res);
    if (AdminServicesController.isFailure(actor)) return actor;
    if (!isServiceId(id)) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }
    const row = await this.content.publish(actor as never, id);
    return this.answer(res, row);
  }

  @Post(":id/unpublish")
  @HttpCode(200)
  async unpublish(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<unknown> {
    const actor = await this.actor(header, res);
    if (AdminServicesController.isFailure(actor)) return actor;
    if (!isServiceId(id)) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }
    const row = await this.content.unpublish(actor as never, id);
    return this.answer(res, row);
  }
}

/**
 * Plans, on the same pattern as services, with one difference that is the whole point: the
 * service refuses a publish whose prices the owner has not approved, and an owner's publish is
 * what records that approval.
 */
@Controller("admin/plans")
export class AdminPlansController {
  constructor(
    private readonly plans: PlansService,
    private readonly auth: AuthService,
  ) {}

  private async actor(header: string | undefined, res: Response): Promise<AdminIdentity | Failure> {
    const admin = await this.auth.resolveSession(bearer(header));
    if (!admin) {
      res.status(401);
      return { ok: false, error: "not_signed_in" };
    }
    if (!can(admin.role, CONTENT_PERMISSION)) {
      res.status(403);
      return { ok: false, error: "forbidden" };
    }
    return admin;
  }

  @Get()
  async list(
    @Headers("authorization") header: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; plans: readonly unknown[] } | Failure> {
    const actor = await this.actor(header, res);
    if ((actor as Failure).ok === false) return actor as Failure;
    return { ok: true, plans: await this.plans.listForDashboard() };
  }

  @Put(":id")
  async save(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<unknown> {
    const actor = await this.actor(header, res);
    if ((actor as Failure).ok === false) return actor as Failure;
    if (!isPlanId(id)) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }
    return answer(res, await this.plans.saveDraft(actor as never, id, body));
  }

  @Post(":id/publish")
  @HttpCode(200)
  async publish(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<unknown> {
    const actor = await this.actor(header, res);
    if ((actor as Failure).ok === false) return actor as Failure;
    if (!isPlanId(id)) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }
    return answer(res, await this.plans.publish(actor as never, id));
  }

  @Post(":id/unpublish")
  @HttpCode(200)
  async unpublish(
    @Headers("authorization") header: string | undefined,
    @Param("id") id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<unknown> {
    const actor = await this.actor(header, res);
    if ((actor as Failure).ok === false) return actor as Failure;
    if (!isPlanId(id)) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }
    return answer(res, await this.plans.unpublish(actor as never, id));
  }
}

function answer<T>(res: Response, result: ContentResult<T>): T | Failure {
  if (result.ok) return result.value;
  res.status(result.status);
  return { ok: false, error: result.error };
}

/** The contact details the public site reads. Null until a complete record is published. */
@Controller("contact-details")
export class ContactDetailsController {
  constructor(private readonly details: ContactDetailsService) {}

  @Get()
  async read(): Promise<{ ok: true; details: unknown }> {
    return { ok: true, details: await this.details.published() };
  }
}

/** The same record, for the dashboard: drafts included, and the publish rules on the way out. */
@Controller("admin/contact-details")
export class AdminContactDetailsController {
  constructor(
    private readonly details: ContactDetailsService,
    private readonly auth: AuthService,
  ) {}

  private async actor(header: string | undefined, res: Response): Promise<AdminIdentity | Failure> {
    const admin = await this.auth.resolveSession(bearer(header));
    if (!admin) {
      res.status(401);
      return { ok: false, error: "not_signed_in" };
    }
    if (!can(admin.role, CONTENT_PERMISSION)) {
      res.status(403);
      return { ok: false, error: "forbidden" };
    }
    return admin;
  }

  @Get()
  async read(
    @Headers("authorization") header: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; details: unknown } | Failure> {
    const actor = await this.actor(header, res);
    if ((actor as Failure).ok === false) return actor as Failure;
    return { ok: true, details: await this.details.forDashboard() };
  }

  @Put()
  async save(
    @Headers("authorization") header: string | undefined,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<unknown> {
    const actor = await this.actor(header, res);
    if ((actor as Failure).ok === false) return actor as Failure;
    return answer(res, await this.details.saveDraft(actor as never, body));
  }

  @Post("publish")
  @HttpCode(200)
  async publish(
    @Headers("authorization") header: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<unknown> {
    const actor = await this.actor(header, res);
    if ((actor as Failure).ok === false) return actor as Failure;
    return answer(res, await this.details.publish(actor as never));
  }

  @Post("unpublish")
  @HttpCode(200)
  async unpublish(
    @Headers("authorization") header: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<unknown> {
    const actor = await this.actor(header, res);
    if ((actor as Failure).ok === false) return actor as Failure;
    return answer(res, await this.details.unpublish(actor as never));
  }
}
