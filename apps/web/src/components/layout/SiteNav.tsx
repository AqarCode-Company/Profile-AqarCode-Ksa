import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

import { mobileNavigation, primaryNavigation } from "@/app/constants/navigation";
import { useI18n } from "@/i18n/use-i18n";
import { scheduleFrame } from "@/lib/motion";
import { cn } from "@/utils/cn";

import { ThemeToggle } from "./ThemeToggle";

export function SiteNav() {
  const { locale, t } = useI18n();
  const otherLocale = locale === "en" ? "ar" : "en";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const read = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      // Hide on downward scroll past the hero, reveal instantly on scroll up.
      setHidden(y > 240 && y > last + 4);
      last = y;
    };
    read();
    const onScroll = () => scheduleFrame(read);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <header
      inert={hidden && !open}
      className={cn(
        "fixed inset-x-0 top-0 z-50 px-3 transition-[transform,padding] duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] will-change-transform sm:px-5",
        scrolled ? "py-2 sm:py-3" : "py-4 sm:py-6",
        hidden && !open ? "-translate-y-[130%]" : "translate-y-0",
      )}
    >
      <nav
        aria-label={t.nav.main}
        className={cn(
          "mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl px-3 py-2.5 transition-all duration-500 sm:gap-6 sm:rounded-full sm:px-5 sm:py-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]",
          scrolled || open
            ? "bg-card/85 shadow-soft backdrop-blur-xl"
            : "text-onmedia bg-transparent",
        )}
      >
        <a href="#top" className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary font-display text-lg text-primary-foreground">
            M
          </span>
          <span className="min-w-0 font-display text-lg leading-none sm:text-xl">
            <span className="block text-sm leading-tight sm:text-lg">{t.nav.name}</span>
            <span className="mt-0.5 block font-sans text-[0.5rem] leading-tight tracking-[0.12em] uppercase opacity-70 sm:text-[0.62rem] sm:tracking-[0.18em]">
              {t.nav.role}
            </span>
          </span>
        </a>

        <ul className="hidden items-center justify-center gap-6 text-sm whitespace-nowrap opacity-80 lg:flex xl:gap-8">
          {primaryNavigation.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="relative py-1 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-end after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 hover:opacity-100 hover:after:origin-start hover:after:scale-x-100"
              >
                {t.nav[l.key]}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-end gap-2">
          <Link
            to="/$locale"
            params={{ locale: otherLocale }}
            aria-label={
              otherLocale === "ar" ? t.language.switchToArabic : t.language.switchToEnglish
            }
            title={otherLocale === "ar" ? t.language.switchToArabic : t.language.switchToEnglish}
            className="hairline rounded-full px-2.5 py-2 text-[0.62rem] font-medium uppercase tracking-[0.12em] transition-colors hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {otherLocale === "ar" ? t.language.ar : t.language.en}
          </Link>
          <ThemeToggle />
          <a
            href="#contact"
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
        <ul className="min-h-0 space-y-1 rounded-2xl bg-card/95 p-3 shadow-soft backdrop-blur-xl">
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
                href={l.href}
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
