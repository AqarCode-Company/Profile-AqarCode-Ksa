"use client";

import { Reveal } from "@/components/shared/Reveal";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { SpotlightCard } from "@/components/shared/SpotlightCard";
import { WaveDivider } from "@/components/shared/WaveDivider";

import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

export function Expertise() {
  const { locale, t } = useI18n();
  const copy = t.expertise;

  return (
    <section
      id="expertise"
      className="relative overflow-hidden bg-primary px-4 pt-24 pb-20 text-primary-foreground sm:pt-32 sm:pb-28"
    >
      <WaveDivider position="top" className="text-background" />
      <span
        aria-hidden="true"
        className="grid-paper-lg pointer-events-none absolute inset-0 opacity-[0.5]"
      />
      <span
        aria-hidden="true"
        className="float-soft pointer-events-none absolute -top-24 start-[33%] size-[26rem] rounded-full bg-accent/12 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl">
        <SectionHeader
          tone="dark"
          index={copy.index}
          eyebrow={copy.eyebrow}
          title={copy.title}
          lede={copy.lede}
          aside={
            <p className="text-xs leading-relaxed tracking-[0.14em] text-primary-foreground/50 uppercase md:max-w-[11rem] md:text-end">
              {copy.aside}
            </p>
          }
        />

        <div className="mt-10 grid sm:mt-12 gap-6 md:grid-cols-2">
          {copy.pillars.map((pillar, i) => (
            <Reveal key={pillar.title} delay={i * 80} variant="reveal-blur">
              <SpotlightCard className="lift group relative h-full overflow-hidden rounded-4xl border border-primary-foreground/12 bg-primary-foreground/[0.04] p-8 transition-colors duration-500 hover:border-accent/40 hover:bg-primary-foreground/[0.07] sm:p-9">
                <div className="flex items-start justify-between gap-4">
                  <span className="font-display tabular-nums tracking-[-0.03em] text-3xl text-accent">
                    {localizeDigits(String(i + 1).padStart(2, "0"), locale)}
                  </span>
                  <span className="rounded-full border border-primary-foreground/15 px-3.5 py-1.5 text-[0.65rem] tracking-[0.14em] text-primary-foreground/70 uppercase">
                    {localizeDigits(pillar.metric, locale)}
                  </span>
                </div>

                <h3 className="mt-6 text-2xl leading-tight">{pillar.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-primary-foreground/70">
                  {pillar.body}
                </p>

                <ul className="mt-7 space-y-3 border-t border-primary-foreground/12 pt-6 text-sm text-primary-foreground/85">
                  {pillar.items.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-accent"
                      />
                      {item}
                    </li>
                  ))}
                </ul>

                <span
                  aria-hidden="true"
                  className="absolute inset-x-8 bottom-0 h-px origin-start scale-x-0 bg-accent/70 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                />
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>

      <WaveDivider position="bottom" className="text-background" />
    </section>
  );
}
