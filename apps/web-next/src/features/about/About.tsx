import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/locales";

import type { StoryboardFrame } from "./frames";
import { Storyboard } from "./Storyboard";
import { StoryboardTimeline } from "./StoryboardTimeline";

export function About({
  chapters,
  copy,
  locale,
}: {
  readonly chapters: readonly StoryboardFrame[];
  readonly copy: Dictionary["about"];
  readonly locale: Locale;
}) {
  return (
    <div className="overflow-x-clip pb-4">
      <Storyboard copy={copy} locale={locale} />
      <StoryboardTimeline chapters={chapters} />
    </div>
  );
}
