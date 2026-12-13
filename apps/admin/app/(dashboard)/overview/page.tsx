import type { AdminMessage, AdminOverview, AuditEntry } from "@ms-realestate/contracts";
import { ArrowLeft, Building2, Eye, FileText, Inbox, Plus, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat";
import { apiFetch, sessionToken } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { actionLabel, categoryLabel, contactStatusLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "نظرة عامة" };
export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const token = await sessionToken();

  const [overview, messages, audit] = await Promise.all([
    apiFetch<{ ok: boolean; overview: AdminOverview }>("/admin/overview", { token }),
    apiFetch<{ ok: boolean; messages: readonly AdminMessage[] }>("/admin/messages?limit=5", {
      token,
    }),
    apiFetch<{ ok: boolean; entries: readonly AuditEntry[] }>("/admin/audit?limit=6", { token }),
  ]);

  const counters = overview.data?.overview;
  const latest = messages.data?.messages ?? [];
  const activity = audit.data?.entries ?? [];
  const unreachable = overview.failure === "unreachable";

  return (
    <div className="space-y-6">
      <PageHeader
        title="نظرة عامة"
        description="حالة الموقع في لمحة: المشاريع، الرسائل الجديدة، وآخر ما تغيّر."
        actions={
          <>
            <Link href="/projects/new" className={buttonClass("primary", "md")}>
              <Plus className="size-4" />
              مشروع جديد
            </Link>
            <Link href="/messages" className={buttonClass("outline", "md")}>
              <Inbox className="size-4" />
              الرسائل
            </Link>
          </>
        }
      />

      {unreachable ? (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          تعذّر الوصول إلى الـAPI، فالأرقام دي مش محدّثة. راجع إعداد API_BASE_URL على الاستضافة.
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="المشاريع"
          value={counters?.projects.total ?? 0}
          hint={`${counters?.projects.published ?? 0} منشور`}
          icon={Building2}
          href="/projects"
        />
        <StatCard
          label="منشور على الموقع"
          value={counters?.projects.published ?? 0}
          hint={`${counters?.projects.featured ?? 0} مشروع مميّز`}
          icon={Eye}
          href="/projects?status=PUBLISHED"
          tone="accent"
        />
        <StatCard
          label="مسودات"
          value={counters?.projects.drafts ?? 0}
          hint="مش بتظهر للزوار"
          icon={FileText}
          href="/projects?status=DRAFT"
          tone="muted"
        />
        <StatCard
          label="رسائل جديدة"
          value={counters?.messages.unread ?? 0}
          hint={`${counters?.messages.total ?? 0} رسالة إجمالًا`}
          icon={Inbox}
          href="/messages?status=NEW"
          tone={(counters?.messages.unread ?? 0) > 0 ? "accent" : "muted"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader
            title="أحدث الرسائل"
            description="آخر ما وصل من فورم التواصل."
            action={
              <Link href="/messages" className={buttonClass("ghost", "sm")}>
                الكل
                <ArrowLeft className="size-3.5" />
              </Link>
            }
          />
          {latest.length === 0 ? (
            <div className="p-4">
              <EmptyState
                icon={<Inbox className="size-5" />}
                title="مفيش رسائل لسه"
                description="أول ما حد يبعت من فورم التواصل في الموقع، الرسالة هتظهر هنا."
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {latest.map((message) => (
                <li key={message.id} className="px-4 py-3 sm:px-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex min-w-0 items-center gap-2 text-sm font-medium text-foreground">
                      <span className="truncate">{message.name}</span>
                      <Badge tone={message.status === "NEW" ? "accent" : "neutral"}>
                        {contactStatusLabel[message.status]}
                      </Badge>
                    </p>
                    <span className="text-[0.7rem] text-muted-foreground">
                      {formatDateTime(message.createdAt)}
                    </span>
                  </div>
                  {message.subject ? (
                    <p className="mt-1 truncate text-xs text-muted-foreground">{message.subject}</p>
                  ) : null}
                  <p
                    dir="auto"
                    className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground"
                  >
                    {message.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title="آخر النشاطات"
            description="مين عمل إيه وامتى."
            action={
              <Link href="/audit" className={buttonClass("ghost", "sm")}>
                الكل
                <ArrowLeft className="size-3.5" />
              </Link>
            }
          />
          {activity.length === 0 ? (
            <div className="p-4">
              <EmptyState
                icon={<Sparkles className="size-5" />}
                title="مفيش نشاط مسجّل"
                description="كل تعديل على المشاريع أو الرسائل بيتسجّل هنا."
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {activity.map((entry) => (
                <li key={entry.id} className="flex items-start gap-3 px-4 py-3">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                  <div className="min-w-0">
                    <p className="text-sm text-foreground">{actionLabel(entry.action)}</p>
                    <p className="truncate text-[0.7rem] text-muted-foreground">
                      {entry.adminName ?? "النظام"}
                      {entry.entityId ? ` · ${entry.entityId}` : ""}
                    </p>
                  </div>
                  <span className="ms-auto shrink-0 text-[0.65rem] text-muted-foreground">
                    {formatDateTime(entry.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader title="التصنيفات" description="توزيع المشاريع على تصنيفات الموقع." />
        <div className="flex flex-wrap gap-2 p-4 sm:p-5">
          {Object.entries(categoryLabel).map(([slug, label]) => (
            <Link
              key={slug}
              href={`/projects?category=${slug}`}
              className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary"
            >
              {label}
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
