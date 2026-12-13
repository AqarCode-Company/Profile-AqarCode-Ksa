import { ConsentBanner } from "@/features/consent/ConsentBanner";
import { Footer } from "@/features/contact/Footer";
import { Experience } from "@/features/experience/Experience";
import { Services } from "@/features/services/Services";
import { Testimonials } from "@/features/testimonials/Testimonials";
import { Hero } from "@/features/hero/Hero";
import { Projects } from "@/features/projects/Projects";
import { Statistics } from "@/features/statistics/Statistics";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import type { Project } from "@/features/projects/types";
import { SiteNav } from "@/components/layout/SiteNav";

import type { Locale } from "@/i18n";

export function HomePage({
  projects,
  locale,
}: {
  projects: readonly Project[] | null;
  locale: Locale;
}) {
  return (
    <div>
      <ScrollProgress />
      <SiteNav />
      <main>
        <Hero />
        <div className="defer-paint">
          <Statistics />
        </div>
        <Projects projects={projects} />
        <div className="defer-paint">
          <Services />
          <Experience />
        </div>
        <Testimonials locale={locale} />
      </main>
      <Footer />
      <ConsentBanner />
    </div>
  );
}
