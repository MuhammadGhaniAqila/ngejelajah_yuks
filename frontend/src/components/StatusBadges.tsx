"use client";

import { CheckCircle2, PauseCircle, Wrench } from "lucide-react";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import type { Wahana } from "@/lib/types";

export function LampuBadge({
  status,
}: {
  status: Wahana["status_lampu"];
}) {
  const lang = useLang();
  const t = getCopy(lang).badges;

  if (status === "Hijau") {
    return (
      <span className="badge-green inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{t.lampuHijau}</span>
      </span>
    );
  }
  if (status === "Merah") {
    return (
      <span className="badge-red inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold">
        <PauseCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{t.lampuMerah}</span>
      </span>
    );
  }
  return (
    <span className="badge-slate inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold">
      <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{t.maintenance}</span>
    </span>
  );
}

export function CrowdBadge({
  crowd,
}: {
  crowd: Wahana["crowd_meter"];
}) {
  const lang = useLang();
  const t = getCopy(lang).badges;

  if (crowd === "Sepi") {
    return (
      <span className="badge-green inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold">
        {t.crowdSepi}
      </span>
    );
  }
  if (crowd === "Sedang") {
    return (
      <span className="badge-amber inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold">
        {t.crowdSedang}
      </span>
    );
  }
  return (
    <span className="badge-red inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold">
      {t.crowdPadat}
    </span>
  );
}
