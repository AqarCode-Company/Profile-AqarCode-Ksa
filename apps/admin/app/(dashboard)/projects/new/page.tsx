import type { AdminProject } from "@ms-realestate/contracts";
import type { Metadata } from "next";

import { ProjectForm } from "@/components/projects/project-form";
import { PageHeader } from "@/components/ui/page-header";
import { apiFetch, sessionToken } from "@/lib/api";

export const metadata: Metadata = { title: "مشروع جديد" };
export const dynamic = "force-dynamic";

export default async function NewProjectPage() {
  const token = await sessionToken();
  const list = await apiFetch<{ ok: boolean; projects: readonly AdminProject[] }>(
    "/admin/projects",
    { token },
  );

  const catalogue = (list.data?.projects ?? []).map((project) => ({
    slug: project.slug,
    title: project.titleAr,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="مشروع جديد"
        description="املأ العربي والإنجليزي، وحدّد الحالة. المسودة مش بتظهر للزوار."
      />
      <ProjectForm catalogue={catalogue} />
    </div>
  );
}
