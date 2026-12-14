import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AdminShell } from "@/features/admin/AdminShell";
import { getCurrentAdmin } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

/** The contact details screen needs a live session, like every other admin screen. */
export default async function AdminContactDetailsLayout({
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
    <AdminShell locale={locale} admin={admin} active="contact">
      {children}
    </AdminShell>
  );
}
