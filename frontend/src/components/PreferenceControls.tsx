"use client";

import { useEffect } from "react";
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

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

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
        type="button"
        onClick={toggleColorScheme}
        aria-pressed={scheme === "dark"}
        title={
          scheme === "dark" ? t.controls.switchToLight : t.controls.switchToDark
        }
        className="theme-toggle-btn btn-press inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors"
      >
        <span className="theme-when-light inline-flex items-center justify-center">
          <Moon className="h-4 w-4" aria-hidden="true" />
          <span className="visually-hidden">{t.controls.switchToDark}</span>
        </span>
        <span className="theme-when-dark inline-flex items-center justify-center">
          <Sun className="h-4 w-4" aria-hidden="true" />
          <span className="visually-hidden">{t.controls.switchToLight}</span>
        </span>
      </button>
    </div>
  );
}
