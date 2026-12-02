"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AlertCircle, Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { Footer } from "@/components/Footer";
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
        className="mx-auto flex w-full max-w-lg flex-1 items-center px-5 py-14 sm:px-8 md:py-20"
      >
        <div className="shadow-card w-full rounded-3xl border border-line bg-card p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-bold text-brand uppercase">
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{t.eyebrow}</span>
          </div>
          <h1
            className="mt-2 text-2xl font-bold text-ink"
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
              aria-labelledby="login-error-summary"
              className="badge-red mt-4 rounded-xl border p-3.5 text-sm"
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

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-ink"
              >
                {t.emailLabel}{" "}
                <span aria-hidden="true" className="text-danger">
                  *
                </span>
              </label>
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
                onChange={(e) => handleFieldChange("email", e.target.value)}
                onBlur={(e) => handleFieldBlur("email", e.target.value)}
                placeholder="nama@email.com"
                className={`mt-1.5 min-h-[48px] w-full rounded-xl border bg-surface-input px-3.5 py-2 text-base text-ink placeholder:text-ink-muted ${
                  fieldErrors.email
                    ? "border-[#DC2626]"
                    : "border-line-input"
                }`}
              />
              {fieldErrors.email ? (
                <p
                  id="login-email-err"
                  className="mt-1.5 text-xs font-semibold text-danger"
                >
                  {ui.validation[fieldErrors.email]}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-ink"
              >
                {t.passwordLabel}{" "}
                <span aria-hidden="true" className="text-danger">
                  *
                </span>
              </label>
              <div className="relative mt-1.5">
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
                  onBlur={(e) => handleFieldBlur("password", e.target.value)}
                  placeholder={t.passwordPlaceholder}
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
                  aria-label={showPassword ? t.hidePass : t.showPass}
                  className="absolute inset-y-0 right-1 my-auto flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted hover:text-brand"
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

            <button
              type="submit"
              disabled={submitting}
              className="btn-press inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-brand-solid px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-solid-hover disabled:bg-surface-disabled disabled:text-ink-muted"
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

          <p className="mt-6 text-center text-sm text-ink-muted">
            {t.noAccount}{" "}
            <Link
              href="/daftar"
              className="font-bold text-brand underline hover:opacity-85"
            >
              {t.registerLink}
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
