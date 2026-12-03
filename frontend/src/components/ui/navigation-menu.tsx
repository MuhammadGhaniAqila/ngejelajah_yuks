"use client";

import Link from "next/link";
import * as React from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";

interface NavigationMenuContextValue {
  activeValue: string | null;
  openMenu: (value: string) => void;
  toggleMenu: (value: string) => void;
  scheduleClose: () => void;
  cancelClose: () => void;
  closeImmediately: () => void;
  registerTrigger: (value: string, el: HTMLButtonElement | null) => void;
  focusTriggerByOffset: (currentValue: string, delta: -1 | 1) => void;
  focusFirstLinkInContent: (value: string) => void;
  registerContent: (value: string, el: HTMLDivElement | null) => void;
}

const NavigationMenuContext =
  React.createContext<NavigationMenuContextValue | null>(null);

const NavigationMenuItemContext = React.createContext<string | null>(null);

function useNavigationMenu() {
  const ctx = React.useContext(NavigationMenuContext);
  if (!ctx) {
    throw new Error(
      "NavigationMenu subcomponents must be used within <NavigationMenu>"
    );
  }
  return ctx;
}

export function navigationMenuTriggerStyle(isActive = false): string {
  return `btn-press group relative z-10 inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-4 text-sm whitespace-nowrap transition-colors ${
    isActive
      ? "font-bold text-ink"
      : "font-medium text-ink-muted hover:text-ink"
  }`;
}

export function NavigationMenu({
  children,
  className = "",
  ariaLabel,
}: {
  children: React.ReactNode;
  className?: string;
  ariaLabel: string;
}) {
  const [activeValue, setActiveValue] = React.useState<string | null>(null);
  const rootRef = React.useRef<HTMLElement>(null);
  const closeTimerRef = React.useRef<number | null>(null);
  const triggersRef = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const contentsRef = React.useRef<Map<string, HTMLDivElement>>(new Map());

  const cancelClose = React.useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeImmediately = React.useCallback(() => {
    cancelClose();
    setActiveValue(null);
  }, [cancelClose]);

  const scheduleClose = React.useCallback(() => {
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveValue(null);
    }, 170);
  }, [cancelClose]);

  const openMenu = React.useCallback(
    (value: string) => {
      cancelClose();
      setActiveValue(value);
    },
    [cancelClose]
  );

  const toggleMenu = React.useCallback(
    (value: string) => {
      cancelClose();
      setActiveValue((prev) => (prev === value ? null : value));
    },
    [cancelClose]
  );

  const registerTrigger = React.useCallback(
    (value: string, el: HTMLButtonElement | null) => {
      if (el) triggersRef.current.set(value, el);
      else triggersRef.current.delete(value);
    },
    []
  );

  const registerContent = React.useCallback(
    (value: string, el: HTMLDivElement | null) => {
      if (el) contentsRef.current.set(value, el);
      else contentsRef.current.delete(value);
    },
    []
  );

  const focusTriggerByOffset = React.useCallback(
    (currentValue: string, delta: -1 | 1) => {
      const keys = Array.from(triggersRef.current.keys());
      const idx = keys.indexOf(currentValue);
      if (idx === -1 || keys.length === 0) return;
      const nextKey = keys[(idx + delta + keys.length) % keys.length];
      triggersRef.current.get(nextKey)?.focus();
      if (activeValue !== null) {
        setActiveValue(nextKey);
      }
    },
    [activeValue]
  );

  const focusFirstLinkInContent = React.useCallback((value: string) => {
    setActiveValue(value);
    window.requestAnimationFrame(() => {
      const container = contentsRef.current.get(value);
      const firstLink = container?.querySelector<HTMLElement>(
        'a[href], button:not(:disabled)'
      );
      firstLink?.focus();
    });
  }, []);

  React.useEffect(() => {
    return () => cancelClose();
  }, [cancelClose]);

  React.useEffect(() => {
    if (!activeValue) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const trigger = triggersRef.current.get(activeValue);
        closeImmediately();
        trigger?.focus();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        closeImmediately();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [activeValue, closeImmediately]);

  const contextValue = React.useMemo(
    () => ({
      activeValue,
      openMenu,
      toggleMenu,
      scheduleClose,
      cancelClose,
      closeImmediately,
      registerTrigger,
      focusTriggerByOffset,
      focusFirstLinkInContent,
      registerContent,
    }),
    [
      activeValue,
      openMenu,
      toggleMenu,
      scheduleClose,
      cancelClose,
      closeImmediately,
      registerTrigger,
      focusTriggerByOffset,
      focusFirstLinkInContent,
      registerContent,
    ]
  );

  return (
    <NavigationMenuContext.Provider value={contextValue}>
      <nav
        ref={rootRef}
        aria-label={ariaLabel}
        onMouseLeave={scheduleClose}
        className={`relative z-40 flex items-center ${className}`}
      >
        {children}
      </nav>
    </NavigationMenuContext.Provider>
  );
}

