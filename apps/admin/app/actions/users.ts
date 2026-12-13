"use server";

import type { AdminRole } from "@ms-realestate/contracts";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { apiFetch, sessionToken } from "@/lib/api";
import { errorLabel } from "@/lib/labels";

export interface UserFormState {
  readonly error?: string;
  readonly created?: string;
}

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

export async function createUserAction(
  _previous: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const bearer = await sessionToken();
  if (!bearer) redirect("/login");

  const result = await apiFetch<{ ok: boolean }>("/admin/users", {
    method: "POST",
    token: bearer,
    body: JSON.stringify({
      name: text(formData, "name"),
      email: text(formData, "email"),
      password: String(formData.get("password") ?? ""),
      role: text(formData, "role"),
    }),
  });

  if (!result.ok) return { error: errorLabel(result.failure) };

  revalidatePath("/users");
  revalidatePath("/overview");
  return { created: text(formData, "email") };
}

export async function setUserRoleAction(id: string, role: AdminRole): Promise<void> {
  const bearer = await sessionToken();
  if (!bearer) redirect("/login");

  await apiFetch(`/admin/users/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token: bearer,
    body: JSON.stringify({ role }),
  });

  revalidatePath("/users");
}

export async function resetUserPasswordAction(id: string, formData: FormData): Promise<void> {
  const bearer = await sessionToken();
  if (!bearer) redirect("/login");

  await apiFetch(`/admin/users/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token: bearer,
    body: JSON.stringify({ password: String(formData.get("password") ?? "") }),
  });

  revalidatePath("/users");
}

export async function deleteUserAction(id: string): Promise<void> {
  const bearer = await sessionToken();
  if (!bearer) redirect("/login");

  await apiFetch(`/admin/users/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token: bearer,
  });

  revalidatePath("/users");
  revalidatePath("/overview");
}
