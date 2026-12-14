import type { Locale } from "@/i18n/locales";

export function ContentPreviewBanner({
  locale,
  exitHref,
}: {
  locale: Locale;
  exitHref: string;
}) {
  const arabic = locale === "ar";
  const message =
    arabic
      ? "معاينة مسودة — المحتوى غير منشور للزوار."
      : "Draft preview — this content is not published.";
  return (
    <aside
      role="status"
      className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm"
    >
      <span>{message}</span>
      <a href={exitHref} className="font-medium underline underline-offset-4">
        {arabic ? "إنهاء المعاينة" : "Exit preview"}
      </a>
    </aside>
  );
}
