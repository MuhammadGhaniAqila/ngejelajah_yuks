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
      {/* Subtle full-width blue ambient glow anchored near bottom wordmark */}
      <div
        aria-hidden="true"
        className="wordmark-blue-glow pointer-events-none absolute inset-x-0 bottom-0 h-64 sm:h-80 lg:h-96"
      />

      <div className="page-shell relative z-10 pt-14 pb-4 md:pt-16">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          {/* Left Zone: Brand Summary + Live Status Line */}
          <div className="max-w-md shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-full transition-opacity hover:opacity-85"
            >
              <Image
                src={logoSrc}
                alt=""
                width={38}
                height={38}
                className="h-9 w-9 shrink-0 rounded-full bg-white object-cover ring-1 ring-line"
              />
              <span
                className="text-2xl font-extrabold tracking-[-0.02em] text-brand"
                style={{ fontFamily: "var(--font-logo)" }}
              >
                {wordmark}
              </span>
            </Link>

            <p className="mt-4 text-sm leading-relaxed text-ink-muted">
              {description}
            </p>

            {/* Status Line */}
            <div className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-line bg-soft px-4 py-2 text-xs font-semibold text-ink">
              <span
                className="relative flex h-2 w-2 shrink-0"
                aria-hidden="true"
              >
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#16A34A]" />
              </span>
              <span>{statusText}</span>
            </div>
          </div>

          {/* Right Zone: Spacious Spread Link Columns — Desktop Grid */}
          <div className="hidden gap-10 sm:grid sm:grid-cols-3 md:gap-14 lg:gap-16 xl:gap-24 2xl:gap-28">
            {columns.map((col) => (
              <div key={col.title}>
                <h2 className="text-xs font-bold tracking-wider text-ink uppercase">
                  {col.title}
                </h2>
                <ul className="mt-4 space-y-3 text-sm">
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

          {/* Link Columns — Mobile Collapsible Accordion */}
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
        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between md:mt-14">
          <p>{copyright}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
            <span>{address}</span>
            <span className="font-semibold text-brand">{careText}</span>
          </div>
        </div>
      </div>

      {/* Signature Edge-to-Edge Oversized Fading Blue Wordmark */}
      <div
        aria-hidden="true"
        className="relative z-10 w-full overflow-hidden px-3 pt-4 select-none sm:px-6 lg:px-10 md:pt-8"
      >
        <p
          className="wordmark-blue-text -mb-3 w-full text-center font-extrabold tracking-[-0.035em] whitespace-nowrap sm:-mb-6 md:-mb-10 lg:-mb-14"
          style={{
            fontFamily: "var(--font-logo)",
            fontSize: "clamp(4.5rem, 20.8vw, 28rem)",
            lineHeight: 0.84,
          }}
        >
          {wordmark}
        </p>
      </div>
    </footer>
  );
}
