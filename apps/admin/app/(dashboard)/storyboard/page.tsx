import { can, type AdminStoryChapter } from "@ms-realestate/contracts";
import { Film } from "lucide-react";
import type { Metadata } from "next";

import { ChapterForm } from "@/components/storyboard/chapter-form";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty";
import { PageHeader } from "@/components/ui/page-header";
import { apiFetch, sessionToken } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "الستوري بورد" };
export const dynamic = "force-dynamic";

export default async function StoryboardPage() {
  const admin = await requireAdmin();
  const token = await sessionToken();
  const result = await apiFetch<{ ok: boolean; chapters: readonly AdminStoryChapter[] }>(
    "/admin/story-chapters",
    { token },
  );
  const chapters = result.data?.chapters ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="الستوري بورد"
        description="لقطات صفحة «عنّي»: القطاع والسنة والمشاريع والتقنيات. السنة فاضية لو مش معروفة، ومش هتظهر على الموقع."
      />

      {result.failure === "unreachable" ? (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          تعذّر الوصول إلى الـAPI، فاللقطات مش محدّثة.
        </p>
      ) : null}

      {chapters.length === 0 ? (
        <Card className="p-4">
          <EmptyState
            icon={<Film className="size-5" />}
            title="مفيش لقطات بعد"
            description="أضف أول لقطة من الفورم اللي تحت، واربطها بمشاريعها."
          />
        </Card>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-2">
        {chapters.map((chapter) => (
          <ChapterForm
            key={chapter.id}
            chapter={chapter}
            canDelete={can(admin.role, "project:delete")}
          />
        ))}
        <ChapterForm />
      </div>
    </div>
  );
}
