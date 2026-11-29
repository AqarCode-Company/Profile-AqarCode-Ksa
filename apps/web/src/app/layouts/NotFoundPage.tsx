import { Link } from "@tanstack/react-router";
import { ArrowUpLeft, ArrowUpRight, Compass } from "lucide-react";

import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { SiteNav } from "@/components/layout/SiteNav";
import { Button } from "@/components/ui/button";
import { Footer } from "@/features/contact/Footer";
import { useI18n } from "@/i18n/use-i18n";
import { localizedPath } from "@/i18n";
import { localizeDigits } from "@/i18n/format";

/**
 * A dead URL is still a first impression. This page borrows the same nav,
 * footer, grid paper, spotlight and reveal language as the portfolio, then
 * turns the 404 itself into the focal animation instead of plain text.
 */
export function NotFoundPage() {
  const { dir, locale, t } = useI18n();
  const copy = t.errors;
  const Arrow = dir === "rtl" ? ArrowUpLeft : ArrowUpRight;

  return (
    <main id="top" className="relative">
      <ScrollProgress />
      <SiteNav />

      <section className="relative flex min-h-svh items-center overflow-hidden px-4 pt-28 pb-20 sm:px-6">
        <span
          aria-hidden="true"
          className="grid-paper-lg pointer-events-none absolute inset-0 opacity-60"
        />
        <span
          aria-hidden="true"
          className="float-soft pointer-events-none absolute -top-32 -start-24 size-[28rem] rounded-full bg-accent/14 blur-3xl"
        />
        <span
          aria-hidden="true"
          className="float-soft pointer-events-none absolute -bottom-40 -end-24 size-[30rem] rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative mx-auto flex max-w-4xl flex-col items-center text-center">
          <p
            className="hero-in text-[0.72rem] tracking-[0.22em] uppercase text-muted-foreground rtl:tracking-normal rtl:normal-case !text-accent"
            style={{ "--d": "60ms" } as React.CSSProperties}
          >
            {copy.notFoundEyebrow}
          </p>

          <div className="notfound-stage relative mt-5 sm:mt-8" aria-hidden="true">
            <span className="notfound-orbit" />
            <span className="notfound-ring" />
            <p className="notfound-digits font-display text-[clamp(6rem,26vw,15rem)] leading-[0.78] text-primary">
              {localizeDigits(copy.notFoundCode, locale)}
            </p>
            <span className="notfound-marker edge-card grid place-items-center rounded-full bg-card text-accent shadow-[var(--shadow-soft)]">
              <Compass className="size-5" />
            </span>
          </div>

          <h1
            className="hero-in mt-6 text-balance text-3xl leading-tight sm:text-5xl"
            style={{ "--d": "520ms" } as React.CSSProperties}
          >
            {copy.notFoundTitle}
          </h1>
          <p
            className="hero-in mt-4 max-w-xl leading-relaxed text-muted-foreground"
            style={{ "--d": "640ms" } as React.CSSProperties}
          >
            {copy.notFoundBody}
          </p>

          <div
            className="hero-in mt-9 flex flex-wrap justify-center gap-3"
            style={{ "--d": "760ms" } as React.CSSProperties}
          >
            <Button asChild className="sheen rounded-full px-7">
              <Link to="/$locale" params={{ locale }}>
                {copy.goHome}
                <Arrow className="ms-2 size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full px-7">
              <a href={localizedPath(locale, "#portfolio")}>
                {copy.goPortfolio}
                <Arrow className="ms-2 size-4" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
