import { cn } from "@/utils/cn";

type BrandLockupProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Show the mark icon next to the lockup. */
  withMark?: boolean;
};

const sizeVars: Record<NonNullable<BrandLockupProps["size"]>, string> = {
  sm: "text-[0.875rem]",
  md: "text-[1.125rem]",
  lg: "text-[1.5rem]",
};

const line2Size: Record<NonNullable<BrandLockupProps["size"]>, string> = {
  sm: "text-[0.42rem]",
  md: "text-[0.54rem]",
  lg: "text-[0.72rem]",
};

/**
 * Reusable brand lockup: "AqarCode" / "عقار كود" on line 1 and
 * "by Mostafa Said" on line 2, proportions locked (line 2 ≈ 0.48 × line 1).
 */
export function BrandLockup({ size = "md", className, withMark }: BrandLockupProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      {withMark ? (
        <svg viewBox="0 0 512 512" className="h-[1em] w-[1em] shrink-0" aria-hidden="true">
          <rect width="512" height="512" rx="96" fill="#0B1220" />
          <g fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path d="M 116 232 L 256 132 L 396 232" stroke="#F5B544" stroke-width="34" />
            <path d="M 188 274 L 136 324 L 188 374" stroke="#2DD4BF" stroke-width="30" />
            <path d="M 324 274 L 376 324 L 324 374" stroke="#2DD4BF" stroke-width="30" />
            <line x1="274" y1="262" x2="238" y2="386" stroke="#E8ECF4" stroke-width="30" />
          </g>
        </svg>
      ) : null}
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display font-semibold tracking-[-0.02em] text-foreground rtl:font-bold",
            sizeVars[size],
          )}
          style={{ lineHeight: 1 }}
        >
          <span className="rtl:hidden">AqarCode</span>
          <span className="hidden rtl:inline">عقار كود</span>
        </span>
        <span
          className={cn(
            "mt-[2px] font-sans font-normal tracking-normal text-muted-foreground",
            line2Size[size],
          )}
        >
          by Mostafa Said
        </span>
      </span>
    </span>
  );
}
