"use client";

import { useEffect, useRef } from "react";
import { Moon, Sun } from "lucide-react";
import { getCopy } from "@/lib/i18n";
import {
  setLang,
  toggleColorScheme,
  useColorScheme,
  useLang,
  type Lang,
} from "@/lib/preferences";

const LANG_OPTIONS: Lang[] = ["id", "en"];

export function PreferenceControls() {
  const lang = useLang();
  const scheme = useColorScheme();
  const t = getCopy(lang);
  const themeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const themeLabel =
    scheme === "dark" ? t.controls.switchToLight : t.controls.switchToDark;

  return (
    <div className="flex shrink-0 items-center gap-2.5">
      <div
        role="group"
        aria-label={t.controls.languageLabel}
        className="pref-lang-track inline-flex h-10 items-center rounded-full border p-1"
      >
        {LANG_OPTIONS.map((code) => {
          const active = lang === code;
          return (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              aria-pressed={active}
              className={`btn-press inline-flex h-8 min-w-[34px] items-center justify-center rounded-full px-2.5 text-xs font-bold tracking-wide uppercase transition-colors ${
                active ? "pref-lang-active" : "pref-lang-inactive"
              }`}
            >
              {code.toUpperCase()}
            </button>
          );
        })}
      </div>

      <button
        ref={themeBtnRef}
        type="button"
        onClick={(e) => toggleColorScheme(themeBtnRef.current ?? e.currentTarget)}
        aria-pressed={scheme === "dark"}
        aria-label={themeLabel}
        title={themeLabel}
        className="theme-toggle-btn btn-press relative inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border"
      >
        <span
          aria-hidden="true"
          className="theme-icon-layer theme-when-light pointer-events-none absolute inset-0 inline-flex items-center justify-center"
        >
          <Moon className="theme-icon-svg h-[18px] w-[18px]" />
        </span>
        <span
          aria-hidden="true"
          className="theme-icon-layer theme-when-dark pointer-events-none absolute inset-0 inline-flex items-center justify-center"
        >
          <Sun className="theme-icon-svg h-[18px] w-[18px]" />
        </span>
      </button>
    </div>
  );
}
