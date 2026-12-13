"use client";

import { openConsentSettings } from "@/features/consent/consent";

export function CookieSettingsButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={openConsentSettings}
      className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm hover:border-accent hover:text-accent"
    >
      {label}
    </button>
  );
}
