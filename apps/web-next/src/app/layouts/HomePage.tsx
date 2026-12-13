import { About } from "@/features/about/About";
import { ConsentBanner } from "@/features/consent/ConsentBanner";
import { Contact } from "@/features/contact/Contact";
import { Footer } from "@/features/contact/Footer";
import { Experience } from "@/features/experience/Experience";
import { Expertise } from "@/features/expertise/Expertise";
import { Hero } from "@/features/hero/Hero";
import { Projects } from "@/features/projects/Projects";
import { Statistics } from "@/features/statistics/Statistics";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import type { Project } from "@/features/projects/types";
import { SiteNav } from "@/components/layout/SiteNav";

export function HomePage({ projects }: { projects: readonly Project[] | null }) {
  return (
    <main id="top">
      <ScrollProgress />
      <SiteNav />
      <Hero />
      <div className="defer-paint">
        <Statistics />
        <Projects projects={projects} />
      </div>
      <div className="defer-paint">
        <Expertise />
        <Experience />
      </div>
      <div className="defer-paint">
        <About />
        <Contact />
      </div>
      <Footer />
      <ConsentBanner />
    </main>
  );
}
