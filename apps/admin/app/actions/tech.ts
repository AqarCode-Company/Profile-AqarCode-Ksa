"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { apiFetch, sessionToken } from "@/lib/api";
import { errorLabel } from "@/lib/labels";

export interface TechFormState {
  readonly error?: string;
  readonly savedAt?: number;
}

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function payload(formData: FormData): Record<string, unknown> {
  return {
    titleAr: text(formData, "titleAr"),
    titleEn: text(formData, "titleEn"),
    descriptionAr: text(formData, "descriptionAr"),
    descriptionEn: text(formData, "descriptionEn"),
    sortOrder: text(formData, "sortOrder") || "0",
    items: text(formData, "items") || "[]",
  };
}

export async function createTechGroupAction(
  _previous: TechFormState,
  formData: FormData,
): Promise<TechFormState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await apiFetch<{ ok: boolean }>("/admin/tech-groups", {
    method: "POST",
    token,
    body: JSON.stringify(payload(formData)),
  });

  if (!result.ok) return { error: errorLabel(result.failure) };

  revalidatePath("/tech");
  return { savedAt: Date.now() };
}

export async function updateTechGroupAction(
  id: string,
  _previous: TechFormState,
  formData: FormData,
): Promise<TechFormState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await apiFetch<{ ok: boolean }>(`/admin/tech-groups/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(payload(formData)),
  });

  if (!result.ok) return { error: errorLabel(result.failure) };

  revalidatePath("/tech");
  return { savedAt: Date.now() };
}

export async function deleteTechGroupAction(id: string): Promise<void> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  await apiFetch(`/admin/tech-groups/${encodeURIComponent(id)}`, { method: "DELETE", token });
  revalidatePath("/tech");
}
