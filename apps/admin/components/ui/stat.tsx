import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";

/** One number that matters, with the door to the screen behind it. */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  href,
  tone = "primary",
}: {
  readonly label: string;
  readonly value: number;
  readonly hint?: string;
  readonly icon: LucideIcon;
  readonly href: string;
  readonly tone?: "primary" | "accent" | "muted" | "danger";
}) {
  const tones = {
    primary: "bg-primary/12 text-primary",
    accent: "bg-accent/15 text-accent",
    muted: "bg-muted text-muted-foreground",
    danger: "bg-destructive/12 text-destructive",
  } as const;

  return (
    <Link
      href={href}
      className="edge-card lift group flex items-center gap-4 rounded-2xl bg-card p-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:p-5"
    >
      <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", tones[tone])}>
        <Icon className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-xs text-muted-foreground">{label}</span>
        <span className="mt-0.5 block font-display text-2xl font-bold tabular-nums text-foreground">
          {formatNumber(value)}
        </span>
        {hint ? (
          <span className="mt-0.5 block truncate text-[0.7rem] text-muted-foreground">{hint}</span>
        ) : null}
      </span>
    </Link>
  );
}
