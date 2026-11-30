"use client";

import Link from "next/link";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

const filamentAdminUrl =
  process.env.NEXT_PUBLIC_ADMIN_URL ||
  (process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/?$/, "/admin")
    : "http://127.0.0.1:8000/admin");

export function Footer() {
  const lang = useLang();
  const t = getCopy(lang).footer;

  return (
    <footer className="mt-auto border-t border-line bg-canvas text-ink-muted">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/photos/logo-jelajahin.jpg"
              alt=""
              width={38}
              height={38}
              className="h-9 w-9 shrink-0 rounded-full bg-white object-cover"
            />
            <p
              className="text-2xl font-bold tracking-wide text-brand uppercase"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Jelajahin
            </p>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            {t.desc}
          </p>
          <p className="mt-3 text-xs font-bold text-brand">{t.hours}</p>
        </div>

        <div>
          <h2 className="text-sm font-bold tracking-wide text-ink">
            {t.col1Title}
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/" className="hover:text-brand hover:underline">
                {t.col1Home}
              </Link>
            </li>
            <li>
              <Link href="/pesan" className="hover:text-brand hover:underline">
                {t.col1Book}
              </Link>
            </li>
            <li>
              <Link
                href="/wahana"
                className="hover:text-brand hover:underline"
              >
                {t.col1Rides}
              </Link>
            </li>
            <li>
              <Link
                href="/tiket-saya"
                className="hover:text-brand hover:underline"
              >
                {t.col1MyTickets}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold tracking-wide text-ink">
            {t.col2Title}
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/promo" className="hover:text-brand hover:underline">
                {t.col2Promo}
              </Link>
            </li>
            <li>
              <Link href="/acara" className="hover:text-brand hover:underline">
                {t.col2Events}
              </Link>
            </li>
            <li>
              <Link href="/venue" className="hover:text-brand hover:underline">
                {t.col2Venue}
              </Link>
            </li>
            <li>
              <Link
                href="/kuliner"
                className="hover:text-brand hover:underline"
              >
                {t.col2Fnb}
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-brand hover:underline">
                {t.col2Blog}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold tracking-wide text-ink">
            {t.col3Title}
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link
                href="/masuk"
                className="font-semibold text-brand hover:underline"
              >
                {t.col3Login}
              </Link>
            </li>
            <li>
              <Link
                href="/daftar"
                className="hover:text-brand hover:underline"
              >
                {t.col3Register}
              </Link>
            </li>
            <li>
              <a
                href={filamentAdminUrl}
                className="hover:text-brand hover:underline"
              >
                {t.col3Admin}
              </a>
            </li>
            <li className="text-xs text-ink-muted">{t.address}</li>
            <li className="text-xs font-semibold text-brand">{t.care}</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
