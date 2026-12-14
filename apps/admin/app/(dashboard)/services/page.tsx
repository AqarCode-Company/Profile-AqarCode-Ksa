import type { Metadata } from "next";

import { PageHeader } from "@/components/ui/page-header";
import { ServiceForm, type ServiceRecord } from "@/components/services/service-form";
import { apiFetch, sessionToken } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "الخدمات" };
export const dynamic = "force-dynamic";

/** Where a preview opens: the public page, with the draft flag the site honours for a session. */
function previewHref(id: string): string {
  const base = (process.env["SITE_BASE_URL"] ?? "http://127.0.0.1:3001").replace(/\/+$/, "");
  return `${base}/ar/services?preview=${id}`;
}

export default async function ServicesPage() {
  await requireAdmin();
  const token = await sessionToken();
  const result = await apiFetch<{ ok: boolean; services: readonly ServiceRecord[] }>(
    "/admin/services",
    { token },
  );
  const services = result.data?.services ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="الخدمات"
        description="الخدمات السبع اللي في صفحة الخدمات. كل حفظ بيكتب مسودة، والنشر بيظهر على الموقع بعد ما اللغتين يكتملوا."
      />

      {result.failure === "unreachable" ? (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          تعذّر الوصول إلى الـAPI، فالخدمات مش محدّثة.
        </p>
      ) : null}

      <div className="grid gap-4">
        {services.map((service) => (
          <ServiceForm key={service.id} record={service} previewHref={previewHref(service.id)} />
        ))}
      </div>
    </div>
  );
}
