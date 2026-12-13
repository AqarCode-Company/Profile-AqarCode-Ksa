"use client";

import type { AdminIdentity } from "@ms-realestate/contracts";
import { Bell, ExternalLink, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { signOutAction } from "@/app/actions/auth";
import { cn } from "@/lib/cn";
import { roleLabel } from "@/lib/labels";

import { buttonClass } from "../ui/button";
import { ThemeToggle } from "../ui/theme-toggle";
import { BrandLockup, BrandMark } from "./brand";
import { navItems, sectionFor } from "./nav";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("");
}

/**
 * Sidebar, header and content in one shell.
 *
 * From `lg` up the sidebar is permanent; below it, the same list slides in as a drawer
 * over the page, because a 320px phone has no room for a permanent rail.
 */
export function Shell({
  admin,
  unread,
  children,
}: {
  readonly admin: AdminIdentity;
  readonly unread: number;
  readonly children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const section = sectionFor(pathname);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const sidebar = (onNavigate?: () => void) => {
    const navProps = onNavigate ? { onClick: onNavigate } : {};

    return (
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
          <Link
            href="/overview"
            {...navProps}
            className="rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <BrandLockup />
          </Link>
          {onNavigate ? (
            <button
              type="button"
              onClick={onNavigate}
              aria-label="إغلاق القائمة"
              className={buttonClass("ghost", "icon", "lg:hidden")}
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>

        <nav aria-label="أقسام اللوحة" className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const active = section?.href === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    {...navProps}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-200",
                      "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      active
                        ? "bg-primary/10 font-semibold text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {active ? (
                      <span className="absolute inset-y-2 start-0 w-0.5 rounded-full bg-accent" />
                    ) : null}
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        active
                          ? "text-primary"
                          : "text-muted-foreground group-hover:text-foreground",
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                    {item.href === "/messages" && unread > 0 ? (
                      <span className="ms-auto grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[0.65rem] font-bold text-accent-foreground">
                        {unread}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-border p-3">
          <div className="flex items-center gap-3 rounded-xl bg-muted/50 px-3 py-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-bold text-primary">
              {initials(admin.name) || "؟"}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-foreground">
                {admin.name}
              </span>
              <span className="block truncate text-[0.7rem] text-muted-foreground">
                {roleLabel[admin.role]} · {admin.email}
              </span>
            </span>
          </div>
          <form action={signOutAction} className="mt-2">
            <button
              type="submit"
              className={buttonClass("ghost", "sm", "w-full justify-start gap-2")}
            >
              <LogOut className="size-3.5" />
              تسجيل الخروج
            </button>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-svh bg-background">
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-72 border-e border-border bg-card lg:block">
        {sidebar()}
      </aside>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="إغلاق القائمة"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <aside className="drawer-panel absolute inset-y-0 start-0 w-[86%] max-w-xs border-e border-border bg-card shadow-[var(--shadow-estate)]">
            {sidebar(() => setOpen(false))}
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-svh flex-col lg:ps-72">
        <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="فتح القائمة"
              aria-expanded={open}
              className={buttonClass("outline", "icon", "lg:hidden")}
            >
              <Menu className="size-4" />
            </button>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {section?.label ?? "لوحة التحكم"}
              </p>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">
                {section?.description ?? "إدارة الموقع"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/messages"
                aria-label={unread > 0 ? `${unread} رسائل جديدة` : "الرسائل"}
                className={buttonClass("outline", "icon", "relative")}
              >
                <Bell className="size-4" />
                {unread > 0 ? (
                  <span className="absolute -top-1 -end-1 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[0.6rem] font-bold text-accent-foreground">
                    {unread}
                  </span>
                ) : null}
              </Link>
              <ThemeToggle />
              <a
                href="https://aqarcode.vercel.app"
                target="_blank"
                rel="noreferrer"
                className={buttonClass("outline", "sm", "hidden sm:inline-flex")}
              >
                <ExternalLink className="size-3.5" />
                عرض الموقع
              </a>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          {children}
        </main>

        <footer className="mx-auto mt-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 pb-8 text-[0.7rem] text-muted-foreground sm:px-6 lg:px-8">
          <span className="flex items-center gap-2">
            <BrandMark className="size-4" />
            عقار كود · لوحة التحكم
          </span>
          <span dir="ltr">© {new Date().getFullYear()} AqarCode</span>
        </footer>
      </div>
    </div>
  );
}
