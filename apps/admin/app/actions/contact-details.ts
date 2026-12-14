"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { apiFetch, sessionToken } from "@/lib/api";
import { errorLabel } from "@/lib/labels";

export interface ContactDetailsFormState {
  readonly error?: string;
  readonly savedAt?: number;
  readonly notice?: string;
}

const text = (formData: FormData, key: string): string => String(formData.get(key) ?? "").trim();

function payload(formData: FormData): Record<string, unknown> {
  return {
    email: text(formData, "email"),
    phone: text(formData, "phone"),
    phoneHref: text(formData, "phoneHref"),
    whatsappHref: text(formData, "whatsappHref"),
    linkedinHref: text(formData, "linkedinHref"),
    githubHref: text(formData, "githubHref"),
    availabilityEn: text(formData, "availabilityEn"),
    availabilityAr: text(formData, "availabilityAr"),
  };
}

/** Saves the details as a draft. Publishing is its own action, and the API holds the rule. */
export async function saveContactDetailsAction(
  _previous: ContactDetailsFormState,
  formData: FormData,
): Promise<ContactDetailsFormState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await apiFetch<{ ok: boolean; error?: string }>("/admin/contact-details", {
    method: "PUT",
    token,
    body: JSON.stringify(payload(formData)),
  });

  if (!result.ok) return { error: errorLabel(result.failure ?? result.data?.error ?? null) };

  revalidatePath("/contact-details");
  return { savedAt: Date.now(), notice: "اتحفظت كمسودة." };
}

export async function publishContactDetailsAction(
  _previous: ContactDetailsFormState,
  _formData: FormData,
): Promise<ContactDetailsFormState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await apiFetch<{ ok: boolean; error?: string }>("/admin/contact-details/publish", {
    method: "POST",
    token,
  });

  if (!result.ok) return { error: errorLabel(result.failure ?? result.data?.error ?? null) };

  revalidatePath("/contact-details");
  return { savedAt: Date.now(), notice: "اتنشرت. صفحة التواصل بقت بتقرأ البيانات دي." };
}

export async function unpublishContactDetailsAction(
  _previous: ContactDetailsFormState,
  _formData: FormData,
): Promise<ContactDetailsFormState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await apiFetch<{ ok: boolean; error?: string }>(
    "/admin/contact-details/unpublish",
    { method: "POST", token },
  );

  if (!result.ok) return { error: errorLabel(result.failure ?? result.data?.error ?? null) };

  revalidatePath("/contact-details");
  return { savedAt: Date.now(), notice: "اتشالت من الموقع. الصفحة رجعت للبيانات اللي في الكود." };
}
