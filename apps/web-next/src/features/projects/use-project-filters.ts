"use client";

import { useEffect, useMemo, useState } from "react";

import { PAGE_SIZE, projects } from "./content";
import { selectProjects } from "./selection";
import { projectFilters, type ProjectFilter } from "./types";

export function useProjectFilters() {
  const [active, setActive] = useState<ProjectFilter>("all");
  // Keep SSR and the first client render identical; adopt ?page after hydration.
  const [page, setPage] = useState(1);

  useEffect(() => {
    const requested = Number(new URLSearchParams(window.location.search).get("page"));
    if (Number.isFinite(requested) && requested > 1) setPage(requested);
  }, []);

  const { current, pageCount, visible } = useMemo(
    () => selectProjects(projects, active, page, PAGE_SIZE),
    [active, page],
  );

  const selectFilter = (next: ProjectFilter) => {
    setActive(next);
    setPage(1);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("page");
      window.history.replaceState(null, "", url.toString());
    }
  };

  const goTo = (next: number) => {
    const clamped = Math.min(Math.max(next, 1), pageCount);
    setPage(clamped);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (clamped === 1) url.searchParams.delete("page");
      else url.searchParams.set("page", String(clamped));
      window.history.replaceState(null, "", url.toString());
    }
  };

  return {
    active,
    current,
    filters: projectFilters,
    goTo,
    pageCount,
    selectFilter,
    visible,
  };
}
