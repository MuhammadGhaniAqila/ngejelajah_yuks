"use client";

import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

export function SkipLink() {
  const lang = useLang();
  const t = getCopy(lang);

  return (
    <a
      href="#main-content"
      className="visually-hidden focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#FFB800] focus:px-4 focus:py-2 focus:font-bold focus:text-[#0F2347]"
    >
      {t.skipToMain}
    </a>
  );
}
