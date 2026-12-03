"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Calendar,
  Clock,
  Compass,
  MapPin,
  Ruler,
  ShieldCheck,
  Ticket,
  UtensilsCrossed,
} from "lucide-react";
import { CopyPromoButton } from "@/components/CopyPromoButton";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PhotoSlot } from "@/components/PhotoSlot";
import {
  PortalDetailDialog,
  type PortalModalItem,
} from "@/components/PortalDetailDialog";
import { RideDetailDialog } from "@/components/RideDetailDialog";
import { CrowdBadge, LampuBadge } from "@/components/StatusBadges";
import { HeroCarousel } from "@/components/ui/hero-carousel";
import { api, formatRupiah } from "@/lib/api";
import {
  formatCategoryName,
  formatQuotaNumber,
  formatZoneName,
  getCopy,
  localizeAcara,
  localizeBlog,
  localizeFnb,
  localizePaket,
  localizePromo,
  localizeVenue,
  localizeWahana,
} from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import type {
  AcaraItem,
  BlogPost,
  FnbItem,
  KawasanInfo,
  PaketTiket,
  PromoItem,
  VenueItem,
  Wahana,
} from "@/lib/types";

const ZONA_TABS = ["Semua", "Ekstrem", "Keluarga", "Air"] as const;

export default function HomePage() {
  const lang = useLang();
  const copy = useMemo(() => getCopy(lang), [lang]);
  const t = copy.home;

  const [kawasan, setKawasan] = useState<KawasanInfo | null>(null);
  const [paketList, setPaketList] = useState<PaketTiket[]>([]);
  const [wahanaList, setWahanaList] = useState<Wahana[]>([]);
  const [promoList, setPromoList] = useState<PromoItem[]>([]);
  const [acaraList, setAcaraList] = useState<AcaraItem[]>([]);
  const [venueList, setVenueList] = useState<VenueItem[]>([]);
  const [fnbList, setFnbList] = useState<FnbItem[]>([]);
  const [blogList, setBlogList] = useState<BlogPost[]>([]);
  const [activeZona, setActiveZona] =
    useState<(typeof ZONA_TABS)[number]>("Semua");
  const [resortTab, setResortTab] = useState<"venue" | "fnb">("venue");
  const [selectedWahana, setSelectedWahana] = useState<Wahana | null>(null);
  const [selectedPortalItem, setSelectedPortalItem] =
    useState<PortalModalItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const fetchDashboard = useCallback(async () => {
    const bundle = await api.getPortalHome();
    return {
      kawasanData: bundle?.kawasan ?? null,
      paketData: Array.isArray(bundle?.paket_tiket) ? bundle.paket_tiket : [],
      wahanaData: Array.isArray(bundle?.wahana) ? bundle.wahana : [],
      promoData: Array.isArray(bundle?.promo) ? bundle.promo : [],
      acaraData: Array.isArray(bundle?.acara) ? bundle.acara : [],
      venueData: Array.isArray(bundle?.venue) ? bundle.venue : [],
      fnbData: Array.isArray(bundle?.kuliner) ? bundle.kuliner : [],
      blogData: Array.isArray(bundle?.blog) ? bundle.blog : [],
    };
  }, []);

  function handleRetry() {
    setLoading(true);
    setHasError(false);
    fetchDashboard()
      .then(
        ({
          kawasanData,
          paketData,
          wahanaData,
          promoData,
          acaraData,
          venueData,
          fnbData,
          blogData,
        }) => {
          setKawasan(kawasanData);
          setPaketList(paketData);
          setWahanaList(wahanaData);
          setPromoList(promoData);
          setAcaraList(acaraData);
          setVenueList(venueData);
          setFnbList(fnbData);
          setBlogList(blogData);
        }
      )
      .catch(() => {
        setHasError(true);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    let active = true;
    fetchDashboard()
      .then(
        ({
          kawasanData,
          paketData,
          wahanaData,
          promoData,
          acaraData,
          venueData,
          fnbData,
          blogData,
        }) => {
          if (!active) return;
          setKawasan(kawasanData);
          setPaketList(paketData);
          setWahanaList(wahanaData);
          setPromoList(promoData);
          setAcaraList(acaraData);
          setVenueList(venueData);
          setFnbList(fnbData);
          setBlogList(blogData);
        }
      )
      .catch(() => {
        if (!active) return;
        setHasError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchDashboard]);

  const localizedWahanaList = useMemo(
    () =>
      (Array.isArray(wahanaList) ? wahanaList : []).map((w) =>
        localizeWahana(w, lang)
      ),
    [wahanaList, lang]
  );

  const activeRidesCount = useMemo(
    () =>
      localizedWahanaList.filter((w) => w.status_lampu !== "Maintenance")
        .length,
    [localizedWahanaList]
  );

  const filteredWahana = useMemo(() => {
    if (activeZona === "Semua") return localizedWahanaList;
    return localizedWahanaList.filter((w) => w.zona === activeZona);
  }, [localizedWahanaList, activeZona]);

  const localizedPakets = useMemo(
    () => paketList.map((p) => localizePaket(p, lang)),
    [paketList, lang]
  );
  const localizedPromos = useMemo(
    () => promoList.map((p) => localizePromo(p, lang)),
    [promoList, lang]
  );
  const localizedAcara = useMemo(
    () => acaraList.map((a) => localizeAcara(a, lang)),
    [acaraList, lang]
  );
  const localizedVenues = useMemo(
    () => venueList.map((v) => localizeVenue(v, lang)),
    [venueList, lang]
  );
  const localizedFnb = useMemo(
    () => fnbList.map((f) => localizeFnb(f, lang)),
    [fnbList, lang]
  );
  const localizedBlogs = useMemo(
    () => blogList.map((b) => localizeBlog(b, lang)),
    [blogList, lang]
  );

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1">
        {/* Section 1: Editorial Filmstrip Hero Carousel */}
        <HeroCarousel
          rides={localizedWahanaList}
          onOpenDetail={setSelectedWahana}
          loading={loading}
          lang={lang}
        />

        {/* Section 2: Quick Utility Pills + Trip Planner Bar */}
        <section className="border-b border-line bg-canvas py-8 md:py-10">
          <div className="page-shell space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
              <div className="shadow-card flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky text-brand">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-ink-muted">
                    {t.opHoursLabel}
                  </p>
                  <p className="text-sm font-bold tabular-nums text-ink">
                    {kawasan
                      ? `${kawasan.jam_buka} - ${kawasan.jam_tutup} WIB`
                      : "09:00 - 18:00 WIB"}
                  </p>
                </div>
              </div>

              <div className="shadow-card flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky text-brand">
                  <Ticket className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-ink-muted">
                    {t.todayQuotaLabel}
                  </p>
                  <p className="text-sm font-bold tabular-nums text-ink">
                    {loading
                      ? t.loadingShort
                      : kawasan
                        ? `${formatQuotaNumber(kawasan.hari_ini.sisa_kuota, lang)} / ${formatQuotaNumber(kawasan.hari_ini.kuota_maksimal, lang)}`
                        : "3.750 / 5.000"}
                  </p>
                </div>
              </div>

              <div className="shadow-card flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky text-brand">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-ink-muted">
                    {t.readyRidesLabel}
                  </p>
                  <p className="text-sm font-bold tabular-nums text-ink">
                    {activeRidesCount} {t.ofRides} {localizedWahanaList.length}{" "}
                    {t.ridesWord}
                  </p>
                </div>
              </div>

              <Link
                href="/wahana"
                className="interactive-card btn-press flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-3 hover:bg-soft"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky text-brand">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-ink-muted">
                    {t.eligibilityLabel}
                  </p>
                  <p className="text-sm font-bold text-brand">
                    {t.heightFilterBtn}
                  </p>
                </div>
              </Link>
            </div>

            {/* Trip Planner style capsule bar */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line-sky bg-sky px-5 py-4 sm:flex-row sm:items-center sm:px-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand">
                  {t.plannerEyebrow}
                </p>
                <p className="mt-0.5 text-base font-bold text-ink sm:text-lg">
                  {t.plannerTitle}
                </p>
              </div>
              <Link
                href="/pesan"
                className="btn-press inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full bg-[#FFB800] px-6 py-2.5 text-sm font-bold text-[#0F2347] transition-colors hover:bg-[#F2AA00]"
              >
                {t.plannerCta}
              </Link>
            </div>
          </div>
        </section>

        {hasError ? (
          <div className="page-shell mt-8">
            <div
              role="alert"
              className="badge-red flex flex-col gap-3 rounded-xl border p-4 text-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="font-semibold">{t.loadErr}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="btn-press inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full bg-brand-solid px-4 py-2 text-xs font-bold text-white"
              >
                {t.retry}
              </button>
            </div>
          </div>
        ) : null}

        {/* Section 3: Beli Tiket Sekarang (2-Card Package Grid) */}
        <section
          id="paket"
          className="page-shell scroll-mt-24 py-14 md:py-20"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {t.pkgHeading}
              </h2>
              <p className="mt-1.5 max-w-[65ch] text-sm text-ink-muted sm:text-base">
                {t.pkgSub}
              </p>
            </div>
            <Link
              href="/pesan"
              className="text-sm font-bold text-brand hover:underline"
            >
              {t.pkgAllDates}
            </Link>
          </div>

          {loading ? (
            <div className="mt-7 grid gap-6 md:grid-cols-2">
              {[0, 1].map((idx) => (
                <div
                  key={idx}
                  className="h-56 animate-pulse rounded-2xl border border-line bg-soft"
                />
              ))}
            </div>
          ) : localizedPakets.length === 0 ? (
            <div className="mt-7 rounded-2xl border border-line bg-soft p-6 text-sm text-ink-muted">
              {t.pkgEmpty}
            </div>
          ) : (
            <div className="stagger-grid mt-9 grid gap-7 md:grid-cols-2 lg:gap-8">
              {localizedPakets.map((paket) => (
                <article
                  key={paket.id}
                  className={`interactive-card flex flex-col justify-between rounded-2xl border p-6 lg:p-8 ${
                    paket.is_bundle
                      ? "border-line-brand bg-soft"
                      : "border-line bg-card"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          paket.is_bundle
                            ? "bg-[#FFB800] text-[#0F2347]"
                            : "bg-sky text-brand"
                        }`}
                      >
                        {paket.is_bundle ? t.badgePriority : t.badgeRegular}
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-ink-muted">
                        {t.maxQueuePrefix} {paket.jatah_antrean_aktif}{" "}
                        {t.maxQueueSuffix}
                      </span>
                    </div>

                    <h3
                      className="mt-4 text-xl font-bold text-ink sm:text-2xl"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {paket.nama_paket}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {paket.deskripsi}
                    </p>
                  </div>

                  <div className="ticket-divider mt-6 flex flex-wrap items-center justify-between gap-4 pt-5">
                    <div>
                      <p className="text-xs font-medium text-ink-muted">
                        {t.pricePerVisitor}
                      </p>
                      <p className="text-2xl font-bold tabular-nums text-brand">
                        {formatRupiah(paket.harga)}
                      </p>
                    </div>
                    <Link
                      href={`/pesan?paket=${paket.id}`}
                      className={`btn-press inline-flex min-h-[44px] items-center justify-center rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
                        paket.is_bundle
                          ? "bg-brand-solid text-white hover:bg-brand-solid-hover"
                          : "border border-line-brand bg-card text-brand hover:bg-brand-solid hover:border-brand-solid hover:text-white"
                      }`}
                    >
                      {t.buyTicket}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Section 3B: Promo Spesial + Lihat Semua Promo */}
        <section
          id="promo"
          className="scroll-mt-24 border-t border-line bg-canvas py-14 md:py-20"
        >
          <div className="page-shell">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {t.promoHeading}
                </h2>
                <p className="mt-1.5 text-sm text-ink-muted">{t.promoSub}</p>
              </div>
              <Link
                href="/promo"
                className="btn-press inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-line-brand bg-card px-5 py-2 text-sm font-bold text-brand transition-colors hover:bg-brand-solid hover:border-brand-solid hover:text-white"
              >
                {t.seeAllPromo}
              </Link>
            </div>

            <div className="stagger-grid mt-9 grid gap-7 md:grid-cols-3 lg:gap-8">
              {loading && localizedPromos.length === 0
                ? [0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-72 animate-pulse rounded-2xl border border-line bg-soft"
                    />
                  ))
                : localizedPromos.slice(0, 3).map((promo) => (
                    <article
                      key={promo.id}
                      className="interactive-card group flex flex-col overflow-hidden rounded-2xl border border-line bg-card"
                    >
                      <div className="aspect-[16/9] w-full border-b border-line">
                        <PhotoSlot
                          src={promo.gambar_url}
                          alt={promo.judul}
                          label={t.photoPromo}
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="rounded-full bg-[#FFB800] px-3 py-1 text-xs font-bold text-[#0F2347]">
                              {promo.diskon_badge}
                            </span>
                            <span className="text-xs font-semibold text-ink-muted">
                              {promo.periode}
                            </span>
                          </div>
                          <h3
                            className="mt-3 text-lg font-bold text-ink"
                            style={{ fontFamily: "var(--font-display)" }}
                          >
                            {promo.judul}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                            {promo.ringkasan}
                          </p>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-3">
                          <CopyPromoButton code={promo.kode_promo} />
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedPortalItem({
                                badge: formatCategoryName(promo.kategori, lang),
                                title: promo.judul,
                                meta: `${promo.diskon_badge} · ${promo.periode}`,
                                description: promo.ringkasan,
                                highlights: [
                                  `${t.promoCodePrefix}: ${promo.kode_promo}`,
                                  `${t.promoTermsPrefix}: ${promo.ketentuan}`,
                                ],
                                ctaLabel: t.usePromoCta,
                                ctaHref: "/pesan",
                                imageUrl: promo.gambar_url,
                                photoLabel: t.photoPromo,
                              })
                            }
                            className="btn-press inline-flex min-h-[40px] items-center rounded-full px-3 py-1 text-xs font-bold text-brand hover:bg-sky"
                          >
                            {t.detailArrow}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
            </div>
          </div>
        </section>

        {/* Section 4: Jelajah Wahana & Kepadatan Live */}
        <section className="border-y border-line bg-soft py-14 md:py-20">
          <div className="page-shell">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {t.ridesHeading}
                </h2>
                <p className="mt-1.5 text-sm text-ink-muted">{t.ridesSub}</p>
              </div>
              <Link
                href="/wahana"
                className="btn-press inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-line-brand bg-card px-5 py-2 text-sm font-bold text-brand transition-colors hover:bg-brand-solid hover:border-brand-solid hover:text-white"
              >
                {t.openHeightFilter}
              </Link>
            </div>

            <div
              role="tablist"
              aria-label={t.zoneFilterAria}
              className="mt-6 flex flex-wrap gap-2"
            >
              {ZONA_TABS.map((zona) => {
                const selected = activeZona === zona;
                return (
                  <button
                    key={zona}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveZona(zona)}
                    className={`btn-press inline-flex min-h-[44px] shrink-0 items-center rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                      selected
                        ? "bg-brand-solid text-white"
                        : "border border-line bg-card text-ink-muted hover:border-line-brand hover:text-brand"
                    }`}
                  >
                    {formatZoneName(zona, lang)}
                  </button>
                );
              })}
            </div>

            {loading ? (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="h-72 animate-pulse rounded-2xl border border-line bg-card"
                  />
                ))}
              </div>
            ) : filteredWahana.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-line bg-card p-8 text-center text-sm text-ink-muted">
                {t.noRidesInZone}
              </div>
            ) : (
              <div className="stagger-grid mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {filteredWahana.map((wahana) => (
                  <article
                    key={wahana.id}
                    className="interactive-card group flex flex-col overflow-hidden rounded-2xl border border-line bg-card"
                  >
                    <div className="aspect-video w-full border-b border-line">
                      <PhotoSlot
                        src={wahana.gambar_url}
                        alt={wahana.nama_wahana}
                        label={wahana.nama_wahana}
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs font-bold text-brand">
                          <span>
                            {lang === "en"
                              ? `${formatZoneName(wahana.zona, lang)} Zone`
                              : `Zona ${wahana.zona}`}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums text-ink-muted">
                            <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                            Min. {wahana.tinggi_minimal_cm} cm
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-lg font-bold text-ink">
                          {wahana.nama_wahana}
                        </h3>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <LampuBadge status={wahana.status_lampu} />
                          <CrowdBadge crowd={wahana.crowd_meter} />
                        </div>
                      </div>

                      <footer className="mt-4 border-t border-line-soft pt-3">
                        <button
                          type="button"
                          onClick={() => setSelectedWahana(wahana)}
                          className="btn-press inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-line-brand bg-card px-4 py-2 text-sm font-bold text-brand transition-colors hover:bg-brand-solid hover:border-brand-solid hover:text-white"
                        >
                          {t.checkDetailQueue}
                        </button>
                      </footer>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Section 4B: Acara & Pertunjukan Kawasan */}
        <section
          id="acara"
          className="page-shell scroll-mt-24 py-14 md:py-20"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {t.eventsHeading}
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">{t.eventsSub}</p>
            </div>
            <Link
              href="/acara"
              className="btn-press inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-line-brand bg-card px-5 py-2 text-sm font-bold text-brand transition-colors hover:bg-brand-solid hover:border-brand-solid hover:text-white"
            >
              {t.seeAllEvents}
            </Link>
          </div>

          <div className="stagger-grid mt-9 grid gap-7 md:grid-cols-3 lg:gap-8">
            {loading && localizedAcara.length === 0
              ? [0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-72 animate-pulse rounded-2xl border border-line bg-soft"
                  />
                ))
              : localizedAcara.slice(0, 3).map((acara) => (
                  <article
                    key={acara.id}
                    className="interactive-card group flex flex-col overflow-hidden rounded-2xl border border-line bg-card"
                  >
                    <div className="aspect-video w-full border-b border-line">
                      <PhotoSlot
                        src={acara.gambar_url}
                        alt={acara.judul}
                        label={t.photoEvent}
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <span className="rounded-full bg-sky px-3 py-1 text-xs font-bold text-brand">
                          {formatCategoryName(acara.kategori, lang)}
                        </span>
                        <h3
                          className="mt-3 text-lg font-bold text-ink"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {acara.judul}
                        </h3>
                        <div className="mt-2 space-y-1 text-xs font-semibold text-ink-muted">
                          <p className="flex items-center gap-1.5">
                            <Calendar
                              className="h-3.5 w-3.5 text-brand"
                              aria-hidden="true"
                            />
                            <span>
                              {acara.jadwal} · {acara.jam}
                            </span>
                          </p>
                          <p className="flex items-center gap-1.5">
                            <MapPin
                              className="h-3.5 w-3.5 text-brand"
                              aria-hidden="true"
                            />
                            <span>{acara.lokasi}</span>
                          </p>
                        </div>
                      </div>

                      <footer className="mt-4 border-t border-line-soft pt-3">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedPortalItem({
                              badge: formatCategoryName(acara.kategori, lang),
                              title: acara.judul,
                              meta: `${acara.jadwal} · ${acara.jam}`,
                              description: acara.ringkasan,
                              highlights: [
                                `${t.locationPrefix}: ${acara.lokasi}`,
                                `${t.showtimePrefix}: ${acara.jam}`,
                              ],
                              ctaLabel: t.seeAllEvents,
                              ctaHref: "/acara",
                              imageUrl: acara.gambar_url,
                              photoLabel: t.photoEvent,
                            })
                          }
                          className="btn-press inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-line-brand bg-card px-4 py-2 text-sm font-bold text-brand hover:bg-brand-solid hover:border-brand-solid hover:text-white"
                        >
                          {t.eventDetailBtn}
                        </button>
                      </footer>
                    </div>
                  </article>
                ))}
          </div>
        </section>

        {/* Section 4C: Resort & Hotel [Lihat Semua Venue] [Food & Beverages] */}
        <section
          id="resort"
          className="scroll-mt-24 border-y border-line bg-soft py-14 md:py-20"
        >
          <div className="page-shell">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <h2
                  className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {t.resortHeading}
                </h2>
                <p className="mt-1.5 text-sm text-ink-muted">{t.resortSub}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/venue"
                  className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-full bg-brand-solid px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-solid-hover"
                >
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                  <span>{t.seeAllVenues}</span>
                </Link>
                <Link
                  href="/kuliner"
                  className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line-brand bg-card px-5 py-2 text-sm font-bold text-brand transition-colors hover:bg-brand-solid hover:border-brand-solid hover:text-white"
                >
                  <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
                  <span>{t.fnbBtn}</span>
                </Link>
              </div>
            </div>

            <div
              role="tablist"
              aria-label={t.resortTablistAria}
              className="mt-6 flex flex-wrap gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={resortTab === "venue"}
                onClick={() => setResortTab("venue")}
                className={`btn-press inline-flex min-h-[44px] items-center rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  resortTab === "venue"
                    ? "bg-brand-solid text-white"
                    : "border border-line bg-card text-ink-muted hover:border-line-brand hover:text-brand"
                }`}
              >
                {t.tabVenue}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={resortTab === "fnb"}
                onClick={() => setResortTab("fnb")}
                className={`btn-press inline-flex min-h-[44px] items-center rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  resortTab === "fnb"
                    ? "bg-brand-solid text-white"
                    : "border border-line bg-card text-ink-muted hover:border-line-brand hover:text-brand"
                }`}
              >
                {t.tabFnb}
              </button>
            </div>

            {resortTab === "venue" ? (
              <div className="stagger-grid mt-8 grid gap-7 md:grid-cols-3 lg:gap-8">
                {loading && localizedVenues.length === 0
                  ? [0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="h-72 animate-pulse rounded-2xl border border-line bg-card"
                      />
                    ))
                  : localizedVenues.slice(0, 3).map((venue) => (
                      <article
                        key={venue.id}
                        className="interactive-card group flex flex-col overflow-hidden rounded-2xl border border-line bg-card"
                      >
                        <div className="aspect-video w-full border-b border-line">
                          <PhotoSlot
                            src={venue.gambar_url}
                            alt={venue.nama}
                            label={t.photoVenue}
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="rounded-full bg-sky px-2.5 py-1 text-xs font-bold text-brand">
                                {formatCategoryName(venue.kategori, lang)}
                              </span>
                              <span className="text-xs font-bold tabular-nums text-brand">
                                {venue.harga_mulai}
                              </span>
                            </div>
                            <h3
                              className="mt-2.5 text-lg font-bold text-ink"
                              style={{ fontFamily: "var(--font-display)" }}
                            >
                              {venue.nama}
                            </h3>
                            <p className="mt-1 text-xs font-semibold text-ink-muted">
                              {venue.area}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedPortalItem({
                                badge: formatCategoryName(venue.kategori, lang),
                                title: venue.nama,
                                meta: venue.area,
                                description: venue.ringkasan,
                                highlights: [
                                  `${t.tariffPrefix}: ${venue.harga_mulai}`,
                                  `${t.facilitiesPrefix}: ${venue.fasilitas}`,
                                ],
                                ctaLabel: t.openVenuePage,
                                ctaHref: "/venue",
                                imageUrl: venue.gambar_url,
                                photoLabel: t.photoVenue,
                              })
                            }
                            className="btn-press mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-line-brand bg-card px-4 py-2 text-sm font-bold text-brand hover:bg-brand-solid hover:border-brand-solid hover:text-white"
                          >
                            {t.venueDetailBtn}
                          </button>
                        </div>
                      </article>
                    ))}
              </div>
            ) : (
              <div className="stagger-grid mt-8 grid gap-7 md:grid-cols-3 lg:gap-8">
                {loading && localizedFnb.length === 0
                  ? [0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="h-72 animate-pulse rounded-2xl border border-line bg-card"
                      />
                    ))
                  : localizedFnb.slice(0, 3).map((fnb) => (
                      <article
                        key={fnb.id}
                        className="interactive-card group flex flex-col overflow-hidden rounded-2xl border border-line bg-card"
                      >
                        <div className="aspect-video w-full border-b border-line">
                          <PhotoSlot
                            src={fnb.gambar_url}
                            alt={fnb.nama}
                            label={t.photoFnb}
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="rounded-full bg-sky px-2.5 py-1 text-xs font-bold text-brand">
                                {formatCategoryName(fnb.kategori, lang)}
                              </span>
                              <span className="text-xs font-bold tabular-nums text-ink-muted">
                                {fnb.jam_buka}
                              </span>
                            </div>
                            <h3
                              className="mt-2.5 text-lg font-bold text-ink"
                              style={{ fontFamily: "var(--font-display)" }}
                            >
                              {fnb.nama}
                            </h3>
                            <p className="mt-1 text-xs font-semibold text-ink-muted">
                              {fnb.area} · {fnb.kisaran_harga}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedPortalItem({
                                badge: formatCategoryName(fnb.kategori, lang),
                                title: fnb.nama,
                                meta: `${fnb.area} · ${fnb.jam_buka}`,
                                description: `${t.signaturePrefix}: ${fnb.menu_andalan}`,
                                highlights: [
                                  `${t.priceRangePrefix}: ${fnb.kisaran_harga}`,
                                  `${t.hoursPrefix}: ${fnb.jam_buka}`,
                                ],
                                ctaLabel: t.openFnbPage,
                                ctaHref: "/kuliner",
                                imageUrl: fnb.gambar_url,
                                photoLabel: t.photoFnb,
                              })
                            }
                            className="btn-press mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-line-brand bg-card px-4 py-2 text-sm font-bold text-brand hover:bg-brand-solid hover:border-brand-solid hover:text-white"
                          >
                            {t.fnbDetailBtn}
                          </button>
                        </div>
                      </article>
                    ))}
              </div>
            )}
          </div>
        </section>

        {/* Section 4D: Blog & Panduan Wisata */}
        <section
          id="blog"
          className="page-shell scroll-mt-24 py-14 md:py-20"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {t.blogHeading}
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">{t.blogSub}</p>
            </div>
            <Link
              href="/blog"
              className="btn-press inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-line-brand bg-card px-5 py-2 text-sm font-bold text-brand transition-colors hover:bg-brand-solid hover:border-brand-solid hover:text-white"
            >
              {t.seeAllArticles}
            </Link>
          </div>

          <div className="stagger-grid mt-9 grid gap-7 md:grid-cols-3 lg:gap-8">
            {loading && localizedBlogs.length === 0
              ? [0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-72 animate-pulse rounded-2xl border border-line bg-soft"
                  />
                ))
              : localizedBlogs.slice(0, 3).map((post) => (
                  <article
                    key={post.id}
                    className="interactive-card group flex flex-col overflow-hidden rounded-2xl border border-line bg-card"
                  >
                    <div className="aspect-video w-full border-b border-line">
                      <PhotoSlot
                        src={post.gambar_url}
                        alt={post.judul}
                        label={t.photoArticle}
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-ink-muted">
                          <span className="rounded-full bg-sky px-2.5 py-1 font-bold text-brand">
                            {formatCategoryName(post.kategori, lang)}
                          </span>
                          <span>{post.waktu_baca}</span>
                        </div>
                        <h3
                          className="mt-3 text-lg font-bold leading-snug text-ink"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {post.judul}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                          {post.ringkasan}
                        </p>
                      </div>

                      <footer className="mt-4 flex items-center justify-between border-t border-line-soft pt-3">
                        <span className="text-xs font-medium text-ink-muted">
                          {post.tanggal}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedPortalItem({
                              badge: formatCategoryName(post.kategori, lang),
                              title: post.judul,
                              meta: `${post.tanggal} · ${post.waktu_baca}`,
                              description: post.ringkasan,
                              paragraphs: post.isi,
                              ctaLabel: t.readOnBlog,
                              ctaHref: "/blog",
                              imageUrl: post.gambar_url,
                              photoLabel: t.photoArticle,
                            })
                          }
                          className="btn-press inline-flex min-h-[40px] items-center rounded-full px-3 py-1 text-xs font-bold text-brand hover:bg-sky"
                        >
                          {t.readArticle}
                        </button>
                      </footer>
                    </div>
                  </article>
                ))}
          </div>
        </section>

        {/* Section 5: Editorial Numbered Guide (Clean 3-Step Flow) */}
        <section className="border-t border-line bg-soft py-14 md:py-20">
          <div className="page-shell">
            <div className="max-w-[65ch]">
              <h2
                className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {t.guideTitle}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {t.guideSub}
              </p>
            </div>

            <ol className="mt-10 grid gap-10 md:grid-cols-3 lg:gap-14">
              <li className="border-l-4 border-line-brand pl-5">
                <span className="text-2xl font-extrabold tabular-nums text-brand">
                  01
                </span>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-ink-muted">
                  {t.step1Tag}
                </p>
                <h3 className="mt-1 text-lg font-bold text-ink">
                  {t.step1Title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {t.step1Desc}
                </p>
              </li>

              <li className="border-l-4 border-line-brand pl-5">
                <span className="text-2xl font-extrabold tabular-nums text-brand">
                  02
                </span>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-ink-muted">
                  {t.step2Tag}
                </p>
                <h3 className="mt-1 text-lg font-bold text-ink">
                  {t.step2Title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {t.step2Desc}
                </p>
              </li>

              <li className="border-l-4 border-[#FFB800] pl-5">
                <span className="text-2xl font-extrabold tabular-nums text-brand">
                  03
                </span>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-ink-muted">
                  {t.step3Tag}
                </p>
                <h3 className="mt-1 text-lg font-bold text-ink">
                  {t.step3Title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {t.step3Desc}
                </p>
              </li>
            </ol>
          </div>
        </section>
      </main>

      <Footer />

      <RideDetailDialog
        wahana={selectedWahana}
        onClose={() => setSelectedWahana(null)}
        onQueueCreated={() => {
          handleRetry();
        }}
      />

      <PortalDetailDialog
        item={selectedPortalItem}
        onClose={() => setSelectedPortalItem(null)}
      />
    </div>
  );
}
