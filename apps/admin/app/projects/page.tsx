import { redirect } from "next/navigation";
import type { PublicProject } from "@ms-realestate/contracts";

import { apiFetch, sessionToken } from "@/lib/api";

interface SessionAnswer {
  readonly ok: boolean;
  readonly admin?: { readonly name: string; readonly role: string };
}

interface ProjectsAnswer {
  readonly projects: readonly PublicProject[];
}

export default async function ProjectsPage() {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const session = await apiFetch<SessionAnswer>("/admin/session", { token });
  if (!session.ok || !session.data?.admin) redirect("/login");

  const projects = await apiFetch<ProjectsAnswer>("/projects?locale=en", { token });

  return (
    <main>
      <h1>Projects</h1>
      <p>
        Signed in as {session.data.admin.name} ({session.data.admin.role})
      </p>
      <ul>
        {(projects.data?.projects ?? []).map((project) => (
          <li key={project.slug}>
            <strong>{project.title}</strong> — {project.category}
          </li>
        ))}
      </ul>
      <form action="/api/logout" method="post">
        <button type="submit">Sign out</button>
      </form>
    </main>
  );
}
