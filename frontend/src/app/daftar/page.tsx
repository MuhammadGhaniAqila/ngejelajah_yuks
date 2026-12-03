"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ApiError, api, saveAuthSession } from "@/lib/api";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

type RegField = "nama" | "email" | "wa" | "password" | "confirmPassword";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FIELD_IDS: Record<RegField, string> = {
  nama: "reg-nama",
  email: "reg-email",
  wa: "reg-wa",
  password: "reg-password",
  confirmPassword: "reg-confirm-password",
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
  const [noWa, setNoWa] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<RegField, string>>
  >({});
  const [serverError, setServerError] = useState<{
    api?: string;
    fallback?: boolean;
  } | null>(null);

  const summaryRef = useRef<HTMLDivElement>(null);

  function validateField(
    field: RegField,
    value: string,
    passRef = password
  ): string | null {
    if (field === "nama") {
      return value.trim() ? null : ui.validation.nameRequired;
    }
    if (field === "email") {
      const trimmed = value.trim();
      if (!trimmed) return "Masukkan alamat Gmail Anda.";
      if (!EMAIL_RE.test(trimmed)) {
        return "Format Gmail tidak valid (contoh: nama@gmail.com).";
      }
      return null;
    }
    if (field === "wa") {
      const digits = value.replace(/\D/g, "");
      if (!digits) return "Masukkan nomor HP aktif Anda.";
      if (digits.length < 9 || digits.length > 15) {
        return "Masukkan nomor HP yang valid (9–15 digit angka).";
      }
      return null;
    }
    if (field === "password") {
      if (!value) return ui.validation.passwordRequired;
      if (value.length < 8) return ui.validation.passwordMin;
      return null;
    }
    if (!value) return "Masukkan ulang password untuk verifikasi.";
    if (value !== passRef) {
      return "Verifikasi password harus sama dengan password yang dibuat.";
    }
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

  function recheckIfInvalid(
    field: RegField,
    value: string,
    passRef = password
  ) {
    if (!fieldErrors[field]) return;
    const err = validateField(field, value, passRef);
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
      wa: noWa,
      password,
      confirmPassword,
    };

    const nextErrors: Partial<Record<RegField, string>> = {};
    (Object.keys(values) as RegField[]).forEach((key) => {
      const err = validateField(key, values[key], password);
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
      const cleanWa = noWa.replace(/[^\d+]/g, "");
      const res = await api.register({
        nama_lengkap: namaLengkap.trim(),
        email: email.trim(),
        password,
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
    message: fieldErrors[k]!,
  }));
  const serverMsg =
    serverError?.api ?? (serverError?.fallback ? t.errFallback : null);
  const passwordsMatch =
    confirmPassword.length > 0 &&
    password.length >= 8 &&
    confirmPassword === password;

  return (
    <div className="flex min-h-dvh flex-col bg-soft text-ink">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="page-shell flex flex-1 items-center justify-center py-8 md:py-10"
      >
        {/* Unified Single Auth Box combining Form + Showcase matching /masuk */}
        <div className="shadow-card grid w-full max-w-[1080px] overflow-hidden rounded-3xl border border-line bg-card lg:grid-cols-[1fr_1.04fr]">
          {/* Left Half: Registration Form */}
          <section
            aria-label={t.title}
            className="flex items-center justify-center p-6 sm:p-9 lg:px-11 lg:py-9"
          >
            <div className="w-full max-w-[440px] space-y-5">
              <div className="space-y-2">
                <h1
                  className="signin-animate signin-delay-100 text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-[2.45rem] lg:leading-[1.12]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Buat Akun Baru
                </h1>
                <p className="signin-animate signin-delay-200 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                  {t.sub}
                </p>
              </div>

              {summaryItems.length > 0 || serverMsg ? (
                <div
                  ref={summaryRef}
                  role="alert"
                  tabIndex={-1}
                  aria-labelledby="reg-error-summary"
                  className="badge-red rounded-2xl border p-4 text-sm"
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

              <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
                {/* 1. Nama Lengkap */}
                <div className="signin-animate signin-delay-300">
                  <label
                    htmlFor="reg-nama"
                    className="mb-1.5 block text-sm font-semibold text-ink-muted"
                  >
                    Nama Lengkap{" "}
                    <span aria-hidden="true" className="text-danger">
                      *
                    </span>
                  </label>
                  <div
                    className={`rounded-2xl border bg-soft/75 transition-colors focus-within:bg-canvas focus-within:ring-2 focus-within:ring-brand/15 ${
                      fieldErrors.nama
                        ? "border-[#DC2626] focus-within:border-[#DC2626]"
                        : "border-line-input focus-within:border-line-brand"
                    }`}
                  >
                    <input
                      id="reg-nama"
                      name="nama_lengkap"
                      type="text"
                      required
                      autoComplete="name"
                      enterKeyHint="next"
                      aria-invalid={Boolean(fieldErrors.nama)}
                      aria-describedby={
                        fieldErrors.nama ? "reg-nama-err" : undefined
                      }
                      value={namaLengkap}
                      onChange={(e) => {
                        setNamaLengkap(e.target.value);
                        recheckIfInvalid("nama", e.target.value);
                      }}
                      onBlur={(e) => handleBlur("nama", e.target.value)}
                      placeholder="Masukkan nama lengkap"
                      className="w-full rounded-2xl bg-transparent px-4 py-3 text-sm font-medium text-ink placeholder:text-ink-muted/75 focus:outline-none sm:text-[15px]"
                    />
                  </div>
                  {fieldErrors.nama ? (
                    <p
                      id="reg-nama-err"
                      className="mt-1 text-xs font-semibold text-danger"
                    >
                      {fieldErrors.nama}
                    </p>
                  ) : null}
                </div>

                {/* 2 & 3. Gmail + Nomor HP */}
                <div className="signin-animate signin-delay-400 grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-email"
                      className="mb-1.5 block text-sm font-semibold text-ink-muted"
                    >
                      Gmail{" "}
                      <span aria-hidden="true" className="text-danger">
                        *
                      </span>
                    </label>
                    <div
                      className={`rounded-2xl border bg-soft/75 transition-colors focus-within:bg-canvas focus-within:ring-2 focus-within:ring-brand/15 ${
                        fieldErrors.email
                          ? "border-[#DC2626] focus-within:border-[#DC2626]"
                          : "border-line-input focus-within:border-line-brand"
                      }`}
                    >
                      <input
                        id="reg-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        enterKeyHint="next"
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
                        placeholder="nama@gmail.com"
                        className="w-full rounded-2xl bg-transparent px-4 py-3 text-sm font-medium text-ink placeholder:text-ink-muted/75 focus:outline-none sm:text-[15px]"
                      />
                    </div>
                    {fieldErrors.email ? (
                      <p
                        id="reg-email-err"
                        className="mt-1 text-xs font-semibold text-danger"
                      >
                        {fieldErrors.email}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-wa"
                      className="mb-1.5 block text-sm font-semibold text-ink-muted"
                    >
                      Nomor HP{" "}
                      <span aria-hidden="true" className="text-danger">
                        *
                      </span>
                    </label>
                    <div
                      className={`rounded-2xl border bg-soft/75 transition-colors focus-within:bg-canvas focus-within:ring-2 focus-within:ring-brand/15 ${
                        fieldErrors.wa
                          ? "border-[#DC2626] focus-within:border-[#DC2626]"
                          : "border-line-input focus-within:border-line-brand"
                      }`}
                    >
                      <input
                        id="reg-wa"
                        name="no_wa"
                        type="tel"
                        required
                        autoComplete="tel"
                        inputMode="tel"
                        enterKeyHint="next"
                        aria-invalid={Boolean(fieldErrors.wa)}
                        aria-describedby={
                          fieldErrors.wa ? "reg-wa-err" : undefined
                        }
                        value={noWa}
                        onChange={(e) => {
                          setNoWa(e.target.value);
                          recheckIfInvalid("wa", e.target.value);
                        }}
                        onBlur={(e) => handleBlur("wa", e.target.value)}
                        placeholder="081234567890"
                        className="w-full rounded-2xl bg-transparent px-4 py-3 text-sm font-medium tabular-nums text-ink placeholder:text-ink-muted/75 focus:outline-none sm:text-[15px]"
                      />
                    </div>
                    {fieldErrors.wa ? (
                      <p
                        id="reg-wa-err"
                        className="mt-1 text-xs font-semibold text-danger"
                      >
                        {fieldErrors.wa}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* 4. Bikin Password */}
                <div className="signin-animate signin-delay-500">
                  <label
                    htmlFor="reg-password"
                    className="mb-1.5 block text-sm font-semibold text-ink-muted"
                  >
                    Bikin Password{" "}
                    <span aria-hidden="true" className="text-danger">
                      *
                    </span>
                  </label>
                  <div
                    className={`relative rounded-2xl border bg-soft/75 transition-colors focus-within:bg-canvas focus-within:ring-2 focus-within:ring-brand/15 ${
                      fieldErrors.password
                        ? "border-[#DC2626] focus-within:border-[#DC2626]"
                        : "border-line-input focus-within:border-line-brand"
                    }`}
                  >
                    <input
                      id="reg-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      enterKeyHint="next"
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby={
                        fieldErrors.password
                          ? "reg-pass-hint reg-pass-err"
                          : "reg-pass-hint"
                      }
                      value={password}
                      onChange={(e) => {
                        const nextPass = e.target.value;
                        setPassword(nextPass);
                        recheckIfInvalid("password", nextPass, nextPass);
                        recheckIfInvalid(
                          "confirmPassword",
                          confirmPassword,
                          nextPass
                        );
                      }}
                      onBlur={(e) => handleBlur("password", e.target.value)}
                      placeholder="Minimal 8 karakter"
                      className="w-full rounded-2xl bg-transparent py-3 pr-12 pl-4 text-sm font-medium text-ink placeholder:text-ink-muted/75 focus:outline-none sm:text-[15px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-pressed={showPassword}
                      aria-label={
                        showPassword ? loginCopy.hidePass : loginCopy.showPass
                      }
                      className="absolute inset-y-0 right-1.5 my-auto flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted transition-colors hover:text-brand"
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
                    className={`mt-1 inline-flex items-center gap-1 text-xs font-medium ${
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
                      {fieldErrors.password}
                    </p>
                  ) : null}
                </div>

                {/* 5. Verifikasi Password */}
                <div className="signin-animate signin-delay-600">
                  <label
                    htmlFor="reg-confirm-password"
                    className="mb-1.5 block text-sm font-semibold text-ink-muted"
                  >
                    Verifikasi Password{" "}
                    <span aria-hidden="true" className="text-danger">
                      *
                    </span>
                  </label>
                  <div
                    className={`relative rounded-2xl border bg-soft/75 transition-colors focus-within:bg-canvas focus-within:ring-2 focus-within:ring-brand/15 ${
                      fieldErrors.confirmPassword
                        ? "border-[#DC2626] focus-within:border-[#DC2626]"
                        : "border-line-input focus-within:border-line-brand"
                    }`}
                  >
                    <input
                      id="reg-confirm-password"
                      name="password_confirmation"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      enterKeyHint="done"
                      aria-invalid={Boolean(fieldErrors.confirmPassword)}
                      aria-describedby={
                        fieldErrors.confirmPassword
                          ? "reg-confirm-err"
                          : undefined
                      }
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        recheckIfInvalid("confirmPassword", e.target.value);
                      }}
                      onBlur={(e) => handleBlur("confirmPassword", e.target.value)}
                      placeholder="Ulangi password yang dibuat"
                      className="w-full rounded-2xl bg-transparent py-3 pr-12 pl-4 text-sm font-medium text-ink placeholder:text-ink-muted/75 focus:outline-none sm:text-[15px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-pressed={showConfirmPassword}
                      aria-label={
                        showConfirmPassword
                          ? loginCopy.hidePass
                          : loginCopy.showPass
                      }
                      className="absolute inset-y-0 right-1.5 my-auto flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted transition-colors hover:text-brand"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {passwordsMatch && !fieldErrors.confirmPassword ? (
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-success">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Password sudah cocok</span>
                    </span>
                  ) : null}
                  {fieldErrors.confirmPassword ? (
                    <p
                      id="reg-confirm-err"
                      className="mt-1 text-xs font-semibold text-danger"
                    >
                      {fieldErrors.confirmPassword}
                    </p>
                  ) : null}
                </div>

                {/* Primary CTA */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="signin-animate signin-delay-700 btn-press mt-1 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-brand-solid px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-solid-hover disabled:bg-surface-disabled disabled:text-ink-muted sm:text-[15px]"
                >
                  {submitting ? (
                    <Loader2
                      className="h-4 w-4 motion-safe:animate-spin"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{submitting ? t.submittingBtn : "Daftar Sekarang"}</span>
                </button>
              </form>

              <p className="signin-animate signin-delay-700 pt-1 text-center text-sm text-ink-muted">
                {t.haveAccount}{" "}
                <Link
                  href="/masuk"
                  className="font-bold text-brand hover:underline"
                >
                  Masuk
                </Link>
              </p>
            </div>
          </section>

          {/* Right Half: Clean Seamless Coastal Visual inside the same box */}
          <div
            aria-hidden="true"
            className="signin-slide-right relative hidden min-h-[580px] overflow-hidden border-l border-line bg-[#081b44] lg:block"
          >
            <Image
              src="/photos/hero-jelajahin.jpg"
              alt=""
              fill
              priority
              unoptimized
              sizes="(max-width: 1024px) 100vw, 540px"
              className="object-cover object-center"
            />

            {/* Subtle ocean blue edge gradient */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#061844]/20 via-transparent to-[#061332]/30" />
          </div>
        </div>
      </main>
    </div>
  );
}
