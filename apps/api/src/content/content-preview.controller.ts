import { Body, Controller, Headers, HttpCode, Post, Res } from "@nestjs/common";
import type { Response } from "express";

import { AuthService } from "../admin/auth.service";
import { bearer } from "../admin/bearer";
import { can } from "../admin/permissions";
import { isPlanId } from "./plan-input";
import { isServiceId } from "./content-input";
import { RateLimit } from "../rate-limit/rate-limit.guard";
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

/**
 * The public half of the preview flow: the dashboard issues a link, the site redeems it, and
 * then asks what the cookie it holds is allowed to show.
 *
 * Neither route authenticates with a session - the token and the session secret are the
 * credentials - and neither ever logs them. A used, expired or unknown token answers the
 * same way, so the response says nothing about which it was.
 */
@Controller("content-preview/sessions")
export class ContentPreviewSessionsController {
  constructor(private readonly previews: ContentPreviewService) {}

  /** Single-use: one caller wins the claim, everyone else gets the same 404. */
  @Post()
  @HttpCode(201)
  @RateLimit({ limit: 20, windowMs: 10 * 60 * 1000 })
  async redeem(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<
    | {
        ok: true;
        session: string;
        contentType: PreviewContentType;
        contentId: string;
        expiresAt: string;
      }
    | { ok: false; error: "preview_unavailable" }
  > {
    const token = (body ?? {}) as Record<string, unknown>;
    const value = typeof token["token"] === "string" ? token["token"] : "";
    const redeemed = await this.previews.redeem(value);
    if (!redeemed) {
      res.status(404);
      return { ok: false, error: "preview_unavailable" };
    }

    return {
      ok: true,
      session: redeemed.session,
      contentType: redeemed.contentType,
      contentId: redeemed.contentId,
      expiresAt: redeemed.expiresAt.toISOString(),
    };
  }

  /** Server-to-server: the site asks what its cookie may show. A miss is a plain null. */
  @Post("lookup")
  @HttpCode(200)
  @RateLimit({ limit: 120, windowMs: 10 * 60 * 1000 })
  async lookup(@Body() body: unknown): Promise<{
    ok: true;
    preview: { contentType: PreviewContentType; contentId: string; expiresAt: string } | null;
  }> {
    const input = (body ?? {}) as Record<string, unknown>;
    const session = typeof input["session"] === "string" ? input["session"] : "";
    const found = await this.previews.lookup(session);
    return {
      ok: true,
      preview: found ? { ...found, expiresAt: found.expiresAt.toISOString() } : null,
    };
  }
}
