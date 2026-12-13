"use client";

import { ArrowUpRight } from "lucide-react";

import { Figure } from "@/components/shared/Figure";
import { WhatsAppLink } from "@/components/shared/WhatsAppLink";
import { formatNumber } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import type { ProjectCategorySlug } from "@ms-realestate/contracts";

/**
 * The numbers under the hero come from the catalogue and the calendar, never from copy:
 * `projectCount` is how many projects are published right now, `projectCategories` are the
 * categories they actually cover, and `years` counts from the studio's start year.
 */
export function Hero({
  projectCount,
  projectCategories,
  years,
}: {
  projectCount: number | null;
  projectCategories: readonly ProjectCategorySlug[];
  years: number;
}) {
  const { locale, t } = useI18n();
  const copy = t.hero;
  const separator = locale === "ar" ? "، " : ", ";
  const categories = projectCategories
    .map((category) => t.projects.categories[category])
    .join(separator);
  const stats = [
    ...(projectCount === null
      ? []
      : [
          {
            value: String(projectCount),
            label: copy.stats.projects.label,
            body: copy.stats.projects.body.replace("{categories}", categories),
          },
        ]),
    { value: `${years}+`, label: copy.stats.experience.label, body: copy.stats.experience.body },
  ];
  const bottom = copy.bottom.replace("{count}", formatNumber(projectCount ?? 0, locale));

  return (
    <section id="top" className="relative px-2 pt-2 sm:px-3 sm:pt-3">
      <div className="relative isolate overflow-hidden rounded-3xl">
        {/* Backdrop */}
        <picture>
          <source
            type="image/avif"
            srcSet="/images/hero-640.avif 640w, /images/hero-960.avif 960w, /images/hero-1280.avif 1280w, /images/hero-1536.avif 1536w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            srcSet="/images/hero-640.webp 640w, /images/hero-960.webp 960w, /images/hero-1280.webp 1280w, /images/hero-1536.webp 1536w"
            sizes="100vw"
          />
          <img
            src="/images/hero-1536.jpg"
            srcSet="/images/hero-640.jpg 640w, /images/hero-960.jpg 960w, /images/hero-1280.jpg 1280w, /images/hero-1536.jpg 1536w"
            sizes="100vw"
            alt={copy.imageAlt}
            width={1536}
            height={1024}
            className="hero-media parallax-media absolute inset-0 size-full object-cover"
            decoding="sync"
            fetchPriority="high"
          />
        </picture>

        {/* Contrast scrim: fixed dark tone so text stays legible in both themes */}
        <div className="absolute inset-0 bg-gradient-to-b from-[rgba(11,18,32,0.35)] to-[rgba(11,18,32,0.85)]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[rgba(11,18,32,0.6)] via-transparent to-[rgba(11,18,32,0.45)]" />

        <div className="text-onmedia relative flex min-h-[92svh] flex-col justify-between gap-10 px-5 pt-28 pb-12 sm:px-8 sm:pt-36 sm:pb-16">
          {/* Top copy row */}
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-2xl">
              <p
                className="hero-in text-[0.62rem] tracking-[0.22em] uppercase text-onmedia/80"
                style={{ "--d": "80ms" } as React.CSSProperties}
              >
                {copy.since}
              </p>
              <h1
                className="hero-in mt-3 max-w-xl font-display text-3xl leading-[1.06] sm:text-5xl"
                style={{ "--d": "180ms" } as React.CSSProperties}
              >
                {copy.title}
              </h1>
              <p
                className="hero-in mt-4 max-w-xs text-xs leading-relaxed text-onmedia/85"
                style={{ "--d": "300ms" } as React.CSSProperties}
              >
                {copy.intro}
              </p>

              {/* Primary project CTA with a direct WhatsApp alternative. */}
              <div
                className="hero-in mt-7 flex flex-wrap items-stretch gap-3"
                style={{ "--d": "340ms" } as React.CSSProperties}
              >
                <a
                  href={`/${locale}/contact`}
                  className="group focus-visible:ring-onmedia/70 inline-flex items-center gap-4 rounded-full border border-onmedia/25 bg-scrim/55 py-2 pe-2 ps-6 text-[0.7rem] font-medium tracking-[0.18em] uppercase text-onmedia backdrop-blur-md transition-colors duration-300 outline-none hover:bg-scrim/75 focus-visible:ring-2 focus-visible:ring-offset-0"
                >
                  {t.nav.cta}
                  <span className="grid size-9 place-items-center rounded-full bg-onmedia text-scrim transition-transform duration-500 ease-out group-hover:rotate-45 group-active:scale-90">
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                </a>
                <WhatsAppLink size="sm" />
              </div>
            </div>

            <p
              className="hero-in hidden max-w-[9rem] text-end text-[0.62rem] leading-relaxed tracking-[0.14em] uppercase text-onmedia/80 sm:block"
              style={{ "--d": "380ms" } as React.CSSProperties}
            >
              {copy.aside.map((line, i) => (
                <span key={line}>
                  {i > 0 ? <br /> : null}
                  {line}
                </span>
              ))}
            </p>
          </div>

          {/* Centered brand wordmark, then the bottom information and stat-card lanes. */}
          <div className="relative mt-auto flex flex-col md:block">
            <div className="hero-wordmark-stage order-2 mt-6 mx-auto w-full md:order-1 md:mt-0 md:max-w-[64vw]">
              <span className="hero-wordmark-scrim" aria-hidden="true" />
              <p
                className="hero-wordmark relative z-10 whitespace-nowrap text-center font-display text-[clamp(2.2rem,13vw,12rem)]"
                aria-label={`${copy.wordmark.lead}${locale === "ar" ? " " : ""}${copy.wordmark.accent}`}
              >
                <span
                  className="hero-word text-[#E8ECF4]"
                  style={{ "--d": "420ms" } as React.CSSProperties}
                >
                  {copy.wordmark.lead}
                  {locale === "ar" ? "\u00a0" : null}
                </span>
                <span
                  className="hero-word text-[#2DD4BF]"
                  style={{ "--d": "540ms" } as React.CSSProperties}
                >
                  {copy.wordmark.accent}
                </span>
              </p>
            </div>

            <div className="order-1 mt-6 flex flex-col gap-6 md:order-2 md:min-h-[8rem]">
              {/* Bottom row */}
              <div className="flex flex-wrap items-end justify-between gap-6 sm:pe-60 md:pe-[30rem]">
                <p
                  className="hero-in max-w-[10rem] text-[0.62rem] leading-relaxed tracking-[0.14em] uppercase text-onmedia/80"
                  style={{ "--d": "820ms" } as React.CSSProperties}
                >
                  {bottom}
                </p>

                <a
                  href={`/${locale}/projects`}
                  className="hero-in group focus-visible:ring-onmedia/70 inline-flex items-center gap-4 rounded-full border border-onmedia/20 bg-scrim/55 py-2 pe-2 ps-6 backdrop-blur-md transition-colors duration-300 outline-none hover:bg-scrim/75 focus-visible:ring-2 focus-visible:ring-offset-0"
                  style={{ "--d": "900ms" } as React.CSSProperties}
                >
                  <span className="text-[0.7rem] font-medium tracking-[0.18em] uppercase">
                    {copy.discover}
                  </span>
                  <span className="grid size-9 place-items-center rounded-full bg-onmedia text-scrim transition-transform duration-500 ease-out group-hover:rotate-45 group-active:scale-90">
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                </a>

                <p
                  className="hero-in hidden max-w-[9rem] text-end text-[0.62rem] leading-relaxed tracking-[0.14em] uppercase text-onmedia/80 sm:block"
                  style={{ "--d": "980ms" } as React.CSSProperties}
                >
                  {copy.availability}
                </p>
              </div>

              <div className="grid gap-3 sm:ms-auto sm:w-fit sm:grid-cols-2 md:absolute md:end-0 md:bottom-0 md:mt-0">
                {stats.map((s, i) => (
                  <div
                    key={s.label}
                    className="hero-in group w-full rounded-2xl border border-onmedia/20 bg-scrim/45 p-5 backdrop-blur-md transition-[transform,background-color,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-onmedia/35 hover:bg-scrim/60 sm:w-56"
                    style={{ "--d": `${640 + i * 140}ms` } as React.CSSProperties}
                  >
                    <div className="flex items-baseline gap-2">
                      <Figure
                        value={s.value}
                        className="text-3xl transition-transform duration-500 ease-out group-hover:translate-x-0.5"
                      />
                      <p className="text-[0.6rem] tracking-[0.18em] uppercase text-onmedia/70">
                        {s.label}
                      </p>
                    </div>
                    <p className="mt-2 text-[0.7rem] leading-relaxed text-onmedia/85">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
