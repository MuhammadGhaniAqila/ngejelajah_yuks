"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export type GlowColor =
  | "lumi"
  | "blue"
  | "sky"
  | "cyan"
  | "purple"
  | "green"
  | "red"
  | "orange";

export interface GlowCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: GlowColor;
  size?: "sm" | "md" | "lg" | "auto";
  width?: string | number;
  height?: string | number;
  customSize?: boolean;
  as?: "article" | "div";
  spotlightSize?: number;
  style?: CSSProperties;
}

const GLOW_HUE_MAP: Record<GlowColor, number> = {
  lumi: 199,
  sky: 199,
  cyan: 190,
  blue: 210,
  purple: 270,
  green: 152,
  red: 0,
  orange: 32,
};

const SIZE_CLASSES: Record<NonNullable<GlowCardProps["size"]>, string> = {
  auto: "",
  sm: "w-48 h-64",
  md: "w-64 h-80",
  lg: "w-80 h-96",
};

const SPOTLIGHT_PROXIMITY_PX = 280;

// Shared singleton pointer tracker so grids with many cards only attach one listener.
const trackedCards = new Set<HTMLElement>();
let listenersAttached = false;
let rafId: number | null = null;
let latestPointer: { x: number; y: number } | null = null;

function flushSpotlightPositions() {
  rafId = null;
  const pointer = latestPointer;

  if (!pointer) {
    trackedCards.forEach((el) => {
      el.style.setProperty("--spot-opacity", "0");
    });
    return;
  }

  // Batch reads before writes to avoid layout thrashing across card grids.
  const measurements = Array.from(trackedCards).map((el) => ({
    el,
    rect: el.getBoundingClientRect(),
  }));

  for (const { el, rect } of measurements) {
    const withinProximity =
      pointer.x >= rect.left - SPOTLIGHT_PROXIMITY_PX &&
      pointer.x <= rect.right + SPOTLIGHT_PROXIMITY_PX &&
      pointer.y >= rect.top - SPOTLIGHT_PROXIMITY_PX &&
      pointer.y <= rect.bottom + SPOTLIGHT_PROXIMITY_PX;

    if (!withinProximity) {
      el.style.setProperty("--spot-opacity", "0");
      continue;
    }

    el.style.setProperty("--spot-x", `${(pointer.x - rect.left).toFixed(1)}px`);
    el.style.setProperty("--spot-y", `${(pointer.y - rect.top).toFixed(1)}px`);
    el.style.setProperty("--spot-opacity", "1");
  }
}

function scheduleFlush() {
  if (rafId === null) {
    rafId = window.requestAnimationFrame(flushSpotlightPositions);
  }
}

function handlePointerMove(event: PointerEvent) {
  latestPointer = { x: event.clientX, y: event.clientY };
  scheduleFlush();
}

function handlePointerClear() {
  latestPointer = null;
  scheduleFlush();
}

function registerCard(el: HTMLElement): () => void {
  if (typeof window === "undefined") return () => {};

  const finePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (!finePointer || reducedMotion) {
    return () => {};
  }

  trackedCards.add(el);

  if (!listenersAttached) {
    document.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    document.addEventListener("pointerleave", handlePointerClear);
    window.addEventListener("blur", handlePointerClear);
    listenersAttached = true;
  }

  return () => {
    trackedCards.delete(el);
    if (trackedCards.size === 0 && listenersAttached) {
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerClear);
      window.removeEventListener("blur", handlePointerClear);
      listenersAttached = false;
      latestPointer = null;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }
  };
}

/**
 * Interactive pointer-tracking spotlight card inspired by 21st.dev/@jahed/spotlight-card,
 * tuned to Jelajahin's Lumi AI light sky-blue palette with shared rAF coordinate updates.
 */
export function GlowCard({
  children,
  className = "",
  glowColor = "lumi",
  size = "auto",
  width,
  height,
  customSize = false,
  as = "div",
  spotlightSize = 260,
  style,
}: GlowCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    return registerCard(el);
  }, []);

  const dimensionStyle: CSSProperties = {};
  if (width !== undefined) {
    dimensionStyle.width = typeof width === "number" ? `${width}px` : width;
  }
  if (height !== undefined) {
    dimensionStyle.height =
      typeof height === "number" ? `${height}px` : height;
  }

  const glowStyle = {
    "--spot-hue": GLOW_HUE_MAP[glowColor],
    "--spot-size": `${spotlightSize}px`,
    ...dimensionStyle,
    ...style,
  } as CSSProperties;

  const sizeClass = customSize ? "" : SIZE_CLASSES[size];
  const mergedClassName = `glow-card ${sizeClass} ${className}`.trim();

  if (as === "article") {
    return (
      <article
        ref={cardRef as React.RefObject<HTMLElement>}
        data-glow="true"
        className={mergedClassName}
        style={glowStyle}
      >
        {children}
      </article>
    );
  }

  return (
    <div
      ref={cardRef}
      data-glow="true"
      className={mergedClassName}
      style={glowStyle}
    >
      {children}
    </div>
  );
}
