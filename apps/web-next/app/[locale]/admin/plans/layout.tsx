import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AdminShell } from "@/features/admin/AdminShell";
import { getCurrentAdmin } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

/** Every page under /admin/plans needs a live session, exactly as the projects screens do. */
export default async function AdminPlansLayout({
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
    <AdminShell locale={locale} admin={admin} active="plans">
      {children}
    </AdminShell>
  );
}
