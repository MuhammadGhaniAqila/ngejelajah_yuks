"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ApiError, api, saveAuthSession } from "@/lib/api";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

export default function MasukPage() {
  const router = useRouter();
  const lang = useLang();
  const t = getCopy(lang).masukPage;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState<{
    api?: string;
    fallback?: boolean;
  } | null>(null);

  const errorMsg = errorState?.api ?? (errorState?.fallback ? t.errFallback : null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorState(null);
    try {
      const res = await api.login({ email, password });
      saveAuthSession(res.token, res.user);
      router.push("/tiket-saya");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorState({ api: err.message });
      } else {
        setErrorState({ fallback: true });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-full flex-col bg-soft text-ink">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12 sm:px-6"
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

          {errorMsg ? (
            <div
              role="alert"
              className="badge-red mt-4 rounded-xl border p-3 text-sm font-semibold"
            >
              {errorMsg}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-ink"
              >
                {t.emailLabel}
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-line-input bg-surface-input px-3.5 py-2 text-base text-ink placeholder:text-ink-muted"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-ink"
              >
                {t.passwordLabel}
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="min-h-[48px] w-full rounded-xl border border-line-input bg-surface-input py-2 pr-12 pl-3.5 text-base text-ink placeholder:text-ink-muted"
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
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-brand-solid px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-solid-hover disabled:bg-surface-disabled disabled:text-ink-muted"
            >
              {submitting ? t.submittingBtn : t.submitBtn}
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
