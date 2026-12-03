"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { formatZoneName, getCopy } from "@/lib/i18n";
import type { Lang } from "@/lib/preferences";
import type { Wahana } from "@/lib/types";

export interface HeroCarouselProps {
  rides: Wahana[];
  onSelectIndex?: (index: number) => void;
  onOpenDetail: (ride: Wahana) => void;
  loading: boolean;
  lang: Lang;
}

interface BackdropGrade {
  tint: string;
  vignette: string;
}

const BACKDROP_GRADES: BackdropGrade[] = [
  {
    tint: "rgba(9, 28, 78, 0.44)",
    vignette:
      "radial-gradient(ellipse 85% 80% at 55% 42%, rgba(8, 22, 58, 0.14) 0%, rgba(4, 12, 34, 0.72) 100%)",
  },
  {
    tint: "rgba(10, 42, 74, 0.42)",
    vignette:
      "radial-gradient(ellipse 85% 80% at 55% 42%, rgba(8, 28, 52, 0.14) 0%, rgba(4, 15, 32, 0.74) 100%)",
  },
  {
    tint: "rgba(24, 20, 68, 0.44)",
    vignette:
      "radial-gradient(ellipse 85% 80% at 55% 42%, rgba(18, 14, 52, 0.14) 0%, rgba(6, 8, 28, 0.74) 100%)",
  },
  {
    tint: "rgba(6, 36, 62, 0.44)",
    vignette:
      "radial-gradient(ellipse 85% 80% at 55% 42%, rgba(4, 24, 46, 0.14) 0%, rgba(3, 12, 26, 0.76) 100%)",
  },
  {
    tint: "rgba(5, 48, 66, 0.42)",
    vignette:
      "radial-gradient(ellipse 85% 80% at 55% 42%, rgba(4, 32, 48, 0.14) 0%, rgba(3, 16, 28, 0.74) 100%)",
  },
  {
    tint: "rgba(38, 22, 44, 0.42)",
    vignette:
      "radial-gradient(ellipse 85% 80% at 55% 42%, rgba(28, 16, 36, 0.14) 0%, rgba(10, 8, 22, 0.74) 100%)",
  },
];

function getGradeForRide(ride: Wahana | null, index: number): BackdropGrade {
  if (!ride) return BACKDROP_GRADES[0];
  if (ride.zona === "Air") return BACKDROP_GRADES[4];
  return BACKDROP_GRADES[index % BACKDROP_GRADES.length];
}

function wrapIndex(value: number, length: number): number {
  if (length <= 0) return 0;
  return ((value % length) + length) % length;
}

function SlideImage({
  src,
  alt,
  priority,
  className,
}: {
  src?: string | null;
  alt: string;
  priority?: boolean;
  className: string;
}) {
  const isLocal =
    Boolean(src) && !src!.endsWith(".svg") && src!.startsWith("/photos/");
  const isRemote =
    Boolean(src) && !src!.endsWith(".svg") && src!.startsWith("http");

  if (isRemote && src) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={src}
        alt={alt}
        draggable={false}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <Image
      src={isLocal && src ? src : "/photos/hero-jelajahin.jpg"}
      alt={alt}
      fill
      unoptimized
      priority={priority}
      draggable={false}
      className={`object-cover ${className}`}
    />
  );
}

/**
 * Editorial filmstrip Hero Carousel faithfully matching
 * 21st.dev/@crafterui/components/hero-carousel inside the rounded Hero box:
 * - Full crisp active photograph background with smooth dynamic color grading.
 * - Editorial medium-weight Title Case heading on the left + subtle mono meta row.
 * - Sharp rectangular filmstrip sharing a synchronized top edge: all cards share
 *   the same compact width; inactive cards stay clipped at half height while the
 *   clicked/focused card unfurls smoothly downward to 2x full height.
 * - True continuous virtual index so 06 -> 01 glides forward smoothly with zero rewind.
 * - Bottom-left monospace index + sliding hairline segment (01 ─── 06).
 */
