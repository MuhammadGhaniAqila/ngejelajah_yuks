"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Building2,
  Calendar,
  ChevronDown,
  Compass,
  Home,
  LogOut,
  Menu,
  Newspaper,
  QrCode,
  Ruler,
  Search,
  Sparkles,
  Tag,
  Ticket,
  Users,
  UtensilsCrossed,
  Waves,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { PreferenceControls } from "@/components/PreferenceControls";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuListItem,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  FILAMENT_ADMIN_URL,
  api,
  clearAuthSession,
  getSavedToken,
  useAuthUser,
} from "@/lib/api";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

type MobileGroupKey = "wahana" | "tiket" | "jelajah";

interface RichMenuItem {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  badge?: string;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthUser();
  const lang = useLang();
  const t = useMemo(() => getCopy(lang), [lang]);
  const dd = t.nav.dropdown;

  const ridesItems = useMemo<RichMenuItem[]>(
    () => [
      {
        href: "/wahana?zona=Ekstrem",
        title: t.nav.zoneExtreme,
        description: dd.zoneExtremeDesc,
        icon: Zap,
      },
      {
        href: "/wahana?zona=Keluarga",
        title: t.nav.zoneFamily,
        description: dd.zoneFamilyDesc,
        icon: Users,
      },
      {
        href: "/wahana?zona=Air",
        title: t.nav.zoneWater,
        description: dd.zoneWaterDesc,
        icon: Waves,
      },
    ],
    [t, dd]
  );

  const ticketItems = useMemo<RichMenuItem[]>(
    () => [
      {
        href: "/pesan",
        title: t.nav.bookTicket,
        description: dd.bookTicketDesc,
        icon: Ticket,
      },
      {
        href: "/promo",
        title: t.nav.seePromos,
        description: dd.seePromosDesc,
        icon: Tag,
        badge: lang === "en" ? "Deals" : "Promo",
      },
      {
        href: "/tiket-saya",
        title: t.nav.myTicketsQueues,
        description: dd.myTicketsDesc,
        icon: QrCode,
      },
      {
        href: "/wahana",
        title: dd.heightFilterTitle,
        description: dd.heightFilterDesc,
        icon: Ruler,
      },
    ],
    [t, dd, lang]
  );

  const exploreItems = useMemo<RichMenuItem[]>(
    () => [
      {
        href: "/acara",
        title: t.nav.eventsEntertainment,
        description: dd.eventsDesc,
        icon: Calendar,
      },
      {
        href: "/venue",
        title: t.nav.resortsVenues,
        description: dd.resortsDesc,
        icon: Building2,
      },
      {
        href: "/kuliner",
        title: t.nav.foodBeverages,
        description: dd.fnbDesc,
        icon: UtensilsCrossed,
      },
    ],
    [t, dd]
  );

