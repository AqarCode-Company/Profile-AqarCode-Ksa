import type { AuditEntry } from "@ms-realestate/contracts";
import { ScrollText } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty";
import { PageHeader } from "@/components/ui/page-header";
import { apiFetch, sessionToken } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { actionLabel, entityLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "سجل النشاط" };
export const dynamic = "force-dynamic";

const limits = [50, 100, 200] as const;

export default async function AuditPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ limit?: string }>;
}) {
  const { limit } = await searchParams;
  const parsed = Number(limit ?? 50);
  const take = (limits as readonly number[]).includes(parsed) ? parsed : 50;
  const token = await sessionToken();

  const result = await apiFetch<{ ok: boolean; entries: readonly AuditEntry[] }>(
    `/admin/audit?limit=${take}`,
    { token },
  );
  const entries = result.data?.entries ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="سجل النشاط"
        description="كل تسجيل دخول وكل تعديل على المشاريع والرسائل والفريق، بالوقت والمنفّذ."
        actions={
          <nav
            aria-label="عدد السطور"
            className="flex gap-1 rounded-full border border-border bg-card p-1"
          >
            {limits.map((value) => (
              <Link
                key={value}
                href={`/audit?limit=${value}`}
                aria-current={take === value ? "page" : undefined}
                className={
                  take === value
                    ? "rounded-full bg-primary/15 px-3 py-1.5 text-xs font-semibold text-primary"
                    : "rounded-full px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                {value}
              </Link>
            ))}
          </nav>
        }
      />

      {result.failure === "unreachable" ? (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          تعذّر الوصول إلى الـAPI، فالسجل مش محدّث.
        </p>
      ) : null}

      {entries.length === 0 ? (
        <Card className="p-4">
          <EmptyState
            icon={<ScrollText className="size-5" />}
            title="مفيش نشاط مسجّل"
            description="أول ما يتم تعديل أي حاجة، السطر بتاعه هيظهر هنا."
          />
        </Card>
      ) : (
        <>
          <Card className="hidden overflow-hidden md:block">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-start font-medium">الحدث</th>
                  <th className="px-4 py-3 text-start font-medium">النوع</th>
                  <th className="px-4 py-3 text-start font-medium">المعرّف</th>
                  <th className="px-4 py-3 text-start font-medium">المنفّذ</th>
                  <th className="px-4 py-3 text-start font-medium">الوقت</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="border-b border-border/70 last:border-0 hover:bg-muted/30"
                  >
                    <td className="px-4 py-3 font-medium text-foreground">
                      {actionLabel(entry.action)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {entityLabel[entry.entity] ?? entry.entity}
                    </td>
                    <td className="max-w-48 truncate px-4 py-3 text-muted-foreground" dir="ltr">
                      {entry.entityId ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {entry.adminName ?? "النظام"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDateTime(entry.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <ul className="space-y-2 md:hidden">
            {entries.map((entry) => (
              <li key={entry.id}>
                <Card className="p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium text-foreground">
                      {actionLabel(entry.action)}
                    </p>
                    <span className="shrink-0 text-[0.65rem] text-muted-foreground">
                      {formatDateTime(entry.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {entityLabel[entry.entity] ?? entry.entity}
                    {entry.entityId ? ` · ${entry.entityId}` : ""} · {entry.adminName ?? "النظام"}
                  </p>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
