"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface WordmarkFooterLink {
  label: string;
  href: string;
  external?: boolean;
  accent?: boolean;
}

export interface WordmarkFooterColumn {
  title: string;
  links: WordmarkFooterLink[];
}

interface WordmarkFooterProps {
  wordmark: string;
  logoSrc: string;
  description: string;
  statusText: string;
  columns: WordmarkFooterColumn[];
  address: string;
  careText: string;
  copyright: string;
}

export function WordmarkFooter({
  wordmark,
  logoSrc,
  description,
  statusText,
  columns,
  address,
  careText,
  copyright,
}: WordmarkFooterProps) {
  const [openCol, setOpenCol] = useState<string | null>(
    columns[0]?.title ?? null
  );

  return (
    <footer className="safe-footer relative mt-auto overflow-hidden border-t border-line bg-canvas text-ink-muted">
      {/* Subtle blue ambient glow anchored near bottom wordmark */}
      <div
        aria-hidden="true"
        className="wordmark-blue-glow pointer-events-none absolute inset-x-0 bottom-0 h-56 sm:h-72"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-12 pb-2 sm:px-6 md:pt-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand Summary + Live Status Line */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-full transition-opacity hover:opacity-85"
            >
              <Image
                src={logoSrc}
                alt=""
                width={36}
                height={36}
                className="h-9 w-9 shrink-0 rounded-full bg-white object-cover ring-1 ring-line"
              />
              <span
                className="text-xl font-extrabold tracking-[0.06em] text-brand uppercase"
                style={{ fontFamily: "var(--font-logo)" }}
              >
                {wordmark}
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
              {description}
            </p>

            {/* Status Line (Vilqor WordmarkFooter signature) */}
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-line bg-soft px-3.5 py-1.5 text-xs font-semibold text-ink">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#16A34A]" />
              </span>
              <span>{statusText}</span>
            </div>
          </div>

          {/* Link Columns — Desktop Grid */}
          <div className="hidden gap-8 sm:grid sm:grid-cols-3 lg:col-span-8">
            {columns.map((col) => (
              <div key={col.title}>
                <h2 className="text-xs font-bold tracking-wider text-ink uppercase">
                  {col.title}
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {col.links.map((item) => (
                    <li key={`${col.title}-${item.href}`}>
                      {item.external ? (
                        <a
                          href={item.href}
                          className={`transition-colors hover:text-brand hover:underline ${
                            item.accent ? "font-semibold text-brand" : ""
                          }`}
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link
                          href={item.href}
                          className={`transition-colors hover:text-brand hover:underline ${
                            item.accent ? "font-semibold text-brand" : ""
                          }`}
                        >
                          {item.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Link Columns — Mobile Collapsible Accordion (folds neatly on phone) */}
          <div className="divide-y divide-line border-y border-line sm:hidden">
            {columns.map((col) => {
              const isOpen = openCol === col.title;
              return (
                <div key={col.title}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenCol((prev) =>
                        prev === col.title ? null : col.title
                      )
                    }
                    className="flex min-h-[48px] w-full items-center justify-between py-3 text-left text-sm font-bold text-ink"
                  >
                    <span>{col.title}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-ink-muted transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen ? (
                    <ul className="space-y-2 pb-4 text-sm">
                      {col.links.map((item) => (
                        <li key={`m-${col.title}-${item.href}`}>
                          {item.external ? (
                            <a
                              href={item.href}
                              className={`block py-1 hover:text-brand ${
                                item.accent ? "font-semibold text-brand" : ""
                              }`}
                            >
                              {item.label}
                            </a>
                          ) : (
                            <Link
                              href={item.href}
                              className={`block py-1 hover:text-brand ${
                                item.accent ? "font-semibold text-brand" : ""
                              }`}
                            >
                              {item.label}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Meta / Address Strip */}
        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-5 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{copyright}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>{address}</span>
            <span className="font-semibold text-brand">{careText}</span>
          </div>
        </div>
      </div>

      {/* Signature Oversized Fading Blue Wordmark */}
      <div
        aria-hidden="true"
        className="relative z-10 mx-auto max-w-6xl overflow-hidden px-2 pt-3 select-none sm:px-4 md:pt-4"
      >
        <p
          className="wordmark-blue-text -mb-2 text-center font-extrabold tracking-[-0.04em] whitespace-nowrap sm:-mb-5 md:-mb-7"
          style={{
            fontFamily: "var(--font-logo)",
            fontSize: "clamp(4.4rem, 18vw, 14.5rem)",
            lineHeight: 0.86,
          }}
        >
          {wordmark}
        </p>
      </div>
    </footer>
  );
}
