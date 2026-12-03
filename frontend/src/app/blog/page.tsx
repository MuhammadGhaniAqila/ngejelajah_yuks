"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BookOpen, Check, Clock, Newspaper } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { PhotoSlot } from "@/components/PhotoSlot";
import {
  PortalDetailDialog,
  type PortalModalItem,
} from "@/components/PortalDetailDialog";
import { GlowCard } from "@/components/ui/spotlight-card";
import { api } from "@/lib/api";
import { formatCategoryName, getCopy, localizeBlog } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import type { BlogPost } from "@/lib/types";

const KATEGORI_TABS = [
  "Semua",
  "Panduan Kunjungan",
  "Tips Wahana",
  "Kuliner & Menginap",
] as const;

export default function BlogPage() {
  const lang = useLang();
  const copy = useMemo(() => getCopy(lang), [lang]);
  const t = copy.blogPage;

  const [blogList, setBlogList] = useState<BlogPost[]>([]);
  const [kategori, setKategori] =
    useState<(typeof KATEGORI_TABS)[number]>("Semua");
  const [selectedModal, setSelectedModal] = useState<PortalModalItem | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadBlog = useCallback(() => {
    setLoading(true);
    setHasError(false);
    return api
      .getBlog()
      .then((data) => setBlogList(data))
      .catch(() => setHasError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getBlog()
      .then((data) => {
        if (active) setBlogList(data);
      })
      .catch(() => {
        if (active) setHasError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const list =
      kategori === "Semua"
        ? blogList
        : blogList.filter((b) => b.kategori === kategori);
    return list.map((b) => localizeBlog(b, lang));
  }, [kategori, blogList, lang]);

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="border-b border-line bg-soft py-10 md:py-12">
          <div className="page-shell">
            <PageBreadcrumb current={copy.nav.mobileBlog} />
            <div className="inline-flex items-center gap-2 rounded-full bg-sky px-3 py-1 text-xs font-bold text-brand">
              <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.badge}</span>
            </div>
            <h1
              className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t.title}
            </h1>
            <p className="mt-2 max-w-[65ch] text-sm text-ink-muted sm:text-base">
              {t.sub}
            </p>
          </div>
        </section>

        <section className="py-10 md:py-14">
          <div className="page-shell">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label={t.filterAria}
              >
                {KATEGORI_TABS.map((opt) => {
                  const active = kategori === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setKategori(opt)}
                      aria-pressed={active}
                      className={`btn-press inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full border-2 px-4 py-2 text-xs font-bold transition-colors ${
                        active
                          ? "border-brand-solid bg-brand-solid text-white"
                          : "border-line bg-card text-ink-muted hover:border-line-brand hover:text-brand"
                      }`}
                    >
                      {active ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : null}
                      <span>{formatCategoryName(opt, lang)}</span>
                    </button>
                  );
                })}
              </div>
              {!loading ? (
                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs font-semibold tabular-nums text-ink-muted"
                >
                  {copy.ui.showingResults(filtered.length, blogList.length)}
                </p>
              ) : null}
            </div>

            {hasError ? (
              <div
                role="alert"
                className="badge-red mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm font-semibold"
              >
                <span>{t.loadErr}</span>
                <button
                  type="button"
                  onClick={loadBlog}
                  className="btn-press rounded-full bg-brand-solid px-4 py-1.5 text-xs font-bold text-white"
                >
                  {t.reloadBtn}
                </button>
              </div>
            ) : null}

            {loading ? (
              <div className="mt-7 grid gap-5 md:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-80 animate-pulse rounded-2xl border border-line bg-soft"
                  />
                ))}
              </div>
            ) : (
              <div className="stagger-grid mt-8 grid gap-7 md:grid-cols-3 lg:gap-8">
                {filtered.map((post) => (
                  <GlowCard
                    key={post.id}
                    as="article"
                    glowColor="lumi"
                    className="interactive-card group flex flex-col overflow-hidden rounded-2xl border border-line bg-card"
                  >
                    <div className="aspect-video w-full border-b border-line">
                      <PhotoSlot
                        src={post.gambar_url}
                        alt={post.judul}
                        label={copy.home.photoArticle}
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-ink-muted">
                          <span className="rounded-full bg-sky px-3 py-1 font-bold text-brand">
                            {formatCategoryName(post.kategori, lang)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {post.waktu_baca}
                          </span>
                        </div>
                        <h2
                          className="mt-3 text-lg font-bold leading-snug text-ink"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {post.judul}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                          {post.ringkasan}
                        </p>
                      </div>

                      <footer className="mt-5 flex items-center justify-between border-t border-line-soft pt-4">
                        <span className="text-xs font-medium text-ink-muted">
                          {post.tanggal}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedModal({
                              badge: formatCategoryName(post.kategori, lang),
                              title: post.judul,
                              meta: `${post.tanggal} · ${post.waktu_baca}`,
                              description: post.ringkasan,
                              paragraphs: post.isi,
                              ctaLabel: t.ctaModal,
                              ctaHref: "/pesan",
                              imageUrl: post.gambar_url,
                              photoLabel: copy.home.photoArticle,
                            })
                          }
                          className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line-brand bg-card px-4 py-1.5 text-xs font-bold text-brand hover:bg-brand-solid hover:border-brand-solid hover:text-white"
                        >
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.readBtn}</span>
                        </button>
                      </footer>
                    </div>
                  </GlowCard>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />

      <PortalDetailDialog
        item={selectedModal}
        onClose={() => setSelectedModal(null)}
      />
    </div>
  );
}
