"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Menu, Search, UserRound, X } from "lucide-react";
import { PreferenceControls } from "@/components/PreferenceControls";
import {
  FILAMENT_ADMIN_URL,
  api,
  clearAuthSession,
  getSavedToken,
  useAuthUser,
} from "@/lib/api";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

type MenuKey = "wahana" | "tiket" | "jelajah" | null;

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthUser();
  const lang = useLang();
  const t = useMemo(() => getCopy(lang), [lang]);

  const dropdowns = useMemo<
    Record<
      Exclude<MenuKey, null>,
      { label: string; paths: string[]; items: { href: string; label: string }[] }
    >
  >(
    () => ({
      wahana: {
        label: t.nav.rides,
        paths: ["/wahana"],
        items: [
          { href: "/wahana", label: t.nav.allRides },
          { href: "/wahana?zona=Ekstrem", label: t.nav.zoneExtreme },
          { href: "/wahana?zona=Keluarga", label: t.nav.zoneFamily },
          { href: "/wahana?zona=Air", label: t.nav.zoneWater },
        ],
      },
      tiket: {
        label: t.nav.ticketsPromos,
        paths: ["/pesan", "/promo", "/tiket-saya"],
        items: [
          { href: "/pesan", label: t.nav.bookTicket },
          { href: "/promo", label: t.nav.seePromos },
          { href: "/tiket-saya", label: t.nav.myTicketsQueues },
        ],
      },
      jelajah: {
        label: t.nav.explore,
        paths: ["/acara", "/venue", "/kuliner"],
        items: [
          { href: "/acara", label: t.nav.eventsEntertainment },
          { href: "/venue", label: t.nav.resortsVenues },
          { href: "/kuliner", label: t.nav.foodBeverages },
        ],
      },
    }),
    [t]
  );

  const mobileLinks = useMemo(
    () => [
      { href: "/", label: t.nav.home },
      { href: "/pesan", label: t.nav.bookTicket },
      { href: "/promo", label: t.nav.mobilePromo },
      { href: "/wahana", label: t.nav.mobileCatalog },
      { href: "/acara", label: t.nav.eventsEntertainment },
      { href: "/venue", label: t.nav.resortsVenues },
      { href: "/kuliner", label: t.nav.foodBeverages },
      { href: "/blog", label: t.nav.mobileBlog },
      { href: "/tiket-saya", label: t.nav.myTicketsQueues },
    ],
    [t]
  );

  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<MenuKey>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const navAreaRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const menuOpen = openForPath === pathname;

  useEffect(() => {
    if (!menuOpen && !openDropdown && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenForPath(null);
        setOpenDropdown(null);
        setSearchOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (
        openDropdown &&
        navAreaRef.current &&
        !navAreaRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, [menuOpen, openDropdown, searchOpen]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchText.trim();
    setSearchOpen(false);
    setOpenForPath(null);
    router.push(
      trimmed ? `/wahana?q=${encodeURIComponent(trimmed)}` : "/wahana"
    );
  }

  async function handleLogout() {
    const token = getSavedToken();
    if (token) {
      try {
        await api.logout();
      } catch {
        // Ignore network errors when clearing local session
      }
    }
    clearAuthSession();
    setOpenForPath(null);
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-nav text-ink backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-3 sm:gap-3 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full pr-1 text-brand sm:gap-2.5 sm:pr-2"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/photos/logo-jelajahin.jpg"
            alt=""
            width={40}
            height={40}
            className="h-9 w-9 shrink-0 rounded-full bg-white object-cover sm:h-10 sm:w-10"
          />
          <span
            className="text-lg font-bold tracking-tight uppercase sm:text-xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Jelajahin
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {/* Desktop Single-Row Navigation */}
          <div ref={navAreaRef} className="hidden items-center gap-1.5 lg:gap-2 md:flex">
            <nav aria-label={t.nav.mainAria} className="flex items-center gap-0.5">
              <Link
                href="/"
                aria-current={pathname === "/" ? "page" : undefined}
                className={`relative inline-flex min-h-[44px] items-center whitespace-nowrap px-2.5 py-2 text-sm font-semibold transition-colors lg:px-3 ${
                  pathname === "/"
                    ? "text-brand"
                    : "text-ink-muted hover:text-brand"
                }`}
              >
                <span>{t.nav.home}</span>
                {pathname === "/" ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2.5 bottom-1.5 h-[2px] rounded-full bg-brand-solid lg:inset-x-3"
                  />
                ) : null}
              </Link>

              {(Object.keys(dropdowns) as Exclude<MenuKey, null>[]).map((key) => {
                const group = dropdowns[key];
                const isOpen = openDropdown === key;
                const isActive = group.paths.includes(pathname);
                return (
                  <div key={key} className="relative">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      onClick={() =>
                        setOpenDropdown((prev) => (prev === key ? null : key))
                      }
                      className={`relative inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap px-2.5 py-2 text-sm font-semibold transition-colors lg:px-3 ${
                        isActive
                          ? "text-brand"
                          : "text-ink-muted hover:text-brand"
                      }`}
                    >
                      <span>{group.label}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                      {isActive ? (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-2.5 bottom-1.5 h-[2px] rounded-full bg-brand-solid lg:inset-x-3"
                        />
                      ) : null}
                    </button>

                    {isOpen ? (
                      <div
                        role="menu"
                        aria-label={group.label}
                        className="shadow-card absolute top-full left-0 z-50 mt-1.5 w-52 rounded-2xl border border-line bg-card p-1.5"
                      >
                        {group.items.map((sub) => (
                          <Link
                            key={sub.href}
                            role="menuitem"
                            href={sub.href}
                            onClick={() => setOpenDropdown(null)}
                            className="flex min-h-[40px] items-center rounded-xl px-3 py-2 text-xs font-semibold text-ink transition-colors hover:bg-sky hover:text-brand"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}

              <Link
                href="/blog"
                aria-current={pathname === "/blog" ? "page" : undefined}
                className={`relative inline-flex min-h-[44px] items-center whitespace-nowrap px-2.5 py-2 text-sm font-semibold transition-colors lg:px-3 ${
                  pathname === "/blog"
                    ? "text-brand"
                    : "text-ink-muted hover:text-brand"
                }`}
              >
                <span>{t.nav.blog}</span>
                {pathname === "/blog" ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2.5 bottom-1.5 h-[2px] rounded-full bg-brand-solid lg:inset-x-3"
                  />
                ) : null}
              </Link>
            </nav>

            {searchOpen ? (
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-1 rounded-full border border-line-input bg-soft px-3 py-1"
              >
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={t.nav.searchPlaceholder}
                  aria-label={t.nav.searchAria}
                  className="w-28 bg-transparent py-1 text-xs text-ink placeholder:text-ink-muted focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label={t.nav.searchSubmit}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-solid text-white"
                >
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={t.nav.menuCloseSearch}
                  onClick={() => setSearchOpen(false)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-muted hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                aria-label={t.nav.menuOpenSearch}
                aria-expanded={searchOpen}
                onClick={() => {
                  setSearchOpen(true);
                  setTimeout(() => searchInputRef.current?.focus(), 0);
                }}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-ink transition-colors hover:bg-sky hover:text-brand"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            {user ? (
              <div className="flex items-center gap-1.5">
                {user.role === "admin" || user.role === "operator" ? (
                  <a
                    href={FILAMENT_ADMIN_URL}
                    className="badge-amber-soft inline-flex min-h-[40px] items-center whitespace-nowrap rounded-full border border-[#FFB800] px-3 py-1.5 text-xs font-bold transition-colors hover:bg-[#FFB800] hover:text-[#0F2347]"
                  >
                    {t.nav.adminPanel}
                  </a>
                ) : null}
                <Link
                  href="/tiket-saya"
                  className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full border border-line-brand bg-sky px-3 py-1.5 text-xs font-bold text-brand transition-colors hover:bg-brand-solid hover:text-white"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-solid text-[11px] font-bold text-white">
                    {user.nama_lengkap.charAt(0).toUpperCase()}
                  </span>
                  <span>{user.nama_lengkap.split(" ")[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-full border border-line-input px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:border-line-brand hover:text-brand"
                >
                  {t.nav.logout}
                </button>
              </div>
            ) : (
              <Link
                href="/masuk"
                aria-current={pathname === "/masuk" ? "page" : undefined}
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-full border border-line-brand bg-card px-3.5 py-1.5 text-xs font-bold text-brand transition-colors hover:bg-brand-solid hover:text-white"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-solid text-white">
                  <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>{t.nav.login}</span>
              </Link>
            )}
          </div>

          <PreferenceControls />

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-full border border-line-input bg-soft px-3 py-2 text-xs font-bold text-brand md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={t.nav.menuBtn}
            onClick={() => setOpenForPath(menuOpen ? null : pathname)}
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{t.nav.menuBtn}</span>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div
          id="mobile-nav-panel"
          className="border-t border-line bg-canvas px-4 py-4 md:hidden"
        >
          <form onSubmit={handleSearchSubmit} className="mb-3 flex gap-2">
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={t.nav.searchMobilePlaceholder}
              aria-label={t.nav.searchAria}
              className="min-h-[44px] flex-1 rounded-full border border-line-input bg-soft px-4 py-2 text-sm text-ink placeholder:text-ink-muted"
            />
            <button
              type="submit"
              aria-label={t.nav.searchSubmit}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-brand-solid text-white"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <nav aria-label={t.nav.mobileAria} className="flex flex-col gap-1">
            {mobileLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenForPath(null)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    active
                      ? "bg-sky text-brand"
                      : "text-ink hover:bg-soft"
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <div className="mt-2 flex flex-col gap-2 border-t border-line pt-3">
              {user ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <span className="text-sm font-bold text-ink">
                      {user.nama_lengkap}
                    </span>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex min-h-[44px] items-center rounded-full border border-line-input px-4 text-xs font-semibold text-ink-muted"
                    >
                      {t.nav.logout}
                    </button>
                  </div>
                  {user.role === "admin" || user.role === "operator" ? (
                    <a
                      href={FILAMENT_ADMIN_URL}
                      onClick={() => setOpenForPath(null)}
                      className="badge-amber-soft inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#FFB800] px-4 text-sm font-bold"
                    >
                      {t.nav.adminFilament}
                    </a>
                  ) : null}
                </div>
              ) : (
                <Link
                  href="/masuk"
                  onClick={() => setOpenForPath(null)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-line-brand px-4 text-sm font-bold text-brand"
                >
                  {t.nav.login}
                </Link>
              )}
              <Link
                href="/pesan"
                onClick={() => setOpenForPath(null)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#FFB800] px-4 text-sm font-bold text-[#0F2347]"
              >
                {t.nav.bookTicket}
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
