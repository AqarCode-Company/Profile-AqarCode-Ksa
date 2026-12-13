import type { AdminProject } from "@ms-realestate/contracts";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { ProjectForm } from "@/components/projects/project-form";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty";
import { PageHeader } from "@/components/ui/page-header";
import { apiFetch, sessionToken } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { categoryLabel, projectStatusLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "تعديل مشروع" };
export const dynamic = "force-dynamic";

export default async function EditProjectPage({
  params,
}: {
  readonly params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const token = await sessionToken();

  const [result, list] = await Promise.all([
    apiFetch<{ ok: boolean; project: AdminProject }>(
      `/admin/projects/${encodeURIComponent(slug)}`,
      {
        token,
      },
    ),
    apiFetch<{ ok: boolean; projects: readonly AdminProject[] }>("/admin/projects", { token }),
  ]);

  // Everything else in the catalogue is a candidate for a link, this project is not.
  const catalogue = (list.data?.projects ?? [])
    .filter((candidate) => candidate.slug !== slug)
    .map((candidate) => ({ slug: candidate.slug, title: candidate.titleAr }));

  if (!result.data?.project) {
    return (
      <div className="space-y-6">
        <PageHeader title="تعديل مشروع" />
        <Card className="p-4">
          <EmptyState
            icon={<ArrowRight className="size-5" />}
            title={
              result.failure === "unreachable" ? "تعذّر الوصول إلى الـAPI" : "المشروع مش موجود"
            }
            description={
              result.failure === "unreachable"
                ? "راجع إعداد API_BASE_URL على الاستضافة وجرّب تاني."
                : "يمكن يكون اتحذف. ارجع للقائمة."
            }
            action={
              <Link href="/projects" className={buttonClass("outline", "sm")}>
                كل المشاريع
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  const project = result.data.project;

  return (
    <div className="space-y-6">
      <PageHeader
        title={project.titleAr}
        description={`${project.slug} · ${categoryLabel[project.category] ?? project.category} · آخر تحديث ${formatDateTime(project.updatedAt)}`}
        actions={
          <>
            <Badge tone="neutral">{project.version}</Badge>
            <Badge tone={project.status === "PUBLISHED" ? "primary" : "neutral"}>
              {projectStatusLabel[project.status]}
            </Badge>
            <Link href="/projects" className={buttonClass("ghost", "sm")}>
              <ArrowRight className="size-3.5" />
              كل المشاريع
            </Link>
          </>
        }
      />
      <ProjectForm project={project} catalogue={catalogue} />
    </div>
  );
}
