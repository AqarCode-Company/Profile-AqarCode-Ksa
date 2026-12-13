"use client";

import { useState } from "react";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { yearsOfPractice } from "@/app/config/studio";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

import { RoleCard } from "./RoleCard";

export function Experience() {
  const { locale, t } = useI18n();
  const copy = t.experience;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="experience"
      className="relative mt-16 border-t border-[var(--edge-line)] pt-14 sm:mt-24 sm:pt-20"
    >
      <span
        aria-hidden="true"
        className="grid-paper pointer-events-none absolute inset-x-0 top-0 h-72 opacity-60"
      />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeader
          index={copy.index}
          eyebrow={copy.eyebrow}
          title={copy.title}
          lede={copy.lede}
          aside={
            <div className="border border-[var(--edge-line)] rounded-2xl px-5 py-4 text-end">
              <p className="font-display tabular-nums tracking-[-0.03em] text-3xl">
                {localizeDigits(copy.years.replace("{years}", String(yearsOfPractice())), locale)}
              </p>
              <p className="text-[0.72rem] tracking-[0.22em] uppercase text-muted-foreground rtl:tracking-normal rtl:normal-case mt-1">
                {copy.yearsLabel}
              </p>
            </div>
          }
        />

        <div className="spine relative mt-10 sm:mt-12 ps-6 sm:ps-10">
          <div className="space-y-6">
            {copy.roles.map((role, index) => (
              <RoleCard
                key={role.company}
                role={role}
                index={index}
                isOpen={openIndex === index}
                onToggle={() => setOpenIndex(openIndex === index ? null : index)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
