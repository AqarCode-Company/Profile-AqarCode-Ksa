"use client";

import { useSyncExternalStore } from "react";

import { CURRENCY_STORAGE_KEY } from "@/app/config/currency";

import { currencies, defaultCurrency, type Currency } from "./prices";

/**
 * The chosen currency lives in one small store so every price on the page follows the
 * switcher without threading props through the server-rendered grid. The choice is kept
 * in local storage the same way the theme is.
 */
let current: Currency = defaultCurrency;
const listeners = new Set<() => void>();

function isCurrency(value: string | null): value is Currency {
  return value !== null && (currencies as readonly string[]).includes(value);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function readSnapshot(): Currency {
  return current;
}

/** The server cannot know the visitor's choice, so both sides start on the base currency. */
function readServerSnapshot(): Currency {
  return defaultCurrency;
}

export function setCurrency(next: Currency) {
  if (next === current) return;
  current = next;
  try {
    localStorage.setItem(CURRENCY_STORAGE_KEY, next);
  } catch {
    /* storage unavailable */
  }
  for (const listener of listeners) listener();
}

/** Restore the visitor's last choice. Safe to call from more than one component. */
export function restoreCurrency() {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(CURRENCY_STORAGE_KEY);
  } catch {
    return;
  }
  if (isCurrency(stored)) setCurrency(stored);
}

export function useCurrency(): Currency {
  return useSyncExternalStore(subscribe, readSnapshot, readServerSnapshot);
}
