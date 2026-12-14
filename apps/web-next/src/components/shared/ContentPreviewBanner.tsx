import type { Locale } from "@/i18n/locales";

type ContentPreviewBannerProps = {
  locale: Locale;
  exitHref: string;
};

const bannerCopy: Record<Locale, { message: string; exit: string }> = {
  ar: {
    message: "معاينة مسودة — المحتوى غير منشور للزوار.",
    exit: "إنهاء المعاينة",
  },
  en: {
    message: "Draft preview — this content is not published.",
    exit: "Exit preview",
  },
};

export function ContentPreviewBanner({ locale, exitHref }: ContentPreviewBannerProps) {
  const copy = bannerCopy[locale];

  return (
    <aside
      role="status"
      className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm"
    >
      <span>{copy.message}</span>
      <a href={exitHref} className="font-medium underline underline-offset-4">
        {copy.exit}
      </a>
    </aside>
  );
}
