import { Building2, Compass, Layers, Quote } from "lucide-react";

import { sectionIndex } from "@/app/config/sections";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { getDictionary, type Locale } from "@/i18n";

// This block is deliberately marked as sample content until AqarCode replaces it.
const sampleClients = [
  {
    id: "atlas",
    Icon: Building2,
    en: [
      "Atlas Properties",
      "Our team can update listings without asking a developer, and enquiries go to the right person.",
    ],
    ar: [
      "أطلس العقارية",
      "فريقنا يحدّث العقارات من دون الرجوع للمطور، والاستفسارات تصل للشخص المناسب.",
    ],
  },
  {
    id: "harbor",
    Icon: Compass,
    en: [
      "Harbor Stays",
      "Guests can find the right room on their phones and finish booking without calling us first.",
    ],
    ar: [
      "هاربور للإقامات",
      "الضيف يجد الغرفة المناسبة من الموبايل ويكمل الحجز من دون أن يتصل بنا أولًا.",
    ],
  },
  {
    id: "northline",
    Icon: Layers,
    en: [
      "Northline Operations",
      "The new dashboard brings the whole team onto one view of what happened and what needs attention.",
    ],
    ar: [
      "نورث لاين للعمليات",
      "اللوحة الجديدة تعرض للفريق في مكان واحد ما حدث وما يحتاج إلى متابعة.",
    ],
  },
] as const;

export function Testimonials({ locale }: { locale: Locale }) {
  const copy = getDictionary(locale).studio.testimonials;
  // No border and no tint of its own: the wave above this section is painted in the page's
  // own background, so a panel colour here would show as a step under the wave.
  return (
    <section id="testimonials" className="px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index={sectionIndex("testimonials")}
          eyebrow={copy.eyebrow}
          title={copy.title}
          lede={copy.disclaimer}
        />
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {sampleClients.map(({ id, Icon, [locale]: [company, quote] }) => (
            <figure
              key={id}
              className="flex min-w-0 flex-col rounded-3xl bg-card p-6 edge-card sm:p-7"
            >
              <Quote className="size-5 text-accent" aria-hidden="true" />
              <blockquote className="mt-5 flex-1 leading-relaxed">
                <p>{quote}</p>
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4 text-sm font-medium">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-accent">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span>
                  {company}
                  <span className="mt-1 block text-[0.65rem] text-muted-foreground">
                    {copy.eyebrow}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
