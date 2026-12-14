"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { apiFetch, sessionToken } from "@/lib/api";
import { errorLabel } from "@/lib/labels";

export interface PlanFormState {
  readonly error?: string;
  readonly savedAt?: number;
  readonly notice?: string;
}

const text = (formData: FormData, key: string): string => String(formData.get(key) ?? "").trim();

const whole = (formData: FormData, key: string): string => {
  const value = Number(text(formData, key));
  return String(Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0);
};

function payload(formData: FormData): Record<string, unknown> {
  return {
    nameEn: text(formData, "nameEn"),
    nameAr: text(formData, "nameAr"),
    descriptionEn: text(formData, "descriptionEn"),
    descriptionAr: text(formData, "descriptionAr"),
    featuresEn: text(formData, "featuresEn"),
    featuresAr: text(formData, "featuresAr"),
    deliveryEn: text(formData, "deliveryEn"),
    deliveryAr: text(formData, "deliveryAr"),
    priceEgp: whole(formData, "priceEgp"),
    priceSar: whole(formData, "priceSar"),
    priceUsd: whole(formData, "priceUsd"),
    sortOrder: whole(formData, "sortOrder"),
  };
}

/** Saves both languages and the three prices as a draft. Publishing is its own action. */
export async function savePlanAction(
  id: string,
  _previous: PlanFormState,
  formData: FormData,
): Promise<PlanFormState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await apiFetch<{ ok: boolean; error?: string }>(`/admin/plans/${id}`, {
    method: "PUT",
    token,
    body: JSON.stringify(payload(formData)),
  });

  if (!result.ok) return { error: errorLabel(result.failure ?? result.data?.error ?? null) };

  revalidatePath("/plans");
  return { savedAt: Date.now(), notice: "اتحفظت كمسودة." };
}

export async function publishPlanAction(
  id: string,
  _previous: PlanFormState,
  _formData: FormData,
): Promise<PlanFormState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await apiFetch<{ ok: boolean; error?: string }>(`/admin/plans/${id}/publish`, {
    method: "POST",
    token,
  });

  if (!result.ok) return { error: errorLabel(result.failure ?? result.data?.error ?? null) };

  revalidatePath("/plans");
  return { savedAt: Date.now(), notice: "اتنشرت. الموقع بقى بيقرأ الخطة دي." };
}

export async function unpublishPlanAction(
  id: string,
  _previous: PlanFormState,
  _formData: FormData,
): Promise<PlanFormState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await apiFetch<{ ok: boolean; error?: string }>(`/admin/plans/${id}/unpublish`, {
    method: "POST",
    token,
  });

  if (!result.ok) return { error: errorLabel(result.failure ?? result.data?.error ?? null) };

  revalidatePath("/plans");
  return { savedAt: Date.now(), notice: "اتشالت من الموقع. الصفحة رجعت للأسعار اللي في الكود." };
}
