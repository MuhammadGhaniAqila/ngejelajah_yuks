"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { openLumiChat } from "@/components/AiAgentLauncher";
import { Navbar } from "@/components/Navbar";
import { ApiError, api, saveAuthSession } from "@/lib/api";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

type LoginField = "email" | "password";
type LoginErrorKey = "emailRequired" | "emailInvalid" | "passwordRequired";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function MasukPage() {
  const router = useRouter();
  const lang = useLang();
  const copy = getCopy(lang);
  const t = copy.masukPage;
  const ui = copy.ui;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<LoginField, LoginErrorKey>>
  >({});
  const [serverError, setServerError] = useState<{
    api?: string;
    fallback?: boolean;
  } | null>(null);

  const summaryRef = useRef<HTMLDivElement>(null);

  function validateField(
    field: LoginField,
    value: string
  ): LoginErrorKey | null {
    if (field === "email") {
      const trimmed = value.trim();
      if (!trimmed) return "emailRequired";
      if (!EMAIL_RE.test(trimmed)) return "emailInvalid";
      return null;
    }
    if (!value) return "passwordRequired";
    return null;
  }

  function handleFieldBlur(field: LoginField, value: string) {
    if (!value.trim()) return;
    const err = validateField(field, value);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (err) next[field] = err;
      else delete next[field];
      return next;
    });
  }

  function handleFieldChange(field: LoginField, value: string) {
    if (field === "email") setEmail(value);
    else setPassword(value);

    if (fieldErrors[field]) {
      const err = validateField(field, value);
      setFieldErrors((prev) => {
        const next = { ...prev };
        if (err) next[field] = err;
        else delete next[field];
        return next;
      });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const nextErrors: Partial<Record<LoginField, LoginErrorKey>> = {};
    const emailErr = validateField("email", email);
    const passErr = validateField("password", password);
    if (emailErr) nextErrors.email = emailErr;
    if (passErr) nextErrors.password = passErr;

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      window.requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await api.login({ email: email.trim(), password });
      saveAuthSession(res.token, res.user);
      router.push("/tiket-saya");
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError({ api: err.message });
      } else {
        setServerError({ fallback: true });
      }
      window.requestAnimationFrame(() => summaryRef.current?.focus());
    } finally {
      setSubmitting(false);
    }
  }

  const summaryItems: { id: string; message: string }[] = [];
  if (fieldErrors.email) {
    summaryItems.push({
      id: "login-email",
      message: ui.validation[fieldErrors.email],
    });
  }
  if (fieldErrors.password) {
    summaryItems.push({
      id: "login-password",
      message: ui.validation[fieldErrors.password],
    });
  }
  const serverMsg =
    serverError?.api ?? (serverError?.fallback ? t.errFallback : null);

  return (
    <div className="flex min-h-dvh flex-col bg-soft text-ink">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="page-shell flex flex-1 items-center justify-center py-8 md:py-12"
      >
        {/* Unified Single Auth Box combining Form + Showcase */}
        <div className="shadow-card grid w-full max-w-[1080px] overflow-hidden rounded-3xl border border-line bg-card lg:grid-cols-[1fr_1.04fr]">
          {/* Left Half: Sign-In Form */}
          <section
            aria-label={t.title}
            className="flex items-center justify-center p-6 sm:p-10 lg:p-12"
          >
            <div className="w-full max-w-[420px] space-y-6">
              <div className="space-y-2.5">
                <h1
                  className="signin-animate signin-delay-100 text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-[2.6rem] lg:leading-[1.12]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Selamat Datang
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
                  aria-labelledby="login-error-summary"
                  className="badge-red rounded-2xl border p-4 text-sm"
                >
                  <div className="flex items-center gap-2 font-bold">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <h2 id="login-error-summary">{ui.errorSummaryTitle}</h2>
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

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Email Glass Input Wrapper */}
                <div className="signin-animate signin-delay-400">
                  <label
                    htmlFor="login-email"
                    className="mb-1.5 block text-sm font-semibold text-ink-muted"
                  >
                    {t.emailLabel}{" "}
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
                      id="login-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="username"
                      spellCheck={false}
                      enterKeyHint="next"
                      required
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={
                        fieldErrors.email ? "login-email-err" : undefined
                      }
                      value={email}
                      onChange={(e) =>
                        handleFieldChange("email", e.target.value)
                      }
                      onBlur={(e) => handleFieldBlur("email", e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full rounded-2xl bg-transparent px-4 py-3.5 text-sm font-medium text-ink placeholder:text-ink-muted/75 focus:outline-none sm:text-[15px]"
                    />
                  </div>
                  {fieldErrors.email ? (
                    <p
                      id="login-email-err"
                      className="mt-1.5 text-xs font-semibold text-danger"
                    >
                      {ui.validation[fieldErrors.email]}
                    </p>
                  ) : null}
                </div>

                {/* Password Glass Input Wrapper */}
                <div className="signin-animate signin-delay-500">
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-sm font-semibold text-ink-muted"
                  >
                    {t.passwordLabel}{" "}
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
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      enterKeyHint="done"
                      required
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby={
                        fieldErrors.password ? "login-password-err" : undefined
                      }
                      value={password}
                      onChange={(e) =>
                        handleFieldChange("password", e.target.value)
                      }
                      onBlur={(e) =>
                        handleFieldBlur("password", e.target.value)
                      }
                      placeholder={t.passwordPlaceholder}
                      className="w-full rounded-2xl bg-transparent py-3.5 pr-12 pl-4 text-sm font-medium text-ink placeholder:text-ink-muted/75 focus:outline-none sm:text-[15px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-pressed={showPassword}
                      aria-label={showPassword ? t.hidePass : t.showPass}
                      className="absolute inset-y-0 right-1.5 my-auto flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted transition-colors hover:text-brand"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.password ? (
                    <p
                      id="login-password-err"
                      className="mt-1.5 text-xs font-semibold text-danger"
                    >
                      {ui.validation[fieldErrors.password]}
                    </p>
                  ) : null}
                </div>

                {/* Keep signed in + Need help row */}
                <div className="signin-animate signin-delay-600 flex items-center justify-between gap-3 pt-0.5 text-sm">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={rememberMe}
                    onClick={() => setRememberMe((v) => !v)}
                    className="inline-flex items-center gap-2.5 text-ink select-none"
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
                        rememberMe
                          ? "border-brand bg-brand-solid text-white"
                          : "border-line-input bg-card"
                      }`}
                    >
                      {rememberMe ? (
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                      ) : null}
                    </span>
                    <span className="font-medium text-ink">Tetap masuk</span>
                  </button>

                  <button
                    type="button"
                    data-lumi-trigger="true"
                    onClick={() =>
                      openLumiChat(
                        "Saya butuh bantuan untuk masuk atau lupa kata sandi akun Jelajahin."
                      )
                    }
                    className="font-semibold text-brand transition-colors hover:underline"
                  >
                    Butuh bantuan?
                  </button>
                </div>

                {/* Primary Sign In CTA (Jelajahin Royal Blue) */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="signin-animate signin-delay-700 btn-press inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-brand-solid px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-solid-hover disabled:bg-surface-disabled disabled:text-ink-muted sm:text-[15px]"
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

              <p className="signin-animate signin-delay-700 pt-1 text-center text-sm text-ink-muted">
                {t.noAccount}{" "}
                <Link
                  href="/daftar"
                  className="font-bold text-brand hover:underline"
                >
                  Daftar
                </Link>
              </p>
            </div>
          </section>

          {/* Right Half: Clean Seamless Coastal Visual inside the same box */}
          <div
            aria-hidden="true"
            className="signin-slide-right relative hidden min-h-[560px] overflow-hidden border-l border-line bg-[#081b44] lg:block"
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
