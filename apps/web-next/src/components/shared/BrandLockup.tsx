"use client";

import { cn } from "@/utils/cn";

type BrandLockupProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Show the mark icon next to the lockup. */
  withMark?: boolean;
};

const sizeVars: Record<NonNullable<BrandLockupProps["size"]>, string> = {
  sm: "text-[18px]",
  md: "text-[24px]",
  lg: "text-[32px]",
};

const line2Size: Record<NonNullable<BrandLockupProps["size"]>, string> = {
  sm: "text-[9.5px]",
  md: "text-[11.5px]",
  lg: "text-[15.5px]",
};

const iconSize: Record<NonNullable<BrandLockupProps["size"]>, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

const gapSize: Record<NonNullable<BrandLockupProps["size"]>, string> = {
  sm: "gap-[10px]",
  md: "gap-[12px]",
  lg: "gap-[14px]",
};

/**
 * Reusable brand lockup: "AqarCode" / "عقار كود" on line 1 and
 * "by Mostafa Said" on line 2, proportions locked (line 2 ≈ 0.48 × line 1).
 * Icon is a tight-cropped mark (viewBox 112 112 288 288) sized to the text block.
 */
export function BrandLockup({ size = "md", className, withMark }: BrandLockupProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center text-start rtl:flex-row-reverse",
        gapSize[size],
        className,
      )}
    >
      {withMark ? (
        <svg
          viewBox="112 112 288 288"
          width={40}
          height={40}
          className={cn("shrink-0", iconSize[size])}
          aria-hidden="true"
        >
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 116 232 L 256 132 L 396 232" stroke="#F5B544" strokeWidth="34" />
            <path d="M 188 274 L 136 324 L 188 374" stroke="#2DD4BF" strokeWidth="30" />
            <path d="M 324 274 L 376 324 L 324 374" stroke="#2DD4BF" strokeWidth="30" />
            <line x1="274" y1="262" x2="238" y2="386" stroke="#E8ECF4" strokeWidth="30" />
          </g>
        </svg>
      ) : null}
      <span className="flex flex-col" style={{ lineHeight: 1 }}>
        <span
          className={cn(
            "font-display font-semibold tracking-[-0.02em] text-foreground rtl:font-bold",
            sizeVars[size],
          )}
          style={{ lineHeight: 1.05 }}
        >
          <span className="rtl:hidden">AqarCode</span>
          <span className="hidden rtl:inline">عقار كود</span>
        </span>
        <span
          className={cn(
            "mt-[2px] font-sans font-medium tracking-normal text-muted-foreground",
            line2Size[size],
          )}
          style={{ lineHeight: 1.2, textShadow: "0 1px 8px rgba(11,18,32,.6)" }}
        >
          by Mostafa Said
        </span>
      </span>
    </span>
  );
}
