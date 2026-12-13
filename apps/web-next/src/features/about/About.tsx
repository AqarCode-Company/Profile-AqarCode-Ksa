"use client";

import { Reveal } from "@/components/shared/Reveal";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { yearsOfPractice } from "@/app/config/studio";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

export function About() {
  const { locale, t } = useI18n();
  const copy = t.about;

  return (
    <section id="about" className="overflow-x-clip pb-4">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          headingLevel="h1"
          index={copy.index}
          eyebrow={copy.eyebrow}
          title={copy.title}
          lede={copy.lede}
        />

        <div className="mt-10 grid sm:mt-12 items-start gap-14 lg:grid-cols-[0.85fr_1fr]">
          <Reveal
            variant="reveal-img"
            className="about-portrait relative mx-auto w-full max-w-[34rem] lg:sticky lg:top-28 lg:mx-0 lg:max-w-[36rem] lg:self-start"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 -start-3 h-full w-full rounded-4xl border border-accent/35 sm:-bottom-5 sm:-start-5 lg:-bottom-4 lg:-start-4"
            />
            <div className="portrait-media relative aspect-[848/768] w-full overflow-hidden rounded-4xl bg-gradient-to-b from-card to-background shadow-[var(--shadow-estate)] lg:aspect-[4/5] lg:max-h-[min(44rem,calc(100vh-9rem))]">
              <picture className="block h-full w-full">
                <source
                  type="image/avif"
                  srcSet="/images/portrait-cutout-480.avif 480w, /images/portrait-cutout-848.avif 848w"
                  sizes="(min-width:1024px) 40vw, 92vw"
                />
                <img
                  src="/images/portrait-cutout-848.webp"
                  srcSet="/images/portrait-cutout-480.webp 480w, /images/portrait-cutout-848.webp 848w"
                  sizes="(min-width:1024px) 40vw, 92vw"
                  alt={copy.portraitAlt}
                  loading="lazy"
                  decoding="async"
                  width={848}
                  height={768}
                  className="h-full w-full object-cover object-[50%_18%] lg:object-[50%_14%]"
                />
              </picture>
            </div>
            <div className="edge-card absolute bottom-3 end-3 max-w-[10.5rem] rounded-2xl bg-card/95 p-3 backdrop-blur lg:-bottom-6 lg:-end-8 lg:max-w-[14rem] lg:p-5">
              <p className="font-display tabular-nums tracking-[-0.03em] text-2xl">
                {localizeDigits(copy.years.replace("{years}", String(yearsOfPractice())), locale)}
              </p>
              <p className="mt-1 text-[0.7rem] leading-relaxed text-muted-foreground lg:text-xs">
                {copy.yearsNote}
              </p>
            </div>
          </Reveal>

          <Reveal delay={100} variant="reveal-blur">
            <p className="leading-relaxed text-muted-foreground">{copy.bodyOne}</p>
            <p className="mt-4 leading-relaxed text-muted-foreground">{copy.bodyTwo}</p>

            <Reveal
              as="ul"
              stagger={80}
              className="mt-10 grid gap-px overflow-hidden rounded-3xl bg-[var(--edge-line)] sm:grid-cols-2"
            >
              {copy.principles.map((p, i) => (
                <li
                  key={p}
                  className="group flex items-baseline gap-4 bg-background p-6 transition-colors duration-300 hover:bg-card"
                >
                  <span className="font-display tabular-nums tracking-[-0.03em] text-sm text-accent">
                    {localizeDigits(String(i + 1).padStart(2, "0"), locale)}
                  </span>
                  <span className="text-sm leading-relaxed">{p}</span>
                </li>
              ))}
            </Reveal>

            <dl className="mt-10 divide-y divide-[var(--edge-line)] border-t border-[var(--edge-line)]">
              {copy.credentials.map((c) => (
                <div
                  key={c.label}
                  className="grid gap-1 py-5 sm:grid-cols-[11rem_1fr] sm:items-baseline sm:gap-6"
                >
                  <dt className="text-[0.72rem] tracking-[0.22em] uppercase text-muted-foreground rtl:tracking-normal rtl:normal-case">
                    {c.label}
                  </dt>
                  <dd className="text-sm">
                    {localizeDigits(c.value, locale)}
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {localizeDigits(c.note, locale)}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
