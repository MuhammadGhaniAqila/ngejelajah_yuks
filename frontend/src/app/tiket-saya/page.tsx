"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Loader2, RefreshCw, Ticket } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { GlowCard } from "@/components/ui/spotlight-card";
import { api, ApiError, formatRupiah, useAuthToken } from "@/lib/api";
import {
  formatStatusLabel,
  getCopy,
  localizePaket,
  localizeWahana,
} from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import type { AntreanVirtual, ReservasiTiket } from "@/lib/types";

export default function TiketSayaPage() {
  const token = useAuthToken();
  const hasToken = Boolean(token);
  const lang = useLang();
  const copy = useMemo(() => getCopy(lang), [lang]);
  const t = copy.tiketPage;
  const ui = copy.ui;

  const [tiketList, setTiketList] = useState<ReservasiTiket[]>([]);
  const [antreanList, setAntreanList] = useState<AntreanVirtual[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorState, setErrorState] = useState<{
    api?: string;
    fallbackKey?: "sessionExpiredErr" | "loadErr" | "cancelErr";
  } | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const errorMsg =
    errorState?.api ??
    (errorState?.fallbackKey ? t[errorState.fallbackKey] : null);

  const handleRefresh = useCallback(() => {
    if (!token) return;
    setLoading(true);
    setErrorState(null);
    Promise.all([api.getReservasiSaya(), api.getAntreanSaya()])
      .then(([tiketRes, antreanRes]) => {
        setTiketList(tiketRes);
        setAntreanList(antreanRes);
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) {
          setErrorState({ fallbackKey: "sessionExpiredErr" });
        } else {
          setErrorState({ fallbackKey: "loadErr" });
        }
      })
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    Promise.all([api.getReservasiSaya(), api.getAntreanSaya()])
      .then(([tiketRes, antreanRes]) => {
        if (!active) return;
        setTiketList(tiketRes);
        setAntreanList(antreanRes);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          setErrorState({ fallbackKey: "sessionExpiredErr" });
        } else {
          setErrorState({ fallbackKey: "loadErr" });
        }
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function handleBatalkanAntrean(id: number) {
    setBusyId(id);
    setErrorState(null);
    try {
      await api.batalkanAntrean(id);
      setConfirmCancelId(null);
      handleRefresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorState({ api: err.message });
      } else {
        setErrorState({ fallbackKey: "cancelErr" });
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="border-b border-line bg-soft py-10 md:py-12">
          <div className="page-shell flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <PageBreadcrumb current={copy.nav.myTicketsQueues} />
              <h1
                className="text-3xl font-bold tracking-tight text-brand sm:text-4xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {t.title}
              </h1>
              <p className="mt-2 max-w-[65ch] text-sm text-ink-muted">
                {t.sub}
              </p>
            </div>
            {hasToken ? (
              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                className="btn-press inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-brand-solid px-5 py-2 text-sm font-bold text-white hover:bg-brand-solid-hover disabled:opacity-65"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? "motion-safe:animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span>{t.refreshBtn}</span>
              </button>
            ) : null}
          </div>
        </section>

        <section className="page-shell py-10 md:py-14">
          {!hasToken ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-line bg-soft p-8 text-center">
              <Ticket
                className="mx-auto h-8 w-8 text-brand"
                aria-hidden="true"
              />
              <h2
                className="mt-3 text-2xl font-bold text-ink"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {t.needLoginTitle}
              </h2>
              <p className="mt-2 text-sm text-ink-muted">{t.needLoginSub}</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href="/masuk"
                  className="btn-press inline-flex min-h-[44px] items-center rounded-full bg-brand-solid px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-solid-hover"
                >
                  {t.loginBtn}
                </Link>
                <Link
                  href="/pesan"
                  className="btn-press inline-flex min-h-[44px] items-center rounded-full border border-line-brand bg-card px-5 py-2.5 text-sm font-bold text-brand hover:bg-brand-solid hover:border-brand-solid hover:text-white"
                >
                  {t.seePackagesBtn}
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-10">
              {errorMsg ? (
                <div
                  role="alert"
                  className="badge-red rounded-xl border p-4 text-sm font-semibold"
                >
                  {errorMsg}
                </div>
              ) : null}

              <div>
                <h2
                  className="text-2xl font-bold text-ink"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {t.ticketsHeading}
                </h2>

                {loading ? (
                  <div className="mt-4 grid gap-5 md:grid-cols-2">
                    {[0, 1].map((i) => (
                      <div
                        key={i}
                        className="h-64 animate-pulse rounded-2xl bg-soft"
                      />
                    ))}
                  </div>
                ) : tiketList.length === 0 ? (
                  <div className="mt-4 rounded-2xl border border-line bg-soft p-6 text-sm text-ink-muted">
                    {t.emptyTicketsBefore}{" "}
                    <Link
                      href="/pesan"
                      className="font-bold text-brand underline"
                    >
                      {t.emptyTicketsLink}
                    </Link>
                    .
                  </div>
                ) : (
                  <div className="stagger-grid mt-6 grid gap-7 md:grid-cols-2 lg:gap-8">
                    {tiketList.map((tiket) => {
                      const active =
                        tiket.status_kunjungan === "Aktif di Kawasan";
                      const localizedPkg = tiket.paket
                        ? localizePaket(tiket.paket, lang)
                        : null;
                      return (
                        <GlowCard
                          key={tiket.id}
                          as="article"
                          glowColor="lumi"
                          className="shadow-card overflow-hidden rounded-2xl border border-line bg-card text-ink"
                        >
                          <div className="p-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold tracking-wider text-brand">
                                {tiket.kode_booking}
                              </span>
                              <span
                                className={`rounded-full border px-3 py-1 text-xs font-bold ${
                                  active ? "badge-green" : "badge-amber"
                                }`}
                              >
                                {formatStatusLabel(tiket.status_kunjungan, lang)}
                              </span>
                            </div>
                            <h3
                              className="mt-2 text-2xl font-bold text-ink"
                              style={{ fontFamily: "var(--font-display)" }}
                            >
                              {localizedPkg?.nama_paket || "Tiket Kawasan"}
                            </h3>
                            <p className="mt-1 text-xs text-ink-muted">
                              {t.visitMeta} {tiket.tanggal_kunjungan} ·{" "}
                              {tiket.jumlah_tiket} {t.peopleUnit} ·{" "}
                              {formatRupiah(tiket.total_harga)}
                            </p>
                          </div>

                          <div className="ticket-divider flex flex-col items-center gap-4 bg-soft p-5 sm:flex-row">
                            <div className="shrink-0 rounded-xl border border-line bg-white p-2.5">
                              <QRCodeSVG
                                value={tiket.qr_token}
                                size={116}
                                level="M"
                                title={`QR ${tiket.kode_booking}`}
                              />
                            </div>
                            <div className="min-w-0 text-center sm:text-left">
                              <p className="text-xs font-semibold text-ink-muted">
                                {t.gateToken}
                              </p>
                              <p className="wrap-anywhere mt-1 text-sm font-bold tabular-nums text-brand">
                                {tiket.qr_token}
                              </p>
                              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                                {active ? t.activeHint : t.inactiveHint}
                              </p>
                            </div>
                          </div>
                        </GlowCard>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2
                    className="text-2xl font-bold text-ink"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {t.queuesHeading}
                  </h2>
                  <Link
                    href="/wahana"
                    className="btn-press inline-flex min-h-[44px] items-center rounded-full border border-line-brand bg-card px-5 py-2 text-sm font-bold text-brand hover:bg-brand-solid hover:border-brand-solid hover:text-white"
                  >
                    {t.findMoreRides}
                  </Link>
                </div>

                {loading ? (
                  <div className="mt-4 h-40 animate-pulse rounded-2xl bg-soft" />
                ) : antreanList.length === 0 ? (
                  <div className="mt-4 rounded-2xl border border-line bg-soft p-6 text-sm text-ink-muted">
                    {t.emptyQueuesBefore}{" "}
                    <Link
                      href="/wahana"
                      className="font-bold text-brand underline"
                    >
                      {t.emptyQueuesLink}
                    </Link>{" "}
                    {t.emptyQueuesAfter}
                  </div>
                ) : (
                  <div className="stagger-grid mt-6 grid gap-6 md:grid-cols-2 lg:gap-8">
                    {antreanList.map((antrean) => {
                      const isCalled = antrean.status_antrean === "Dipanggil";
                      const isWaiting = antrean.status_antrean === "Menunggu";
                      const isConfirming = confirmCancelId === antrean.id;
                      const isBusy = busyId === antrean.id;
                      const rideInfo = antrean.wahana
                        ? localizeWahana(antrean.wahana, lang)
                        : null;

                      return (
                        <GlowCard
                          key={antrean.id}
                          as="article"
                          glowColor="lumi"
                          className={`shadow-card overflow-hidden rounded-2xl border p-5 ${
                            isCalled
                              ? "border-line-brand bg-sky"
                              : "border-line bg-card"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="text-2xl font-bold tabular-nums text-brand">
                                {antrean.nomor_antrean}
                              </span>
                              <h3 className="mt-1 text-lg font-bold text-ink">
                                {rideInfo?.nama_wahana || "Wahana Jelajahin"}
                              </h3>
                              <p className="mt-1 text-xs text-ink-muted">
                                {t.batchPrefix} {antrean.nomor_kloter} ·{" "}
                                {t.estWaitPrefix}{" "}
                                {antrean.estimasi_tunggu_menit} {t.minUnit}
                              </p>
                            </div>
                            <span
                              className={`rounded-full border px-3 py-1 text-xs font-bold ${
                                isCalled
                                  ? "border-brand-solid bg-brand-solid text-white"
                                  : isWaiting
                                    ? "badge-amber"
                                    : antrean.status_antrean === "Selesai"
                                      ? "badge-green"
                                      : "badge-slate"
                              }`}
                            >
                              {isCalled
                                ? t.calledBadge
                                : formatStatusLabel(
                                    antrean.status_antrean,
                                    lang
                                  )}
                            </span>
                          </div>

                          {isWaiting ? (
                            <div className="mt-4 border-t border-line-soft pt-3">
                              {isConfirming ? (
                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-soft px-3.5 py-2.5">
                                  <span className="text-xs font-bold text-ink">
                                    {ui.confirmCancelPrompt}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        handleBatalkanAntrean(antrean.id)
                                      }
                                      className="btn-press inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#DC2626] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#B91C1C] disabled:opacity-60"
                                    >
                                      {isBusy ? (
                                        <Loader2
                                          className="h-3.5 w-3.5 motion-safe:animate-spin"
                                          aria-hidden="true"
                                        />
                                      ) : null}
                                      <span>
                                        {isBusy
                                          ? t.cancelling
                                          : ui.confirmCancelYes}
                                      </span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => setConfirmCancelId(null)}
                                      className="btn-press inline-flex min-h-[38px] items-center rounded-full border border-line-input bg-card px-3.5 py-1.5 text-xs font-semibold text-ink hover:bg-soft"
                                    >
                                      {ui.confirmCancelNo}
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    setConfirmCancelId(antrean.id)
                                  }
                                  className="btn-press badge-red inline-flex min-h-[44px] items-center rounded-full border px-4 py-2 text-xs font-bold hover:opacity-85"
                                >
                                  {t.cancelBtn}
                                </button>
                              )}
                            </div>
                          ) : null}
                        </GlowCard>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
