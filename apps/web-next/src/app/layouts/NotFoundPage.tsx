"use client";

import { ArrowUpLeft, ArrowUpRight, Compass } from "lucide-react";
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
 * into an interactive architectural radar stage.
 */
export function NotFoundPage() {
  const { dir, locale, t } = useI18n();
  const copy = t.errors;
  const Arrow = dir === "rtl" ? ArrowUpLeft : ArrowUpRight;
  const tilt = usePointerTilt<HTMLDivElement>(7);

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
            className="hero-in inline-flex items-center gap-2 rounded-full border border-[var(--edge-line)] bg-card/80 px-3.5 py-1.5 backdrop-blur-md edge-panel"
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

          {/* Interactive 3D tilt & spotlight radar stage */}
          <div
            ref={tilt.ref}
            onPointerMove={onStageMove}
            onPointerLeave={tilt.onPointerLeave}
            aria-hidden="true"
            className="storyboard-tilt hero-in relative mt-7 flex w-full max-w-[26rem] items-center justify-center overflow-hidden rounded-4xl bg-card/85 px-8 py-12 backdrop-blur-xl edge-card sm:max-w-[30rem] sm:py-14"
            style={{ "--d": "160ms" } as React.CSSProperties}
          >
            <span className="grid-paper pointer-events-none absolute inset-0 opacity-45" />
            <span className="notfound-spotlight pointer-events-none absolute inset-0" />
            <span className="notfound-scan pointer-events-none absolute inset-x-0 top-0 h-20" />

            <span className="pointer-events-none absolute inset-x-4 top-3.5 flex justify-between font-mono text-[0.6rem] text-muted-foreground/45">
              <span>+</span>
              <span>+</span>
            </span>
            <span className="pointer-events-none absolute inset-x-4 bottom-3.5 flex justify-between font-mono text-[0.6rem] text-muted-foreground/45">
              <span>+</span>
              <span>+</span>
            </span>

            <div className="relative flex items-center justify-center">
              <span className="notfound-orbit" />
              <span className="notfound-orbit-inner" />
              <span className="notfound-ring" />
              <p className="notfound-digits relative font-display text-[clamp(5.5rem,20vw,10.5rem)] leading-[0.82] font-semibold tracking-tight text-primary select-none">
                {localizeDigits(copy.notFoundCode, locale)}
              </p>
              <span className="notfound-marker edge-card grid place-items-center rounded-full bg-card text-accent shadow-[var(--shadow-soft)]">
                <Compass className="size-5" />
              </span>
            </div>
          </div>

          <h1
            className="hero-in mt-8 text-balance text-3xl leading-tight sm:text-5xl"
            style={{ "--d": "360ms" } as React.CSSProperties}
          >
            {copy.notFoundTitle}
          </h1>
          <p
            className="hero-in mt-4 max-w-xl leading-relaxed text-muted-foreground"
            style={{ "--d": "480ms" } as React.CSSProperties}
          >
            {copy.notFoundBody}
          </p>

          <div
            className="hero-in mt-9 flex flex-wrap justify-center gap-3"
            style={{ "--d": "600ms" } as React.CSSProperties}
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
