"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { api, ApiError, useAuthToken } from "@/lib/api";
import { formatZoneName, getCopy, localizeWahana } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import type { AntreanVirtual, Wahana } from "@/lib/types";
import { SplitDetailDialog } from "./SplitDetailDialog";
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

  if (createdQueue) {
    return (
      <>
        <div role="status" className="badge-green rounded-2xl border p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.queueSuccessTitle}</span>
          </div>
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
            <span className="text-3xl font-extrabold tracking-tight tabular-nums">
              {createdQueue.nomor_antrean}
            </span>
            <span className="text-sm font-semibold">
              {t.batchLabel} {createdQueue.nomor_kloter} · {t.estWait}{" "}
              {createdQueue.estimasi_tunggu_menit} {t.minutesUnit}
            </span>
          </div>
        </div>

        <div className="mt-auto pt-2">
          <Link
            href="/tiket-saya"
            onClick={onRequestClose}
            className="btn-press inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-brand-solid px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-brand-solid-hover"
          >
            {t.viewMyQueue}
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Hairline schedule/detail rows matching reference */}
      <dl className="divide-y divide-line-soft border-y border-line-soft text-xs sm:text-sm">
        <div className="flex items-center gap-4 py-2.5">
          <dt className="w-24 shrink-0 font-medium text-ink-muted">Status</dt>
          <dd className="flex flex-wrap items-center gap-1.5">
            <LampuBadge status={localized.status_lampu} />
            <CrowdBadge crowd={localized.crowd_meter} />
          </dd>
        </div>
        <div className="flex items-center gap-4 py-2.5">
          <dt className="w-24 shrink-0 font-medium text-ink-muted">
            {t.activeBatch}
          </dt>
          <dd className="font-semibold text-ink">
            {t.batchLabel} {localized.kloter_berjalan}
            {typeof localized.jumlah_antrean_aktif === "number"
              ? ` · ${localized.jumlah_antrean_aktif} ${t.queuingUnit}`
              : ""}
          </dd>
        </div>
        <div className="flex items-center gap-4 py-2.5">
          <dt className="w-24 shrink-0 font-medium text-ink-muted">
            {t.batchCap}
          </dt>
          <dd className="text-ink-muted">
            {localized.kapasitas_kloter} {t.seatsUnit} · {localized.durasi_menit}{" "}
            {t.minutesUnit}
          </dd>
        </div>
        <div className="flex items-center gap-4 py-2.5">
          <dt className="w-24 shrink-0 font-medium text-ink-muted">
            {t.minHeight}
          </dt>
          <dd className="text-ink-muted">
            {localized.tinggi_minimal_cm > 0
              ? `${localized.tinggi_minimal_cm} cm`
              : t.allHeights}
          </dd>
        </div>
      </dl>

      <div className="mt-auto space-y-3 pt-2">
        {errorMsg ? (
          <div
            role="alert"
            className="badge-red rounded-xl border px-4 py-3 text-xs font-semibold sm:text-sm"
          >
            {errorMsg}
          </div>
        ) : null}

        {!token ? (
          <>
            <p className="text-xs font-medium text-ink-muted">
              {t.loginRequired}
            </p>
            <Link
              href="/masuk"
              onClick={onRequestClose}
              className="btn-press inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-brand-solid px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-brand-solid-hover"
            >
              {t.loginBtn}
            </Link>
          </>
        ) : (
          <button
            type="button"
            disabled={loading || wahana.status_lampu === "Maintenance"}
            onClick={handleTakeQueue}
            className="btn-press inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-brand-solid px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-solid-hover disabled:bg-surface-disabled disabled:text-ink-muted"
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
        )}
      </div>
    </>
  );
}

export function RideDetailDialog({
  wahana,
  onClose,
  onQueueCreated,
}: RideDetailDialogProps) {
  const lang = useLang();
  const t = getCopy(lang).rideDialog;
  const localized = wahana ? localizeWahana(wahana, lang) : null;

  const stats = localized
    ? [
        {
          label: lang === "en" ? "Min Height" : "Tinggi Min",
          value:
            localized.tinggi_minimal_cm > 0
              ? `${localized.tinggi_minimal_cm} cm`
              : t.allHeights,
        },
        {
          label: lang === "en" ? "Capacity" : "Kapasitas",
          value: `${localized.kapasitas_kloter} ${t.seatsUnit}`,
        },
        {
          label: lang === "en" ? "Duration" : "Durasi",
          value: `${localized.durasi_menit} ${t.minutesUnit}`,
        },
        {
          label: lang === "en" ? "Batch" : "Kloter",
          value: `${t.batchLabel} ${localized.kloter_berjalan}`,
        },
      ]
    : undefined;

  return (
    <SplitDetailDialog
      open={Boolean(localized)}
      onClose={onClose}
      titleId="ride-dialog-title"
      closeAria={t.closeAria}
      photoSrc={localized?.gambar_url}
      photoAlt={localized?.nama_wahana || ""}
      photoLabel={localized?.nama_wahana || ""}
      photoTitle={localized?.nama_wahana || ""}
      photoPill={
        localized
          ? `${t.batchLabel} #${localized.kloter_berjalan}`
          : undefined
      }
      eyebrow={
        localized
          ? `${t.zonePrefix} ${formatZoneName(localized.zona, lang)} · Virtual Queue`
          : ""
      }
      title={localized?.nama_wahana || ""}
      description={localized?.deskripsi || ""}
      stats={stats}
    >
      {wahana ? (
        <RideDetailInner
          key={wahana.id}
          wahana={wahana}
          onRequestClose={onClose}
          onQueueCreated={onQueueCreated}
        />
      ) : null}
    </SplitDetailDialog>
  );
}
