"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

export function PageBreadcrumb({ current }: { current: string }) {
  const lang = useLang();
  const copy = getCopy(lang);

  return (
    <nav aria-label={copy.ui.breadcrumbAria} className="mb-3">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink-muted">
        <li>
          <Link
            href="/"
            className="inline-flex min-h-[28px] items-center gap-1 rounded-md px-1 py-0.5 transition-colors hover:text-brand hover:underline"
          >
            <Home className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.nav.home}</span>
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="h-3.5 w-3.5 text-ink-muted/70" />
        </li>
        <li aria-current="page" className="font-bold text-ink">
          {current}
        </li>
      </ol>
    </nav>
  );
}
