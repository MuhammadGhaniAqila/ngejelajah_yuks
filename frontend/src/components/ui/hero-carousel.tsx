"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { getCopy } from "@/lib/i18n";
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
  sizes,
}: {
  src?: string | null;
  alt: string;
  priority?: boolean;
  className: string;
  sizes: string;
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
      priority={priority}
      draggable={false}
      sizes={sizes}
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
  const draggedDistanceRef = useRef(0);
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

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || total <= 1) return;
    dragStartXRef.current = e.clientX;
    draggedDistanceRef.current = 0;
    setIsDragging(true);
    setDragOffset(0);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    draggedDistanceRef.current = Math.abs(dx);
    setDragOffset(Math.max(-140, Math.min(140, dx)));
  }

  function finishDrag() {
    if (dragStartXRef.current === null) return;
    const dx = dragOffset;
    dragStartXRef.current = null;
    setIsDragging(false);
    setDragOffset(0);

    if (dx <= -40) {
      stepBy(1);
    } else if (dx >= 40) {
      stepBy(-1);
    }
  }

  function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
    if (total <= 1) return;
    const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (!isHorizontal || Math.abs(e.deltaX) < 16) return;

    const now = performance.now();
    if (now - wheelLockRef.current < 360) return;
    wheelLockRef.current = now;

    stepBy(e.deltaX > 0 ? 1 : -1);
  }

  // 13-slot continuous window so both left and right sides stay filled seamlessly across 06 -> 01
  const visibleSlots =
    total > 0
      ? Array.from({ length: 13 }, (_, i) => {
          const slotPos = virtualIndex + (i - 6);
          const rideIndex = wrapIndex(slotPos, total);
          return {
            slotPos,
            rel: slotPos - virtualIndex,
            rideIndex,
            ride: rides[rideIndex],
          };
        })
      : [];

  // Every card has identical compact width; active card sits at the filmstrip anchor (~48% on desktop)
  function getSlotTransform(rel: number): string {
    return `translate3d(calc(${rel} * (var(--hc-card-w) + var(--hc-gap)) - var(--hc-card-w) / 2 + ${dragOffset}px), 0, 0)`;
  }

  const segmentWidthPct = total > 0 ? 100 / total : 100;
  const segmentLeftPct = total > 0 ? (safeIndex / total) * 100 : 0;

  return (
    <section className="border-b border-line bg-soft py-8 md:py-12">
      <div className="page-shell">
        <div
          onKeyDown={handleKeyDown}
          tabIndex={0}
          aria-label={t.heroTagFallback}
          className="relative flex min-h-[470px] flex-col justify-between overflow-hidden rounded-3xl bg-[#071530] text-white shadow-[0_18px_48px_rgba(0,30,96,0.22)] outline-none focus-visible:ring-2 focus-visible:ring-[#FFB800] sm:min-h-[540px] lg:min-h-[600px]"
        >
          {/* Crisp Full-Bleed Crossfading Active Photograph Background */}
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
                  priority={idx === 0}
                  sizes="100vw"
                  className={`transition-transform duration-1000 ease-out ${
                    isCurrent ? "scale-[1.02]" : "scale-[1.08]"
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

          {/* Top Breathing Space (lets the crisp full-bleed background photography shine) */}
          <div aria-hidden="true" className="h-14 shrink-0 sm:h-24 lg:h-36" />

          {/* Center Editorial Stage: Title + Mono Meta Above | Full Edge-to-Edge Filmstrip Below */}
          <div className="relative z-10 w-full">
            {/* Top Row Right Above Filmstrip: Ride Title (Left) + Crisp Mono Meta (Right) */}
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 px-6 pb-3.5 sm:px-9 md:px-10 lg:px-12">
              <div
                key={activeRide?.id ?? "fallback"}
                className="hero-copy-enter min-w-0"
              >
                <h1 className="text-2xl leading-[1.06] font-medium tracking-[-0.025em] text-white sm:text-3xl lg:text-[2.25rem]">
                  {activeRide ? activeRide.nama_wahana : "Jelajahin Park"}
                </h1>
              </div>

              {activeRide ? (
                <div
                  key={`meta-${activeRide.id}`}
                  className="hero-copy-enter flex shrink-0 items-center gap-5 pb-1 font-mono text-[10px] font-normal tracking-[0.14em] text-white/90 uppercase sm:gap-8 sm:text-[11px]"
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

            {/* Full Edge-to-Edge Compact Synchronized Top-Edge Filmstrip */}
            {loading ? (
              <div className="flex items-start justify-center gap-1.5 overflow-hidden">
                <div className="h-[92px] w-[136px] shrink-0 animate-pulse bg-white/15" />
                <div className="h-[92px] w-[136px] shrink-0 animate-pulse bg-white/15" />
                <div className="h-[208px] w-[136px] shrink-0 animate-pulse bg-white/25" />
                <div className="h-[92px] w-[136px] shrink-0 animate-pulse bg-white/15" />
                <div className="h-[92px] w-[136px] shrink-0 animate-pulse bg-white/15" />
              </div>
            ) : total === 0 ? (
              <div className="mx-6 border border-white/20 bg-black/25 p-6 text-sm text-white/85 sm:mx-10 lg:mx-12">
                {t.noRides}
              </div>
            ) : (
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishDrag}
                onPointerCancel={finishDrag}
                onPointerLeave={() => {
                  if (isDragging) finishDrag();
                }}
                onWheel={handleWheel}
                className={`relative h-[180px] w-full overflow-hidden select-none touch-pan-y [--hc-anchor:50%] [--hc-card-w:102px] [--hc-half-h:74px] [--hc-full-h:168px] [--hc-gap:6px] sm:h-[205px] sm:[--hc-card-w:122px] sm:[--hc-half-h:88px] sm:[--hc-full-h:192px] sm:[--hc-gap:6px] lg:h-[228px] lg:[--hc-card-w:136px] lg:[--hc-half-h:98px] lg:[--hc-full-h:214px] lg:[--hc-gap:7px] xl:h-[246px] xl:[--hc-card-w:148px] xl:[--hc-half-h:106px] xl:[--hc-full-h:230px] xl:[--hc-gap:8px] ${
                  isDragging ? "cursor-grabbing" : "cursor-grab"
                }`}
              >
                {visibleSlots.map((slot) => {
                  const isFocused = slot.rel === 0;
                  const isFarEdge = Math.abs(slot.rel) >= 6;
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
                        if (draggedDistanceRef.current > 10) return;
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
                            ? "shadow-[0_18px_40px_rgba(0,0,0,0.5)]"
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
                          priority={Math.abs(slot.rel) <= 2}
                          sizes="160px"
                          className={`transition-all duration-500 ease-out ${
                            isFocused
                              ? "scale-100 brightness-100"
                              : "scale-[1.03] brightness-[0.82] group-hover:scale-100 group-hover:brightness-100"
                          }`}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom-Left Signature Monospace Counter & Sliding Hairline Segment (01 ─── 06) */}
          <div className="relative z-10 px-6 pt-6 pb-6 sm:px-9 sm:pb-7 md:px-10 lg:px-12 lg:pb-8">
            {!loading && total > 0 ? (
              <div className="w-[180px] sm:w-[215px]">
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
        </div>
      </div>
    </section>
  );
}
