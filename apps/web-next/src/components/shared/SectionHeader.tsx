"use client";

import type { ReactNode } from "react";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import { cn } from "@/utils/cn";
import { Reveal } from "./Reveal";

export function SectionHeader({
  index,
  eyebrow,
  title,
  lede,
  aside,
  tone = "light",
  className,
  headingLevel: Heading = "h2",
}: {
  index: string;
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  aside?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
  headingLevel?: "h1" | "h2";
}) {
  const dark = tone === "dark";
  const { locale } = useI18n();

  return (
    <Reveal
      className={cn("grid gap-6 md:grid-cols-[auto_1fr_auto] md:items-start md:gap-12", className)}
    >
      <div className="flex items-center gap-4 md:block">
        <span
          className={cn(
            "font-display text-2xl tabular-nums",
            dark ? "text-primary-foreground/45" : "text-muted-foreground/60",
          )}
        >
          {localizeDigits(index, locale)}
        </span>
        <span
          className={cn(
            "text-[0.72rem] tracking-[0.22em] uppercase rtl:tracking-normal rtl:normal-case md:mt-3 md:block",
            dark ? "text-primary-foreground/55" : "text-muted-foreground",
          )}
        >
          {eyebrow}
        </span>
      </div>

      <div className="max-w-2xl">
        <Heading className="text-balance text-[2.15rem] leading-[1.05] sm:text-5xl">
          {title}
        </Heading>
        {lede ? (
          <p
            className={cn(
              "mt-5 max-w-xl text-[0.95rem] leading-relaxed",
              dark ? "text-primary-foreground/70" : "text-muted-foreground",
            )}
          >
            {lede}
          </p>
        ) : null}
      </div>

      {aside ? <div className="md:pt-2">{aside}</div> : null}
    </Reveal>
  );
}
