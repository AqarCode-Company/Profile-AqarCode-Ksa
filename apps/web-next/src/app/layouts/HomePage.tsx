import { ConsentBanner } from "@/features/consent/ConsentBanner";
import { Footer } from "@/features/contact/Footer";
import { PricingSummary } from "@/features/pricing/PricingSummary";
import { Services } from "@/features/services/Services";
import { TechStack } from "@/features/tech-stack/TechStack";
import { Testimonials } from "@/features/testimonials/Testimonials";
import { Hero } from "@/features/hero/Hero";
import { Projects } from "@/features/projects/Projects";
import { Statistics } from "@/features/statistics/Statistics";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { projectCategories, type Project } from "@/features/projects/types";
import { yearsOfPractice } from "@/app/config/studio";
import { SiteNav } from "@/components/layout/SiteNav";

import type { TechStackModel } from "@/features/tech-stack/data";
import type { Locale } from "@/i18n";
import type { PlanContent } from "@/lib/plans-content";

export function HomePage({
  projects,
  locale,
  stack,
  planContent,
}: {
  projects: readonly Project[] | null;
  locale: Locale;
  stack: TechStackModel | null;
  planContent: PlanContent | null;
}) {
  // The hero figures follow the catalogue: no published rows means no number to show.
  const covered = new Set((projects ?? []).map((project) => project.category));

  return (
    <div>
      <ScrollProgress />
      <SiteNav />
      <main>
        <Hero
          projectCount={projects ? projects.length : null}
          projectCategories={projectCategories.filter((category) => covered.has(category))}
          years={yearsOfPractice()}
        />
        <div className="defer-paint">
          <Statistics
            years={yearsOfPractice()}
            projects={(projects ?? []).map((project) => ({
              slug: project.slug,
              title: project.title,
            }))}
          />
        </div>
        <Projects projects={projects} />
        <div className="defer-paint">
          <Services />
          {stack ? <TechStack model={stack} /> : null}
          <PricingSummary planContent={planContent} />
        </div>
        <Testimonials locale={locale} />
      </main>
      <Footer />
      <ConsentBanner />
    </div>
  );
}
