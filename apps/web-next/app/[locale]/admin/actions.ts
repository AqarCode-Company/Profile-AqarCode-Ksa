"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { getCurrentAdmin } from "@/lib/admin-session";
import { validateCredentials } from "@/lib/auth-input";
import { can } from "@/lib/permissions";
import {
  SESSION_COOKIE,
  clearAttempts,
  createSession,
  deleteSession,
  noteFailedAttempt,
  recordAudit,
  sessionCookieOptions,
  tooManyAttempts,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface LoginState {
  error?: string;
}

/** Sign in with email + password; sets an HttpOnly session cookie on success. */
export async function signIn(
  locale: string,
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  // The form's own attributes are no defence: a Server Action can be invoked
  // directly, so the same rules run here before any database lookup.
  const parsed = validateCredentials(formData.get("email"), formData.get("password"));
  if (!parsed.ok) return { error: parsed.error };
  const { email, password } = parsed.credentials;

  const headerList = await headers();
  const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const throttleKey = `${ip ?? "unknown"}:${email}`;

  if (tooManyAttempts(throttleKey)) {
    return { error: "Too many attempts. Try again in a few minutes." };
  }

  const admin = await prisma.adminUser.findUnique({ where: { email } });
  const passwordOk = admin ? await verifyPassword(admin.passwordHash, password) : false;

  if (!admin || !passwordOk) {
    noteFailedAttempt(throttleKey);
    await recordAudit({
      adminUserId: admin?.id ?? null,
      action: "login_failed",
      entity: "AdminUser",
      entityId: email,
      detail: { ip },
    });
    return { error: "Wrong email or password." };
  }

  clearAttempts(throttleKey);
  const { token } = await createSession(admin.id, {
    ip,
    userAgent: headerList.get("user-agent"),
  });

  await prisma.adminUser.update({
    where: { id: admin.id },
    data: { lastLoginAt: new Date() },
  });
  await recordAudit({
    adminUserId: admin.id,
    action: "login",
    entity: "AdminUser",
    entityId: admin.id,
    detail: { ip },
  });

  const store = await cookies();
  store.set(SESSION_COOKIE, token, sessionCookieOptions());

  redirect(`/${locale}/admin/projects`);
}

export async function signOut(locale: string): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const admin = await getCurrentAdmin();

  await deleteSession(token);
  store.delete(SESSION_COOKIE);

  if (admin) {
    await recordAudit({
      adminUserId: admin.id,
      action: "logout",
      entity: "AdminUser",
      entityId: admin.id,
    });
  }

  redirect(`/${locale}/admin/login`);
}

export interface ProjectFormState {
  error?: string;
  savedAt?: number;
}

/** Saves the editable fields of one project and writes an audit entry. */
export async function updateProject(
  locale: string,
  slug: string,
  _previous: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect(`/${locale}/admin/login`);
  if (!can(admin.role, "project:update")) {
    return { error: "Your role cannot change projects." };
  }

  const text = (key: string) => String(formData.get(key) ?? "").trim();
  const titleEn = text("titleEn");
  const titleAr = text("titleAr");
  const summaryEn = text("summaryEn");
  const summaryAr = text("summaryAr");

  if (!titleEn || !titleAr || !summaryEn || !summaryAr) {
    return { error: "Titles and summaries are required in both languages." };
  }

  const status = text("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
  // The badge the logo strip shows on hover. Empty means v1, which is also the column default.
  const version = text("version").slice(0, 12) || "v1";
  const sortOrderRaw = Number(text("sortOrder"));
  const sortOrder = Number.isFinite(sortOrderRaw) ? Math.trunc(sortOrderRaw) : 0;
  const featured = formData.get("featured") === "on";

  const existing = await prisma.project.findUnique({ where: { slug } });
  if (!existing) return { error: "That project no longer exists." };

  await prisma.project.update({
    where: { slug },
    data: {
      titleEn,
      titleAr,
      summaryEn,
      summaryAr,
      descriptionEn: text("descriptionEn") || summaryEn,
      descriptionAr: text("descriptionAr") || summaryAr,
      status,
      sortOrder,
      featured,
      version,
    },
  });

  await recordAudit({
    adminUserId: admin.id,
    action: "update",
    entity: "Project",
    entityId: slug,
    detail: { status, sortOrder, featured, version },
  });

  revalidatePath(`/${locale}/admin/projects`);
  revalidatePath(`/${locale}/admin/projects/${slug}`);

  return { savedAt: Date.now() };
}
