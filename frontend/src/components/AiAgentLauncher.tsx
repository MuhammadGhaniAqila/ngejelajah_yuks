"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  RotateCcw,
  SendHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { getCopy } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import type { LumiQuickLinkKey, LumiSuggestedLink } from "@/lib/types";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  isError?: boolean;
  suggestedLinks?: LumiSuggestedLink[];
}

const LUMI_AVATAR_SRC = "/photos/lumi-agent.jpg";
const OPEN_LUMI_EVENT = "jelajahin-open-lumi";

interface LumiOpenEventDetail {
  prompt?: string;
}

/**
 * Programmatically opens the floating Lumi AI chat widget from anywhere in the app,
 * optionally sending an initial user prompt immediately.
 */
export function openLumiChat(prompt?: string): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<LumiOpenEventDetail>(OPEN_LUMI_EVENT, {
        detail: { prompt },
      })
    );
  }
}

/**
 * Safely renders inline **bold** segments without innerHTML.
 */
function renderInlineBold(text: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

/**
 * Safely formats multi-line assistant replies with paragraphs and bullet items.
 */
function FormattedReply({ text }: { text: string }) {
  const lines = text.split(/\r?\n/);
  const blocks: Array<
    { type: "bullets"; items: string[] } | { type: "p"; text: string }
  > = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const bulletMatch = line.match(/^(?:[-*•]|\d+\.)\s+(.+)$/);
    if (bulletMatch) {
      const prev = blocks[blocks.length - 1];
      if (prev && prev.type === "bullets") {
        prev.items.push(bulletMatch[1]);
      } else {
        blocks.push({ type: "bullets", items: [bulletMatch[1]] });
      }
    } else {
      blocks.push({ type: "p", text: line });
    }
  }

  return (
    <div className="space-y-2">
      {blocks.map((block, bIdx) =>
        block.type === "bullets" ? (
          <ul key={bIdx} className="space-y-1 pl-4 list-disc marker:text-brand">
            {block.items.map((item, iIdx) => (
              <li key={iIdx}>{renderInlineBold(item)}</li>
            ))}
          </ul>
        ) : (
          <p key={bIdx}>{renderInlineBold(block.text)}</p>
        )
      )}
    </div>
  );
}

/**
 * Floating bottom-right Lumi AI Agent launcher connected to /api/lumi (Gemini API).
 */
