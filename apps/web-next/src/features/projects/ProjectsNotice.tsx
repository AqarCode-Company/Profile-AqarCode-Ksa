import type { ReactNode } from "react";

export function ProjectsNotice({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-4xl bg-card px-6 py-12 text-center text-sm text-muted-foreground edge-card">
      <p>{children}</p>
    </div>
  );
}
