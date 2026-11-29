import type { CSSProperties } from "react";

import { siteConfig } from "@/app/config/site";
import { useI18n } from "@/i18n/use-i18n";
import { cn } from "@/utils/cn";

/** Official WhatsApp glyph — brand teal fill keeps it legible on every surface. */
export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn("size-4 shrink-0", className)}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885m8.414-19.502C15.715 1.003 12.056-.001 8.069.001c-4.423 0-8.58 2.571-10.442 6.699C-.317 10.182-.413 14.51 1.426 18.322L0 24l5.84-1.53a12.028 12.028 0 0 0 3.229.868c.174.035.348.07.525.102 4.005 .001 7.665 -1.25 10.383 -3.405 4.07 -3.973 5.523 -9.502 4.428 -14.536 -1.095 -5.035 -4.57 -8.656 -9.24 -9.826" />
    </svg>
  );
}

/** Shared teal CTA used in the hero and the contact block. */
export function WhatsAppLink({
  className,
  style,
  size = "md",
}: {
  className?: string;
  style?: CSSProperties;
  size?: "sm" | "md";
}) {
  const { t } = useI18n();

  return (
    <a
      href={siteConfig.whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      style={style}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-full bg-[#2DD4BF] font-medium text-[#0B1220] shadow-[0_12px_30px_-18px_rgba(45,212,191,0.9)] transition-[transform,background-color] duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#5EEAD4] focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-0 focus-visible:outline-none rtl:flex-row-reverse",
        size === "sm" ? "px-5 py-2.5 text-[0.7rem]" : "px-6 py-3 text-[0.75rem]",
        className,
      )}
    >
      <WhatsAppIcon className={size === "sm" ? "size-4" : "size-[18px]"} />
      <span className="tracking-[0.08em]">{t.contact.whatsapp}</span>
    </a>
  );
}