export function AiAgentLauncher() {
  const lang = useLang();
  const t = useMemo(() => getCopy(lang).aiAgent, [lang]);
  const panelId = useId();

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const launcherBtnRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const msgCounterRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const handleSendRef = useRef<(rawText: string) => Promise<void>>(async () => {});

  useEffect(() => {
    const handleExternalOpen = (event: Event) => {
      const custom = event as CustomEvent<LumiOpenEventDetail | undefined>;
      const prompt = custom.detail?.prompt?.trim();
      setOpen(true);
      if (prompt) {
        void handleSendRef.current(prompt);
      }
    };
    window.addEventListener(OPEN_LUMI_EVENT, handleExternalOpen);
    return () => {
      abortRef.current?.abort();
      window.removeEventListener(OPEN_LUMI_EVENT, handleExternalOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        launcherBtnRef.current?.focus();
      }
    };

    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.("[data-lumi-trigger='true']")) {
        return;
      }
      if (
        containerRef.current &&
        !containerRef.current.contains(target as Node)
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
    if (open && (messages.length > 0 || isLoading)) {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [open, messages, isLoading]);

  function handleReset() {
    abortRef.current?.abort();
    setMessages([]);
    setIsLoading(false);
    setDraft("");
    inputRef.current?.focus();
  }

  async function handleSend(rawText: string) {
    const cleaned = rawText.trim();
    if (!cleaned || isLoading) return;

    const seq = ++msgCounterRef.current;
    const historySnapshot = messages
      .filter((m) => !m.isError)
      .slice(-10)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [
      ...prev,
      { id: `u-${seq}`, role: "user", text: cleaned },
    ]);
    setDraft("");
    setIsLoading(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/lumi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: cleaned,
          history: historySnapshot,
          lang,
        }),
        signal: controller.signal,
      });

      const data = (await res.json().catch(() => null)) as {
        reply?: string;
        error?: string;
        suggestedLinks?: LumiSuggestedLink[];
      } | null;

      if (!res.ok || !data?.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${seq}`,
            role: "assistant",
            text: data?.error || t.networkErr,
            isError: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${seq}`,
          role: "assistant",
          text: data.reply!,
          suggestedLinks: Array.isArray(data.suggestedLinks)
            ? data.suggestedLinks
            : undefined,
        },
      ]);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${seq}`,
          role: "assistant",
          text: t.networkErr,
          isError: true,
        },
      ]);
    } finally {
      if (abortRef.current === controller) {
        setIsLoading(false);
        window.requestAnimationFrame(() => inputRef.current?.focus());
      }
    }
  }

  useEffect(() => {
    handleSendRef.current = handleSend;
  });

  function getLinkLabel(key: LumiQuickLinkKey): string {
    return t.quickLinks[key];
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
          className="ai-panel-enter flex w-[calc(100vw-2.5rem)] max-w-[390px] flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-[#002678] via-[#0033A0] to-[#1D54CC] px-5 py-4 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-[#ccf2f8] ring-2 ring-white/75">
                <Image
                  src={LUMI_AVATAR_SRC}
                  alt=""
                  width={44}
                  height={44}
                  className="h-full w-full scale-[1.16] object-cover object-center"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2
                    className="truncate text-base font-extrabold tracking-[-0.01em]"
                    style={{ fontFamily: "var(--font-logo)" }}
                  >
                    {t.title}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#BBF7D0]">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]"
                      aria-hidden="true"
                    />
                    {t.statusBadge}
                  </span>
                </div>
                <p className="truncate text-xs text-white/80">{t.subtitle}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {messages.length > 0 ? (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label={t.resetLabel}
                  title={t.resetLabel}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/22"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  launcherBtnRef.current?.focus();
                }}
                aria-label={t.closeLabel}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/22"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Conversation Body */}
          <div className="flex max-h-[360px] flex-col gap-3 overflow-y-auto bg-soft px-4 py-4">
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
                      disabled={isLoading}
                      onClick={() => void handleSend(prompt)}
                      className="btn-press rounded-full border border-line bg-card px-3.5 py-1.5 text-left text-xs font-semibold text-brand transition-colors hover:border-line-brand hover:bg-sky disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* User & Live Lumi Messages */}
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
                      : msg.isError
                        ? "badge-red max-w-[92%] rounded-2xl rounded-tl-md border px-4 py-3 text-xs leading-relaxed sm:text-sm"
                        : "max-w-[92%] rounded-2xl rounded-tl-md border border-line bg-card px-4 py-3 text-xs leading-relaxed text-ink shadow-xs sm:text-sm"
                  }
                >
                  {msg.role === "assistant" && !msg.isError ? (
                    <FormattedReply text={msg.text} />
                  ) : (
                    msg.text
                  )}
                </div>

                {msg.suggestedLinks && msg.suggestedLinks.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {msg.suggestedLinks.map((link) => (
                      <Link
                        key={`${msg.id}-${link.href}`}
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold text-brand transition-colors hover:border-line-brand hover:bg-sky"
                      >
                        {getLinkLabel(link.key)}
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}

            {/* Typing Indicator */}
            {isLoading ? (
              <div
                role="status"
                aria-live="polite"
                className="inline-flex max-w-[80%] items-center gap-2.5 self-start rounded-2xl rounded-tl-md border border-line bg-card px-4 py-2.5 text-xs font-medium text-ink-muted shadow-xs"
              >
                <span className="inline-flex items-center gap-1" aria-hidden="true">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand motion-safe:animate-bounce" />
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-brand motion-safe:animate-bounce"
                    style={{ animationDelay: "120ms" }}
                  />
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-brand motion-safe:animate-bounce"
                    style={{ animationDelay: "240ms" }}
                  />
                </span>
                <span>{t.typingText}</span>
              </div>
            ) : null}

            <div ref={endRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend(draft);
            }}
            className="flex items-center gap-2 border-t border-line bg-card p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={isLoading}
              placeholder={t.inputPlaceholder}
              aria-label={t.inputPlaceholder}
              className="min-h-[42px] min-w-0 flex-1 rounded-full border border-line-input bg-surface-input px-4 text-sm text-ink placeholder:text-ink-muted focus:border-line-brand focus:outline-none disabled:opacity-65"
            />
            <button
              type="submit"
              disabled={!draft.trim() || isLoading}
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
            className="pointer-events-none hidden translate-x-1 rounded-full border border-line bg-card/95 px-3.5 py-1.5 text-xs font-bold whitespace-nowrap text-ink opacity-0 shadow-md backdrop-blur-md transition-all duration-200 sm:inline-flex sm:items-center sm:gap-1.5 group-hover:translate-x-0 group-hover:opacity-100"
          >
            <Sparkles
              className="h-3.5 w-3.5 shrink-0 text-[#FFB800]"
              aria-hidden="true"
            />
            {t.tooltip}
          </span>
        ) : null}

        <div className="relative">
          <button
            ref={launcherBtnRef}
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            aria-label={open ? t.closeLabel : t.openLabel}
            title={open ? t.closeLabel : t.tooltip}
            className="ai-fab-btn relative inline-flex h-14 w-14 items-center justify-center overflow-hidden rounded-full text-white ring-2 ring-white/85 sm:h-15 sm:w-15"
          >
            {open ? (
              <X
                className="h-6 w-6 transition-transform duration-200"
                aria-hidden="true"
              />
            ) : (
              <Image
                src={LUMI_AVATAR_SRC}
                alt=""
                width={64}
                height={64}
                priority
                className="h-full w-full scale-[1.16] object-cover object-center transition-transform duration-300 group-hover:scale-[1.22]"
              />
            )}
          </button>

          {/* Online readiness dot anchored cleanly outside clipped image */}
          {!open ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-canvas shadow-xs"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