interface PillMetrics {
  left: number;
  top: number;
  width: number;
  height: number;
  visible: boolean;
}

export function NavigationMenuList({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { activeValue } = useNavigationMenu();
  const listRef = React.useRef<HTMLUListElement>(null);
  const hoveredElRef = React.useRef<HTMLElement | null>(null);
  const [pill, setPill] = React.useState<PillMetrics>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    visible: false,
  });

  const measureElement = React.useCallback((el: HTMLElement | null) => {
    const list = listRef.current;
    if (!list || !el || !list.contains(el)) {
      setPill((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const listRect = list.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    setPill({
      left: elRect.left - listRect.left,
      top: elRect.top - listRect.top,
      width: elRect.width,
      height: elRect.height,
      visible: elRect.width > 0 && elRect.height > 0,
    });
  }, []);

  const syncToDefaultTarget = React.useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const openTrigger = list.querySelector<HTMLElement>(
      '[data-nav-pill-item="true"][data-open="true"]'
    );
    const activeItem = list.querySelector<HTMLElement>(
      '[data-nav-pill-item="true"][data-nav-active="true"]'
    );
    measureElement(openTrigger ?? hoveredElRef.current ?? activeItem ?? null);
  }, [measureElement]);

  React.useLayoutEffect(() => {
    syncToDefaultTarget();
  }, [activeValue, children, syncToDefaultTarget]);

  React.useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      syncToDefaultTarget();
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [syncToDefaultTarget]);

  function handlePointerOver(e: React.MouseEvent<HTMLUListElement>) {
    const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
      '[data-nav-pill-item="true"]'
    );
    if (target && listRef.current?.contains(target)) {
      hoveredElRef.current = target;
      measureElement(target);
    }
  }

  function handleFocusCapture(e: React.FocusEvent<HTMLUListElement>) {
    const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
      '[data-nav-pill-item="true"]'
    );
    if (target && listRef.current?.contains(target)) {
      hoveredElRef.current = target;
      measureElement(target);
    }
  }

  function handleMouseLeave() {
    hoveredElRef.current = null;
    const list = listRef.current;
    if (!list) return;
    const openTrigger = list.querySelector<HTMLElement>(
      '[data-nav-pill-item="true"][data-open="true"]'
    );
    const activeItem = list.querySelector<HTMLElement>(
      '[data-nav-pill-item="true"][data-nav-active="true"]'
    );
    measureElement(openTrigger ?? activeItem ?? null);
  }

  return (
    <ul
      ref={listRef}
      onMouseOver={handlePointerOver}
      onFocusCapture={handleFocusCapture}
      onMouseLeave={handleMouseLeave}
      className={`relative flex list-none items-center gap-3 xl:gap-5 ${className}`}
    >
      {/* Glassmorphic Morphing Pill Indicator */}
      <li aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span
          className="nav-morph-pill pointer-events-none absolute top-0 left-0 z-0 rounded-full"
          style={{
            transform: `translate3d(${pill.left}px, ${pill.top}px, 0)`,
            width: `${pill.width}px`,
            height: `${pill.height}px`,
            opacity: pill.visible ? 1 : 0,
          }}
        >
          <span className="nav-active-bar pointer-events-none absolute right-0 bottom-[3px] left-0 mx-auto h-[2px] w-6 rounded-full" />
        </span>
      </li>
      {children}
    </ul>
  );
}

