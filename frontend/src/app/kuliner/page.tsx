"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Clock, MapPin, UtensilsCrossed } from "lucide-react";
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
import { formatCategoryName, getCopy, localizeFnb } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import type { FnbItem } from "@/lib/types";

const KATEGORI_TABS = [
  "Semua",
  "Restoran Keluarga",
  "Kafe & Minuman",
  "Tepi Pantai",
] as const;

export default function KulinerPage() {
  const lang = useLang();
  const copy = useMemo(() => getCopy(lang), [lang]);
  const t = copy.kulinerPage;

  const [kulinerList, setKulinerList] = useState<FnbItem[]>([]);
  const [kategori, setKategori] =
    useState<(typeof KATEGORI_TABS)[number]>("Semua");
  const [selectedModal, setSelectedModal] = useState<PortalModalItem | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadKuliner = useCallback(() => {
    setLoading(true);
    setHasError(false);
    return api
      .getKuliner()
      .then((data) => setKulinerList(data))
      .catch(() => setHasError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getKuliner()
      .then((data) => {
        if (active) setKulinerList(data);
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
        ? kulinerList
        : kulinerList.filter((f) => f.kategori === kategori);
    return list.map((f) => localizeFnb(f, lang));
  }, [kategori, kulinerList, lang]);

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="border-b border-line bg-soft py-10 md:py-12">
          <div className="page-shell">
            <PageBreadcrumb current={copy.nav.foodBeverages} />
            <div className="inline-flex items-center gap-2 rounded-full bg-sky px-3 py-1 text-xs font-bold text-brand">
              <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />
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
                  {copy.ui.showingResults(filtered.length, kulinerList.length)}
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
                  onClick={loadKuliner}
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
                {filtered.map((fnb) => (
                  <GlowCard
                    key={fnb.id}
                    as="article"
                    glowColor="lumi"
                    className="interactive-card group flex flex-col overflow-hidden rounded-2xl border border-line bg-card"
                  >
                    <div className="aspect-video w-full border-b border-line">
                      <PhotoSlot
                        src={fnb.gambar_url}
                        alt={fnb.nama}
                        label={copy.home.photoFnb}
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-sky px-3 py-1 text-xs font-bold text-brand">
                            {formatCategoryName(fnb.kategori, lang)}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-ink-muted">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {fnb.jam_buka}
                          </span>
                        </div>
                        <h2
                          className="mt-3 text-xl font-bold text-ink"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {fnb.nama}
                        </h2>
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                          <MapPin
                            className="h-3.5 w-3.5 text-brand"
                            aria-hidden="true"
                          />
                          <span>{fnb.area}</span>
                        </p>
                        <p className="mt-3 text-sm text-ink-muted">
                          <strong className="text-ink">
                            {t.signatureLabel}
                          </strong>{" "}
                          {fnb.menu_andalan}
                        </p>
                        <p className="mt-1.5 text-xs font-semibold tabular-nums text-brand">
                          {t.rangePrefix} {fnb.kisaran_harga}
                        </p>
                      </div>

                      <footer className="mt-5 border-t border-line-soft pt-4">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedModal({
                              badge: formatCategoryName(fnb.kategori, lang),
                              title: fnb.nama,
                              meta: `${fnb.area} · ${fnb.jam_buka}`,
                              description: t.descModal(
                                fnb.area,
                                fnb.menu_andalan
                              ),
                              highlights: [
                                `${copy.home.priceRangePrefix}: ${fnb.kisaran_harga}`,
                                `${t.hoursPrefix}: ${fnb.jam_buka}`,
                              ],
                              ctaLabel: t.ctaModal,
                              ctaHref: "/wahana",
                              imageUrl: fnb.gambar_url,
                              photoLabel: copy.home.photoFnb,
                            })
                          }
                          className="btn-press inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-line-brand bg-card px-4 py-2 text-sm font-bold text-brand transition-colors hover:bg-brand-solid hover:border-brand-solid hover:text-white"
                        >
                          {t.detailBtn}
                        </button>
                      </footer>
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
