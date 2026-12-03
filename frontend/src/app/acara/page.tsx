"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Calendar, Check, Clock, MapPin, Sparkles } from "lucide-react";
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
import { formatCategoryName, getCopy, localizeAcara } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import type { AcaraItem } from "@/lib/types";

const KATEGORI_TABS = ["Semua", "Parade", "Musik", "Pertunjukan"] as const;

export default function AcaraPage() {
  const lang = useLang();
  const copy = useMemo(() => getCopy(lang), [lang]);
  const t = copy.acaraPage;

  const [acaraList, setAcaraList] = useState<AcaraItem[]>([]);
  const [kategori, setKategori] =
    useState<(typeof KATEGORI_TABS)[number]>("Semua");
  const [selectedModal, setSelectedModal] = useState<PortalModalItem | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadAcara = useCallback(() => {
    setLoading(true);
    setHasError(false);
    return api
      .getAcara()
      .then((data) => setAcaraList(data))
      .catch(() => setHasError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getAcara()
      .then((data) => {
        if (active) setAcaraList(data);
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
        ? acaraList
        : acaraList.filter((a) => a.kategori === kategori);
    return list.map((a) => localizeAcara(a, lang));
  }, [kategori, acaraList, lang]);

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="border-b border-line bg-soft py-10 md:py-12">
          <div className="page-shell">
            <PageBreadcrumb current={copy.nav.eventsEntertainment} />
            <div className="inline-flex items-center gap-2 rounded-full bg-sky px-3 py-1 text-xs font-bold text-brand">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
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
                  {copy.ui.showingResults(filtered.length, acaraList.length)}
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
                  onClick={loadAcara}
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
                {filtered.map((acara) => (
                  <GlowCard
                    key={acara.id}
                    as="article"
                    glowColor="lumi"
                    className="interactive-card group flex flex-col overflow-hidden rounded-2xl border border-line bg-card"
                  >
                    <div className="aspect-video w-full border-b border-line">
                      <PhotoSlot
                        src={acara.gambar_url}
                        alt={acara.judul}
                        label={copy.home.photoEvent}
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <span className="rounded-full bg-sky px-3 py-1 text-xs font-bold text-brand">
                          {formatCategoryName(acara.kategori, lang)}
                        </span>
                        <h2
                          className="mt-3 text-xl font-bold text-ink"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {acara.judul}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                          {acara.ringkasan}
                        </p>

                        <dl className="mt-4 space-y-1.5 text-xs font-semibold text-ink-muted">
                          <div className="flex items-center gap-2">
                            <Calendar
                              className="h-3.5 w-3.5 text-brand"
                              aria-hidden="true"
                            />
                            <span>{acara.jadwal}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock
                              className="h-3.5 w-3.5 text-brand"
                              aria-hidden="true"
                            />
                            <span>{acara.jam}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin
                              className="h-3.5 w-3.5 text-brand"
                              aria-hidden="true"
                            />
                            <span>{acara.lokasi}</span>
                          </div>
                        </dl>
                      </div>

                      <footer className="mt-5 border-t border-line-soft pt-4">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedModal({
                              badge: formatCategoryName(acara.kategori, lang),
                              title: acara.judul,
                              meta: `${acara.jadwal} · ${acara.jam}`,
                              description: acara.ringkasan,
                              highlights: [
                                `${t.locPrefix}: ${acara.lokasi}`,
                                `${t.timePrefix}: ${acara.jam}`,
                                t.noteHighlight,
                              ],
                              ctaLabel: t.ctaModal,
                              ctaHref: "/pesan",
                              imageUrl: acara.gambar_url,
                              photoLabel: copy.home.photoEvent,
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
