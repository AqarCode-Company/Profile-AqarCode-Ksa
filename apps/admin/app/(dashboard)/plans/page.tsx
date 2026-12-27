import type { Metadata } from "next";

import { PageHeader } from "@/components/ui/page-header";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "الخطط" };
export const dynamic = "force-dynamic";

export default async function PlansPage() {
  await requireAdmin();
  return (
    <div className="space-y-6">
      <PageHeader
        title="أسعار الموقع"
        description="تعديل الأسعار والباقات المنشورة بقى في قسم المواقع داخل AqarCode CRM."
      />
      <a
        className="text-sm font-semibold text-primary underline underline-offset-4"
        href="https://aqar-crm-pink.vercel.app/websites/pricing"
      >
        افتح أسعار الموقع في CRM
      </a>
    </div>
  );
}
