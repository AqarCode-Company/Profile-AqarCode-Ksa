import type { AdminProject } from "@ms-realestate/contracts";
import { Building2, Plus, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { ProjectRowActions } from "@/components/projects/row-actions";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty";
import { PageHeader } from "@/components/ui/page-header";
import { apiFetch, sessionToken } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { categoryLabel, projectStatusLabel } from "@/lib/labels";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "المشاريع" };
export const dynamic = "force-dynamic";

type Query = {
  readonly q?: string;
  readonly status?: string;
  readonly category?: string;
  readonly created?: string;
};

function matches(project: AdminProject, query: Query): boolean {
  const q = (query.q ?? "").trim().toLowerCase();
  if (q) {
    const haystack = [project.titleAr, project.titleEn, project.slug, project.summaryAr]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(q)) return false;
  }
  if (query.status && project.status !== query.status) return false;
  if (query.category && project.category !== query.category) return false;
  return true;
}

function tabHref(query: Query, status: string): string {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.category) params.set("category", query.category);
  if (status) params.set("status", status);
  const search = params.toString();
  return search ? `/projects?${search}` : "/projects";
}

export default async function ProjectsPage({
  searchParams,
}: {
  readonly searchParams: Promise<Query>;
}) {
  const admin = await requireAdmin();
  const query = await searchParams;
  const token = await sessionToken();

  const result = await apiFetch<{ ok: boolean; projects: readonly AdminProject[] }>(
    "/admin/projects",
    { token },
  );

  const all = result.data?.projects ?? [];
  const projects = all.filter((project) => matches(project, query));
  const canDelete = admin.role === "OWNER";

  const tabs: readonly { label: string; value: string }[] = [
    { label: "الكل", value: "" },
    { label: "منشور", value: "PUBLISHED" },
    { label: "مسودات", value: "DRAFT" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="المشاريع"
        description="كل مشروع على الموقع، بمحتواه العربي والإنجليزي وحالة نشره."
        actions={
          <Link href="/projects/new" className={buttonClass("primary", "md")}>
            <Plus className="size-4" />
            مشروع جديد
          </Link>
        }
      />

      {query.created ? (
        <p
          role="status"
          className="rounded-2xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-primary"
        >
          تم إنشاء المشروع. تقدر تعدّله أو تنشره من القائمة.
        </p>
      ) : null}

      {result.failure === "unreachable" ? (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          تعذّر الوصول إلى الـAPI، فالقائمة دي فاضية مش لأن مفيش مشاريع.
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <nav
          aria-label="تصفية بالحالة"
          className="flex w-full shrink-0 gap-1 overflow-x-auto rounded-full border border-border bg-card p-1 no-scrollbar sm:w-auto"
        >
          {tabs.map((tab) => {
            const active = (query.status ?? "") === tab.value;
            return (
              <Link
                key={tab.value || "all"}
                href={tabHref(query, tab.value)}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "rounded-full bg-primary/15 px-3.5 py-1.5 text-xs font-semibold text-primary"
                    : "rounded-full px-3.5 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <form
          method="get"
          className="flex w-full flex-col gap-2 sm:flex-1 sm:flex-row sm:items-center"
        >
          {query.status ? <input type="hidden" name="status" value={query.status} /> : null}
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              name="q"
              defaultValue={query.q ?? ""}
              placeholder="ابحث بالاسم أو الـslug"
              className="h-10 w-full rounded-full border border-border bg-card ps-9 pe-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
            />
          </div>
          <div className="flex gap-2">
            <select
              name="category"
              defaultValue={query.category ?? ""}
              aria-label="التصنيف"
              className="h-10 flex-1 cursor-pointer rounded-full border border-border bg-card px-3 text-sm text-foreground focus-visible:border-primary focus-visible:outline-none sm:flex-none"
            >
              <option value="">كل التصنيفات</option>
              {Object.entries(categoryLabel).map(([slug, label]) => (
                <option key={slug} value={slug}>
                  {label}
                </option>
              ))}
            </select>
            <button type="submit" className={buttonClass("secondary", "md", "shrink-0")}>
              تصفية
            </button>
          </div>
        </form>
      </div>

      <p className="text-xs text-muted-foreground">
        {projects.length === all.length
          ? `${all.length} مشروع`
          : `${projects.length} من ${all.length} مشروع`}
      </p>

      {projects.length === 0 ? (
        <Card className="p-4">
          <EmptyState
            icon={<Building2 className="size-5" />}
            title={all.length === 0 ? "مفيش مشاريع بعد" : "مفيش نتائج للتصفية دي"}
            description={
              all.length === 0
                ? "ابدأ بإضافة أول مشروع، وحدّد حالته كمسودة لحد ما تجهز."
                : "جرّب كلمة بحث تانية أو شيل التصفية."
            }
            action={
              all.length === 0 ? (
                <Link href="/projects/new" className={buttonClass("primary", "sm")}>
                  <Plus className="size-3.5" />
                  مشروع جديد
                </Link>
              ) : (
                <Link href="/projects" className={buttonClass("outline", "sm")}>
                  مسح التصفية
                </Link>
              )
            }
          />
        </Card>
      ) : (
        <>
          {/* Desktop: a table reads faster than cards for the same six columns. */}
          <Card className="hidden overflow-hidden md:block">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-start font-medium">المشروع</th>
                  <th className="px-4 py-3 text-start font-medium">التصنيف</th>
                  <th className="px-4 py-3 text-start font-medium">الحالة</th>
                  <th className="px-4 py-3 text-start font-medium">الترتيب</th>
                  <th className="px-4 py-3 text-start font-medium">آخر تحديث</th>
                  <th className="px-4 py-3 text-start font-medium">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr
                    key={project.id}
                    className="border-b border-border/70 transition-colors last:border-0 hover:bg-muted/30"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="font-medium text-foreground hover:text-primary"
                      >
                        {project.titleAr}
                      </Link>
                      <p className="mt-0.5 text-[0.7rem] text-muted-foreground" dir="ltr">
                        {project.slug}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {categoryLabel[project.category] ?? project.category}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={project.status === "PUBLISHED" ? "primary" : "neutral"}>
                        {projectStatusLabel[project.status]}
                      </Badge>
                      {project.featured ? (
                        <Badge tone="accent" className="ms-1.5">
                          مميّز
                        </Badge>
                      ) : null}
                      <Badge tone="neutral" className="ms-1.5">
                        {project.version}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-muted-foreground">
                      {project.sortOrder}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(project.updatedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <ProjectRowActions
                        slug={project.slug}
                        title={project.titleAr}
                        status={project.status}
                        canDelete={canDelete}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Phone and small tablets: the same row, stacked. */}
          <ul className="space-y-3 md:hidden">
            {projects.map((project) => (
              <li key={project.id}>
                <Card className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="block truncate font-medium text-foreground"
                      >
                        {project.titleAr}
                      </Link>
                      <p className="mt-0.5 truncate text-[0.7rem] text-muted-foreground" dir="ltr">
                        {project.slug}
                      </p>
                    </div>
                    <Badge tone={project.status === "PUBLISHED" ? "primary" : "neutral"}>
                      {projectStatusLabel[project.status]}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {categoryLabel[project.category] ?? project.category} · ترتيب{" "}
                    {project.sortOrder} · {formatDate(project.updatedAt)}
                  </p>
                  <div className="mt-3 border-t border-border pt-3">
                    <ProjectRowActions
                      slug={project.slug}
                      title={project.titleAr}
                      status={project.status}
                      canDelete={canDelete}
                    />
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
