import { useState } from "react";

import { SectionHeader } from "@/components/shared/SectionHeader";

import { roles } from "./content";
import { RoleCard } from "./RoleCard";

export function Experience() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="experience" className="relative px-4 py-14 sm:py-20">
      <span
        aria-hidden="true"
        className="grid-paper pointer-events-none absolute inset-x-0 top-0 h-72 opacity-60"
      />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeader
          index="03"
          eyebrow="Track record"
          title="Where I've delivered"
          lede="Two chapters, one throughline: property systems that stay fast, isolated and observable while the business grows around them."
          aside={
            <div className="hairline rounded-2xl px-5 py-4 text-right">
              <p className="figure text-3xl">4+</p>
              <p className="eyebrow mt-1">Years in production</p>
            </div>
          }
        />

        <div className="spine relative mt-10 sm:mt-12 pl-6 sm:pl-10">
          <div className="space-y-6">
            {roles.map((role, index) => (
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
