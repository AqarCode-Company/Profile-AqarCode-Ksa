"use server";

import type { AdminProjectStatus } from "@ms-realestate/contracts";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { apiFetch, sessionToken } from "@/lib/api";
import { errorLabel } from "@/lib/labels";

export interface ProjectFormState {
  readonly error?: string;
  readonly savedAt?: number;
}

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

/** The form's field names are the API's field names; one shape, both sides. */
function payload(formData: FormData): Record<string, unknown> {
  return {
    slug: text(formData, "slug"),
    titleAr: text(formData, "titleAr"),
    titleEn: text(formData, "titleEn"),
    summaryAr: text(formData, "summaryAr"),
    summaryEn: text(formData, "summaryEn"),
    descriptionAr: text(formData, "descriptionAr"),
    descriptionEn: text(formData, "descriptionEn"),
    category: text(formData, "category"),
    coverImage: text(formData, "coverImage"),
    stack: text(formData, "stack"),
    demoUrl: text(formData, "demoUrl"),
    repoUrl: text(formData, "repoUrl"),
    sortOrder: text(formData, "sortOrder") || "0",
    featured: formData.get("featured") === "on",
    status: text(formData, "status"),
    version: text(formData, "version") || "v1",
    secondaryImage: text(formData, "secondaryImage"),
    components: text(formData, "components") || "[]",
    related: text(formData, "related") || "[]",
  };
}

async function token(): Promise<string | null> {
  return sessionToken();
}

export async function createProjectAction(
  _previous: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const bearer = await token();
  if (!bearer) redirect("/login");

  const result = await apiFetch<{ ok: boolean }>("/admin/projects", {
    method: "POST",
    token: bearer,
    body: JSON.stringify(payload(formData)),
  });

  if (!result.ok) return { error: errorLabel(result.failure) };

  revalidatePath("/projects");
  revalidatePath("/overview");
  redirect("/projects?created=1");
}

export async function updateProjectAction(
  slug: string,
  _previous: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const bearer = await token();
  if (!bearer) redirect("/login");

  const body = payload(formData);
  delete body["slug"];

  const result = await apiFetch<{ ok: boolean }>(`/admin/projects/${encodeURIComponent(slug)}`, {
    method: "PATCH",
    token: bearer,
    body: JSON.stringify(body),
  });

  if (!result.ok) return { error: errorLabel(result.failure) };

  revalidatePath("/projects");
  revalidatePath(`/projects/${slug}`);
  return { savedAt: Date.now() };
}

/** Publishing is its own action: one field, one click, from the list. */
export async function setProjectStatusAction(
  slug: string,
  status: AdminProjectStatus,
): Promise<void> {
  const bearer = await token();
  if (!bearer) redirect("/login");

  await apiFetch(`/admin/projects/${encodeURIComponent(slug)}`, {
    method: "PATCH",
    token: bearer,
    body: JSON.stringify({ status }),
  });

  revalidatePath("/projects");
  revalidatePath("/overview");
}

export async function deleteProjectAction(slug: string): Promise<void> {
  const bearer = await token();
  if (!bearer) redirect("/login");

  await apiFetch(`/admin/projects/${encodeURIComponent(slug)}`, {
    method: "DELETE",
    token: bearer,
  });

  revalidatePath("/projects");
  revalidatePath("/overview");
}