export function NavigationMenuItem({
  value,
  children,
  className = "",
}: {
  value?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { closeImmediately } = useNavigationMenu();
  const handleMouseEnter = value ? undefined : () => closeImmediately();

  return (
    <NavigationMenuItemContext.Provider value={value ?? null}>
      <li
        onMouseEnter={handleMouseEnter}
        className={`relative ${className}`}
      >
        {children}
      </li>
    </NavigationMenuItemContext.Provider>
  );
}

export function NavigationMenuTrigger({
  children,
  isActive = false,
  className = "",
}: {
  children: React.ReactNode;
  isActive?: boolean;
  className?: string;
}) {
  const value = React.useContext(NavigationMenuItemContext);
  const {
    activeValue,
    openMenu,
    toggleMenu,
    registerTrigger,
    focusTriggerByOffset,
    focusFirstLinkInContent,
  } = useNavigationMenu();

  if (!value) {
    throw new Error(
      "<NavigationMenuTrigger> requires a value prop on <NavigationMenuItem>"
    );
  }

  const isOpen = activeValue === value;

  return (
    <button
      ref={(el) => registerTrigger(value, el)}
      type="button"
      data-nav-pill-item="true"
      data-nav-active={isActive ? "true" : undefined}
      data-open={isOpen ? "true" : undefined}
      aria-expanded={isOpen}
      aria-controls={`nav-menu-content-${value}`}
      aria-haspopup="true"
      onMouseEnter={() => openMenu(value)}
      onClick={() => toggleMenu(value)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          focusTriggerByOffset(value, 1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          focusTriggerByOffset(value, -1);
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          focusFirstLinkInContent(value);
        }
      }}
      className={`${navigationMenuTriggerStyle(isActive || isOpen)} ${className}`}
    >
      <span>{children}</span>
      <ChevronDown
        className={`h-3.5 w-3.5 opacity-80 transition-transform duration-200 ${
          isOpen ? "rotate-180 opacity-100" : ""
        }`}
        aria-hidden="true"
      />
    </button>
  );
}

export function NavigationMenuContent({
  children,
  align = "start",
  className = "",
}: {
  children: React.ReactNode;
  align?: "start" | "center" | "end";
  className?: string;
}) {
  const value = React.useContext(NavigationMenuItemContext);
  const { activeValue, cancelClose, scheduleClose, registerContent } =
    useNavigationMenu();

  if (!value || activeValue !== value) return null;

  const alignClasses =
    align === "end"
      ? "right-0"
      : align === "center"
        ? "left-1/2 -translate-x-1/2"
        : "left-0";

  const arrowClasses =
    align === "end"
      ? "right-8"
      : align === "center"
        ? "left-1/2 -translate-x-1/2"
        : "left-8";

  return (
    <div
      id={`nav-menu-content-${value}`}
      ref={(el) => registerContent(value, el)}
      onMouseEnter={cancelClose}
      onMouseLeave={scheduleClose}
      className={`absolute top-full z-50 pt-2.5 ${alignClasses}`}
    >
      <div
        className={`nav-menu-popup relative rounded-2xl border border-line bg-card p-3 shadow-2xl ${className}`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -top-[6px] h-2.5 w-2.5 rotate-45 border-t border-l border-line bg-card ${arrowClasses}`}
        />
        {children}
      </div>
    </div>
  );
}

export function NavigationMenuLink({
  href,
  children,
  isActive = false,
  className = "",
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  isActive?: boolean;
  className?: string;
  onClick?: () => void;
}) {
  const { closeImmediately } = useNavigationMenu();

  return (
    <Link
      href={href}
      data-nav-pill-item={!className ? "true" : undefined}
      data-nav-active={!className && isActive ? "true" : undefined}
      aria-current={isActive ? "page" : undefined}
      onClick={() => {
        closeImmediately();
        onClick?.();
      }}
      className={className || navigationMenuTriggerStyle(isActive)}
    >
      {children}
    </Link>
  );
}

export function NavigationMenuListItem({
  href,
  title,
  description,
  icon: Icon,
  badge,
}: {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  badge?: string;
}) {
  const { closeImmediately } = useNavigationMenu();

  return (
    <li>
      <Link
        href={href}
        onClick={closeImmediately}
        className="group flex items-start gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-sky/80 focus-visible:bg-sky/80"
      >
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky text-brand transition-colors group-hover:bg-brand-solid group-hover:text-white">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-sm leading-snug font-bold text-ink transition-colors group-hover:text-brand">
            <span>{title}</span>
            {badge ? (
              <span className="rounded-full bg-[#FFB800] px-2 py-0.5 text-[10px] font-bold text-[#0F2347]">
                {badge}
              </span>
            ) : null}
          </span>
          <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-ink-muted">
            {description}
          </span>
        </span>
      </Link>
    </li>
  );
}
