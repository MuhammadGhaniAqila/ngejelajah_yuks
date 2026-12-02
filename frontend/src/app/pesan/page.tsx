"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { Check, Loader2, Minus, Plus, ShieldCheck } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import {
  api,
  ApiError,
  formatRupiah,
  useAuthToken,
  useAuthUser,
} from "@/lib/api";
import {
  formatLocaleDate,
  formatQuotaNumber,
  formatStatusLabel,
  getCopy,
  localizePaket,
} from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import type {
  KawasanInfo,
  PaketTiket,
  ReservasiTiket,
} from "@/lib/types";

function PesanContent() {
  const searchParams = useSearchParams();
  const initialPaketId = Number(searchParams.get("paket") || "0");
  const lang = useLang();
  const copy = useMemo(() => getCopy(lang), [lang]);
  const t = copy.pesanPage;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [kawasan, setKawasan] = useState<KawasanInfo | null>(null);
  const [paketList, setPaketList] = useState<PaketTiket[]>([]);
  const user = useAuthUser();
  const hasToken = Boolean(useAuthToken());

  const [selectedTanggal, setSelectedTanggal] = useState<string>("");
  const [selectedPaketId, setSelectedPaketId] = useState<number>(0);
  const [jumlahTiket, setJumlahTiket] = useState<number>(1);
  const [metodeBayar, setMetodeBayar] = useState<string>("QRIS Instan");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState<{
    api?: string;
    fallbackKey?: "loadErr" | "needLoginErr" | "txErr";
  } | null>(null);
  const [issuedTicket, setIssuedTicket] = useState<ReservasiTiket | null>(null);
  const errorAlertRef = useRef<HTMLDivElement>(null);

  const errorMsg =
    errorState?.api ??
    (errorState?.fallbackKey ? t[errorState.fallbackKey] : null);

  useEffect(() => {
    let active = true;
    Promise.all([api.getKawasanInfo(), api.getPaketTiket()])
      .then(([kawasanRes, paketRes]) => {
        if (!active) return;
        setKawasan(kawasanRes);
        setPaketList(paketRes);

        const openDay =
          kawasanRes.kalender_kuota.find(
            (d) => d.status_kawasan === "Buka" && d.sisa_kuota > 0
          ) || kawasanRes.kalender_kuota[0];
        if (openDay) setSelectedTanggal(openDay.tanggal);

        if (initialPaketId && paketRes.some((p) => p.id === initialPaketId)) {
          setSelectedPaketId(initialPaketId);
        } else if (paketRes[0]) {
          setSelectedPaketId(paketRes[0].id);
        }
      })
      .catch(() => {
        if (active) {
          setErrorState({ fallbackKey: "loadErr" });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialPaketId]);

  const localizedPakets = useMemo(
    () => paketList.map((p) => localizePaket(p, lang)),
    [paketList, lang]
  );

  const selectedPaket = useMemo(
    () => localizedPakets.find((p) => p.id === selectedPaketId) || null,
    [localizedPakets, selectedPaketId]
  );

  const selectedQuota = useMemo(
    () =>
      kawasan?.kalender_kuota.find((d) => d.tanggal === selectedTanggal) ||
      null,
    [kawasan, selectedTanggal]
  );

  const totalHarga = selectedPaket ? selectedPaket.harga * jumlahTiket : 0;

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPaket || !selectedTanggal) return;
    if (!hasToken) {
      setErrorState({ fallbackKey: "needLoginErr" });
      window.requestAnimationFrame(() => errorAlertRef.current?.focus());
      return;
    }
    setSubmitting(true);
    setErrorState(null);
    try {
      const created = await api.createReservasi({
        paket_id: selectedPaket.id,
        tanggal_kunjungan: selectedTanggal,
        jumlah_tiket: jumlahTiket,
        metode_pembayaran: metodeBayar,
      });
      setIssuedTicket(created);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorState({ api: err.message });
      } else {
        setErrorState({ fallbackKey: "txErr" });
      }
      window.requestAnimationFrame(() => errorAlertRef.current?.focus());
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main id="main-content" tabIndex={-1} className="flex-1">
      <section className="border-b border-line bg-soft py-9">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <PageBreadcrumb current={copy.nav.bookTicket} />
          <h1
            className="text-3xl font-bold tracking-tight text-brand sm:text-4xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {t.title}
          </h1>
          <p className="mt-2 max-w-[65ch] text-sm text-ink-muted">{t.sub}</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {issuedTicket ? (
          <div className="mx-auto max-w-xl">
            <div
              role="status"
              className="overflow-hidden rounded-2xl border border-line bg-card text-ink shadow-xl"
            >
              <div className="p-6">
                <div className="badge-green inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.badgeIssued}</span>
                </div>
                <h2
                  className="mt-4 text-2xl font-bold text-ink"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {(issuedTicket.paket
                    ? localizePaket(issuedTicket.paket, lang).nama_paket
                    : undefined) || selectedPaket?.nama_paket}
                </h2>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-ink-muted">{t.bookingCode}</dt>
                    <dd className="font-bold tabular-nums text-brand">
                      {issuedTicket.kode_booking}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">{t.visitDate}</dt>
                    <dd className="font-bold">
                      {formatLocaleDate(issuedTicket.tanggal_kunjungan, lang)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">{t.ticketQty}</dt>
                    <dd className="font-bold tabular-nums">
                      {issuedTicket.jumlah_tiket} {t.visitorUnit}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">{t.entryStatus}</dt>
                    <dd className="font-bold text-brand">
                      {formatStatusLabel(issuedTicket.status_kunjungan, lang)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="ticket-divider bg-soft p-6 text-center text-ink">
                <div className="mx-auto inline-block rounded-xl border border-line bg-white p-4">
                  <QRCodeSVG
                    value={issuedTicket.qr_token}
                    size={180}
                    level="M"
                    title={`QR Code ${issuedTicket.kode_booking}`}
                  />
                </div>
                <p className="mt-3 text-xs font-semibold text-ink-muted">
                  {t.gateTokenLabel}
                </p>
                <p className="wrap-anywhere mt-0.5 text-sm font-bold tabular-nums text-brand">
                  {issuedTicket.qr_token}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <Link
                    href="/tiket-saya"
                    className="btn-press inline-flex min-h-[44px] items-center justify-center rounded-full bg-brand-solid px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-solid-hover"
                  >
                    {t.openMyTickets}
                  </Link>
                  <Link
                    href="/wahana"
                    className="btn-press inline-flex min-h-[44px] items-center justify-center rounded-full border border-line-brand bg-card px-5 py-2.5 text-sm font-bold text-brand hover:bg-brand-solid hover:border-brand-solid hover:text-white"
                  >
                    {t.browseRides}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <nav aria-label={t.stepsAria} className="mb-6">
              <ol className="grid gap-2 sm:grid-cols-3">
                {t.steps.map((title, idx) => {
                  const stepNum = (idx + 1) as 1 | 2 | 3;
                  const active = step === stepNum;
                  const done = step > stepNum;
                  return (
                    <li
                      key={stepNum}
                      aria-current={active ? "step" : undefined}
                      className={`rounded-xl border px-4 py-3 text-sm font-bold transition-colors ${
                        active
                          ? "border-brand-solid bg-brand-solid text-white"
                          : done
                            ? "badge-green"
                            : "border-line bg-soft text-ink-muted"
                      }`}
                    >
                      {title}
                    </li>
                  );
                })}
              </ol>
            </nav>

            {errorMsg ? (
              <div
                ref={errorAlertRef}
                role="alert"
                tabIndex={-1}
                className="badge-red mb-6 rounded-xl border p-4 text-sm font-semibold"
              >
                {errorMsg}
              </div>
            ) : null}

            {loading ? (
              <div className="h-80 animate-pulse rounded-2xl border border-line bg-soft" />
            ) : (
              <div className="grid gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleCheckout}
                  className="space-y-6 lg:col-span-8"
                >
                  {step === 1 ? (
                    <div className="shadow-card space-y-6 rounded-2xl border border-line bg-card p-5 sm:p-6">
                      <fieldset>
                        <legend
                          className="text-xl font-bold text-ink"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {t.selectDateTitle}
                        </legend>
                        <p className="mt-1 text-xs text-ink-muted">
                          {t.selectDateSub}
                        </p>
                        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                          {kawasan?.kalender_kuota.slice(0, 8).map((hari) => {
                            const full =
                              hari.sisa_kuota <= 0 ||
                              hari.status_kawasan === "Tutup";
                            const chosen = selectedTanggal === hari.tanggal;
                            return (
                              <label
                                key={hari.tanggal}
                                className={`btn-press flex flex-col rounded-xl border-2 p-3 text-left transition-colors ${
                                  full
                                    ? "cursor-not-allowed border-line bg-soft opacity-55"
                                    : chosen
                                      ? "border-line-brand bg-sky"
                                      : "border-line bg-card hover:border-line-brand/70"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="tanggal_kunjungan"
                                  value={hari.tanggal}
                                  disabled={full}
                                  checked={chosen}
                                  onChange={() =>
                                    setSelectedTanggal(hari.tanggal)
                                  }
                                  className="visually-hidden"
                                />
                                <span className="text-xs font-bold text-ink">
                                  {formatLocaleDate(hari.tanggal, lang)}
                                </span>
                                <span
                                  className={`mt-1 text-[11px] font-bold tabular-nums ${
                                    full ? "text-danger" : "text-brand"
                                  }`}
                                >
                                  {full
                                    ? t.quotaFull
                                    : `${t.quotaLeftPrefix} ${formatQuotaNumber(
                                        hari.sisa_kuota,
                                        lang
                                      )}`}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>

                      <fieldset className="border-t border-line pt-6">
                        <legend
                          className="text-xl font-bold text-ink"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {t.selectPkgTitle}
                        </legend>
                        <div className="mt-4 grid gap-3">
                          {localizedPakets.map((paket) => {
                            const chosen = selectedPaketId === paket.id;
                            return (
                              <label
                                key={paket.id}
                                className={`flex flex-col justify-between gap-3 rounded-xl border-2 p-4 transition-colors sm:flex-row sm:items-center ${
                                  chosen
                                    ? "border-line-brand bg-sky"
                                    : "border-line bg-card hover:border-line-brand/70"
                                }`}
                              >
                                <div className="flex items-start gap-3">
                                  <input
                                    type="radio"
                                    name="paket_id"
                                    value={paket.id}
                                    checked={chosen}
                                    onChange={() =>
                                      setSelectedPaketId(paket.id)
                                    }
                                    style={{ accentColor: "var(--brand-solid)" }}
                                    className="mt-1 h-4 w-4"
                                  />
                                  <div>
                                    <span className="block text-sm font-bold text-ink">
                                      {paket.nama_paket}
                                    </span>
                                    <span className="mt-0.5 block text-xs text-ink-muted">
                                      {paket.deskripsi}
                                    </span>
                                  </div>
                                </div>
                                <span className="shrink-0 text-base font-bold tabular-nums text-brand">
                                  {formatRupiah(paket.harga)}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          disabled={!selectedTanggal || !selectedPaket}
                          className="btn-press inline-flex min-h-[48px] items-center rounded-full bg-brand-solid px-6 py-3 text-sm font-bold text-white hover:bg-brand-solid-hover disabled:bg-surface-disabled disabled:text-ink-muted"
                        >
                          {t.nextStep2}
                        </button>
                      </div>
                    </div>
                  ) : null}

                  {step === 2 ? (
                    <div className="shadow-card space-y-6 rounded-2xl border border-line bg-card p-5 sm:p-6">
                      <div>
                        <h2
                          className="text-xl font-bold text-ink"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {t.step2Title}
                        </h2>
                        <div className="mt-4 flex items-center justify-between rounded-xl border border-line bg-soft p-4">
                          <div>
                            <p className="text-sm font-bold text-ink">
                              {t.guestCountLabel}
                            </p>
                            <p className="text-xs text-ink-muted">
                              {t.guestLimitNote}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              aria-label={t.decAria}
                              onClick={() =>
                                setJumlahTiket((prev) => Math.max(1, prev - 1))
                              }
                              className="btn-press inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-line-input bg-card text-ink hover:border-line-brand"
                            >
                              <Minus className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <span className="min-w-[2ch] text-center text-lg font-bold tabular-nums text-brand">
                              {jumlahTiket}
                            </span>
                            <button
                              type="button"
                              aria-label={t.incAria}
                              onClick={() =>
                                setJumlahTiket((prev) =>
                                  Math.min(
                                    selectedQuota?.sisa_kuota || 10,
                                    Math.min(10, prev + 1)
                                  )
                                )
                              }
                              className="btn-press inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-line-input bg-card text-ink hover:border-line-brand"
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-line pt-5">
                        {hasToken && user ? (
                          <div className="badge-green rounded-xl border p-4 text-sm">
                            <p className="font-bold">{t.issuedToTitle}</p>
                            <p className="mt-1 font-semibold">
                              {user.nama_lengkap} ({user.email})
                            </p>
                          </div>
                        ) : (
                          <div className="badge-amber rounded-xl border p-4 text-sm">
                            <p className="font-bold">{t.notLoggedTitle}</p>
                            <p className="mt-1">{t.notLoggedSub}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <Link
                                href="/masuk"
                                className="btn-press inline-flex min-h-[44px] items-center rounded-full bg-brand-solid px-5 py-2 text-xs font-bold text-white"
                              >
                                {t.loginBtn}
                              </Link>
                              <Link
                                href="/daftar"
                                className="btn-press inline-flex min-h-[44px] items-center rounded-full border border-line-brand bg-card px-5 py-2 text-xs font-bold text-brand"
                              >
                                {t.registerBtn}
                              </Link>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="btn-press inline-flex min-h-[48px] items-center rounded-full border border-line-input bg-card px-5 py-3 text-sm font-semibold text-ink hover:bg-soft"
                        >
                          {t.backBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setStep(3)}
                          className="btn-press inline-flex min-h-[48px] items-center rounded-full bg-brand-solid px-6 py-3 text-sm font-bold text-white hover:bg-brand-solid-hover"
                        >
                          {t.nextStep3}
                        </button>
                      </div>
                    </div>
                  ) : null}

                  {step === 3 ? (
                    <div className="shadow-card space-y-6 rounded-2xl border border-line bg-card p-5 sm:p-6">
                      <fieldset>
                        <legend
                          className="text-xl font-bold text-ink"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {t.payTitle}
                        </legend>
                        <p className="mt-1 text-xs text-ink-muted">{t.paySub}</p>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                          {t.payments.map((m) => (
                            <label
                              key={m.id}
                              className={`flex items-start gap-3 rounded-xl border-2 p-4 transition-colors ${
                                metodeBayar === m.id
                                  ? "border-line-brand bg-sky"
                                  : "border-line bg-card hover:border-line-brand/70"
                              }`}
                            >
                              <input
                                type="radio"
                                name="metode_pembayaran"
                                value={m.id}
                                checked={metodeBayar === m.id}
                                onChange={() => setMetodeBayar(m.id)}
                                style={{ accentColor: "var(--brand-solid)" }}
                                className="mt-1 h-4 w-4"
                              />
                              <div>
                                <span className="block text-sm font-bold text-ink">
                                  {m.label}
                                </span>
                                <span className="mt-0.5 block text-xs text-ink-muted">
                                  {m.desc}
                                </span>
                              </div>
                            </label>
                          ))}
                        </div>
                      </fieldset>

                      <div className="flex flex-wrap justify-between gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="btn-press inline-flex min-h-[48px] items-center rounded-full border border-line-input bg-card px-5 py-3 text-sm font-semibold text-ink hover:bg-soft"
                        >
                          {t.backBtn}
                        </button>
                        <button
                          type="submit"
                          disabled={submitting || !hasToken}
                          className="btn-press inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#FFB800] px-6 py-3 text-sm font-bold text-[#0F2347] hover:bg-[#F2AA00] disabled:bg-surface-disabled disabled:text-ink-muted"
                        >
                          {submitting ? (
                            <Loader2
                              className="h-4 w-4 motion-safe:animate-spin"
                              aria-hidden="true"
                            />
                          ) : null}
                          <span>
                            {submitting
                              ? t.payingBtn
                              : t.payBtn(formatRupiah(totalHarga))}
                          </span>
                        </button>
                      </div>
                    </div>
                  ) : null}
                </form>

                <aside className="lg:col-span-4">
                  <div className="sticky top-24 rounded-2xl border border-line bg-soft p-5 sm:p-6">
                    <h2
                      className="text-xl font-bold text-ink"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {t.summaryTitle}
                    </h2>
                    <dl className="mt-4 space-y-3 text-sm">
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">{t.summaryDate}</dt>
                        <dd className="font-bold text-ink">
                          {selectedTanggal
                            ? formatLocaleDate(selectedTanggal, lang)
                            : "-"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">{t.summaryPkg}</dt>
                        <dd className="text-right font-bold text-ink">
                          {selectedPaket?.nama_paket || "-"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">{t.summaryUnit}</dt>
                        <dd className="font-semibold tabular-nums text-ink">
                          {selectedPaket
                            ? formatRupiah(selectedPaket.harga)
                            : "-"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">{t.summaryQty}</dt>
                        <dd className="font-semibold tabular-nums text-ink">
                          {jumlahTiket} {t.visitorUnit}
                        </dd>
                      </div>
                    </dl>

                    <div className="ticket-divider mt-5 pt-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-bold text-ink">
                          {t.summaryTotal}
                        </span>
                        <span className="text-2xl font-bold tabular-nums text-brand">
                          {formatRupiah(totalHarga)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-line-sky bg-sky p-3 text-xs text-ink">
                      <ShieldCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                        aria-hidden="true"
                      />
                      <span>{t.summaryNote}</span>
                    </div>
                  </div>
                </aside>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default function PesanPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <Navbar />
      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6">
            <div className="h-72 animate-pulse rounded-2xl bg-soft" />
          </main>
        }
      >
        <PesanContent />
      </Suspense>
      <Footer />
    </div>
  );
}
