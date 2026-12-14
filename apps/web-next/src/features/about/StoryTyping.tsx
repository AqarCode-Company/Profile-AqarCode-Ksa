"use client";

import { useEffect, useRef } from "react";

/**
 * Types the story into the panel that the server already laid out.
 *
 * The paragraphs arrive as server-rendered empty blocks that keep the panel's height, so this
 * only writes text into them: no state, no re-render, one animation frame per flush. Reduced
 * motion gets the finished text on the first frame instead.
 */
export function StoryTyping({
  paragraphs,
  msPerCharacter,
}: {
  readonly paragraphs: readonly string[];
  readonly msPerCharacter: number;
}) {
  const nodes = useRef<(HTMLParagraphElement | null)[]>([]);

  useEffect(() => {
    const elements = nodes.current.filter((node): node is HTMLParagraphElement => node !== null);
    if (elements.length !== paragraphs.length) return;

    const caret = document.createElement("span");
    caret.className = "storyboard-caret";

    const write = (count: number) => {
      let cursor = 0;
      let active = paragraphs.length - 1;
      paragraphs.forEach((paragraph, index) => {
        const start = cursor;
        cursor += paragraph.length;
        const element = elements[index];
        if (!element) return;
        const text = paragraph.slice(0, Math.max(0, Math.min(paragraph.length, count - start)));
        element.textContent = text;
        if (text.length < paragraph.length) active = index;
      });
      const last = elements[active];
      if (!last) return;
      last.appendChild(caret);
      caret.dataset["done"] = String(count >= cursor);
    };

    const total = paragraphs.reduce((sum, paragraph) => sum + paragraph.length, 0);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      write(total);
      return;
    }

    let frame = 0;
    let started = 0;
    let lastFlush = -Infinity;
    write(0);
    const step = (now: number) => {
      if (!started) started = now;
      const next = Math.min(total, Math.floor((now - started) / msPerCharacter));
      if (next >= total || now - lastFlush >= 40) {
        lastFlush = now;
        write(next);
      }
      if (next < total) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [paragraphs, msPerCharacter]);

  return (
    <div aria-hidden="true" className="absolute inset-0 space-y-3 p-4">
      {paragraphs.map((paragraph, index) => (
        <p
          key={paragraph}
          ref={(node) => {
            nodes.current[index] = node;
          }}
        />
      ))}
    </div>
  );
}
