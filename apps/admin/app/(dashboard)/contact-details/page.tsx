import type { Metadata } from "next";

import {
  ContactDetailsForm,
  type ContactDetailsRecord,
} from "@/components/contact-details/contact-form";
import { PageHeader } from "@/components/ui/page-header";
import { apiFetch, sessionToken } from "@/lib/api";
import { requireAdmin } from "@/lib/session";
import { createContentPreviewHref } from "@/lib/content-preview";

export const metadata: Metadata = { title: "بيانات التواصل" };
export const dynamic = "force-dynamic";

/** What the site shows today, so a first save cannot blank a channel. */
const fallback: ContactDetailsRecord = {
  status: "DRAFT",
  email: "m.ssaid356@gmail.com",
  phone: "+20 10 2629 6173",
  phoneHref: "tel:+201026296173",
  whatsappHref: "https://wa.me/201026296173",
  linkedinHref: "https://linkedin.com/in/mostafasamirsaid",
  githubHref: "https://github.com/Mostafa-SAID7",
  availabilityEn: "",
  availabilityAr: "",
};

export default async function ContactDetailsPage() {
  await requireAdmin();
  const token = await sessionToken();
  const result = await apiFetch<{ ok: boolean; details: ContactDetailsRecord | null }>(
    "/admin/contact-details",
    { token },
  );
  const record = result.data?.details ?? fallback;
  const previewHref = await createContentPreviewHref("CONTACT_DETAILS", "site");

  return (
    <div className="space-y-6">
      <PageHeader
        title="بيانات التواصل"
        description="اللي صفحة التواصل بتعرضه. البيانات المنشورة بتحل مكان اللي في الكود، واللي مش منشور بيسيب الصفحة زي ما هي."
      />

      {result.failure === "unreachable" ? (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          تعذّر الوصول إلى الـAPI، فالبيانات مش محدّثة.
        </p>
      ) : null}

      <ContactDetailsForm record={record} previewHref={previewHref ?? undefined} />
    </div>
  );
}
