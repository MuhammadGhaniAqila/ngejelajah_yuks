"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Clock, Loader2, Ruler, Ticket, Users, X } from "lucide-react";
import { api, ApiError, useAuthToken } from "@/lib/api";
import { formatZoneName, getCopy, localizeWahana } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import type { AntreanVirtual, Wahana } from "@/lib/types";
import { PhotoSlot } from "./PhotoSlot";
import { CrowdBadge, LampuBadge } from "./StatusBadges";

interface RideDetailDialogProps {
  wahana: Wahana | null;
  onClose: () => void;
  onQueueCreated?: (antrean: AntreanVirtual) => void;
}

function RideDetailInner({
  wahana,
  onRequestClose,
  onQueueCreated,
}: {
  wahana: Wahana;
  onRequestClose: () => void;
  onQueueCreated?: (antrean: AntreanVirtual) => void;
}) {
  const token = useAuthToken();
  const lang = useLang();
  const t = getCopy(lang).rideDialog;
  const localized = localizeWahana(wahana, lang);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdQueue, setCreatedQueue] = useState<AntreanVirtual | null>(null);

  async function handleTakeQueue() {
    setLoading(true);
    setErrorMsg(null);
    try {
      const antrean = await api.ambilAntrean(wahana.id);
      setCreatedQueue(antrean);
      onQueueCreated?.(antrean);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg(t.takeQueueErr);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="relative aspect-video w-full border-b border-line">
        <PhotoSlot
          src={localized.gambar_url}
          alt={localized.nama_wahana}
          label={localized.nama_wahana}
          zoomOnGroupHover={false}
        />
        <button
          type="button"
          onClick={onRequestClose}
          aria-label={t.closeAria}
          className="btn-press absolute top-3 right-3 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-line bg-card/95 text-ink shadow-sm hover:bg-sky"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-sky px-3 py-1 text-xs font-bold text-brand">
            {t.zonePrefix} {formatZoneName(localized.zona, lang)}
          </span>
          <LampuBadge status={localized.status_lampu} />
          <CrowdBadge crowd={localized.crowd_meter} />
        </div>

        <h2
          id="ride-dialog-title"
          className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {localized.nama_wahana}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {localized.deskripsi}
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-line bg-soft p-4 text-sm">
          <div className="flex items-start gap-2.5">
            <Ruler
              className="mt-0.5 h-4 w-4 shrink-0 text-brand"
              aria-hidden="true"
            />
            <div>
              <dt className="text-xs font-medium text-ink-muted">
                {t.minHeight}
              </dt>
              <dd className="font-bold tabular-nums text-ink">
                {localized.tinggi_minimal_cm > 0
                  ? `${localized.tinggi_minimal_cm} cm`
                  : t.allHeights}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Users
              className="mt-0.5 h-4 w-4 shrink-0 text-brand"
              aria-hidden="true"
            />
            <div>
              <dt className="text-xs font-medium text-ink-muted">
                {t.batchCap}
              </dt>
              <dd className="font-bold tabular-nums text-ink">
                {localized.kapasitas_kloter} {t.seatsUnit}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Clock
              className="mt-0.5 h-4 w-4 shrink-0 text-brand"
              aria-hidden="true"
            />
            <div>
              <dt className="text-xs font-medium text-ink-muted">
                {t.duration}
              </dt>
              <dd className="font-bold tabular-nums text-ink">
                {localized.durasi_menit} {t.minutesUnit}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Ticket
              className="mt-0.5 h-4 w-4 shrink-0 text-brand"
              aria-hidden="true"
            />
            <div>
              <dt className="text-xs font-medium text-ink-muted">
                {t.activeBatch}
              </dt>
              <dd className="font-bold tabular-nums text-ink">
                {t.batchLabel} {localized.kloter_berjalan}
                {typeof localized.jumlah_antrean_aktif === "number"
                  ? ` (${localized.jumlah_antrean_aktif} ${t.queuingUnit})`
                  : ""}
              </dd>
            </div>
          </div>
        </dl>

        <div className="mt-5">
          {createdQueue ? (
            <div role="status" className="badge-green rounded-2xl border p-4">
              <p className="text-xs font-bold uppercase tracking-wider">
                {t.queueSuccessTitle}
              </p>
              <div className="mt-2 flex items-baseline justify-between gap-4">
                <span className="text-2xl font-bold tabular-nums">
                  {createdQueue.nomor_antrean}
                </span>
                <span className="text-sm font-semibold">
                  {t.batchLabel} {createdQueue.nomor_kloter} · {t.estWait}{" "}
                  {createdQueue.estimasi_tunggu_menit} {t.minutesUnit}
                </span>
              </div>
              <div className="mt-3">
                <Link
                  href="/tiket-saya"
                  onClick={onRequestClose}
                  className="btn-press inline-flex min-h-[44px] items-center rounded-full bg-brand-solid px-5 py-2 text-sm font-bold text-white hover:bg-brand-solid-hover"
                >
                  {t.viewMyQueue}
                </Link>
              </div>
            </div>
          ) : (
            <>
              {errorMsg ? (
                <div
                  role="alert"
                  className="badge-red mb-3 rounded-xl border px-4 py-3 text-sm font-semibold"
                >
                  {errorMsg}
                </div>
              ) : null}

              {!token ? (
                <div className="flex flex-col gap-3 rounded-2xl border border-line-sky bg-sky p-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-ink">{t.loginRequired}</p>
                  <Link
                    href="/masuk"
                    onClick={onRequestClose}
                    className="btn-press inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full bg-brand-solid px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-solid-hover"
                  >
                    {t.loginBtn}
                  </Link>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={loading || wahana.status_lampu === "Maintenance"}
                    onClick={handleTakeQueue}
                    className="btn-press inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-brand-solid px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-solid-hover disabled:bg-surface-disabled disabled:text-ink-muted"
                  >
                    {loading ? (
                      <Loader2
                        className="h-4 w-4 motion-safe:animate-spin"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span>
                      {wahana.status_lampu === "Maintenance"
                        ? t.maintenanceBtn
                        : loading
                          ? t.processingBtn
                          : t.claimBtn}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onRequestClose}
                    className="btn-press inline-flex min-h-[48px] items-center justify-center rounded-full border border-line-input px-5 py-3 text-sm font-semibold text-ink hover:bg-soft"
                  >
                    {t.closeBtn}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function RideDetailDialog({
  wahana,
  onClose,
  onQueueCreated,
}: RideDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (wahana && !dialog.open) {
      openerRef.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!wahana && dialog.open) {
      dialog.close();
    }
  }, [wahana]);

  function handleDialogClose() {
    onClose();
    const opener = openerRef.current;
    openerRef.current = null;
    if (opener && opener.isConnected) {
      window.requestAnimationFrame(() => opener.focus());
    }
  }

  function isOutsideBounds(e: React.PointerEvent<HTMLDialogElement>) {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="ride-dialog-title"
      {...({ closedby: "any" } as Record<string, string>)}
      onClose={handleDialogClose}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutsideBounds(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isOutsideBounds(e)) {
          dialogRef.current?.close();
        }
        pressedOutsideRef.current = false;
      }}
      className="m-auto max-h-[90dvh] w-[min(94vw,620px)] overflow-y-auto rounded-2xl border border-line bg-card p-0 text-ink shadow-2xl"
    >
      {wahana ? (
        <RideDetailInner
          key={wahana.id}
          wahana={wahana}
          onRequestClose={() => dialogRef.current?.close()}
          onQueueCreated={onQueueCreated}
        />
      ) : null}
    </dialog>
  );
}
