"use client";

import { useEffect, useState } from "react";

import { bannerRoom } from "./banner-room";
import { onConsentChange } from "./consent";

const BANNER_SELECTOR = "[data-consent-banner]";

/** Measured, never guessed: the banner changes height with its copy and the viewport. */
export function useBannerRoom(): number {
  const [room, setRoom] = useState(0);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const banner = document.querySelector<HTMLElement>(BANNER_SELECTOR);
      setRoom(bannerRoom(window.innerHeight, banner?.getBoundingClientRect().top ?? null));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    // The banner mounts a moment after the page, so measure once more after it lands.
    const settled = globalThis.setTimeout(measure, 900);
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    const stopConsent = onConsentChange(schedule);

    return () => {
      globalThis.clearTimeout(settled);
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule);
      stopConsent();
    };
  }, []);

  return room;
}

/** Keeps the end of the page out from under the banner, so nothing is trapped behind it. */
export function BannerRoom() {
  const room = useBannerRoom();
  return <div aria-hidden="true" style={{ height: room }} />;
}