  const mobileGroups = useMemo<
    {
      key: MobileGroupKey;
      label: string;
      icon: LucideIcon;
      paths: string[];
      items: RichMenuItem[];
    }[]
  >(
    () => [
      {
        key: "wahana",
        label: t.nav.rides,
        icon: Compass,
        paths: ["/wahana"],
        items: [
          {
            href: "/wahana",
            title: t.nav.allRides,
            description: dd.ridesFeatureDesc,
            icon: Compass,
          },
          ...ridesItems,
        ],
      },
      {
        key: "tiket",
        label: t.nav.ticketsPromos,
        icon: Ticket,
        paths: ["/pesan", "/promo", "/tiket-saya"],
        items: ticketItems.slice(0, 3),
      },
      {
        key: "jelajah",
        label: t.nav.explore,
        icon: Sparkles,
        paths: ["/acara", "/venue", "/kuliner"],
        items: exploreItems,
      },
    ],
    [t, dd, ridesItems, ticketItems, exploreItems]
  );

  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const [openMobileGroup, setOpenMobileGroup] =
    useState<MobileGroupKey | null>("wahana");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const menuOpen = openForPath === pathname;

  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenForPath(null);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, searchOpen]);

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

  const isRidesActive = pathname === "/wahana";
  const isTicketsActive = ["/pesan", "/promo", "/tiket-saya"].includes(
    pathname
  );
  const isExploreActive = ["/acara", "/venue", "/kuliner"].includes(pathname);

  return (
    <header className="safe-header sticky top-0 z-40 bg-nav text-ink">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
        {/* Left Zone: Brand Emblem + Outfit Wordmark */}
        <Link
          href="/"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-full pr-1 text-brand transition-opacity hover:opacity-85"
        >
          <Image
            src="/photos/logo-jelajahin.jpg"
            alt=""
            width={36}
            height={36}
            priority
            className="h-9 w-9 shrink-0 rounded-full bg-white object-cover ring-1 ring-line"
          />
          <span
            className="text-base font-extrabold tracking-[0.08em] uppercase sm:text-lg"
            style={{ fontFamily: "var(--font-logo)" }}
          >
            Jelajahin
          </span>
        </Link>

        {/* Center Zone: Spacious Single-Row Rich Navigation Menu */}
        <div className="hidden flex-1 items-center justify-center lg:flex">
          <NavigationMenu ariaLabel={t.nav.mainAria}>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuLink href="/" isActive={pathname === "/"}>
                  {t.nav.home}
                </NavigationMenuLink>
              </NavigationMenuItem>

              {/* Dropdown 1: Featured Left Card + 3 Rich Description Items */}
              <NavigationMenuItem value="wahana">
                <NavigationMenuTrigger isActive={isRidesActive}>
                  {t.nav.rides}
                </NavigationMenuTrigger>
                <NavigationMenuContent
                  align="start"
                  className="w-[510px] xl:w-[540px]"
                >
                  <ul className="grid list-none grid-cols-[0.82fr_1fr] gap-2.5">
                    <li className="row-span-3">
                      <NavigationMenuLink
                        href="/wahana"
                        className="hero-aurora group flex h-full flex-col justify-between rounded-xl bg-[#0033A0] p-4 text-white no-underline transition-transform duration-200 hover:scale-[1.01]"
                      >
                        <div>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-[#FFF4CC] backdrop-blur-xs">
                            <Compass
                              className="h-3.5 w-3.5 text-[#FFB800]"
                              aria-hidden="true"
                            />
                            <span>{dd.ridesFeatureTag}</span>
                          </span>
                          <p
                            className="mt-4 text-lg font-bold tracking-tight text-white"
                            style={{ fontFamily: "var(--font-display)" }}
                          >
                            {dd.ridesFeatureTitle}
                          </p>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#E2EEFF]">
                            {dd.ridesFeatureDesc}
                          </p>
                        </div>
                        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#FFB800]">
                          <span>{dd.ridesFeatureCta}</span>
                          <ArrowRight
                            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </NavigationMenuLink>
                    </li>
                    {ridesItems.map((item) => (
                      <NavigationMenuListItem
                        key={item.href}
                        href={item.href}
                        title={item.title}
                        description={item.description}
                        icon={item.icon}
                      />
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              {/* Dropdown 2: 2-Column Rich Grid */}
              <NavigationMenuItem value="tiket">
                <NavigationMenuTrigger isActive={isTicketsActive}>
                  {t.nav.ticketsPromos}
                </NavigationMenuTrigger>
                <NavigationMenuContent
                  align="center"
                  className="w-[520px] xl:w-[560px]"
                >
                  <ul className="grid list-none grid-cols-2 gap-1.5">
                    {ticketItems.map((item) => (
                      <NavigationMenuListItem
                        key={`${item.href}-${item.title}`}
                        href={item.href}
                        title={item.title}
                        description={item.description}
                        icon={item.icon}
                        badge={item.badge}
                      />
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              {/* Dropdown 3: Vertical Icon + Description List */}
              <NavigationMenuItem value="jelajah">
                <NavigationMenuTrigger isActive={isExploreActive}>
                  {t.nav.explore}
                </NavigationMenuTrigger>
                <NavigationMenuContent align="center" className="w-[340px]">
                  <ul className="grid list-none grid-cols-1 gap-1">
                    {exploreItems.map((item) => (
                      <NavigationMenuListItem
                        key={item.href}
                        href={item.href}
                        title={item.title}
                        description={item.description}
                        icon={item.icon}
                      />
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink
                  href="/blog"
                  isActive={pathname === "/blog"}
                >
                  {t.nav.blog}
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* Right Zone: Search, Language/Theme Controls, & Auth */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          {/* Desktop Search */}
          <div className="hidden items-center lg:flex">
            {searchOpen ? (
              <form
                onSubmit={handleSearchSubmit}
                className="nav-glass-btn flex h-10 items-center gap-1 rounded-full border px-3"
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
                  className="btn-press inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-solid text-white"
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
                className="btn-press inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-sky hover:text-brand"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <PreferenceControls />

          {/* Desktop Auth Actions (Masuk + Frosted Daftar pill) */}
          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <>
                {user.role === "admin" || user.role === "operator" ? (
                  <a
                    href={FILAMENT_ADMIN_URL}
                    className="btn-press badge-amber-soft inline-flex h-10 items-center whitespace-nowrap rounded-full border border-[#FFB800] px-3.5 text-xs font-bold transition-colors hover:bg-[#FFB800] hover:text-[#0F2347]"
                  >
                    {t.nav.adminPanel}
                  </a>
                ) : null}
                <Link
                  href="/tiket-saya"
                  className="nav-glass-btn btn-press inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 text-xs font-bold transition-colors"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-solid text-[11px] font-bold text-white">
                    {user.nama_lengkap.charAt(0).toUpperCase()}
                  </span>
                  <span>{user.nama_lengkap.split(" ")[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label={t.nav.logout}
                  title={t.nav.logout}
                  className="nav-glass-btn btn-press inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-semibold transition-colors hover:border-[#FCA5A5] hover:text-danger"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden xl:inline">{t.nav.logout}</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/masuk"
                  aria-current={pathname === "/masuk" ? "page" : undefined}
                  className="btn-press inline-flex h-10 items-center whitespace-nowrap rounded-full px-3 text-sm font-semibold text-ink-muted transition-colors hover:text-ink"
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/daftar"
                  aria-current={pathname === "/daftar" ? "page" : undefined}
                  className="nav-glass-btn btn-press inline-flex h-10 items-center whitespace-nowrap rounded-full border px-4 text-sm font-bold transition-colors"
                >
                  {t.nav.register}
                </Link>
              </>
            )}
          </div>

          {/* Mobile & Tablet Menu Toggle */}
          <button
            type="button"
            className="nav-glass-btn btn-press inline-flex h-10 min-w-[44px] items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-colors lg:hidden"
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

      {/* Mobile & Tablet Accordion Navigation Drawer */}
      {menuOpen ? (
        <div
          id="mobile-nav-panel"
          className="max-h-[calc(100dvh-4.25rem)] overflow-y-auto border-t border-line bg-canvas px-4 py-4 text-ink lg:hidden"
        >
          <form onSubmit={handleSearchSubmit} className="mb-3 flex gap-2">
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={t.nav.searchMobilePlaceholder}
              aria-label={t.nav.searchAria}
              className="min-h-[44px] flex-1 rounded-full border border-line-input bg-soft px-4 py-2 text-base text-ink placeholder:text-ink-muted sm:text-sm"
            />
            <button
              type="submit"
              aria-label={t.nav.searchSubmit}
              className="btn-press inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-brand-solid text-white"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <nav aria-label={t.nav.mobileAria} className="flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setOpenForPath(null)}
              aria-current={pathname === "/" ? "page" : undefined}
              className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                pathname === "/" ? "bg-sky text-brand" : "text-ink hover:bg-soft"
              }`}
            >
              <Home
                className={`h-4 w-4 shrink-0 ${
                  pathname === "/" ? "text-brand" : "text-ink-muted"
                }`}
                aria-hidden="true"
              />
              <span>{t.nav.home}</span>
            </Link>

            {mobileGroups.map((group) => {
              const isExpanded = openMobileGroup === group.key;
              const isActiveGroup = group.paths.includes(pathname);
              const GroupIcon = group.icon;
              return (
                <div
                  key={group.key}
                  className="overflow-hidden rounded-xl border border-line-soft bg-soft/45"
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setOpenMobileGroup((prev) =>
                        prev === group.key ? null : group.key
                      )
                    }
                    className={`flex min-h-[44px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-sm font-bold transition-colors ${
                      isActiveGroup ? "text-brand" : "text-ink"
                    }`}
                  >
                    <span className="inline-flex items-center gap-3">
                      <GroupIcon
                        className={`h-4 w-4 shrink-0 ${
                          isActiveGroup ? "text-brand" : "text-ink-muted"
                        }`}
                        aria-hidden="true"
                      />
                      <span>{group.label}</span>
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-ink-muted transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isExpanded ? (
                    <ul className="space-y-1 border-t border-line-soft bg-card p-2">
                      {group.items.map((item) => {
                        const ItemIcon = item.icon;
                        return (
                          <li key={`${group.key}-${item.href}-${item.title}`}>
                            <Link
                              href={item.href}
                              onClick={() => setOpenForPath(null)}
                              className="flex items-start gap-2.5 rounded-lg p-2 transition-colors hover:bg-sky/75"
                            >
                              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky text-brand">
                                <ItemIcon
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-xs font-bold text-ink">
                                  {item.title}
                                </span>
                                <span className="mt-0.5 line-clamp-2 block text-[11px] leading-snug text-ink-muted">
                                  {item.description}
                                </span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </div>
              );
            })}

            <Link
              href="/blog"
              onClick={() => setOpenForPath(null)}
              aria-current={pathname === "/blog" ? "page" : undefined}
              className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                pathname === "/blog"
                  ? "bg-sky text-brand"
                  : "text-ink hover:bg-soft"
              }`}
            >
              <Newspaper
                className={`h-4 w-4 shrink-0 ${
                  pathname === "/blog" ? "text-brand" : "text-ink-muted"
                }`}
                aria-hidden="true"
              />
              <span>{t.nav.mobileBlog}</span>
            </Link>

            <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
              <Link
                href="/pesan"
                onClick={() => setOpenForPath(null)}
                className="btn-press inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#FFB800] px-4 text-sm font-bold text-[#0F2347]"
              >
                {t.nav.bookTicket}
              </Link>

              {user ? (
                <div className="mt-1 space-y-2 border-t border-line-soft pt-3">
                  {user.role === "admin" || user.role === "operator" ? (
                    <a
                      href={FILAMENT_ADMIN_URL}
                      onClick={() => setOpenForPath(null)}
                      className="btn-press badge-amber-soft inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#FFB800] px-4 text-sm font-bold"
                    >
                      {t.nav.adminFilament}
                    </a>
                  ) : null}
                  <div className="flex items-center justify-between gap-2 px-1 pt-1">
                    <span className="text-sm font-bold text-ink">
                      {user.nama_lengkap}
                    </span>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="btn-press badge-red inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-xs font-bold"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.nav.logout}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/masuk"
                    onClick={() => setOpenForPath(null)}
                    className="btn-press inline-flex min-h-[44px] items-center justify-center rounded-full border border-line-brand px-4 text-sm font-bold text-brand"
                  >
                    {t.nav.login}
                  </Link>
                  <Link
                    href="/daftar"
                    onClick={() => setOpenForPath(null)}
                    className="btn-press inline-flex min-h-[44px] items-center justify-center rounded-full bg-brand-solid px-4 text-sm font-bold text-white"
                  >
                    {t.nav.register}
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
