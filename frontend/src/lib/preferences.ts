"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

export type Lang = "id" | "en";
export type ColorScheme = "light" | "dark";

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (
    updateCallback: () => void | Promise<void>
  ) => ViewTransitionLike;
};

let activeTransitionId = 0;
let fallbackTimer: number | null = null;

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

function applyThemeSwitch(flush = false): ColorScheme {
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

  const notify = () => window.dispatchEvent(new Event(PREF_EVENT));
  if (flush) {
    flushSync(notify);
  } else {
    notify();
  }

  return target;
}

function resolveTransitionOrigin(
  origin?: { x: number; y: number } | HTMLElement | null
): { x: number; y: number } {
  if (origin && "getBoundingClientRect" in origin) {
    const rect = origin.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }
  if (
    origin &&
    typeof origin.x === "number" &&
    typeof origin.y === "number"
  ) {
    return { x: origin.x, y: origin.y };
  }
  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };
}

/**
 * Two-state color-scheme toggle following modern-web-guidance with a circular
 * View Transitions API reveal originating from the clicked toggle button.
 */
export function toggleColorScheme(
  origin?: { x: number; y: number } | HTMLElement | null
): void {
  if (typeof window === "undefined") return;

  const reduceMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  const doc = document as DocumentWithViewTransition;

  if (reduceMotion) {
    applyThemeSwitch();
    return;
  }

  if (typeof doc.startViewTransition !== "function") {
    const root = document.documentElement;
    root.classList.add("theme-fallback-fade");
    applyThemeSwitch();
    if (fallbackTimer !== null) {
      window.clearTimeout(fallbackTimer);
    }
    fallbackTimer = window.setTimeout(() => {
      root.classList.remove("theme-fallback-fade");
      fallbackTimer = null;
    }, 400);
    return;
  }

  const { x, y } = resolveTransitionOrigin(origin);
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const root = document.documentElement;
  const transitionId = ++activeTransitionId;
  root.classList.add("theme-transitioning");

  let transition: ViewTransitionLike;
  try {
    transition = doc.startViewTransition(() => {
      applyThemeSwitch(true);
    });
  } catch {
    if (activeTransitionId === transitionId) {
      root.classList.remove("theme-transitioning");
    }
    applyThemeSwitch();
    return;
  }

  transition.ready
    .then(() => {
      if (activeTransitionId !== transitionId) return;
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 580,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => {
      // Transition aborted or skipped (e.g., rapid clicks or background tab)
    });

  transition.finished
    .catch(() => {})
    .finally(() => {
      if (activeTransitionId === transitionId) {
        root.classList.remove("theme-transitioning");
      }
    });
}