export function HeroCarousel({
  rides,
  onSelectIndex,
  onOpenDetail,
  loading,
  lang,
}: HeroCarouselProps) {
  const copy = getCopy(lang);
  const t = copy.home;
  const ui = copy.ui;

  const [virtualIndex, setVirtualIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartXRef = useRef<number | null>(null);
  const dragOffsetRef = useRef(0);
  const didDragRef = useRef(false);
  const wheelLockRef = useRef(0);

  const total = rides.length;
  const safeIndex = wrapIndex(virtualIndex, total);
  const activeRide = total > 0 ? rides[safeIndex] : null;
  const grade = getGradeForRide(activeRide, safeIndex);

  function goToVirtual(nextVirtual: number) {
    if (total <= 0) return;
    setVirtualIndex(nextVirtual);
    onSelectIndex?.(wrapIndex(nextVirtual, total));
  }

  function stepBy(delta: number) {
    if (total <= 1) return;
    setVirtualIndex((prev) => {
      const next = prev + delta;
      onSelectIndex?.(wrapIndex(next, total));
      return next;
    });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBy(-1);
    }
  }

  // Global window pointerup/cancel/blur safety cleanup so dragging can NEVER freeze at screen edges
  useEffect(() => {
    const endPointer = () => {
      if (dragStartXRef.current === null) return;
      const dx = dragOffsetRef.current;
      const wasDragging = didDragRef.current;

      dragStartXRef.current = null;
      dragOffsetRef.current = 0;
      setIsDragging(false);
      setDragOffset(0);

      if (wasDragging && total > 1) {
        if (dx <= -40) {
          setVirtualIndex((prev) => {
            const next = prev + 1;
            onSelectIndex?.(wrapIndex(next, total));
            return next;
          });
        } else if (dx >= 40) {
          setVirtualIndex((prev) => {
            const next = prev - 1;
            onSelectIndex?.(wrapIndex(next, total));
            return next;
          });
        }
      }
    };

    window.addEventListener("pointerup", endPointer);
    window.addEventListener("pointercancel", endPointer);
    window.addEventListener("blur", endPointer);
    return () => {
      window.removeEventListener("pointerup", endPointer);
      window.removeEventListener("pointercancel", endPointer);
      window.removeEventListener("blur", endPointer);
    };
  }, [total, onSelectIndex]);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || total <= 1) return;
    dragStartXRef.current = e.clientX;
    dragOffsetRef.current = 0;
    didDragRef.current = false;
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    // Only engage drag mode after deliberate horizontal movement (> 8px) so clicks never freeze
    if (!didDragRef.current) {
      if (Math.abs(dx) <= 8) return;
      didDragRef.current = true;
      setIsDragging(true);
    }
    const clamped = Math.max(-160, Math.min(160, dx));
    dragOffsetRef.current = clamped;
    setDragOffset(clamped);
  }

  function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
    if (total <= 1) return;
    const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (!isHorizontal || Math.abs(e.deltaX) < 16) return;

    const now = performance.now();
    if (now - wheelLockRef.current < 340) return;
    wheelLockRef.current = now;

    stepBy(e.deltaX > 0 ? 1 : -1);
  }

  // 21-slot continuous window (-10..+10) so skipping straight to the farthest left/right card stays smooth
  const visibleSlots =
    total > 0
      ? Array.from({ length: 21 }, (_, i) => {
          const slotPos = virtualIndex + (i - 10);
          const rideIndex = wrapIndex(slotPos, total);
          return {
            slotPos,
            rel: slotPos - virtualIndex,
            rideIndex,
            ride: rides[rideIndex],
          };
        })
      : [];

  // Every card has identical compact width; active card sits centered at 50%
  function getSlotTransform(rel: number): string {
    return `translate3d(calc(${rel} * (var(--hc-card-w) + var(--hc-gap)) - var(--hc-card-w) / 2 + ${dragOffset}px), 0, 0)`;
  }

  const segmentWidthPct = total > 0 ? 100 / total : 100;
  const segmentLeftPct = total > 0 ? (safeIndex / total) * 100 : 0;

  return (
    <section
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-label={t.heroTagFallback}
      className="relative z-0 -mt-[72px] flex min-h-[430px] w-full flex-col justify-between overflow-hidden border-b border-line bg-[#071530] pt-[98px] text-white outline-none focus-visible:ring-2 focus-visible:ring-[#FFB800] focus-visible:ring-inset sm:min-h-[470px] sm:pt-[108px] lg:min-h-[520px] lg:pt-[118px]"
    >
      {/* Crisp Full-Bleed Native HD Crossfading Active Photograph Background */}
      {rides.map((ride, idx) => {
        const isCurrent = idx === safeIndex;
        return (
          <div
            key={`bg-${ride.id}`}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out ${
              isCurrent ? "opacity-100" : "opacity-0"
            }`}
          >
            <SlideImage
              src={ride.gambar_url}
              alt=""
              priority
              className={`transition-transform duration-1000 ease-out ${
                isCurrent ? "scale-100" : "scale-[1.04]"
              }`}
            />
          </div>
        );
      })}

      {/* Dynamic Color Re-Grading Tint & Subtle Editorial Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-colors duration-700 ease-out"
        style={{ backgroundColor: grade.tint }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700 ease-out"
        style={{ backgroundImage: grade.vignette }}
      />

      <span role="status" aria-live="polite" className="visually-hidden">
        {activeRide
          ? ui.slideLive(safeIndex + 1, total, activeRide.nama_wahana)
          : ""}
      </span>

      {/* Center Editorial Stage: Unified Mono Meta Above | Full Edge-to-Edge Filmstrip + Lower-Right Title/Desc Pocket */}
      <div className="relative z-10 w-full">
        {/* Top Row Right Above Filmstrip: Unified Monospace Zone (Left) + Specs (Right) */}
        <div className="page-shell flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 pb-3.5 font-mono text-[10px] font-normal tracking-[0.14em] text-white/90 uppercase sm:text-[11px]">
          {activeRide ? (
            <span key={`zone-${activeRide.id}`} className="hero-copy-enter">
              {lang === "en"
                ? `${formatZoneName(activeRide.zona, lang)} ZONE`
                : `ZONA ${activeRide.zona}`}
            </span>
          ) : (
            <span>JELAJAHIN PARK</span>
          )}

          {activeRide ? (
            <div
              key={`meta-${activeRide.id}`}
              className="hero-copy-enter flex shrink-0 items-center gap-5 sm:gap-8"
            >
              <span>
                {activeRide.tinggi_minimal_cm > 0
                  ? `${t.minPrefix} ${activeRide.tinggi_minimal_cm} CM`
                  : t.allHeightShort}
              </span>
              <span>
                {activeRide.durasi_menit} {t.minutesShort}
              </span>
              <span className="hidden sm:inline">JELAJAHIN</span>
            </div>
          ) : null}
        </div>

        {/* Full Viewport Edge-to-Edge Synchronized Top-Edge Filmstrip */}
        {loading ? (
          <div className="flex items-start justify-center gap-1.5 overflow-hidden">
            <div className="h-[104px] w-[150px] shrink-0 animate-pulse bg-white/15" />
            <div className="h-[104px] w-[150px] shrink-0 animate-pulse bg-white/15" />
            <div className="h-[250px] w-[150px] shrink-0 animate-pulse bg-white/25" />
            <div className="h-[104px] w-[150px] shrink-0 animate-pulse bg-white/15" />
            <div className="h-[104px] w-[150px] shrink-0 animate-pulse bg-white/15" />
          </div>
        ) : total === 0 ? (
          <div className="page-shell">
            <div className="border border-white/20 bg-black/25 p-6 text-sm text-white/85">
              {t.noRides}
            </div>
          </div>
        ) : (
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onWheel={handleWheel}
            className={`relative h-[195px] w-full overflow-hidden select-none touch-pan-y [--hc-anchor:50%] [--hc-card-w:106px] [--hc-half-h:76px] [--hc-full-h:184px] [--hc-gap:6px] sm:h-[225px] sm:[--hc-card-w:130px] sm:[--hc-half-h:92px] sm:[--hc-full-h:214px] sm:[--hc-gap:6px] md:h-[268px] md:[--hc-card-w:140px] md:[--hc-half-h:98px] md:[--hc-full-h:254px] md:[--hc-gap:7px] lg:h-[290px] lg:[--hc-card-w:152px] lg:[--hc-half-h:104px] lg:[--hc-full-h:276px] lg:[--hc-gap:7px] xl:h-[310px] xl:[--hc-card-w:166px] xl:[--hc-half-h:112px] xl:[--hc-full-h:296px] xl:[--hc-gap:8px] ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            {visibleSlots.map((slot) => {
              const isFocused = slot.rel === 0;
              const isFarEdge = Math.abs(slot.rel) >= 10;
              const slideNo = String(slot.rideIndex + 1).padStart(2, "0");

              const slotStyle = {
                left: "var(--hc-anchor)",
                width: "var(--hc-card-w)",
                transform: getSlotTransform(slot.rel),
                opacity: isFarEdge ? 0 : 1,
                pointerEvents: isFarEdge ? "none" : "auto",
              } as CSSProperties;

              return (
                <button
                  key={slot.slotPos}
                  type="button"
                  onClick={() => {
                    if (didDragRef.current) {
                      didDragRef.current = false;
                      return;
                    }
                    if (isFocused) {
                      onOpenDetail(slot.ride);
                    } else {
                      goToVirtual(slot.slotPos);
                    }
                  }}
                  aria-pressed={isFocused}
                  aria-hidden={isFarEdge}
                  tabIndex={isFarEdge ? -1 : 0}
                  aria-label={`${slideNo} ${slot.ride.nama_wahana}`}
                  style={slotStyle}
                  className={`group absolute top-0 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white ${
                    isDragging ? "" : "hero-filmstrip-slot"
                  }`}
                >
                  <div
                    className={`hero-filmstrip-card relative w-full overflow-hidden rounded-none ${
                      isFocused
                        ? "shadow-[0_18px_42px_rgba(0,0,0,0.52)]"
                        : "shadow-[0_6px_16px_rgba(0,0,0,0.28)]"
                    }`}
                    style={{
                      height: isFocused
                        ? "var(--hc-full-h)"
                        : "var(--hc-half-h)",
                    }}
                  >
                    <SlideImage
                      src={slot.ride.gambar_url}
                      alt={slot.ride.nama_wahana}
                      priority
                      className={`transition-all duration-500 ease-out ${
                        isFocused
                          ? "scale-100 brightness-100"
                          : "scale-[1.02] brightness-[0.84] group-hover:scale-100 group-hover:brightness-100"
                      }`}
                    />
                  </div>
                </button>
              );
            })}

            {/* Editorial Title + Description anchored strictly below half-height cards & clear of the expanded photo (md+) */}
            {activeRide ? (
              <div
                className={`pointer-events-none absolute right-6 z-20 hidden flex-col justify-start overflow-hidden pr-2 transition-opacity duration-200 md:flex lg:right-12 ${
                  isDragging ? "opacity-0" : "opacity-100"
                }`}
                style={{
                  left: "calc(var(--hc-anchor) + var(--hc-card-w) / 2 + 24px)",
                  top: "calc(var(--hc-half-h) + 22px)",
                  bottom: "10px",
                }}
              >
                <div
                  key={`pocket-${activeRide.id}`}
                  className="hero-copy-enter max-w-[460px] drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]"
                  style={{ animationDelay: "160ms" }}
                >
                  <h1 className="truncate text-lg leading-snug font-medium tracking-[-0.02em] text-white lg:text-2xl xl:text-[1.7rem]">
                    {activeRide.nama_wahana}
                  </h1>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-white/90 lg:text-[13.5px]">
                    {activeRide.deskripsi}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* Mobile Fallback Title + Description below filmstrip (< md) */}
        {activeRide ? (
          <div
            key={`mobile-copy-${activeRide.id}`}
            className="hero-copy-enter page-shell mt-4 md:hidden"
          >
            <h1 className="text-xl leading-tight font-medium tracking-[-0.02em] text-white sm:text-2xl">
              {activeRide.nama_wahana}
            </h1>
            <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-white/85 sm:text-sm">
              {activeRide.deskripsi}
            </p>
          </div>
        ) : null}
      </div>

      {/* Bottom-Left Signature Monospace Counter & Sliding Hairline Segment (01 ─── 06) */}
      <div className="page-shell relative z-10 pt-5 pb-6 sm:pb-7 lg:pb-8">
        {!loading && total > 0 ? (
          <div className="w-[180px] sm:w-[220px]">
            <div className="flex items-center justify-between font-mono text-[11px] font-normal tracking-wider tabular-nums">
              <span className="text-white">
                {String(safeIndex + 1).padStart(2, "0")}
              </span>
              <span className="text-white/80">
                {String(total).padStart(2, "0")}
              </span>
            </div>
            <div className="relative mt-2.5 h-[1.5px] w-full overflow-hidden bg-white/30">
              <div
                className="absolute top-0 h-full bg-white transition-all duration-500 ease-out"
                style={{
                  width: `${segmentWidthPct}%`,
                  left: `${segmentLeftPct}%`,
                }}
              />
            </div>
          </div>
        ) : (
          <div className="h-6" />
        )}
      </div>
    </section>
  );
}
