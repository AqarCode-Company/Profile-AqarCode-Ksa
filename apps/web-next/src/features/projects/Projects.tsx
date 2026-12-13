"use client";

import { useEffect, useRef, useState } from "react";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

import { PAGE_SIZE, projects } from "./content";
import { ProjectCard } from "./ProjectCard";
import { ProjectFilters } from "./ProjectFilters";
import { ProjectPagination } from "./ProjectPagination";
import { useProjectFilters } from "./use-project-filters";

export function Projects() {
  const { locale, t } = useI18n();
  const copy = t.projects;
  const { active, current, goTo, pageCount, selectFilter, visible } = useProjectFilters();

  const sectionRef = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);

  // Cross-fade on page change only (no blur, no translate, no scroll).
  useEffect(() => {
    if (!seen) return;
    setFading(true);
    const id = globalThis.setTimeout(() => setFading(false), 150);
    return () => globalThis.clearTimeout(id);
  }, [current, seen]);

  // Preload the next page's images once the browser is idle.
  useEffect(() => {
    if (!seen) return;
    const next = current + 1;
    if (next > pageCount) return;
    const filtered = active === "all" ? projects : projects.filter((p) => p.category === active);
    const nextVisible = filtered.slice((next - 1) * PAGE_SIZE, next * PAGE_SIZE);
    const responsive = [
      "/images/duset-hotels.webp",
      "/images/stayro.webp",
      "/images/dahab-hostel.webp",
      "/images/vingo-roll.webp",
    ];
    const run = () => {
      for (const project of nextVisible) {
        const image = new Image();
        if (responsive.includes(project.image)) {
          image.srcset = `${project.image.replace(".webp", "-700.webp")} 700w, ${project.image} 1400w`;
          image.sizes = "(max-width: 768px) 100vw, 380px";
        }
        image.src = project.image;
      }
    };
    let handle: number;
    if ("requestIdleCallback" in window) {
      handle = (
        window as unknown as { requestIdleCallback: (cb: () => void) => number }
      ).requestIdleCallback(run);
    } else {
      handle = globalThis.setTimeout(run, 200) as unknown as number;
    }
    return () => {
      if ("cancelIdleCallback" in window) {
        (window as unknown as { cancelIdleCallback: (h: number) => void }).cancelIdleCallback(
          handle,
        );
      } else {
        globalThis.clearTimeout(handle);
      }
    };
  }, [current, seen, pageCount, active]);

  return (
    <section ref={sectionRef} id="portfolio" className="px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index={copy.index}
          eyebrow={copy.eyebrow}
          title={
            <>
              {copy.titleLead}
              <em className="not-italic text-accent">{copy.titleEmphasis}</em>
              {copy.titleTail}
            </>
          }
          lede={copy.lede}
          aside={<ProjectFilters active={active} onSelect={selectFilter} />}
        />

        <div
          className="mt-10 grid gap-8 transition-opacity duration-150 [overflow-anchor:none] sm:mt-12 lg:grid-cols-2"
          style={{ opacity: fading ? 0 : 1 }}
        >
          {visible.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} reveal={!seen} />
          ))}
        </div>

        <div aria-live="polite" className="sr-only">
          {copy.page} {localizeDigits(String(current), locale)} /{" "}
          {localizeDigits(String(pageCount), locale)}
        </div>

        {pageCount > 1 ? (
          <ProjectPagination current={current} pageCount={pageCount} onGoTo={goTo} />
        ) : null}
      </div>
    </section>
  );
}
