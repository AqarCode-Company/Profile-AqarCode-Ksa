"use client";

import { ArrowUpLeft, ArrowUpRight, Compass, MapPinOff } from "lucide-react";
import Link from "next/link";
import type { PointerEvent } from "react";

import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { SiteNav } from "@/components/layout/SiteNav";
import { Button } from "@/components/ui/button";
import { usePointerTilt } from "@/features/about/motion";
import { Footer } from "@/features/contact/Footer";
import { localizedPath } from "@/i18n";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

/**
 * A dead URL is still a first impression. This page borrows the site's nav,
 * footer, blueprint grid, pointer tilt and reveal rhythm, turning the 404
 * into an interactive off-market architectural listing card.
 */
export function NotFoundPage() {
  const { dir, locale, t } = useI18n();
  const copy = t.errors;
  const Arrow = dir === "rtl" ? ArrowUpLeft : ArrowUpRight;
  const tilt = usePointerTilt<HTMLDivElement>(6);

  const digits = localizeDigits(copy.notFoundCode, locale);
  const firstDigit = digits[0] ?? "4";
  const lastDigit = digits[2] ?? "4";

  const onStageMove = (event: PointerEvent<HTMLDivElement>) => {
    tilt.onPointerMove(event);
    const el = tilt.ref.current;
    if (!el || event.pointerType !== "mouse") return;
    const box = el.getBoundingClientRect();
    el.style.setProperty(
      "--spot-x",
      `${(((event.clientX - box.left) / box.width) * 100).toFixed(1)}%`,
    );
    el.style.setProperty(
      "--spot-y",
      `${(((event.clientY - box.top) / box.height) * 100).toFixed(1)}%`,
    );
  };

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

        <div className="relative mx-auto flex w-full max-w-4xl flex-col items-center text-center">
          <div
            className="hero-in inline-flex items-center gap-2 rounded-full border border-[var(--edge-line)] bg-card/85 px-3.5 py-1.5 backdrop-blur-md edge-panel"
            style={{ "--d": "60ms" } as React.CSSProperties}
          >
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            <span className="text-[0.68rem] font-medium tracking-[0.22em] uppercase text-accent rtl:tracking-normal rtl:normal-case">
              {copy.notFoundEyebrow}
            </span>
          </div>

          {/* Interactive 3D architectural listing stage */}
          <div
            ref={tilt.ref}
            onPointerMove={onStageMove}
            onPointerLeave={tilt.onPointerLeave}
            aria-hidden="true"
            className="storyboard-tilt hero-in relative mt-7 w-full max-w-[26rem] overflow-hidden rounded-4xl bg-card/90 backdrop-blur-xl edge-card sm:max-w-[32rem]"
            style={{ "--d": "140ms" } as React.CSSProperties}
          >
            <span className="grid-paper pointer-events-none absolute inset-0 opacity-45" />
            <span className="notfound-spotlight pointer-events-none absolute inset-0" />
            <span className="notfound-scan pointer-events-none absolute inset-x-0 top-0 h-20" />

            {/* Card header bar */}
            <div className="relative flex items-center justify-between border-b border-border/70 px-5 py-3 font-mono text-[0.65rem] tracking-[0.14em] uppercase text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <MapPinOff className="size-3.5 text-accent" />
                <span>HTTP {digits}</span>
              </span>
              <span className="text-primary/80">AQARCODE · MAP</span>
            </div>

            {/* Kinetic split-digit 4 [compass] 4 */}
            <div className="relative flex items-center justify-center gap-3 px-6 py-11 sm:gap-5 sm:py-14">
              <span
                className="notfound-digit font-display text-[clamp(4.75rem,17vw,8.5rem)] leading-none font-semibold tracking-tight text-foreground transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] select-none hover:-translate-y-1.5 hover:text-primary"
                style={{ "--d": "200ms" } as React.CSSProperties}
              >
                {firstDigit}
              </span>

              <div
                className="notfound-digit relative grid size-[clamp(4.75rem,16vw,7.75rem)] place-items-center rounded-full border border-primary/35 bg-secondary/60 shadow-[inset_0_1px_0_var(--edge-highlight),0_18px_40px_-18px_var(--color-primary)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105"
                style={{ "--d": "290ms" } as React.CSSProperties}
              >
                <span className="notfound-ring-pulse pointer-events-none absolute inset-0 rounded-full border border-primary/30" />
                <span className="notfound-compass-spin flex items-center justify-center">
                  <Compass className="size-9 text-primary sm:size-11" strokeWidth={1.5} />
                </span>
              </div>

              <span
                className="notfound-digit font-display text-[clamp(4.75rem,17vw,8.5rem)] leading-none font-semibold tracking-tight text-foreground transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] select-none hover:-translate-y-1.5 hover:text-primary"
                style={{ "--d": "380ms" } as React.CSSProperties}
              >
                {lastDigit}
              </span>
            </div>

            {/* Card footer telemetry */}
            <div className="relative flex items-center justify-between border-t border-border/70 px-5 py-2.5 font-mono text-[0.62rem] text-muted-foreground/80">
              <span>+ 24.7136° N, 46.6753° E</span>
              <span className="inline-flex items-center gap-1.5 text-accent">
                <span className="size-1.5 rounded-full bg-accent" />
                UNLISTED
              </span>
            </div>
          </div>

          <h1
            className="hero-in mt-8 text-balance text-3xl leading-tight sm:text-5xl"
            style={{ "--d": "420ms" } as React.CSSProperties}
          >
            {copy.notFoundTitle}
          </h1>
          <p
            className="hero-in mt-4 max-w-xl leading-relaxed text-muted-foreground"
            style={{ "--d": "520ms" } as React.CSSProperties}
          >
            {copy.notFoundBody}
          </p>

          <div
            className="hero-in mt-9 flex flex-wrap justify-center gap-3"
            style={{ "--d": "620ms" } as React.CSSProperties}
          >
            <Button
              asChild
              className="sheen rounded-full px-7 transition-transform duration-300 hover:-translate-y-0.5"
            >
              <Link href={`/${locale}`}>
                {copy.goHome}
                <Arrow className="ms-2 size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full px-7 transition-transform duration-300 hover:-translate-y-0.5"
            >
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
