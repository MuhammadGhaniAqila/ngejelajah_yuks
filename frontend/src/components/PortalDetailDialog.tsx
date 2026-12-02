"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import { PhotoSlot } from "./PhotoSlot";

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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (item && !dialog.open) {
      openerRef.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!item && dialog.open) {
      dialog.close();
    }
  }, [item]);

  function handleDialogClose() {
    onClose();
    const opener = openerRef.current;
    openerRef.current = null;
    if (opener && opener.isConnected) {
      window.requestAnimationFrame(() => opener.focus());
    }
  }

  function isOutsideBounds(e: React.PointerEvent<HTMLDialogElement>) {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="portal-dialog-title"
      {...({ closedby: "any" } as Record<string, string>)}
      onClose={handleDialogClose}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutsideBounds(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isOutsideBounds(e)) {
          dialogRef.current?.close();
        }
        pressedOutsideRef.current = false;
      }}
      className="m-auto max-h-[90dvh] w-[min(94vw,640px)] overflow-y-auto rounded-2xl border border-line bg-card p-0 text-ink shadow-2xl"
    >
      {item ? (
        <div>
          <div className="relative aspect-video w-full border-b border-line">
            <PhotoSlot
              src={item.imageUrl}
              alt={item.title}
              label={item.photoLabel || t.fallbackLabel}
              zoomOnGroupHover={false}
            />
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label={t.closeAria}
              className="btn-press absolute top-3 right-3 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-line bg-card/95 text-ink shadow-sm hover:bg-sky"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sky px-3 py-1 text-xs font-bold text-brand">
                {item.badge}
              </span>
              <span className="text-xs font-semibold text-ink-muted">
                {item.meta}
              </span>
            </div>

            <h2
              id="portal-dialog-title"
              className="mt-3 text-2xl font-bold text-ink"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {item.description}
            </p>

            {item.paragraphs && item.paragraphs.length > 0 ? (
              <div className="mt-4 max-w-[68ch] space-y-3 border-t border-line-soft pt-4 text-sm leading-relaxed text-ink">
                {item.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            ) : null}

            {item.highlights && item.highlights.length > 0 ? (
              <ul className="mt-4 space-y-1.5 rounded-xl border border-line bg-soft p-4 text-xs font-medium text-ink">
                {item.highlights.map((h, idx) => (
                  <li key={idx}>• {h}</li>
                ))}
              </ul>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {item.ctaHref && item.ctaLabel ? (
                <Link
                  href={item.ctaHref}
                  onClick={() => dialogRef.current?.close()}
                  className="btn-press inline-flex min-h-[44px] items-center justify-center rounded-full bg-brand-solid px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-solid-hover"
                >
                  {item.ctaLabel}
                </Link>
              ) : null}
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="btn-press inline-flex min-h-[44px] items-center justify-center rounded-full border border-line-input px-5 py-2.5 text-sm font-semibold text-ink hover:bg-soft"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
