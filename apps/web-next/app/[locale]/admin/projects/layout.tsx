import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AdminShell } from "@/features/admin/AdminShell";
import { getCurrentAdmin } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

/** Every page under /admin/projects needs a live session. */
export default async function AdminProjectsLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const admin = await getCurrentAdmin();
  if (!admin) redirect(`/${locale}/admin/login`);

  return (
    <AdminShell locale={locale} admin={admin} active="projects">
      {children}
    </AdminShell>
  );
}
