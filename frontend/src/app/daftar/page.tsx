"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { api, ApiError, saveAuthSession } from "@/lib/api";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

export default function DaftarPage() {
  const router = useRouter();
  const lang = useLang();
  const t = getCopy(lang).daftarPage;

  const [namaLengkap, setNamaLengkap] = useState("");
  const [email, setEmail] = useState("");
  const [nik, setNik] = useState("");
  const [noWa, setNoWa] = useState("");
  const [password, setPassword] = useState("");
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
      const res = await api.register({
        nama_lengkap: namaLengkap,
        email,
        password,
        nik,
        no_wa: noWa,
      });
      saveAuthSession(res.token, res.user);
      router.push("/pesan");
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors) {
          const firstField = Object.values(err.errors)[0];
          setErrorState({ api: firstField?.[0] || err.message });
        } else {
          setErrorState({ api: err.message });
        }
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
        className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12"
      >
        <div className="shadow-card rounded-2xl border border-line bg-card p-6 sm:p-8">
          <h1
            className="text-3xl font-bold tracking-tight text-brand"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {t.title}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">{t.sub}</p>

          {errorMsg ? (
            <div
              role="alert"
              className="badge-red mt-4 rounded-xl border px-4 py-3 text-sm font-semibold"
            >
              {errorMsg}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reg-nama"
                className="block text-sm font-semibold text-ink"
              >
                {t.nameLabel}
              </label>
              <input
                id="reg-nama"
                name="nama_lengkap"
                type="text"
                required
                autoComplete="name"
                value={namaLengkap}
                onChange={(e) => setNamaLengkap(e.target.value)}
                placeholder={t.namePlaceholder}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-line-input bg-surface-input px-3.5 py-2 text-base text-ink placeholder:text-ink-muted"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-sm font-semibold text-ink"
              >
                {t.emailLabel}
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-line-input bg-surface-input px-3.5 py-2 text-base text-ink placeholder:text-ink-muted"
              />
            </div>

            <div>
              <label
                htmlFor="reg-nik"
                className="block text-sm font-semibold text-ink"
              >
                {t.nikLabel}
              </label>
              <input
                id="reg-nik"
                name="nik"
                type="text"
                required
                inputMode="numeric"
                minLength={16}
                maxLength={16}
                pattern="\d{16}"
                value={nik}
                onChange={(e) => setNik(e.target.value.replace(/\D/g, ""))}
                placeholder={t.nikPlaceholder}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-line-input bg-surface-input px-3.5 py-2 text-base tabular-nums text-ink placeholder:text-ink-muted"
              />
            </div>

            <div>
              <label
                htmlFor="reg-wa"
                className="block text-sm font-semibold text-ink"
              >
                {t.waLabel}
              </label>
              <input
                id="reg-wa"
                name="no_wa"
                type="tel"
                required
                autoComplete="tel"
                inputMode="tel"
                value={noWa}
                onChange={(e) => setNoWa(e.target.value)}
                placeholder="081234567890"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-line-input bg-surface-input px-3.5 py-2 text-base tabular-nums text-ink placeholder:text-ink-muted"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-sm font-semibold text-ink"
              >
                {t.passLabel}
              </label>
              <input
                id="reg-password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                aria-describedby="reg-pass-hint"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.passPlaceholder}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-line-input bg-surface-input px-3.5 py-2 text-base text-ink placeholder:text-ink-muted"
              />
              <span
                id="reg-pass-hint"
                className="mt-1 block text-xs text-ink-muted"
              >
                {t.passHint}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-brand-solid px-5 py-3 text-sm font-bold text-white hover:bg-brand-solid-hover disabled:bg-surface-disabled disabled:text-ink-muted"
            >
              {submitting ? t.submittingBtn : t.submitBtn}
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
