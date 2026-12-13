import Link from "next/link";

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ProjectsListPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const projects = await prisma.project.findMany({
    orderBy: [{ sortOrder: "asc" }, { slug: "asc" }],
  });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Projects</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {projects.length} in the database. Published ones appear on the site in this order.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">Locale under edit: {locale}</p>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-border">
        <table className="w-full text-start text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-[0.12em] text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-start">Order</th>
              <th className="px-4 py-3 text-start">Title (en)</th>
              <th className="px-4 py-3 text-start">Title (ar)</th>
              <th className="px-4 py-3 text-start">Status</th>
              <th className="px-4 py-3 text-start">Featured</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id} className="border-t border-border">
                <td className="px-4 py-3 tabular-nums text-muted-foreground">
                  {project.sortOrder}
                </td>
                <td className="px-4 py-3 text-foreground">{project.titleEn}</td>
                <td className="px-4 py-3 text-foreground" dir="rtl">
                  {project.titleAr}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      project.status === "PUBLISHED"
                        ? "rounded-full bg-accent/15 px-2.5 py-1 text-xs text-accent"
                        : "rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground"
                    }
                  >
                    {project.status.toLowerCase()}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {project.featured ? "yes" : "no"}
                </td>
                <td className="px-4 py-3 text-end">
                  <Link
                    href={`/${locale}/admin/projects/${project.slug}`}
                    className="text-accent underline-offset-4 hover:underline"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
            {projects.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                  No projects yet. Run the seed to import the six the site ships.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
