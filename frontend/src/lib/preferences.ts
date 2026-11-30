"use client";

import { useSyncExternalStore } from "react";

export type Lang = "id" | "en";
export type ColorScheme = "light" | "dark";

export const COLOR_SCHEME_STORAGE_KEY = "color-scheme";
export const LANG_STORAGE_KEY = "jelajahin_lang";
const PREF_EVENT = "jelajahin-pref-change";

function getSystemScheme(): ColorScheme {
  if (typeof window === "undefined" || !window.matchMedia) {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getStoredScheme(): ColorScheme | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(COLOR_SCHEME_STORAGE_KEY);
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
}

function getEffectiveSchemeSnapshot(): ColorScheme {
  return getStoredScheme() ?? getSystemScheme();
}

function getSchemeServerSnapshot(): ColorScheme {
  return "light";
}

function getLangSnapshot(): Lang {
  if (typeof window === "undefined") return "id";
  try {
    const val = window.localStorage.getItem(LANG_STORAGE_KEY);
    return val === "en" || val === "id" ? val : "id";
  } catch {
    return "id";
  }
}

function getLangServerSnapshot(): Lang {
  return "id";
}

function subscribePreferences(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const mediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)");
  const onChange = () => callback();
  const onStorage = (e: StorageEvent) => {
    if (
      e.key === COLOR_SCHEME_STORAGE_KEY ||
      e.key === LANG_STORAGE_KEY ||
      e.key === null
    ) {
      if (e.key === LANG_STORAGE_KEY || e.key === null) {
        document.documentElement.lang = getLangSnapshot();
      }
      if (e.key === COLOR_SCHEME_STORAGE_KEY || e.key === null) {
        const meta = document.querySelector<HTMLMetaElement>(
          'meta[name="color-scheme"]'
        );
        if (meta) {
          meta.content = getStoredScheme() ?? "light dark";
        }
      }
      callback();
    }
  };

  window.addEventListener(PREF_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  mediaQuery?.addEventListener("change", onChange);

  return () => {
    window.removeEventListener(PREF_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
    mediaQuery?.removeEventListener("change", onChange);
  };
}

/**
 * Returns the active UI language ("id" or "en"), synced with localStorage and html[lang].
 */
export function useLang(): Lang {
  return useSyncExternalStore(
    subscribePreferences,
    getLangSnapshot,
    getLangServerSnapshot
  );
}

/**
 * Returns the currently effective color scheme ("light" or "dark").
 */
export function useColorScheme(): ColorScheme {
  return useSyncExternalStore(
    subscribePreferences,
    getEffectiveSchemeSnapshot,
    getSchemeServerSnapshot
  );
}

/**
 * Persists the UI language preference, updates document.documentElement.lang, and notifies listeners.
 */
export function setLang(next: Lang): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // Ignore storage write errors (e.g., restricted context)
  }
  document.documentElement.lang = next;
  window.dispatchEvent(new Event(PREF_EVENT));
}

/**
 * Two-state color-scheme toggle following modern-web-guidance:
 * removes the stored override when matching the system preference, otherwise stores "light" | "dark".
 */
export function toggleColorScheme(): void {
  if (typeof window === "undefined") return;
  const current = getEffectiveSchemeSnapshot();
  const target: ColorScheme = current === "dark" ? "light" : "dark";
  const system = getSystemScheme();
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );

  try {
    if (target === system) {
      window.localStorage.removeItem(COLOR_SCHEME_STORAGE_KEY);
      if (meta) meta.content = "light dark";
    } else {
      window.localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, target);
      if (meta) meta.content = target;
    }
  } catch {
    if (meta) meta.content = target;
  }

  window.dispatchEvent(new Event(PREF_EVENT));
}
