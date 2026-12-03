"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Calendar, Check, Ticket } from "lucide-react";
import { CopyPromoButton } from "@/components/CopyPromoButton";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { PhotoSlot } from "@/components/PhotoSlot";
import {
  PortalDetailDialog,
  type PortalModalItem,
} from "@/components/PortalDetailDialog";
import { GlowCard } from "@/components/ui/spotlight-card";
import { api } from "@/lib/api";
import { formatCategoryName, getCopy, localizePromo } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import type { PromoItem } from "@/lib/types";

const KATEGORI_TABS = [
  "Semua",
  "Bundling",
  "Tiket Hemat",
  "Member & Pelajar",
] as const;

export default function PromoPage() {
  const lang = useLang();
  const copy = useMemo(() => getCopy(lang), [lang]);
  const t = copy.promoPage;

  const [promoList, setPromoList] = useState<PromoItem[]>([]);
  const [kategori, setKategori] =
    useState<(typeof KATEGORI_TABS)[number]>("Semua");
  const [selectedModal, setSelectedModal] = useState<PortalModalItem | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadPromo = useCallback(() => {
    setLoading(true);
    setHasError(false);
    return api
      .getPromo()
      .then((data) => setPromoList(data))
      .catch(() => setHasError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getPromo()
      .then((data) => {
        if (active) setPromoList(data);
      })
      .catch(() => {
        if (active) setHasError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const list =
      kategori === "Semua"
        ? promoList
        : promoList.filter((p) => p.kategori === kategori);
    return list.map((p) => localizePromo(p, lang));
  }, [kategori, promoList, lang]);

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="border-b border-line bg-soft py-10 md:py-12">
          <div className="page-shell">
            <PageBreadcrumb current={copy.nav.mobilePromo} />
            <div className="badge-amber-soft inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold">
              <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.badge}</span>
            </div>
            <h1
              className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t.title}
            </h1>
            <p className="mt-2 max-w-[65ch] text-sm text-ink-muted sm:text-base">
              {t.sub}
            </p>
          </div>
        </section>

        <section className="py-10 md:py-14">
          <div className="page-shell">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label={t.filterAria}
              >
                {KATEGORI_TABS.map((opt) => {
                  const active = kategori === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setKategori(opt)}
                      aria-pressed={active}
                      className={`btn-press inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full border-2 px-4 py-2 text-xs font-bold transition-colors ${
                        active
                          ? "border-brand-solid bg-brand-solid text-white"
                          : "border-line bg-card text-ink-muted hover:border-line-brand hover:text-brand"
                      }`}
                    >
                      {active ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : null}
                      <span>{formatCategoryName(opt, lang)}</span>
                    </button>
                  );
                })}
              </div>
              {!loading ? (
                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs font-semibold tabular-nums text-ink-muted"
                >
                  {copy.ui.showingResults(filtered.length, promoList.length)}
                </p>
              ) : null}
            </div>

            {hasError ? (
              <div
                role="alert"
                className="badge-red mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm font-semibold"
              >
                <span>{t.loadErr}</span>
                <button
                  type="button"
                  onClick={loadPromo}
                  className="btn-press rounded-full bg-brand-solid px-4 py-1.5 text-xs font-bold text-white"
                >
                  {t.reloadBtn}
                </button>
              </div>
            ) : null}

            {loading ? (
              <div className="mt-7 grid gap-5 md:grid-cols-2">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-80 animate-pulse rounded-2xl border border-line bg-soft"
                  />
                ))}
              </div>
            ) : (
              <div className="stagger-grid mt-8 grid gap-7 md:grid-cols-2 lg:gap-8">
                {filtered.map((promo) => (
                  <GlowCard
                    key={promo.id}
                    as="article"
                    glowColor="lumi"
                    className="interactive-card group flex flex-col overflow-hidden rounded-2xl border border-line bg-card"
                  >
                    <div className="aspect-[16/9] w-full border-b border-line">
                      <PhotoSlot
                        src={promo.gambar_url}
                        alt={promo.judul}
                        label={copy.home.photoPromo}
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-[#FFB800] px-3 py-1 text-xs font-bold text-[#0F2347]">
                            {promo.diskon_badge}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            {promo.periode}
                          </span>
                        </div>

                        <h2
                          className="mt-4 text-xl font-bold text-ink"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {promo.judul}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                          {promo.ringkasan}
                        </p>
                        <p className="mt-2.5 text-xs text-ink-muted">
                          <strong className="text-ink">{t.termsLabel}</strong>{" "}
                          {promo.ketentuan}
                        </p>
                      </div>

                      <div className="ticket-divider mt-5 flex flex-wrap items-center justify-between gap-3 pt-4">
                        <CopyPromoButton
                          code={promo.kode_promo}
                          prefix={t.codePrefix}
                        />
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedModal({
                                badge: formatCategoryName(promo.kategori, lang),
                                title: promo.judul,
                                meta: `${promo.diskon_badge} · ${promo.periode}`,
                                description: promo.ringkasan,
                                highlights: [
                                  `${copy.home.promoCodePrefix}: ${promo.kode_promo}`,
                                  `${copy.home.promoTermsPrefix}: ${promo.ketentuan}`,
                                ],
                                ctaLabel: t.ctaModal,
                                ctaHref: "/pesan",
                                imageUrl: promo.gambar_url,
                                photoLabel: copy.home.photoPromo,
                              })
                            }
                            className="btn-press inline-flex min-h-[40px] items-center rounded-full border border-line-brand bg-card px-4 py-1.5 text-xs font-bold text-brand hover:bg-brand-solid hover:border-brand-solid hover:text-white"
                          >
                            {t.detailBtn}
                          </button>
                          <Link
                            href="/pesan"
                            className="btn-press inline-flex min-h-[40px] items-center rounded-full bg-brand-solid px-4 py-1.5 text-xs font-bold text-white hover:bg-brand-solid-hover"
                          >
                            {t.bookBtn}
                          </Link>
                        </div>
                      </div>
                    </div>
                  </GlowCard>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />

      <PortalDetailDialog
        item={selectedModal}
        onClose={() => setSelectedModal(null)}
      />
    </div>
  );
}
