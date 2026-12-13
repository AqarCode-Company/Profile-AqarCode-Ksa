"use server";

import type { ContactStatus } from "@ms-realestate/contracts";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { apiFetch, sessionToken } from "@/lib/api";

export async function setMessageStatusAction(id: string, status: ContactStatus): Promise<void> {
  const bearer = await sessionToken();
  if (!bearer) redirect("/login");

  await apiFetch(`/admin/messages/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token: bearer,
    body: JSON.stringify({ status }),
  });

  revalidatePath("/messages");
  revalidatePath("/overview");
}
