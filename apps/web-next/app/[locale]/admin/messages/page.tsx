import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentAdmin } from "@/lib/admin-session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

/** Read-only list of the messages the public contact form has sent. */
export default async function MessagesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const admin = await getCurrentAdmin();
  if (!admin) redirect(`/${locale}/admin/login`);

  const messages = await prisma.contactMessage.findMany({
    orderBy: [{ createdAt: "desc" }],
    take: 100,
  });

  return (
    <div className="min-h-svh bg-background">
      <header className="border-b border-border bg-card/60">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <p className="text-[0.7rem] tracking-[0.18em] uppercase text-muted-foreground">
              AqarCode admin
            </p>
            <p className="truncate text-sm text-foreground">
              {admin.name} · {admin.role.toLowerCase()}
            </p>
            <nav className="mt-1 flex gap-4 text-xs text-muted-foreground">
              <Link
                className="transition-colors hover:text-accent"
                href={`/${locale}/admin/projects`}
              >
                Projects
              </Link>
              <Link
                className="transition-colors hover:text-accent"
                href={`/${locale}/admin/messages`}
              >
                Messages
              </Link>
            </nav>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Messages</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {messages.length === 0
                ? "Nothing yet. Submissions from the contact form land here."
                : `${messages.length} message${messages.length === 1 ? "" : "s"}, newest first.`}
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <ul className="mt-6 space-y-3">
            {messages.map((message) => (
              <li key={message.id} className="rounded-2xl border border-border bg-card/40 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">
                    {message.name}
                    <span className="ms-2 text-xs font-normal text-muted-foreground">
                      {message.email}
                      {message.phone ? ` · ${message.phone}` : ""}
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {dateFormat.format(message.createdAt)} · {message.status.toLowerCase()} ·{" "}
                    {message.locale}
                  </p>
                </div>
                {message.subject && (
                  <p className="mt-2 text-sm text-foreground">{message.subject}</p>
                )}
                <p className="mt-1 text-sm whitespace-pre-line text-muted-foreground">
                  {message.message}
                </p>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
