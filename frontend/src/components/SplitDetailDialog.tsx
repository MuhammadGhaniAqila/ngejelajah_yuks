"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { PhotoSlot } from "./PhotoSlot";

export interface SplitDialogStat {
  label: string;
  value: string;
}

interface SplitDetailDialogProps {
  open: boolean;
  onClose: () => void;
  titleId: string;
  closeAria: string;
  photoSrc?: string | null;
  photoAlt: string;
  photoLabel: string;
  photoTitle: string;
  photoPill?: string;
  eyebrow: string;
  title: string;
  description: string;
  stats?: SplitDialogStat[];
  headerBadges?: ReactNode;
  children: ReactNode;
}

const CLOSE_TRANSITION_MS = 300;

/**
 * Fixed-size, borderless horizontal split-card modal modeled after 21st.dev tour detail card:
 * - Zero outer border or subpixel photo fringe.
 * - Fixed desktop dimensions (1040px x 640px max) so every wahana/detail modal shares the exact
 *   same box size and displays in a single clean frame without internal scrollbars.
 * - Smooth springy open/close transitions (opacity + scale + backdrop blur via CSS @starting-style).
 */
export function SplitDetailDialog({
  open,
  onClose,
  titleId,
  closeAria,
  photoSrc,
  photoAlt,
  photoLabel,
  photoTitle,
  photoPill,
  eyebrow,
  title,
  description,
  stats,
  headerBadges,
  children,
}: SplitDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (open && !dialog.open) {
      openerRef.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, title]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  function handleDialogClose() {
    const opener = openerRef.current;
    openerRef.current = null;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const finishClose = () => {
      closeTimerRef.current = null;
      onClose();
      if (opener && opener.isConnected) {
        window.requestAnimationFrame(() => opener.focus());
      }
    };

    if (reducedMotion) {
      finishClose();
      return;
    }

    // Keep content mounted briefly while the native dialog fades & scales out.
    closeTimerRef.current = window.setTimeout(finishClose, CLOSE_TRANSITION_MS);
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

  // Split multi-word titles so the trailing word renders with a subtle editorial accent.
  const words = title.trim().split(/\s+/);
  const hasMultiWords = words.length > 1;
  const leadingTitle = hasMultiWords ? words.slice(0, -1).join(" ") : title;
  const trailingWord = hasMultiWords ? words[words.length - 1] : null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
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
      className="split-detail-dialog no-scrollbar m-auto max-h-[92dvh] w-[min(94vw,1040px)] max-w-none overflow-y-auto border-0 bg-transparent p-0 text-ink outline-none focus:outline-none md:max-h-none md:overflow-visible"
    >
      {open ? (
        <div className="relative grid w-full grid-cols-1 overflow-hidden rounded-[28px] bg-[#081224] shadow-[0_32px_80px_-16px_rgba(6,15,32,0.58)] md:h-[min(88dvh,640px)] md:grid-cols-[44%_56%]">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={closeAria}
            className="btn-press absolute top-3.5 right-3.5 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-md transition-colors hover:bg-black/55 md:top-5 md:right-5 md:bg-soft md:text-ink-muted md:hover:bg-sky md:hover:text-brand"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>

          {/* Left Zone: Full-Height Atmospheric Photo with Zero Outer White Seam */}
          <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#081224] md:aspect-auto md:h-full">
            <div className="split-detail-photo-media h-full w-full">
              <PhotoSlot
                src={photoSrc}
                alt={photoAlt}
                label={photoLabel}
                sizes="(max-width: 768px) 94vw, 480px"
                zoomOnGroupHover={false}
                className="scale-[1.015]"
              />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#061022]/85 via-[#061022]/40 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-5 sm:p-6">
              <p
                className="text-lg leading-tight font-semibold tracking-tight text-white drop-shadow-xs sm:text-2xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {photoTitle}
              </p>
              {photoPill ? (
                <span className="shrink-0 rounded-lg bg-black/45 px-2.5 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur-md">
                  {photoPill}
                </span>
              ) : null}
            </div>
          </div>

          {/* Right Zone: Fixed Single-Page Detail Layout (No Scrollbar on Desktop) */}
          <div className="split-detail-copy no-scrollbar flex flex-col justify-between bg-card p-6 sm:p-7 md:h-full md:overflow-hidden lg:px-10 lg:py-8">
            <div>
              <p className="pr-12 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                {eyebrow}
              </p>

              <h2
                id={titleId}
                className="mt-2 pr-10 text-2xl leading-[1.15] font-extrabold tracking-tight text-ink sm:text-[1.85rem] lg:text-[2rem]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {leadingTitle}
                {trailingWord ? (
                  <>
                    {" "}
                    <span className="font-semibold italic text-brand">
                      {trailingWord}
                    </span>
                  </>
                ) : null}
              </h2>

              {headerBadges ? (
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {headerBadges}
                </div>
              ) : null}

              <p className="mt-2.5 line-clamp-2 text-[13.5px] leading-relaxed text-ink-muted sm:text-sm">
                {description}
              </p>

              {stats && stats.length > 0 ? (
                <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-line bg-soft/55 px-3 py-2.5"
                    >
                      <dt className="truncate text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                        {stat.label}
                      </dt>
                      <dd className="mt-1 truncate text-sm font-bold tabular-nums text-ink">
                        {stat.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>

            <div className="mt-5 flex flex-1 flex-col justify-between gap-4">
              {children}
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
