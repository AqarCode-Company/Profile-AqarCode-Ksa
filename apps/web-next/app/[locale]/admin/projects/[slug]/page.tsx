import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";

import { ProjectForm } from "./project-form";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const project = await prisma.project.findUnique({ where: { slug } });
  if (!project) notFound();

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">{project.titleEn}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {project.slug} · {project.category.toLowerCase()} · last updated{" "}
        {project.updatedAt.toISOString().slice(0, 10)}
      </p>
      <ProjectForm locale={locale} project={project} />
    </div>
  );
}
