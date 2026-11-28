import { Figure } from "@/components/shared/Figure";
import { Reveal } from "@/components/shared/Reveal";
import { useI18n } from "@/i18n/use-i18n";

export function Statistics() {
  const { t } = useI18n();
  const marquee = [...t.impact.marquee, ...t.impact.marquee];

  return (
    <section aria-label={t.impact.label} className="relative px-4 pt-10 pb-4 sm:pt-14">
      <div className="mx-auto max-w-6xl">
        <Reveal
          className="spotlight grid overflow-hidden rounded-4xl bg-card edge-card sm:grid-cols-2 lg:grid-cols-4"
          stagger={90}
        >
          {t.impact.stats.map((s, i) => (
            <div
              key={s.label}
              className="group relative px-7 py-9 transition-colors duration-500 hover:bg-secondary/40"
            >
              {/* seam lines instead of a hard grid gap */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-6 start-0 hidden w-px bg-[var(--edge-seam)] sm:block"
                style={{ display: i % 2 === 0 ? "none" : undefined }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-6 start-0 hidden w-px bg-[var(--edge-seam)] lg:block"
              />
              <p className="flex items-baseline gap-1">
                <Figure value={s.value} className="text-5xl text-primary" />
                <span className="font-display tabular-nums tracking-[-0.03em] text-xl text-accent">
                  {s.unit}
                </span>
              </p>
              <p className="mt-4 text-sm leading-snug">{s.label}</p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{s.note}</p>
              <span
                aria-hidden="true"
                className="mt-5 block h-px w-8 origin-start scale-x-100 bg-accent transition-transform duration-500 group-hover:scale-x-[3]"
              />
            </div>
          ))}
        </Reveal>
      </div>

      <div className="mt-10 border-t border-[var(--edge-line)] sm:mt-12 py-6">
        <div className="mask-fade-x overflow-hidden">
          <div className="marquee-track flex w-max gap-12 pe-12">
            {marquee.map((item, i) => (
              <span
                key={`${item}-${i}`}
                aria-hidden={i >= t.impact.marquee.length}
                className="flex items-center gap-4 text-xs tracking-[0.2em] whitespace-nowrap text-muted-foreground uppercase"
              >
                {item}
                <span aria-hidden="true" className="size-1 rounded-full bg-accent/60" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
