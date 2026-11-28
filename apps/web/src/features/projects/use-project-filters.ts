import { useMemo, useState } from "react";

import { PAGE_SIZE, projects } from "./content";
import { selectProjects } from "./selection";
import { projectFilters, type ProjectFilter } from "./types";

export function useProjectFilters() {
  const [active, setActive] = useState<ProjectFilter>("all");
  const [page, setPage] = useState(1);

  const { current, pageCount, visible } = useMemo(
    () => selectProjects(projects, active, page, PAGE_SIZE),
    [active, page],
  );

  const selectFilter = (next: ProjectFilter) => {
    setActive(next);
    setPage(1);
  };

  const goTo = (next: number) => {
    setPage(Math.min(Math.max(next, 1), pageCount));
    document.getElementById("portfolio")?.scrollIntoView({ behavior: "smooth", block: "start" });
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
