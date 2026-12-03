"use client";

import { Moon, Sun } from "lucide-react";

export interface ThemeToggleProps {
  checked: boolean;
  onToggle: () => void;
  ariaLabel: string;
  title?: string;
}

/**
 * Lightweight sliding ThemeToggle modeled after
 * 21st.dev/@ayushmxxn/components/theme-toggle and color-matched
 * to the header language selector (pref-lang-track / active / inactive):
 * - Left = Light (Sun), Right = Dark (Moon).
 * - Zero click delay: triggers the directional L<->R theme wipe immediately
 *   while the active knob glides smoothly via View Transitions (or CSS fallback).
 */
export function ThemeToggle({
  checked,
  onToggle,
  ariaLabel,
  title,
}: ThemeToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      title={title ?? ariaLabel}
      onClick={() => onToggle()}
      className="pref-lang-track group relative inline-flex h-10 w-[72px] shrink-0 cursor-pointer items-center rounded-full border p-[3px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      {/* Resting slot icons so the uncovered side stays populated during slide */}
      <span
        aria-hidden="true"
        className="pref-lang-inactive pointer-events-none absolute top-[3px] left-[3px] flex h-8 w-8 items-center justify-center transition-colors group-hover:text-ink"
      >
        <Sun className="h-4 w-4" strokeWidth={1.75} />
      </span>
      <span
        aria-hidden="true"
        className="pref-lang-inactive pointer-events-none absolute top-[3px] right-[3px] flex h-8 w-8 items-center justify-center transition-colors group-hover:text-ink"
      >
        <Moon className="h-4 w-4" strokeWidth={1.75} />
      </span>

      {/* Sliding Active Knob matching the ID/EN active pill */}
      <span
        aria-hidden="true"
        className={`theme-toggle-knob pref-lang-active relative z-10 flex h-8 w-8 items-center justify-center rounded-full transition-transform duration-300 ease-out ${
          checked ? "translate-x-[32px]" : "translate-x-0"
        }`}
      >
        {checked ? (
          <Moon className="h-4 w-4" strokeWidth={1.9} />
        ) : (
          <Sun className="h-4 w-4" strokeWidth={1.9} />
        )}
      </span>
    </button>
  );
}
