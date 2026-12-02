"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { api, ApiError, saveAuthSession } from "@/lib/api";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

type RegField = "nama" | "email" | "nik" | "wa" | "password";
type RegErrKey =
  | "nameRequired"
  | "emailRequired"
  | "emailInvalid"
  | "nikRequired"
  | "nikInvalid"
  | "waRequired"
  | "waInvalid"
  | "passwordRequired"
  | "passwordMin";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FIELD_IDS: Record<RegField, string> = {
  nama: "reg-nama",
  email: "reg-email",
  nik: "reg-nik",
  wa: "reg-wa",
  password: "reg-password",
};

export default function DaftarPage() {
  const router = useRouter();
  const lang = useLang();
  const copy = getCopy(lang);
  const t = copy.daftarPage;
  const loginCopy = copy.masukPage;
  const ui = copy.ui;

  const [namaLengkap, setNamaLengkap] = useState("");
  const [email, setEmail] = useState("");
  const [nik, setNik] = useState("");
  const [noWa, setNoWa] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<RegField, RegErrKey>>
  >({});
  const [serverError, setServerError] = useState<{
    api?: string;
    fallback?: boolean;
  } | null>(null);

  const summaryRef = useRef<HTMLDivElement>(null);

  function validateField(field: RegField, value: string): RegErrKey | null {
    if (field === "nama") {
      return value.trim() ? null : "nameRequired";
    }
    if (field === "email") {
      const trimmed = value.trim();
      if (!trimmed) return "emailRequired";
      if (!EMAIL_RE.test(trimmed)) return "emailInvalid";
      return null;
    }
    if (field === "nik") {
      const digits = value.replace(/\D/g, "");
      if (!digits) return "nikRequired";
      if (digits.length !== 16) return "nikInvalid";
      return null;
    }
    if (field === "wa") {
      const digits = value.replace(/\D/g, "");
      if (!digits) return "waRequired";
      if (digits.length < 9 || digits.length > 15) return "waInvalid";
      return null;
    }
    if (!value) return "passwordRequired";
    if (value.length < 8) return "passwordMin";
    return null;
  }

  function handleBlur(field: RegField, value: string) {
    if (!value.trim()) return;
    const err = validateField(field, value);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (err) next[field] = err;
      else delete next[field];
      return next;
    });
  }

  function recheckIfInvalid(field: RegField, value: string) {
    if (!fieldErrors[field]) return;
    const err = validateField(field, value);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (err) next[field] = err;
      else delete next[field];
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const values: Record<RegField, string> = {
      nama: namaLengkap,
      email,
      nik,
      wa: noWa,
      password,
    };

    const nextErrors: Partial<Record<RegField, RegErrKey>> = {};
    (Object.keys(values) as RegField[]).forEach((key) => {
      const err = validateField(key, values[key]);
      if (err) nextErrors[key] = err;
    });

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      window.requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const cleanNik = nik.replace(/\D/g, "");
      const cleanWa = noWa.replace(/[^\d+]/g, "");
      const res = await api.register({
        nama_lengkap: namaLengkap.trim(),
        email: email.trim(),
        password,
        nik: cleanNik,
        no_wa: cleanWa,
      });
      saveAuthSession(res.token, res.user);
      router.push("/pesan");
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors) {
          const firstField = Object.values(err.errors)[0];
          setServerError({ api: firstField?.[0] || err.message });
        } else {
          setServerError({ api: err.message });
        }
      } else {
        setServerError({ fallback: true });
      }
      window.requestAnimationFrame(() => summaryRef.current?.focus());
    } finally {
      setSubmitting(false);
    }
  }

  const summaryItems = (Object.keys(fieldErrors) as RegField[]).map((k) => ({
    id: FIELD_IDS[k],
    message: ui.validation[fieldErrors[k]!],
  }));
  const serverMsg =
    serverError?.api ?? (serverError?.fallback ? t.errFallback : null);

  return (
    <div className="flex min-h-dvh flex-col bg-soft text-ink">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 py-14 sm:px-8 md:py-20"
      >
        <div className="shadow-card rounded-2xl border border-line bg-card p-6 sm:p-8">
          <h1
            className="text-3xl font-bold tracking-tight text-brand"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {t.title}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">{t.sub}</p>
          <p className="mt-2 text-xs text-ink-muted">{ui.requiredHint}</p>

          {summaryItems.length > 0 || serverMsg ? (
            <div
              ref={summaryRef}
              role="alert"
              tabIndex={-1}
              aria-labelledby="reg-error-summary"
              className="badge-red mt-4 rounded-xl border px-4 py-3 text-sm"
            >
              <div className="flex items-center gap-2 font-bold">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <h2 id="reg-error-summary">{ui.errorSummaryTitle}</h2>
              </div>
              {serverMsg ? (
                <p className="mt-1.5 font-semibold">{serverMsg}</p>
              ) : null}
              {summaryItems.length > 0 ? (
                <ul className="mt-1.5 list-disc space-y-1 pl-5 font-medium">
                  {summaryItems.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="underline">
                        {item.message}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reg-nama"
                className="block text-sm font-semibold text-ink"
              >
                {t.nameLabel}{" "}
                <span aria-hidden="true" className="text-danger">
                  *
                </span>
              </label>
              <input
                id="reg-nama"
                name="nama_lengkap"
                type="text"
                required
                autoComplete="name"
                aria-invalid={Boolean(fieldErrors.nama)}
                aria-describedby={fieldErrors.nama ? "reg-nama-err" : undefined}
                value={namaLengkap}
                onChange={(e) => {
                  setNamaLengkap(e.target.value);
                  recheckIfInvalid("nama", e.target.value);
                }}
                onBlur={(e) => handleBlur("nama", e.target.value)}
                placeholder={t.namePlaceholder}
                className={`mt-1.5 min-h-[48px] w-full rounded-xl border bg-surface-input px-3.5 py-2 text-base text-ink placeholder:text-ink-muted ${
                  fieldErrors.nama ? "border-[#DC2626]" : "border-line-input"
                }`}
              />
              {fieldErrors.nama ? (
                <p
                  id="reg-nama-err"
                  className="mt-1 text-xs font-semibold text-danger"
                >
                  {ui.validation[fieldErrors.nama]}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-sm font-semibold text-ink"
              >
                {t.emailLabel}{" "}
                <span aria-hidden="true" className="text-danger">
                  *
                </span>
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={
                  fieldErrors.email ? "reg-email-err" : undefined
                }
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  recheckIfInvalid("email", e.target.value);
                }}
                onBlur={(e) => handleBlur("email", e.target.value)}
                placeholder="nama@email.com"
                className={`mt-1.5 min-h-[48px] w-full rounded-xl border bg-surface-input px-3.5 py-2 text-base text-ink placeholder:text-ink-muted ${
                  fieldErrors.email ? "border-[#DC2626]" : "border-line-input"
                }`}
              />
              {fieldErrors.email ? (
                <p
                  id="reg-email-err"
                  className="mt-1 text-xs font-semibold text-danger"
                >
                  {ui.validation[fieldErrors.email]}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="reg-nik"
                className="block text-sm font-semibold text-ink"
              >
                {t.nikLabel}{" "}
                <span aria-hidden="true" className="text-danger">
                  *
                </span>
              </label>
              <input
                id="reg-nik"
                name="nik"
                type="text"
                required
                inputMode="numeric"
                maxLength={16}
                aria-invalid={Boolean(fieldErrors.nik)}
                aria-describedby={fieldErrors.nik ? "reg-nik-err" : undefined}
                value={nik}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "").slice(0, 16);
                  setNik(val);
                  recheckIfInvalid("nik", val);
                }}
                onBlur={(e) => handleBlur("nik", e.target.value)}
                placeholder={t.nikPlaceholder}
                className={`mt-1.5 min-h-[48px] w-full rounded-xl border bg-surface-input px-3.5 py-2 text-base tabular-nums text-ink placeholder:text-ink-muted ${
                  fieldErrors.nik ? "border-[#DC2626]" : "border-line-input"
                }`}
              />
              {fieldErrors.nik ? (
                <p
                  id="reg-nik-err"
                  className="mt-1 text-xs font-semibold text-danger"
                >
                  {ui.validation[fieldErrors.nik]}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="reg-wa"
                className="block text-sm font-semibold text-ink"
              >
                {t.waLabel}{" "}
                <span aria-hidden="true" className="text-danger">
                  *
                </span>
              </label>
              <input
                id="reg-wa"
                name="no_wa"
                type="tel"
                required
                autoComplete="tel"
                inputMode="tel"
                aria-invalid={Boolean(fieldErrors.wa)}
                aria-describedby={fieldErrors.wa ? "reg-wa-err" : undefined}
                value={noWa}
                onChange={(e) => {
                  setNoWa(e.target.value);
                  recheckIfInvalid("wa", e.target.value);
                }}
                onBlur={(e) => handleBlur("wa", e.target.value)}
                placeholder="081234567890"
                className={`mt-1.5 min-h-[48px] w-full rounded-xl border bg-surface-input px-3.5 py-2 text-base tabular-nums text-ink placeholder:text-ink-muted ${
                  fieldErrors.wa ? "border-[#DC2626]" : "border-line-input"
                }`}
              />
              {fieldErrors.wa ? (
                <p
                  id="reg-wa-err"
                  className="mt-1 text-xs font-semibold text-danger"
                >
                  {ui.validation[fieldErrors.wa]}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-sm font-semibold text-ink"
              >
                {t.passLabel}{" "}
                <span aria-hidden="true" className="text-danger">
                  *
                </span>
              </label>
              <div className="relative mt-1.5">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password
                      ? "reg-pass-hint reg-pass-err"
                      : "reg-pass-hint"
                  }
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    recheckIfInvalid("password", e.target.value);
                  }}
                  onBlur={(e) => handleBlur("password", e.target.value)}
                  placeholder={t.passPlaceholder}
                  className={`min-h-[48px] w-full rounded-xl border bg-surface-input py-2 pr-12 pl-3.5 text-base text-ink placeholder:text-ink-muted ${
                    fieldErrors.password
                      ? "border-[#DC2626]"
                      : "border-line-input"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={
                    showPassword ? loginCopy.hidePass : loginCopy.showPass
                  }
                  className="absolute inset-y-0 right-1 my-auto flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted hover:text-brand"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <span
                id="reg-pass-hint"
                className={`mt-1.5 inline-flex items-center gap-1 text-xs font-medium ${
                  password.length >= 8 ? "text-success" : "text-ink-muted"
                }`}
              >
                {password.length >= 8 ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : null}
                <span>
                  {password.length > 0
                    ? ui.validation.passProgress(password.length)
                    : t.passHint}
                </span>
              </span>
              {fieldErrors.password ? (
                <p
                  id="reg-pass-err"
                  className="mt-1 text-xs font-semibold text-danger"
                >
                  {ui.validation[fieldErrors.password]}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-press inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-brand-solid px-5 py-3 text-sm font-bold text-white hover:bg-brand-solid-hover disabled:bg-surface-disabled disabled:text-ink-muted"
            >
              {submitting ? (
                <Loader2
                  className="h-4 w-4 motion-safe:animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              <span>{submitting ? t.submittingBtn : t.submitBtn}</span>
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-ink-muted">
            {t.haveAccount}{" "}
            <Link href="/masuk" className="font-bold text-brand underline">
              {t.loginLink}
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
