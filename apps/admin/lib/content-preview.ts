"use server";

import { redirect } from "next/navigation";

import { apiFetch, sessionToken } from "./api";

type PreviewContentType = "SERVICE" | "PLAN" | "CONTACT_DETAILS";

export async function createContentPreviewHref(
  contentType: PreviewContentType,
  contentId: string,
): Promise<string | null> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await apiFetch<{ ok: boolean; token: string }>("/admin/content-preview-tokens", {
    method: "POST",
    token,
    body: JSON.stringify({ contentType, contentId }),
  });
  if (!result.ok || !result.data?.token) return null;

  const base = (process.env["SITE_BASE_URL"] ?? "http://127.0.0.1:3001").replace(/\/+$/, "");
  return `${base}/api/content-preview?token=${encodeURIComponent(result.data.token)}`;
}
