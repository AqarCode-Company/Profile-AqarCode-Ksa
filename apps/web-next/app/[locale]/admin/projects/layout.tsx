import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { getCurrentAdmin } from "@/lib/admin-session";

import { signOut } from "../actions";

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
    <div className="min-h-svh bg-background">
      <header className="border-b border-border bg-card/60">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <p className="text-[0.7rem] tracking-[0.18em] uppercase text-muted-foreground">
              AqarCode admin
            </p>
            <p className="truncate text-sm text-foreground">
              {admin.name} · {admin.role.toLowerCase()}
            </p>
            <nav className="mt-1 flex gap-4 text-xs text-muted-foreground">
              <Link
                className="transition-colors hover:text-accent"
                href={`/${locale}/admin/projects`}
              >
                Projects
              </Link>
              <Link
                className="transition-colors hover:text-accent"
                href={`/${locale}/admin/messages`}
              >
                Messages
              </Link>
            </nav>
          </div>
          <form
            action={async () => {
              "use server";
              await signOut(locale);
            }}
          >
            <button
              type="submit"
              className="rounded-full border border-border px-4 py-1.5 text-sm text-foreground transition-colors hover:border-accent"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
