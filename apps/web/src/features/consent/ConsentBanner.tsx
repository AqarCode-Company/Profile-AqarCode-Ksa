import { useEffect, useRef, useState } from "react";

import { useI18n } from "@/i18n/use-i18n";
import { cn } from "@/utils/cn";

import {
  CONSENT_OPEN_EVENT,
  getConsent,
  loadAnalytics,
  openConsentSettings,
  saveConsent,
} from "./consent";

function Toggle({
  id,
  label,
  hint,
  checked,
  disabled,
  onToggle,
}: {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      id={id}
      role="switch"
      aria-checked={checked}
      aria-labelledby={`${id}-label`}
      aria-describedby={`${id}-hint`}
      disabled={disabled}
      onClick={onToggle}
      className={cn(
        "flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-[#CBD3E3] px-3 py-2 text-start transition-colors focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:outline-none dark:border-[#1F2A44]",
        disabled ? "cursor-not-allowed opacity-70" : "hover:border-[#2DD4BF]",
      )}
    >
      <span className="flex flex-col">
        <span id={`${id}-label`} className="text-xs font-semibold">
          {label}
        </span>
        <span id={`${id}-hint`} className="text-[0.68rem] text-[#4A5878] dark:text-[#8A97B2]">
          {hint}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full transition-colors",
          checked ? "bg-[#2DD4BF]" : "bg-[#CBD3E3] dark:bg-[#1F2A44]",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-4 rounded-full transition-transform",
            checked
              ? "translate-x-[18px] bg-[#0B1220]"
              : "translate-x-0.5 bg-white dark:bg-[#8A97B2]",
          )}
        />
      </span>
    </button>
  );
}

export function ConsentBanner() {
  const { t } = useI18n();
  const copy = t.consent;
  const [visible, setVisible] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [status, setStatus] = useState("");
  const acceptRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (getConsent()) return;
    const id = window.setTimeout(() => setVisible(true), 600);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const open = () => {
      setCustomizing(true);
      setVisible(true);
      setStatus(copy.statusOpened);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, open);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, open);
  }, [copy.statusOpened]);

  useEffect(() => {
    if (!visible) return;
    const frame = window.requestAnimationFrame(() => acceptRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [visible]);

  useEffect(() => {
    if (!visible || !customizing) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCustomizing(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, customizing]);

  const decide = (allowAnalytics: boolean) => {
    saveConsent(allowAnalytics);
    loadAnalytics();
    setStatus(copy.statusSaved);
    setCustomizing(false);
    setVisible(false);
  };

  if (!visible)
    return (
      <span role="status" aria-live="polite" className="sr-only">
        {status}
      </span>
    );

  const buttonClass =
    "min-h-11 w-full rounded-lg px-5 py-2 text-xs font-semibold tracking-[0.04em] transition-colors focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:outline-none sm:w-auto";

  return (
    <>
      <span role="status" aria-live="polite" className="sr-only">
        {status}
      </span>
      <div
        className="fixed bottom-4 left-1/2 z-[70] w-[min(560px,calc(100vw-24px))] -translate-x-1/2"
        style={{ bottom: "max(16px, env(safe-area-inset-bottom))" }}
      >
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="aq-consent-title"
          aria-describedby="aq-consent-description"
          className="consent-enter max-h-[40vh] overflow-y-auto rounded-2xl border border-[#CBD3E3] bg-white/95 p-4 font-display text-[#0B1220] shadow-[var(--shadow-soft)] backdrop-blur-xl sm:max-h-none sm:overflow-visible dark:border-[#1F2A44] dark:bg-[#121B2E]/92 dark:text-[#E8ECF4]"
        >
          <h2 id="aq-consent-title" className="text-sm font-semibold">
            {copy.title}
          </h2>
          <p
            id="aq-consent-description"
            className="mt-1.5 text-xs leading-relaxed text-[#4A5878] dark:text-[#8A97B2]"
          >
            {copy.description}
          </p>

          {customizing ? (
            <div className="mt-3 space-y-2 border-t border-[#CBD3E3] pt-3 dark:border-[#1F2A44]">
              <Toggle
                id="aq-consent-essential"
                label={copy.essential}
                hint={copy.essentialHint}
                checked
                disabled
                onToggle={() => undefined}
              />
              <Toggle
                id="aq-consent-analytics"
                label={copy.analytics}
                hint={copy.analyticsHint}
                checked={analytics}
                onToggle={() => setAnalytics((value) => !value)}
              />
              <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => decide(analytics)}
                  className={cn(
                    buttonClass,
                    "border border-[#CBD3E3] text-[#0B1220] dark:border-[#1F2A44] dark:text-[#E8ECF4]",
                  )}
                >
                  {copy.save}
                </button>
                <button
                  ref={acceptRef}
                  type="button"
                  onClick={() => decide(true)}
                  className={cn(buttonClass, "bg-[#2DD4BF] text-[#0B1220] hover:bg-[#4ee0cd]")}
                >
                  {copy.acceptAll}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <button
                ref={acceptRef}
                type="button"
                onClick={() => decide(true)}
                className={cn(buttonClass, "bg-[#2DD4BF] text-[#0B1220] hover:bg-[#4ee0cd]")}
              >
                {copy.acceptAll}
              </button>
              <button
                type="button"
                onClick={() => decide(false)}
                className={cn(
                  buttonClass,
                  "border border-[#CBD3E3] text-[#0B1220] dark:border-[#1F2A44] dark:text-[#E8ECF4]",
                )}
              >
                {copy.reject}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCustomizing(true);
                  setStatus(copy.statusOpened);
                }}
                className="inline-flex min-h-11 items-center self-center px-2 text-xs font-medium text-[#4A5878] underline decoration-1 underline-offset-4 transition-colors hover:text-[#2DD4BF] focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:outline-none dark:text-[#8A97B2] sm:ms-auto"
              >
                {copy.customize}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export { openConsentSettings };
