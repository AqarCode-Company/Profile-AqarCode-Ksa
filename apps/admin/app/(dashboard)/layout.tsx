import type { AdminOverview } from "@ms-realestate/contracts";
import type { ReactNode } from "react";

import { Shell } from "@/components/shell/shell";
import { apiFetch, sessionToken } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Every screen inside the shell is behind a live session. */
export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  const token = await sessionToken();

  const overview = token
    ? await apiFetch<{ ok: boolean; overview: AdminOverview }>("/admin/overview", { token })
    : null;

  return (
    <Shell admin={admin} unread={overview?.data?.overview.messages.unread ?? 0}>
      {children}
    </Shell>
  );
}
