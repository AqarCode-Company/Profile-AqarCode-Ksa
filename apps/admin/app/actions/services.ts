"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { apiFetch, sessionToken } from "@/lib/api";
import { errorLabel } from "@/lib/labels";

export interface ServiceFormState {
  readonly error?: string;
  readonly savedAt?: number;
  readonly published?: boolean;
}

const text = (formData: FormData, key: string): string => String(formData.get(key) ?? "").trim();

function payload(formData: FormData): Record<string, unknown> {
  return {
    titleEn: text(formData, "titleEn"),
    titleAr: text(formData, "titleAr"),
    descriptionEn: text(formData, "descriptionEn"),
    descriptionAr: text(formData, "descriptionAr"),
    audienceEn: text(formData, "audienceEn"),
    audienceAr: text(formData, "audienceAr"),
    processEn: text(formData, "processEn"),
    processAr: text(formData, "processAr"),
    deliverablesEn: text(formData, "deliverablesEn"),
    deliverablesAr: text(formData, "deliverablesAr"),
    sortOrder: text(formData, "sortOrder") || "0",
  };
}

/** Saves both languages as a draft. Publishing is a separate, deliberate action. */
export async function saveServiceAction(
  id: string,
  _previous: ServiceFormState,
  formData: FormData,
): Promise<ServiceFormState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await apiFetch<{ ok: boolean; error?: string }>(`/admin/services/${id}`, {
    method: "PUT",
    token,
    body: JSON.stringify(payload(formData)),
  });

  if (!result.ok) return { error: errorLabel(result.failure ?? result.data?.error ?? null) };

  revalidatePath("/services");
  return { savedAt: Date.now() };
}

export async function publishServiceAction(
  id: string,
  _previous: ServiceFormState,
  _formData: FormData,
): Promise<ServiceFormState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await apiFetch<{ ok: boolean; error?: string }>(`/admin/services/${id}/publish`, {
    method: "POST",
    token,
  });

  if (!result.ok) return { error: errorLabel(result.failure ?? result.data?.error ?? null) };

  revalidatePath("/services");
  return { savedAt: Date.now(), published: true };
}

export async function unpublishServiceAction(
  id: string,
  _previous: ServiceFormState,
  _formData: FormData,
): Promise<ServiceFormState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await apiFetch<{ ok: boolean; error?: string }>(
    `/admin/services/${id}/unpublish`,
    {
      method: "POST",
      token,
    },
  );

  if (!result.ok) return { error: errorLabel(result.failure ?? result.data?.error ?? null) };

  revalidatePath("/services");
  return { savedAt: Date.now() };
}
