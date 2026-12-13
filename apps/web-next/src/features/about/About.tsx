"use client";

import type { StoryboardFrame } from "./frames";
import { Storyboard } from "./Storyboard";
import { StoryboardTimeline } from "./StoryboardTimeline";

export function About({ chapters }: { readonly chapters: readonly StoryboardFrame[] }) {
  return (
    <div className="overflow-x-clip pb-4">
      <Storyboard />
      <StoryboardTimeline chapters={chapters} />
    </div>
  );
}
