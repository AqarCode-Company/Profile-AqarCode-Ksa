"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { navigationHref, mobileNavigation, primaryNavigation } from "@/app/constants/navigation";
import { useI18n } from "@/i18n/use-i18n";
import { scheduleFrame } from "@/lib/motion";
import { cn } from "@/utils/cn";

import { ThemeToggle } from "./ThemeToggle";
import { Tooltip } from "@/components/shared/Tooltip";
import { BrandLockup } from "@/components/shared/BrandLockup";

export function SiteNav({ innerPath = "" }: { innerPath?: string }) {
  const { locale, t } = useI18n();
  const hrefFor = (href: string) => navigationHref(locale, href, !innerPath);
  const otherLocale = locale === "en" ? "ar" : "en";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const read = () => setScrolled(window.scrollY > 24);
    read();
    const onScroll = () => scheduleFrame(read);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 px-3 transition-[padding] duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] sm:px-5",
        scrolled ? "py-2 sm:py-3" : "py-4 sm:py-6",
      )}
    >
      <nav
        aria-label={t.nav.main}
        className={cn(
          "mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl px-3 py-2.5 transition-all duration-500 sm:gap-6 sm:rounded-full sm:px-5 sm:py-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]",
          scrolled || open || innerPath
            ? "bg-card/85 shadow-[var(--shadow-soft)] backdrop-blur-xl"
            : "text-onmedia bg-transparent",
        )}
      >
        <a href={hrefFor("#top")} className="flex min-h-11 min-w-0 items-center">
          <BrandLockup size="sm" withMark />
        </a>

        <ul className="hidden items-center justify-center gap-4 text-sm whitespace-nowrap opacity-80 lg:flex xl:gap-7">
          {primaryNavigation.map((l) => (
            <li key={l.href}>
              <a
                href={hrefFor(l.href)}
                aria-current={innerPath === l.href ? "page" : undefined}
                className="relative inline-flex min-h-6 items-center py-1 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-end after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 hover:opacity-100 hover:after:origin-start hover:after:scale-x-100"
              >
                {t.nav[l.key]}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-end gap-2">
          <Tooltip
            label={otherLocale === "ar" ? t.language.switchToArabic : t.language.switchToEnglish}
            side="bottom"
          >
            <Link
              href={`/${otherLocale}${innerPath}`}
              aria-label={
                otherLocale === "ar" ? t.language.switchToArabic : t.language.switchToEnglish
              }
              className="border border-[var(--edge-line)] rounded-full px-2.5 py-2 text-[0.62rem] font-medium uppercase tracking-[0.12em] transition-colors hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {otherLocale === "ar" ? t.language.ar : t.language.en}
            </Link>
          </Tooltip>
          <Tooltip label={t.theme.toDark} side="bottom">
            <ThemeToggle />
          </Tooltip>
          <a
            href={hrefFor("/contact")}
            className="hidden rounded-full bg-primary px-5 py-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 md:inline-flex"
          >
            {t.nav.cta}
          </a>
          <button
            type="button"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((v) => !v)}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-card/70 backdrop-blur-md transition-colors hover:border-accent/50 lg:hidden"
          >
            <span className="relative block h-3 w-4">
              <span
                className={cn(
                  "absolute start-0 block h-px w-4 bg-foreground transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
                  open ? "top-1.5 rotate-45" : "top-0",
                )}
              />
              <span
                className={cn(
                  "absolute top-1.5 start-0 block h-px w-4 bg-foreground transition-all duration-300",
                  open ? "scale-x-0 opacity-0" : "opacity-100",
                )}
              />
              <span
                className={cn(
                  "absolute start-0 block h-px w-4 bg-foreground transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
                  open ? "top-1.5 -rotate-45" : "top-3",
                )}
              />
            </span>
          </button>
        </div>
      </nav>

      <div
        id="mobile-navigation"
        inert={!open}
        className={cn(
          "mx-auto grid max-w-6xl overflow-hidden transition-[grid-template-rows,opacity] duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] lg:hidden",
          open ? "mt-2 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <ul className="min-h-0 space-y-1 rounded-2xl bg-card/95 p-3 shadow-[var(--shadow-soft)] backdrop-blur-xl">
          {mobileNavigation.map((l, i) => (
            <li
              key={l.href}
              className={cn(
                "transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
                open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
              )}
              style={{ transitionDelay: open ? `${80 + i * 55}ms` : "0ms" }}
            >
              <a
                href={hrefFor(l.href)}
                aria-current={innerPath === l.href ? "page" : undefined}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-4 py-3 text-sm transition-colors hover:bg-muted"
              >
                {t.nav[l.key]}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
