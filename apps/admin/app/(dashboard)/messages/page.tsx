import type { AdminMessage, ContactStatus } from "@ms-realestate/contracts";
import { Inbox, Mail, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { MessageActions } from "@/components/messages/message-actions";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty";
import { Pager, withParams } from "@/components/ui/pager";
import { PageHeader } from "@/components/ui/page-header";
import { apiFetch, sessionToken } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { contactStatusLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "الرسائل" };
export const dynamic = "force-dynamic";

const tabs: readonly { readonly label: string; readonly value: string }[] = [
  { label: "الكل", value: "" },
  { label: "جديدة", value: "NEW" },
  { label: "مقروءة", value: "READ" },
  { label: "تم الرد", value: "REPLIED" },
  { label: "مؤرشفة", value: "ARCHIVED" },
];

const tone: Record<ContactStatus, "accent" | "neutral" | "primary" | "success"> = {
  NEW: "accent",
  READ: "neutral",
  REPLIED: "success",
  ARCHIVED: "neutral",
};

const PAGE_SIZE = 20;

type MessagesQuery = { readonly status?: string; readonly q?: string; readonly page?: string };

export default async function MessagesPage({
  searchParams,
}: {
  readonly searchParams: Promise<MessagesQuery>;
}) {
  const { status, q, page: pageRaw } = await searchParams;
  const token = await sessionToken();

  const requestedPage = Math.max(1, Number(pageRaw ?? "1") || 1);
  const query = new URLSearchParams({
    page: String(requestedPage),
    pageSize: String(PAGE_SIZE),
  });
  if (status) query.set("status", status);
  if (q) query.set("q", q);

  const result = await apiFetch<{
    ok: boolean;
    messages: readonly AdminMessage[];
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  }>(`/admin/messages?${query.toString()}`, { token });

  const messages = result.data?.messages ?? [];
  const page = result.data?.page ?? requestedPage;
  const total = result.data?.total ?? 0;
  const totalPages = result.data?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="الرسائل"
        description="كل رسالة وصلت من فورم التواصل على الموقع، وكل واحدة بحالتها."
      />

      {result.failure === "unreachable" ? (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          تعذّر الوصول إلى الـAPI، فالصندوق ده مش محدّث.
        </p>
      ) : null}

      <nav
        aria-label="تصفية الرسائل"
        className="flex flex-wrap gap-1 rounded-full border border-border bg-card p-1"
      >
        {tabs.map((tab) => {
          const active = (status ?? "") === tab.value;
          return (
            <Link
              key={tab.value || "all"}
              href={withParams("/messages", { q }, { status: tab.value })}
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

      <form method="get" className="flex flex-wrap items-center gap-2">
        {status ? <input type="hidden" name="status" value={status} /> : null}
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="ابحث بالاسم أو الإيميل أو نص الرسالة"
          className="h-10 min-w-0 flex-1 rounded-full border border-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
        />
        <button type="submit" className={buttonClass("secondary", "md", "shrink-0")}>
          بحث
        </button>
      </form>

      {messages.length === 0 ? (
        <Card className="p-4">
          <EmptyState
            icon={<Inbox className="size-5" />}
            title={status ? "مفيش رسائل بالحالة دي" : "مفيش رسائل لسه"}
            description="أول ما حد يبعت من فورم التواصل، الرسالة هتوصل هنا على طول."
          />
        </Card>
      ) : (
        <ul className="space-y-3">
          {messages.map((message) => (
            <li key={message.id}>
              <Card className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                      {message.name}
                      <Badge tone={tone[message.status]}>
                        {contactStatusLabel[message.status]}
                      </Badge>
                      <Badge tone="neutral">{message.locale === "ar" ? "عربي" : "English"}</Badge>
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <a
                        href={`mailto:${message.email}`}
                        className="inline-flex items-center gap-1 hover:text-primary"
                        dir="ltr"
                      >
                        <Mail className="size-3.5" />
                        {message.email}
                      </a>
                      {message.phone ? (
                        <a
                          href={`tel:${message.phone}`}
                          className="inline-flex items-center gap-1 hover:text-primary"
                          dir="ltr"
                        >
                          <Phone className="size-3.5" />
                          {message.phone}
                        </a>
                      ) : null}
                      <span>{formatDateTime(message.createdAt)}</span>
                    </div>
                  </div>
                </div>

                {message.subject ? (
                  <p dir="auto" className="mt-3 text-sm font-medium text-foreground">
                    {message.subject}
                  </p>
                ) : null}
                <p
                  dir="auto"
                  className="mt-1.5 text-sm leading-6 whitespace-pre-line text-muted-foreground"
                >
                  {message.message}
                </p>

                <div className="mt-4 border-t border-border pt-3">
                  <MessageActions id={message.id} status={message.status} />
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Pager
        path="/messages"
        params={{ status, q }}
        page={page}
        totalPages={totalPages}
        total={total}
        label="تنقّل بين صفحات الرسائل"
      />
    </div>
  );
}
