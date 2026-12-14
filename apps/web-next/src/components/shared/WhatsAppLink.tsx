"use client";

import type { CSSProperties } from "react";
import { FaWhatsapp } from "react-icons/fa";

import { siteConfig } from "@/app/config/site";
import { useI18n } from "@/i18n/use-i18n";
import { cn } from "@/utils/cn";

/** Font Awesome WhatsApp glyph — currentColor keeps it legible on the teal CTA. */
export function WhatsAppIcon({ className }: { className?: string }) {
  return <FaWhatsapp aria-hidden="true" className={cn("size-4 shrink-0", className)} />;
}

/** Shared CTA used in the hero (teal) and the contact block (onPrimary). */
export function WhatsAppLink({
  className,
  style,
  size = "md",
  tone = "teal",
}: {
  className?: string;
  style?: CSSProperties;
  size?: "sm" | "md";
  tone?: "teal" | "onPrimary";
}) {
  const { t } = useI18n();

  return (
    <a
      href={siteConfig.whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      style={style}
      className={cn(
        "group inline-flex h-[54px] items-center gap-2.5 rounded-full font-medium transition-[transform,background-color,filter] duration-300 ease-out hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:outline-none rtl:flex-row-reverse",
        tone === "onPrimary"
          ? "border border-primary-foreground/25 bg-primary-foreground text-primary shadow-[var(--shadow-soft)] hover:bg-primary-foreground/90 focus-visible:ring-accent"
          : "bg-[var(--aq-teal)] text-[var(--aq-midnight)] shadow-[0_12px_30px_-18px_rgba(45,212,191,0.9)] hover:brightness-110 focus-visible:ring-[var(--aq-teal)]",
        size === "sm" ? "px-5 py-2.5 text-[0.7rem]" : "px-7 py-4 text-sm",
        className,
      )}
    >
      <WhatsAppIcon className={size === "sm" ? "size-4" : "size-[18px]"} />
      <span className="tracking-[0.08em]">{t.contact.whatsapp}</span>
    </a>
  );
}
