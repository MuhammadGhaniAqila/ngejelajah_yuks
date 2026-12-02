"use client";

import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

interface PhotoSlotProps {
  src?: string | null;
  alt: string;
  label?: string;
  className?: string;
  sizes?: string;
  zoomOnGroupHover?: boolean;
}

/**
 * Renders an optimized next/image for local /photos/* assets (preventing CLS
 * and serving WebP/AVIF), an async lazy <img> for external admin-provided URLs,
 * or a theme-aware coastal fallback well.
 */
export function PhotoSlot({
  src,
  alt,
  label,
  className = "",
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  zoomOnGroupHover = true,
}: PhotoSlotProps) {
  const lang = useLang();
  const displayLabel = label ?? getCopy(lang).photoSlot.defaultLabel;

  const isLocalPhoto =
    Boolean(src) && !src!.endsWith(".svg") && src!.startsWith("/photos/");
  const isRemotePhoto =
    Boolean(src) && !src!.endsWith(".svg") && src!.startsWith("http");

  const zoomClass = zoomOnGroupHover
    ? "transition-transform duration-300 ease-out group-hover:scale-[1.03]"
    : "";

  if (isLocalPhoto && src) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className={`object-cover ${zoomClass} ${className}`}
        />
      </div>
    );
  }

  if (isRemotePhoto && src) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          width={640}
          height={360}
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-cover ${zoomClass} ${className}`}
        />
      </div>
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
