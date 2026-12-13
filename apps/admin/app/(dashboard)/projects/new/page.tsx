import type { Metadata } from "next";

import { ProjectForm } from "@/components/projects/project-form";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "مشروع جديد" };

export default function NewProjectPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="مشروع جديد"
        description="املأ العربي والإنجليزي، وحدّد الحالة. المسودة مش بتظهر للزوار."
      />
      <ProjectForm />
    </div>
  );
}
