import Link from "next/link";
import type { ReactNode } from "react";

import { signOut } from "../../../app/[locale]/admin/actions";
import type { AdminUser } from "@prisma/client";

const sections = [
  { key: "projects", label: "Projects", path: "projects" },
  { key: "plans", label: "Plans", path: "plans" },
  { key: "contact", label: "Contact details", path: "contact-details" },
  { key: "messages", label: "Messages", path: "messages" },
] as const;

/**
 * The chrome every admin screen shares: who is signed in, the way between screens, and sign out.
 * One copy, so a new screen appears in the navigation for all of them rather than in one.
 */
export function AdminShell({
  locale,
  admin,
  active,
  children,
}: {
  locale: string;
  admin: AdminUser;
  active: (typeof sections)[number]["key"];
  children: ReactNode;
}) {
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
            <nav className="mt-1 flex gap-4 text-xs">
              {sections.map((section) => (
                <Link
                  key={section.key}
                  href={`/${locale}/admin/${section.path}`}
                  aria-current={section.key === active ? "page" : undefined}
                  className={
                    section.key === active
                      ? "text-accent"
                      : "text-muted-foreground transition-colors hover:text-accent"
                  }
                >
                  {section.label}
                </Link>
              ))}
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
