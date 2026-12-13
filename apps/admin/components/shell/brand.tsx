import { cn } from "@/lib/cn";

/** The site's own mark, same paths and colours as the public site's lockup. */
export function BrandMark({ className }: { readonly className?: string }) {
  return (
    <svg
      viewBox="112 112 288 288"
      className={cn("size-9 shrink-0", className)}
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M 116 232 L 256 132 L 396 232" stroke="#F5B544" strokeWidth="34" />
      <path d="M 188 274 L 136 324 L 188 374" stroke="#2DD4BF" strokeWidth="30" />
      <path d="M 324 274 L 376 324 L 324 374" stroke="#2DD4BF" strokeWidth="30" />
      <line x1="274" y1="262" x2="238" y2="386" stroke="#E8ECF4" strokeWidth="30" />
    </svg>
  );
}

export function BrandLockup({ className }: { readonly className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold text-foreground">عقار كود</span>
        <span className="mt-1 text-[0.65rem] font-medium text-muted-foreground">لوحة التحكم</span>
      </span>
    </span>
  );
}
