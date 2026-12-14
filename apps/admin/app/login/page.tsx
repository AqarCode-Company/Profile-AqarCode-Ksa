import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { BrandMark } from "@/components/shell/brand";
import { apiFetch } from "@/lib/api";
import { currentAdmin } from "@/lib/session";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "تسجيل الدخول" };
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ session_revocation_failed?: string }>;
}) {
  if (await currentAdmin()) redirect("/overview");
  const { session_revocation_failed: revocationFailed } = await searchParams;

  // A sign-in that cannot reach the API is not a wrong password; say which it is.
  const health = await apiFetch<{ status: string }>("/health");

  return (
    <main className="grid min-h-svh place-items-center bg-background px-4 py-10">
      <div className="grid-paper absolute inset-0 -z-10 opacity-60" aria-hidden="true" />
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3">
          <BrandMark className="size-12" />
          <div>
            <p className="font-display text-xl font-bold text-foreground">عقار كود</p>
            <p className="text-xs text-muted-foreground">لوحة التحكم</p>
          </div>
        </div>

        <div className="edge-card rise rounded-3xl bg-card p-6 sm:p-8">
          <h1 className="text-xl font-bold text-foreground">تسجيل الدخول</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            ادخل ببريد العضو وكلمة المرور لإدارة مشاريع الموقع والرسائل.
          </p>

          {revocationFailed === "1" ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              تعذّر تأكيد إلغاء الجلسة على الخادم. أُزيلت الجلسة من هذا الجهاز، لكن قد يظل التوكن
              القديم صالحًا. اطلب من مالك النظام إبطال الوصول.
            </p>
          ) : null}

          {!health.ok ? (
            <p
              role="status"
              className="mt-4 rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 text-xs text-accent"
            >
              خدمة الـAPI مش متاحة دلوقتي، فالدخول مش هينجح. جرّب تاني بعد شوية.
            </p>
          ) : null}

          <LoginForm />
        </div>

        <p className="mt-6 text-center text-[0.7rem] text-muted-foreground">
          عقار كود by Mostafa Said · الدخول مسجّل في سجل النشاط
        </p>
      </div>
    </main>
  );
}
