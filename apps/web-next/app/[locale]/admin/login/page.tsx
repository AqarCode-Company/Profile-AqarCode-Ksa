import { redirect } from "next/navigation";

import { getCurrentAdmin } from "@/lib/admin-session";

import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const admin = await getCurrentAdmin();
  if (admin) redirect(`/${locale}/admin/projects`);

  return (
    <main className="grid min-h-svh place-items-center bg-background px-4 py-16">
      <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-soft)]">
        <p className="text-[0.7rem] tracking-[0.18em] uppercase text-muted-foreground">AqarCode</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
          Admin sign in
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Manage the projects shown on the site and read the messages it receives.
        </p>
        <LoginForm locale={locale} />
      </div>
    </main>
  );
}
