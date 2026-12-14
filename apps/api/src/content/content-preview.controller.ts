import { Body, Controller, Headers, HttpCode, Post, Res } from "@nestjs/common";
import type { Response } from "express";

import { AuthService } from "../admin/auth.service";
import { bearer } from "../admin/bearer";
import { can } from "../admin/permissions";
import { isPlanId } from "./plan-input";
import { isServiceId } from "./content-input";
import { ContentPreviewService, type PreviewContentType } from "./content-preview.service";

@Controller("admin/content-preview-tokens")
export class AdminContentPreviewController {
  constructor(
    private readonly auth: AuthService,
    private readonly previews: ContentPreviewService,
  ) {}

  @Post()
  @HttpCode(201)
  async create(
    @Headers("authorization") header: string | undefined,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; token: string; expiresAt: string } | { ok: false; error: string }> {
    const admin = await this.auth.resolveSession(bearer(header));
    if (!admin) {
      res.status(401);
      return { ok: false, error: "not_signed_in" };
    }
    if (!can(admin.role, "content:update")) {
      res.status(403);
      return { ok: false, error: "forbidden" };
    }

    const input = (body ?? {}) as Record<string, unknown>;
    const contentType = input["contentType"];
    const contentId = typeof input["contentId"] === "string" ? input["contentId"] : "";

    const validTarget =
      (contentType === "SERVICE" && isServiceId(contentId)) ||
      (contentType === "PLAN" && isPlanId(contentId)) ||
      (contentType === "CONTACT_DETAILS" && contentId === "site");
    if (!validTarget) {
      res.status(400);
      return { ok: false, error: "invalid_preview_target" };
    }

    const typedContentType = contentType as PreviewContentType;
    if (!(await this.previews.targetExists(typedContentType, contentId))) {
      res.status(404);
      return { ok: false, error: "preview_target_not_found" };
    }

    const issued = await this.previews.issue(admin.id, typedContentType, contentId);
    res.status(201);
    return { ok: true, ...issued, expiresAt: issued.expiresAt.toISOString() };
  }
}
