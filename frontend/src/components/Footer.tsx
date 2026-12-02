"use client";

import { useMemo } from "react";
import {
  WordmarkFooter,
  type WordmarkFooterColumn,
} from "@/components/ui/wordmark-footer";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

const filamentAdminUrl =
  process.env.NEXT_PUBLIC_ADMIN_URL ||
  (process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/?$/, "/admin")
    : "http://127.0.0.1:8000/admin");

export function Footer() {
  const lang = useLang();
  const t = useMemo(() => getCopy(lang).footer, [lang]);

  const columns = useMemo<WordmarkFooterColumn[]>(
    () => [
      {
        title: t.col1Title,
        links: [
          { label: t.col1Home, href: "/" },
          { label: t.col1Book, href: "/pesan" },
          { label: t.col1Rides, href: "/wahana" },
          { label: t.col1MyTickets, href: "/tiket-saya" },
        ],
      },
      {
        title: t.col2Title,
        links: [
          { label: t.col2Promo, href: "/promo" },
          { label: t.col2Events, href: "/acara" },
          { label: t.col2Venue, href: "/venue" },
          { label: t.col2Fnb, href: "/kuliner" },
          { label: t.col2Blog, href: "/blog" },
        ],
      },
      {
        title: t.col3Title,
        links: [
          { label: t.col3Login, href: "/masuk", accent: true },
          { label: t.col3Register, href: "/daftar" },
          { label: t.col3Admin, href: filamentAdminUrl, external: true },
        ],
      },
    ],
    [t]
  );

  return (
    <WordmarkFooter
      wordmark="Jelajahin"
      logoSrc="/photos/logo-jelajahin.jpg"
      description={t.desc}
      statusText={t.statusLive}
      columns={columns}
      address={t.address}
      careText={t.care}
      copyright={t.copyright}
    />
  );
}
