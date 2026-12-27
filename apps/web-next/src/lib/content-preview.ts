import { createHash } from "node:crypto";

import { cache } from "react";
import { cookies } from "next/headers";

import { contentSource, postContentJson } from "./content-source";
import { prisma } from "./prisma";

export const CONTENT_PREVIEW_COOKIE = "aq_content_preview";

export type ContentPreview = {
  readonly type: "SERVICE" | "PLAN" | "CONTACT_DETAILS";
  readonly id: string;
};

/** The cookie is an opaque session secret; only its hash is stored with the preview grant. */
export const getContentPreview = cache(async (): Promise<ContentPreview | null> => {
  const value = (await cookies()).get(CONTENT_PREVIEW_COOKIE)?.value;
  if (!value || value.length > 128) return null;

  if (contentSource() === "api") {
    try {
      const body = await postContentJson<{
        preview: { contentType: ContentPreview["type"]; contentId: string } | null;
      }>("/content-preview/sessions/lookup", { session: value });
      return body.preview ? { type: body.preview.contentType, id: body.preview.contentId } : null;
    } catch {
      // An unreachable API means no preview, which is what an unreadable table means today.
      return null;
    }
  }

  try {
    const grant = await prisma.contentPreviewToken.findUnique({
      where: { sessionTokenHash: hash(value) },
    });
    if (!grant || !grant.redeemedAt || grant.expiresAt.getTime() <= Date.now()) return null;
    return { type: grant.contentType, id: grant.contentId };
  } catch {
    return null;
  }
});

export function hashPreviewCookie(value: string): string {
  return hash(value);
}

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}
