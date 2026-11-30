"use client";

import { ImageIcon } from "lucide-react";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

interface PhotoSlotProps {
  src?: string | null;
  alt: string;
  label?: string;
  className?: string;
}

/**
 * Renders a real raster image when provided (non-SVG photo URL/file),
 * or a theme-aware empty photo well ready to receive park photography.
 */
export function PhotoSlot({
  src,
  alt,
  label,
  className = "",
}: PhotoSlotProps) {
  const lang = useLang();
  const displayLabel = label ?? getCopy(lang).photoSlot.defaultLabel;

  const hasRealPhoto =
    Boolean(src) &&
    !src!.endsWith(".svg") &&
    (src!.startsWith("http") || src!.startsWith("/photos/"));

  if (hasRealPhoto && src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        width={640}
        height={360}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`photo-well flex h-full w-full flex-col items-center justify-center text-center ${className}`}
      aria-label={alt}
    >
      <ImageIcon className="h-6 w-6" aria-hidden="true" />
      <span className="mt-1.5 px-3 text-[11px] font-medium">
        {displayLabel}
      </span>
    </div>
  );
}
