"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Tag } from "lucide-react";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

export function CopyPromoButton({
  code,
  prefix,
}: {
  code: string;
  prefix?: string;
}) {
  const lang = useLang();
  const t = getCopy(lang).ui;
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Fallback ignored if clipboard permission unavailable
    }
  }

  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`${t.copyCode} ${code}`}
        className={`btn-press inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold tabular-nums transition-colors ${
          copied
            ? "badge-green"
            : "border-line-sky bg-sky text-brand hover:border-line-brand"
        }`}
      >
        <Tag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          {prefix ? `${prefix} ` : ""}
          {code}
        </span>
        {copied ? (
          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Copy className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
        )}
        <span className="text-[11px] font-semibold">
          {copied ? t.copied : t.copyCode}
        </span>
      </button>
      <span role="status" aria-live="polite" className="visually-hidden">
        {copied ? t.copiedLive(code) : ""}
      </span>
    </span>
  );
}
