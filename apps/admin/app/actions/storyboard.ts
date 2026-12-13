"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { apiFetch, sessionToken } from "@/lib/api";
import { errorLabel } from "@/lib/labels";

export interface ChapterFormState {
  readonly error?: string;
  readonly savedAt?: number;
}

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

/** One slug per line (or comma separated) for the projects, one technology per line for the stack. */
function lines(value: string): string[] {
  return value
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function payload(formData: FormData): Record<string, unknown> {
  return {
    slug: text(formData, "slug"),
    year: text(formData, "year"),
    sectorAr: text(formData, "sectorAr"),
    sectorEn: text(formData, "sectorEn"),
    titleAr: text(formData, "titleAr"),
    titleEn: text(formData, "titleEn"),
    bodyAr: text(formData, "bodyAr"),
    bodyEn: text(formData, "bodyEn"),
    projects: lines(text(formData, "projects")),
    stack: lines(text(formData, "stack")),
    published: formData.get("published") !== null,
    sortOrder: text(formData, "sortOrder") || "0",
  };
}

export async function createChapterAction(
  _previous: ChapterFormState,
  formData: FormData,
): Promise<ChapterFormState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await apiFetch<{ ok: boolean }>("/admin/story-chapters", {
    method: "POST",
    token,
    body: JSON.stringify(payload(formData)),
  });
  if (!result.ok) return { error: errorLabel(result.failure) };

  revalidatePath("/storyboard");
  revalidatePath("/about");
  return { savedAt: Date.now() };
}

export async function updateChapterAction(
  id: string,
  _previous: ChapterFormState,
  formData: FormData,
): Promise<ChapterFormState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await apiFetch<{ ok: boolean }>(
    `/admin/story-chapters/${encodeURIComponent(id)}`,
    { method: "PATCH", token, body: JSON.stringify(payload(formData)) },
  );
  if (!result.ok) return { error: errorLabel(result.failure) };

  revalidatePath("/storyboard");
  revalidatePath("/about");
  return { savedAt: Date.now() };
}

export async function deleteChapterAction(id: string): Promise<void> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  await apiFetch(`/admin/story-chapters/${encodeURIComponent(id)}`, { method: "DELETE", token });
  revalidatePath("/storyboard");
  revalidatePath("/about");
}
