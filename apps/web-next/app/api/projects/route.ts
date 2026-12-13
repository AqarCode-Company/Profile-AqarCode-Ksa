import { NextResponse, type NextRequest } from "next/server";

import { prisma } from "@/lib/prisma";
import { publishedProjectsOrder, resolveLocale, toPublicProject } from "@/lib/projects-api";

/** Published projects only, newest ordering rules in `publishedProjectsOrder`. */
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const locale = resolveLocale(request.nextUrl.searchParams.get("locale"));

  try {
    const rows = await prisma.project.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [...publishedProjectsOrder],
    });

    return NextResponse.json({
      locale,
      count: rows.length,
      projects: rows.map((row) => toPublicProject(row, locale)),
    });
  } catch (error) {
    console.error("GET /api/projects failed", error);
    return NextResponse.json({ error: "projects_unavailable" }, { status: 503 });
  }
}
