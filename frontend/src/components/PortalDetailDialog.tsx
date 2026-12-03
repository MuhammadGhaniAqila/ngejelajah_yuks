"use client";

import Link from "next/link";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import { SplitDetailDialog } from "./SplitDetailDialog";

export interface PortalModalItem {
  badge: string;
  title: string;
  meta: string;
  description: string;
  highlights?: string[];
  paragraphs?: string[];
  ctaLabel?: string;
  ctaHref?: string;
  imageUrl?: string;
  photoLabel?: string;
}

export function PortalDetailDialog({
  item,
  onClose,
}: {
  item: PortalModalItem | null;
  onClose: () => void;
}) {
  const lang = useLang();
  const t = getCopy(lang).portalDialog;

  // Split "label: value" highlights cleanly into key-value boxes/rows when available.
  const parsedHighlights = (item?.highlights ?? []).map((entry, idx) => {
    const colonIdx = entry.indexOf(":");
    if (colonIdx > 0 && colonIdx < 28) {
      return {
        label: entry.slice(0, colonIdx).trim(),
        value: entry.slice(colonIdx + 1).trim(),
      };
    }
    return {
      label: `Info 0${idx + 1}`,
      value: entry,
    };
  });

  const shortStats = parsedHighlights.filter((h) => h.value.length <= 24);
  const metaParts = item
    ? item.meta
        .split("·")
        .map((part) => part.trim())
        .filter(Boolean)
    : [];

  const stats = item
    ? [
        { label: "Kategori", value: item.badge },
        ...metaParts.slice(0, 2).map((part, idx) => ({
          label: idx === 0 ? "Jadwal / Info" : "Detail",
          value: part,
        })),
        ...shortStats.slice(0, 2),
      ].slice(0, 4)
    : undefined;

  return (
    <SplitDetailDialog
      open={Boolean(item)}
      onClose={onClose}
      titleId="portal-dialog-title"
      closeAria={t.closeAria}
      photoSrc={item?.imageUrl}
      photoAlt={item?.title || ""}
      photoLabel={item?.photoLabel || t.fallbackLabel}
      photoTitle={item?.title || ""}
      photoPill={item?.badge}
      eyebrow={item ? `${item.badge} · ${item.meta}` : ""}
      title={item?.title || ""}
      description={item?.description || ""}
      stats={stats}
    >
      {item ? (
        <>
          {item.paragraphs && item.paragraphs.length > 0 ? (
            <div className="divide-y divide-line-soft border-y border-line-soft text-xs leading-snug text-ink sm:text-[13px]">
              {item.paragraphs.slice(0, 3).map((paragraph, idx) => (
                <div key={idx} className="flex gap-4 py-2">
                  <span className="w-16 shrink-0 font-medium text-ink-muted tabular-nums">
                    Bagian {idx + 1}
                  </span>
                  <p className="line-clamp-2 flex-1 text-ink-muted">
                    {paragraph}
                  </p>
                </div>
              ))}
            </div>
          ) : parsedHighlights.length > 0 ? (
            <dl className="divide-y divide-line-soft border-y border-line-soft text-xs sm:text-sm">
              {parsedHighlights.slice(0, 4).map((row) => (
                <div key={row.label} className="flex items-start gap-4 py-2.5">
                  <dt className="w-24 shrink-0 font-medium text-ink-muted">
                    {row.label}
                  </dt>
                  <dd className="line-clamp-2 flex-1 text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          <div className="mt-auto pt-2">
            {item.ctaHref && item.ctaLabel ? (
              <Link
                href={item.ctaHref}
                onClick={onClose}
                className="btn-press inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-brand-solid px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-brand-solid-hover"
              >
                {item.ctaLabel}
              </Link>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="btn-press inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-brand-solid px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-brand-solid-hover"
              >
                {t.close}
              </button>
            )}
          </div>
        </>
      ) : null}
    </SplitDetailDialog>
  );
}
