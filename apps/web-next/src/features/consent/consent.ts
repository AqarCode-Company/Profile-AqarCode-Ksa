"use client";

export const CONSENT_KEY = "aq_consent";
export const CONSENT_VERSION = 1;
export const CONSENT_EVENT = "aq:consent";
export const CONSENT_OPEN_EVENT = "aq:consent-open";

export type Consent = {
  v: number;
  analytics: boolean;
  ts: string;
};

/** Read consent from localStorage. Invalid or outdated values behave as "not set". */
export function getConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Consent>;
    if (parsed?.v !== CONSENT_VERSION || typeof parsed.analytics !== "boolean") return null;
    return {
      v: CONSENT_VERSION,
      analytics: parsed.analytics,
      ts: typeof parsed.ts === "string" ? parsed.ts : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

/** Persist a decision and announce it to every listener. No cookie is written. */
export function saveConsent(analytics: boolean): Consent {
  const consent: Consent = {
    v: CONSENT_VERSION,
    analytics,
    ts: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
  } catch {
    /* storage unavailable: keep the in-memory decision for this session */
  }
  window.dispatchEvent(new CustomEvent<Consent>(CONSENT_EVENT, { detail: consent }));
  return consent;
}

/** Subscribe to consent changes. Returns an unsubscribe function. */
export function onConsentChange(callback: (consent: Consent | null) => void): () => void {
  const handler = (event: Event) => callback((event as CustomEvent<Consent>).detail);
  window.addEventListener(CONSENT_EVENT, handler);
  return () => window.removeEventListener(CONSENT_EVENT, handler);
}

/**
 * Hook for a future analytics provider. It never loads anything by itself and
 * must be re-evaluated through onConsentChange so scripts are removed when
 * analytics consent is withdrawn. Theme and router storage are not gated.
 */
export function loadAnalytics(): void {
  if (!getConsent()?.analytics) return;
  // Intentionally empty: no analytics provider is configured.
}

/** Ask the banner to open, e.g. from the footer link. */
export function openConsentSettings(): void {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}
