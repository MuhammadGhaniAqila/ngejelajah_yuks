"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowUpRight, SendHorizontal, Sparkles, X } from "lucide-react";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  showQuickLinks?: boolean;
}

function AiAgentMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Antenna */}
      <path
        d="M13 3.8V6.5"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="13" cy="2.9" r="1.45" fill="#FFB800" />
      {/* Side ear accents */}
      <rect x="2" y="11.6" width="2.2" height="4.6" rx="1.1" fill="#BAE6FD" />
      <rect x="21.8" y="11.6" width="2.2" height="4.6" rx="1.1" fill="#BAE6FD" />
      {/* Bot head body */}
      <rect x="4" y="6.5" width="18" height="15" rx="5.5" fill="#FFFFFF" />
      {/* Dark navy visor */}
      <rect x="6.5" y="9.8" width="13" height="8.4" rx="3.4" fill="#0B2358" />
      {/* Luminous AI eyes */}
      <circle cx="10.4" cy="14" r="1.45" fill="#38BDF8" />
      <circle cx="15.6" cy="14" r="1.45" fill="#38BDF8" />
      {/* Jelajahin sunlit amber 4-point AI sparkle */}
      <path
        d="M22.4 2.4L23.45 5.35L26.4 6.4L23.45 7.45L22.4 10.4L21.35 7.45L18.4 6.4L21.35 5.35L22.4 2.4Z"
        fill="#FFB800"
      />
    </svg>
  );
}

/**
 * Floating bottom-right AI Agent launcher + ready-to-connect assistant panel.
 * Replace the placeholder response inside `handleSend` with your AI Agent API
 * endpoint when ready.
 */
export function AiAgentLauncher() {
  const lang = useLang();
  const t = useMemo(() => getCopy(lang).aiAgent, [lang]);
  const panelId = useId();

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const launcherBtnRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const msgCounterRef = useRef(0);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        launcherBtnRef.current?.focus();
      }
    };

    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  useEffect(() => {
    if (open && messages.length > 0) {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [open, messages]);

  function handleSend(rawText: string) {
    const cleaned = rawText.trim();
    if (!cleaned) return;

    const seq = ++msgCounterRef.current;
    // TODO: Connect your AI Agent endpoint here (e.g., POST /api/ai-agent)
    setMessages((prev) => [
      ...prev,
      { id: `u-${seq}`, role: "user", text: cleaned },
      {
        id: `a-${seq}`,
        role: "assistant",
        text: t.placeholderReply,
        showQuickLinks: true,
      },
    ]);
    setDraft("");
  }

  return (
    <div
      ref={containerRef}
      className="ai-fab-anchor fixed z-40 flex flex-col items-end gap-3"
    >
      {open ? (
        <section
          id={panelId}
          role="dialog"
          aria-label={t.title}
          className="ai-panel-enter flex w-[calc(100vw-2.5rem)] max-w-[380px] flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#002678] via-[#0033A0] to-[#1D54CC] px-5 py-4 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/12 ring-1 ring-white/25">
                <AiAgentMark className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2
                    className="truncate text-base font-extrabold tracking-[-0.01em]"
                    style={{ fontFamily: "var(--font-logo)" }}
                  >
                    {t.title}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-[#FDE68A]">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    {t.statusBadge}
                  </span>
                </div>
                <p className="truncate text-xs text-white/80">{t.subtitle}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                launcherBtnRef.current?.focus();
              }}
              aria-label={t.closeLabel}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/22"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Conversation Body */}
          <div className="flex max-h-[340px] flex-col gap-3 overflow-y-auto bg-soft px-4 py-4">
            {/* Welcome Bubble */}
            <div className="max-w-[92%] rounded-2xl rounded-tl-md border border-line bg-card px-4 py-3 text-xs leading-relaxed text-ink shadow-xs sm:text-sm">
              {t.welcome}
            </div>

            {/* Quick Prompt Chips (before user messages) */}
            {messages.length === 0 ? (
              <div className="space-y-2 pt-1">
                <p className="px-1 text-[11px] font-bold tracking-wide text-ink-muted uppercase">
                  {t.promptLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {t.prompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSend(prompt)}
                      className="btn-press rounded-full border border-line bg-card px-3.5 py-1.5 text-left text-xs font-semibold text-brand transition-colors hover:border-line-brand hover:bg-sky"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* User & Placeholder Assistant Messages */}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-2 ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={
                    msg.role === "user"
                      ? "max-w-[85%] rounded-2xl rounded-tr-md bg-jelajahin-blue px-4 py-2.5 text-xs leading-relaxed font-medium text-white sm:text-sm"
                      : "max-w-[92%] rounded-2xl rounded-tl-md border border-line bg-card px-4 py-3 text-xs leading-relaxed text-ink shadow-xs sm:text-sm"
                  }
                >
                  {msg.text}
                </div>

                {msg.showQuickLinks ? (
                  <div className="flex flex-wrap gap-1.5">
                    <Link
                      href="/wahana"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold text-brand hover:border-line-brand hover:bg-sky"
                    >
                      {t.quickLinks.rides}
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/promo"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold text-brand hover:border-line-brand hover:bg-sky"
                    >
                      {t.quickLinks.promos}
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/tiket-saya"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold text-brand hover:border-line-brand hover:bg-sky"
                    >
                      {t.quickLinks.tickets}
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>
                ) : null}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(draft);
            }}
            className="flex items-center gap-2 border-t border-line bg-card p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t.inputPlaceholder}
              aria-label={t.inputPlaceholder}
              className="min-h-[42px] min-w-0 flex-1 rounded-full border border-line-input bg-surface-input px-4 text-sm text-ink placeholder:text-ink-muted focus:border-line-brand focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label={t.sendLabel}
              className="btn-press inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-jelajahin-blue text-white transition-opacity hover:bg-[var(--brand-solid-hover)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <SendHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      ) : null}

      {/* Floating Launcher Button + Desktop Hover Label */}
      <div className="group flex items-center gap-2.5">
        {!open ? (
          <span
            aria-hidden="true"
            className="pointer-events-none hidden translate-x-1 rounded-full border border-line bg-card/95 px-3.5 py-1.5 text-xs font-bold text-ink opacity-0 shadow-md backdrop-blur-md transition-all duration-200 sm:inline-flex sm:items-center sm:gap-1.5 group-hover:translate-x-0 group-hover:opacity-100"
          >
            <Sparkles
              className="h-3.5 w-3.5 text-[#FFB800]"
              aria-hidden="true"
            />
            {t.tooltip}
          </span>
        ) : null}

        <button
          ref={launcherBtnRef}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          aria-label={open ? t.closeLabel : t.openLabel}
          title={open ? t.closeLabel : t.tooltip}
          className="ai-fab-btn relative inline-flex h-14 w-14 items-center justify-center rounded-full text-white"
        >
          {/* Online readiness dot */}
          {!open ? (
            <span
              aria-hidden="true"
              className="absolute top-0.5 right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-canvas"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
            </span>
          ) : null}

          <span
            aria-hidden="true"
            className={`transition-all duration-200 ${
              open ? "scale-95 rotate-90" : "scale-100 rotate-0"
            }`}
          >
            {open ? (
              <X className="h-6 w-6" />
            ) : (
              <AiAgentMark className="h-7 w-7" />
            )}
          </span>
        </button>
      </div>
    </div>
  );
}
