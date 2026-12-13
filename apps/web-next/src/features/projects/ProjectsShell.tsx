import type { ReactNode } from "react";

import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { SiteNav } from "@/components/layout/SiteNav";
import { BannerRoom } from "@/features/consent/BannerRoom";
import { ConsentBanner } from "@/features/consent/ConsentBanner";
import { Footer } from "@/features/contact/Footer";

export function ProjectsShell({ children, innerPath }: { children: ReactNode; innerPath: string }) {
  return (
    <div id="top">
      <ScrollProgress />
      <SiteNav innerPath={innerPath} />
      <main className="mx-auto min-h-[75vh] max-w-6xl px-4 pt-28 pb-14 sm:pt-36 sm:pb-20">
        {children}
      </main>
      <Footer fromHome={false} />
      <BannerRoom />
      <ConsentBanner />
    </div>
  );
}
