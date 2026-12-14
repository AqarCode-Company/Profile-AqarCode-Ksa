import { describe, expect, test } from "bun:test";
import type { AdminRole } from "@prisma/client";

import type { PrismaService } from "../prisma/prisma.service";
import { AdminResourcesController } from "./admin-resources.controller";
import type { AuthService } from "./auth.service";
import { PERMISSIONS } from "./permissions";
import type { StoryChaptersService } from "./story-chapters.service";
import type { AdminUsersService } from "./admin-users.service";
import type { MessagesService } from "./messages.service";
import type { ProjectsService } from "./projects.service";
import type { TechGroupsService } from "./tech-groups.service";

/**
 * Every mutation on the admin controller, and the permission the product rules say it needs.
 *
 * These expectations are written from the rules, not read back out of the controller: an editor
 * may edit but never delete, and only an owner may manage other admins. If a route is guarded by
 * a weaker permission than the rule, the test fails.
 */
const mutations = [
  { route: "POST /admin/projects", needs: "project:update" },
  { route: "PATCH /admin/projects/:slug", needs: "project:update" },
  { route: "DELETE /admin/projects/:slug", needs: "project:delete" },
  { route: "PATCH /admin/messages/:id", needs: "message:update" },
  { route: "POST /admin/tech-groups", needs: "project:update" },
  { route: "PATCH /admin/tech-groups/:id", needs: "project:update" },
  { route: "DELETE /admin/tech-groups/:id", needs: "project:delete" },
  { route: "POST /admin/story-chapters", needs: "project:update" },
  { route: "PATCH /admin/story-chapters/:id", needs: "project:update" },
  { route: "DELETE /admin/story-chapters/:id", needs: "project:delete" },
  { route: "POST /admin/users", needs: "admin:manage" },
  { route: "PATCH /admin/users/:id", needs: "admin:manage" },
  { route: "DELETE /admin/users/:id", needs: "admin:manage" },
] as const satisfies readonly { route: string; needs: keyof typeof PERMISSIONS }[];

const SENTINEL = "reached the resource layer";

/** Any access to the database or to a use case proves the request got past authorization. */
function forbidden<T>(): T {
  return new Proxy(
    {},
    {
      get() {
        throw new Error(SENTINEL);
      },
    },
  ) as T;
}

function authFor(sessions: Record<string, { id: string; role: AdminRole }>): AuthService {
  return {
    resolveSession: async (token: string | undefined | null) =>
      token ? (sessions[token] ?? null) : null,
    recordAudit: async () => undefined,
    recordAuditStrict: async () => undefined,
  } as unknown as AuthService;
}

type Res = { code: number; status: (code: number) => Res };

function response(): Res {
  const res: Res = {
    code: 200,
    status(code: number) {
      res.code = code;
      return res;
    },
  };
  return res;
}

type Call = (controller: AdminResourcesController, header: string, res: Res) => Promise<unknown>;

const callers: Record<string, Call> = {
  "POST /admin/projects": (c, h, r) => c.createProject(h, {}, r as never),
  "PATCH /admin/projects/:slug": (c, h, r) => c.updateProject(h, "slug", {}, r as never),
  "DELETE /admin/projects/:slug": (c, h, r) => c.deleteProject(h, "slug", r as never),
  "PATCH /admin/messages/:id": (c, h, r) => c.updateMessage(h, "id", {}, r as never),
  "POST /admin/tech-groups": (c, h, r) => c.createTechGroup(h, {}, r as never),
  "PATCH /admin/tech-groups/:id": (c, h, r) => c.updateTechGroup(h, "id", {}, r as never),
  "DELETE /admin/tech-groups/:id": (c, h, r) => c.deleteTechGroup(h, "id", r as never),
  "POST /admin/story-chapters": (c, h, r) => c.createStoryChapter(h, {}, r as never),
  "PATCH /admin/story-chapters/:id": (c, h, r) => c.updateStoryChapter(h, "id", {}, r as never),
  "DELETE /admin/story-chapters/:id": (c, h, r) => c.deleteStoryChapter(h, "id", r as never),
  "POST /admin/users": (c, h, r) => c.createUser(h, {}, r as never),
  "PATCH /admin/users/:id": (c, h, r) => c.updateUser(h, "id", {}, r as never),
  "DELETE /admin/users/:id": (c, h, r) => c.deleteUser(h, "id", r as never),
};

async function attempt(route: string, token: string) {
  const res = response();
  const auth = authFor({
    owner: { id: "admin_owner", role: "OWNER" },
    editor: { id: "admin_editor", role: "EDITOR" },
  });
  const call = callers[route];
  if (!call) throw new Error(`no caller for ${route}`);
  let reached = false;
  try {
    await call(
      new AdminResourcesController(
        auth,
        forbidden<PrismaService>(),
        forbidden<StoryChaptersService>(),
        forbidden<TechGroupsService>(),
        forbidden<MessagesService>(),
        forbidden<AdminUsersService>(),
        forbidden<ProjectsService>(),
      ),
      token ? `Bearer ${token}` : "",
      res,
    );
  } catch (error) {
    if (error instanceof Error && error.message === SENTINEL) reached = true;
    else throw error;
  }
  return { status: res.code, reached };
}

describe("admin authorization", () => {
  test("every mutation has a caller in this test", () => {
    expect(Object.keys(callers).sort()).toEqual(mutations.map((entry) => entry.route).sort());
  });

  for (const { route, needs } of mutations) {
    test(`${route} refuses a request with no session`, async () => {
      const result = await attempt(route, "");
      expect(result.status).toBe(401);
      expect(result.reached).toBe(false);
    });

    test(`${route} enforces ${needs} for an editor`, async () => {
      const allowed = (PERMISSIONS[needs] as readonly AdminRole[]).includes("EDITOR");
      const result = await attempt(route, "editor");
      if (allowed) {
        // Past authorization the handler may still refuse the empty body; what matters is
        // that it was not refused on permission.
        expect(result.status).not.toBe(403);
      } else {
        expect(result.status).toBe(403);
        expect(result.reached).toBe(false);
      }
    });

    test(`${route} allows an owner`, async () => {
      const result = await attempt(route, "owner");
      expect(result.status).not.toBe(403);
      expect(result.status).not.toBe(401);
    });
  }
});
