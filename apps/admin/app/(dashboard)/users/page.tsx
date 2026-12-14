import { can, type AdminUserRow } from "@ms-realestate/contracts";
import { ShieldCheck, Users } from "lucide-react";
import type { Metadata } from "next";

import { RoleSelect } from "@/components/users/role-select";
import { UserCreateForm } from "@/components/users/user-create-form";
import { UserRowActions } from "@/components/users/user-row-actions";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty";
import { Pager } from "@/components/ui/pager";
import { PageHeader } from "@/components/ui/page-header";
import { apiFetch, sessionToken } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { roleLabel } from "@/lib/labels";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "الفريق" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function UsersPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const admin = await requireAdmin();
  const token = await sessionToken();
  const isOwner = can(admin.role, "admin:manage");

  const { q, page: pageRaw } = await searchParams;
  const requestedPage = Math.max(1, Number(pageRaw ?? "1") || 1);
  const query = new URLSearchParams({ page: String(requestedPage), pageSize: String(PAGE_SIZE) });
  if (q) query.set("q", q);

  const result = await apiFetch<{
    ok: boolean;
    users: readonly AdminUserRow[];
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  }>(`/admin/users?${query.toString()}`, { token });
  const users = result.data?.users ?? [];
  const page = result.data?.page ?? requestedPage;
  const total = result.data?.total ?? 0;
  const totalPages = result.data?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="الفريق"
        description="كل من يقدر يدخل اللوحة، وبأي صلاحية. التغييرات هنا بتتسجّل في سجل النشاط."
      />

      {!isOwner ? (
        <p className="flex items-start gap-2 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          صلاحيتك محرّر: تقدر تعدّل المشاريع والرسائل، وإدارة الفريق للمالك بس.
        </p>
      ) : null}

      {result.failure === "unreachable" ? (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          تعذّر الوصول إلى الـAPI، فقائمة الفريق مش محدّثة.
        </p>
      ) : null}

      <form method="get" className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="ابحث بالإيميل"
          className="h-10 min-w-0 flex-1 rounded-full border border-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
        />
        <button type="submit" className={buttonClass("secondary", "md", "shrink-0")}>
          بحث
        </button>
      </form>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="أعضاء الفريق"
            description={`${total} عضو`}
            action={<Badge tone="primary">{roleLabel[admin.role]}</Badge>}
          />

          {users.length === 0 ? (
            <div className="p-4">
              <EmptyState
                icon={<Users className="size-5" />}
                title="مفيش أعضاء"
                description="لو القائمة فاضية رغم وجودك، فده يعني إن الـAPI مش راجع أي عضو."
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {users.map((user) => (
                <li key={user.id} className="px-4 py-3 sm:px-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
                        {user.name}
                        {user.id === admin.id ? <Badge tone="accent">أنت</Badge> : null}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground" dir="ltr">
                        {user.email}
                      </p>
                      <p className="mt-0.5 text-[0.7rem] text-muted-foreground">
                        آخر دخول: {formatDateTime(user.lastLoginAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <RoleSelect
                        id={user.id}
                        role={user.role}
                        disabled={!isOwner || user.id === admin.id}
                      />
                    </div>
                  </div>
                  {isOwner ? (
                    <div className="mt-2.5 border-t border-border/70 pt-2.5">
                      <UserRowActions
                        id={user.id}
                        email={user.email}
                        isSelf={user.id === admin.id}
                      />
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Card>

        {isOwner ? (
          <Card className="h-fit">
            <CardHeader title="إضافة عضو" description="حساب جديد يدخل اللوحة." />
            <UserCreateForm />
          </Card>
        ) : (
          <Card className="h-fit">
            <CardHeader title="الصلاحيات" />
            <ul className="space-y-3 p-4 text-sm text-muted-foreground sm:p-5">
              <li>
                <span className="font-medium text-foreground">مالك</span>: كل حاجة، بما فيها حذف
                المشاريع وإدارة الفريق.
              </li>
              <li>
                <span className="font-medium text-foreground">محرّر</span>: إضافة وتعديل المشاريع،
                وتغيير حالة الرسائل. من غير حذف ولا إدارة فريق.
              </li>
            </ul>
          </Card>
        )}
      </div>

      <Pager
        path="/users"
        params={{ q }}
        page={page}
        totalPages={totalPages}
        total={total}
        label="تنقّل بين صفحات الفريق"
      />
    </div>
  );
}
