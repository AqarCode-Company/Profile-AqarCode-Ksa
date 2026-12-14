import { can, type AdminTechGroup } from "@ms-realestate/contracts";
import { Layers } from "lucide-react";
import type { Metadata } from "next";

import { TechGroupForm } from "@/components/tech/tech-group-form";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty";
import { PageHeader } from "@/components/ui/page-header";
import { apiFetch, sessionToken } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "التقنيات" };
export const dynamic = "force-dynamic";

export default async function TechPage() {
  const admin = await requireAdmin();
  const token = await sessionToken();
  const result = await apiFetch<{ ok: boolean; groups: readonly AdminTechGroup[] }>(
    "/admin/tech-groups",
    { token },
  );
  const groups = result.data?.groups ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="التقنيات"
        description="قسم الستاك في الرئيسية: مجموعات بتقنيات جوّاها. من غير أرقام ولا نسب — الاسم والترتيب بس."
      />

      {result.failure === "unreachable" ? (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          تعذّر الوصول إلى الـAPI، فالمجموعات مش محدّثة.
        </p>
      ) : null}

      {groups.length === 0 ? (
        <Card className="p-4">
          <EmptyState
            icon={<Layers className="size-5" />}
            title="مفيش مجموعات بعد"
            description="أضف أول مجموعة من الفورم اللي تحت، وضيف جوّاها التقنيات."
          />
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {groups.map((group) => (
          <TechGroupForm
            key={group.id}
            group={group}
            canDelete={can(admin.role, "project:delete")}
          />
        ))}
        <TechGroupForm />
      </div>
    </div>
  );
}
