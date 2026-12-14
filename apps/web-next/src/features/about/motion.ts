"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** True when the visitor asked the system for less motion. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

/**
 * Types `paragraphs` out once `active` turns true, and stops at the end.
 *
 * `count` is how many characters of the joined text are on screen, so each paragraph can
 * render its own slice and the panel keeps one caret at the end of the last one. The caller
 * reserves the space with an invisible copy of the full text, so nothing reflows while it
 * types.
 */
export function useTypewriter(
  paragraphs: readonly string[],
  active: boolean,
  msPerCharacter = 6,
): { count: number; total: number; done: boolean } {
  const reduced = useReducedMotion();
  const total = paragraphs.reduce((sum, paragraph) => sum + paragraph.length, 0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) return;
    if (reduced) {
      setCount(total);
      return;
    }

    let frame = 0;
    let started = 0;
    let lastFlush = -Infinity;
    const step = (now: number) => {
      if (!started) started = now;
      const next = Math.min(total, Math.floor((now - started) / msPerCharacter));
      // One state update per character meant a full re-render on every frame for the whole
      // story, which is where the page's blocking time came from. A character is 6 ms, so
      // batching to ~40 ms costs a couple of characters of smoothness and most of the work.
      if (next >= total || now - lastFlush >= 40) {
        lastFlush = now;
        setCount(next);
      }
      if (next < total) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [active, reduced, total, msPerCharacter]);

  return { count, total, done: count >= total };
}

/** A slow, small tilt that follows the pointer over a card. Off for touch and reduced motion. */
export function usePointerTilt<T extends HTMLElement>(strength = 6) {
  const ref = useRef<T | null>(null);
  const reduced = useReducedMotion();

  const onPointerMove = useCallback(
    (event: React.PointerEvent<T>) => {
      const element = ref.current;
      if (!element || reduced || event.pointerType !== "mouse") return;
      const box = element.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      element.style.setProperty("--tilt-y", `${(x * strength).toFixed(2)}deg`);
      element.style.setProperty("--tilt-x", `${(-y * strength).toFixed(2)}deg`);
      element.style.setProperty("--tilt-shift", `${(y * 4).toFixed(2)}px`);
    },
    [reduced, strength],
  );

  const onPointerLeave = useCallback(() => {
    const element = ref.current;
    if (!element) return;
    element.style.setProperty("--tilt-x", "0deg");
    element.style.setProperty("--tilt-y", "0deg");
    element.style.setProperty("--tilt-shift", "0px");
  }, []);

  return { ref, onPointerMove, onPointerLeave };
}
