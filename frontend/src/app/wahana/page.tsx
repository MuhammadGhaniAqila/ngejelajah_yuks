"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RefreshCw, Ruler, Search, SlidersHorizontal } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { PhotoSlot } from "@/components/PhotoSlot";
import { RideDetailDialog } from "@/components/RideDetailDialog";
import { CrowdBadge, LampuBadge } from "@/components/StatusBadges";
import { GlowCard } from "@/components/ui/spotlight-card";
import { api } from "@/lib/api";
import {
  formatCrowdName,
  formatZoneName,
  getCopy,
  localizeWahana,
} from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import type { Wahana } from "@/lib/types";

const ZONA_OPTIONS = ["Semua", "Ekstrem", "Keluarga", "Air"] as const;
const CROWD_OPTIONS = ["Semua", "Sepi", "Sedang", "Padat"] as const;

type ZonaOption = (typeof ZONA_OPTIONS)[number];

function WahanaInner({
  initialQuery,
  initialZona,
}: {
  initialQuery: string;
  initialZona: ZonaOption;
}) {
  const lang = useLang();
  const copy = useMemo(() => getCopy(lang), [lang]);
  const t = copy.wahanaPage;

  const [wahanaList, setWahanaList] = useState<Wahana[]>([]);
  const [query, setQuery] = useState(initialQuery);
  const [zona, setZona] = useState<ZonaOption>(initialZona);
  const [crowd, setCrowd] = useState<(typeof CROWD_OPTIONS)[number]>("Semua");
  const [tinggiInput, setTinggiInput] = useState("");
  const [selectedWahana, setSelectedWahana] = useState<Wahana | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  function handleRefresh() {
    setLoading(true);
    setHasError(false);
    api
      .getWahana()
      .then((data) => setWahanaList(data))
      .catch(() => setHasError(true))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    let active = true;
    api
      .getWahana()
      .then((data) => {
        if (active) setWahanaList(data);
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

  const parsedHeight = useMemo(() => {
    const num = Number.parseInt(tinggiInput, 10);
    return Number.isFinite(num) && num > 0 ? num : null;
  }, [tinggiInput]);

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return wahanaList
      .filter((item) => {
        if (zona !== "Semua" && item.zona !== zona) return false;
        if (crowd !== "Semua" && item.crowd_meter !== crowd) return false;
        if (q && !item.nama_wahana.toLowerCase().includes(q)) return false;
        return true;
      })
      .map((item) => localizeWahana(item, lang));
  }, [wahanaList, zona, crowd, query, lang]);

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="border-b border-line bg-soft py-10 md:py-12">
          <div className="page-shell">
            <PageBreadcrumb current={copy.nav.mobileCatalog} />
            <h1
              className="text-3xl font-bold tracking-tight text-brand sm:text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t.title}
            </h1>
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-ink-muted sm:text-base">
              {t.sub}
            </p>
          </div>
        </section>

        <section className="page-shell py-10 md:py-14">
          <search>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="rounded-2xl border border-line bg-soft p-4 sm:p-5"
            >
              <div className="grid gap-4 md:grid-cols-12">
                <div className="md:col-span-5">
                  <label
                    htmlFor="cari-wahana"
                    className="block text-xs font-bold text-ink"
                  >
                    {t.searchLabel}
                  </label>
                  <div className="relative mt-1.5">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
                      aria-hidden="true"
                    />
                    <input
                      id="cari-wahana"
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="min-h-[44px] w-full rounded-xl border border-line-input bg-surface-input py-2 pr-3 pl-9 text-base text-ink placeholder:text-ink-muted sm:text-sm"
                    />
                  </div>
                </div>

                <div className="md:col-span-4">
                  <label
                    htmlFor="tinggi-pengunjung"
                    className="block text-xs font-bold text-ink"
                  >
                    {t.heightLabel}
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      id="tinggi-pengunjung"
                      type="text"
                      inputMode="numeric"
                      value={tinggiInput}
                      onChange={(e) =>
                        setTinggiInput(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder={t.heightPlaceholder}
                      className="min-h-[44px] w-full rounded-xl border border-line-input bg-surface-input px-3 py-2 text-base tabular-nums text-ink placeholder:text-ink-muted sm:text-sm"
                    />
                    <select
                      aria-label={t.presetAria}
                      value={tinggiInput}
                      onChange={(e) => setTinggiInput(e.target.value)}
                      className="min-h-[44px] rounded-xl border border-line-input bg-surface-input px-2.5 text-sm font-semibold text-ink sm:text-xs"
                    >
                      {t.presets.map((preset) => (
                        <option key={preset.label} value={preset.value}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="md:col-span-3">
                  <label
                    htmlFor="filter-crowd"
                    className="block text-xs font-bold text-ink"
                  >
                    {t.crowdLabel}
                  </label>
                  <select
                    id="filter-crowd"
                    value={crowd}
                    onChange={(e) =>
                      setCrowd(e.target.value as (typeof CROWD_OPTIONS)[number])
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-input bg-surface-input px-3 py-2 text-base font-medium text-ink sm:text-sm"
                  >
                    {CROWD_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {formatCrowdName(opt, lang)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-muted">
                    <SlidersHorizontal
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                    {t.zonePrefix}
                  </span>
                  {ZONA_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setZona(opt)}
                      aria-pressed={zona === opt}
                      className={`btn-press inline-flex min-h-[40px] items-center rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        zona === opt
                          ? "bg-brand-solid text-white"
                          : "border border-line bg-card text-ink-muted hover:border-line-brand hover:text-brand"
                      }`}
                    >
                      {formatZoneName(opt, lang)}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleRefresh}
                  className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line-brand bg-card px-4 py-1.5 text-xs font-bold text-brand hover:bg-brand-solid hover:border-brand-solid hover:text-white"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loading ? "motion-safe:animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  <span>{t.refreshBtn}</span>
                </button>
              </div>
            </form>
          </search>

          {!loading && !hasError ? (
            <p
              role="status"
              aria-live="polite"
              className="mt-5 text-xs font-semibold tabular-nums text-ink-muted"
            >
              {copy.ui.showingResults(filteredList.length, wahanaList.length)}
            </p>
          ) : null}

          {hasError ? (
            <div
              role="alert"
              className="badge-red mt-6 rounded-xl border p-4 text-sm font-semibold"
            >
              {t.loadErr}
            </div>
          ) : null}

          {loading ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-2xl border border-line bg-soft"
                />
              ))}
            </div>
          ) : filteredList.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-line bg-soft p-8 text-center">
              <p className="text-base font-bold text-ink">{t.emptyTitle}</p>
              <p className="mt-1 text-sm text-ink-muted">{t.emptySub}</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setZona("Semua");
                  setCrowd("Semua");
                  setTinggiInput("");
                }}
                className="btn-press mt-4 inline-flex min-h-[44px] items-center rounded-full bg-brand-solid px-5 py-2 text-sm font-bold text-white"
              >
                {t.resetBtn}
              </button>
            </div>
          ) : (
            <div className="stagger-grid mt-6 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {filteredList.map((item) => {
                const heightBlocked =
                  parsedHeight !== null &&
                  parsedHeight < item.tinggi_minimal_cm;

                return (
                  <GlowCard
                    key={item.id}
                    as="article"
                    glowColor={heightBlocked ? "red" : "lumi"}
                    className={`interactive-card group flex flex-col overflow-hidden rounded-2xl border bg-card ${
                      heightBlocked ? "border-[#FCA5A5]" : "border-line"
                    }`}
                  >
                    <div className="aspect-video w-full border-b border-line">
                      <PhotoSlot
                        src={item.gambar_url}
                        alt={item.nama_wahana}
                        label={item.nama_wahana}
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs font-bold text-brand">
                          <span>
                            {lang === "en"
                              ? `${formatZoneName(item.zona, lang)} Zone`
                              : `Zona ${item.zona}`}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums text-ink-muted">
                            <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                            Min. {item.tinggi_minimal_cm} cm
                          </span>
                        </div>
                        <h2 className="mt-1.5 text-lg font-bold text-ink">
                          {item.nama_wahana}
                        </h2>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                          {item.deskripsi}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <LampuBadge status={item.status_lampu} />
                          <CrowdBadge crowd={item.crowd_meter} />
                        </div>

                        {parsedHeight !== null ? (
                          <div
                            className={`mt-3 rounded-lg border px-3 py-2 text-xs font-semibold ${
                              heightBlocked ? "badge-red" : "badge-green"
                            }`}
                          >
                            {heightBlocked
                              ? t.heightBlocked(
                                  parsedHeight,
                                  item.tinggi_minimal_cm
                                )
                              : t.heightAllowed(parsedHeight)}
                          </div>
                        ) : null}
                      </div>

                      <footer className="mt-4 border-t border-line-soft pt-3">
                        <button
                          type="button"
                          onClick={() => setSelectedWahana(item)}
                          className="btn-press inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-brand-solid px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-solid-hover"
                        >
                          {t.ctaBtn}
                        </button>
                      </footer>
                    </div>
                  </GlowCard>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer />

      <RideDetailDialog
        wahana={selectedWahana}
        onClose={() => setSelectedWahana(null)}
        onQueueCreated={handleRefresh}
      />
    </div>
  );
}

function WahanaParamsBridge() {
  const searchParams = useSearchParams();
  const rawQuery = searchParams.get("q") || "";
  const rawZona = searchParams.get("zona") || "Semua";
  const initialZona: ZonaOption = ZONA_OPTIONS.includes(rawZona as ZonaOption)
    ? (rawZona as ZonaOption)
    : "Semua";

  return (
    <WahanaInner
      key={`${initialZona}-${rawQuery}`}
      initialQuery={rawQuery}
      initialZona={initialZona}
    />
  );
}

export default function WahanaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh flex-col bg-canvas text-ink">
          <Navbar />
          <main className="page-shell flex-1 py-10 md:py-14">
            <div className="h-44 animate-pulse rounded-2xl bg-soft" />
          </main>
          <Footer />
        </div>
      }
    >
      <WahanaParamsBridge />
    </Suspense>
  );
}
