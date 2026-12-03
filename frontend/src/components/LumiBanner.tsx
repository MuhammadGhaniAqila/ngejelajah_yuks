"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, Mic, Square } from "lucide-react";
import { openLumiChat } from "@/components/AiAgentLauncher";
import {
  HandoffBeam,
  createSimulatedVoice,
  type BeamPhase,
} from "@/components/ui/handoff-beam";

interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<SpeechRecognitionResultItem>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

/**
 * Horizontal Lumi AI callout banner positioned directly above the Footer:
 * - Features Lumi mascot, the headline "Ada yang bisa Lumi bantu?",
 *   and an embedded HandoffBeam prompt bar ("Tanyain Lumi aja").
 * - Submitting a prompt hands off directly into the normal floating Lumi AI Agent.
 */
export function LumiBanner() {
  const [prompt, setPrompt] = useState("");
  const [focused, setFocused] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [phaseOverride, setPhaseOverride] = useState<BeamPhase | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const lastKeyAtRef = useRef(0);
  const handoffTimerRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const simulatedVoice = useMemo(() => createSimulatedVoice(17), []);

  useEffect(() => {
    return () => {
      if (handoffTimerRef.current !== null) {
        window.clearTimeout(handoffTimerRef.current);
      }
      recognitionRef.current?.stop();
    };
  }, []);

  const derivedPhase: BeamPhase =
    phaseOverride ??
    (voiceActive || focused || prompt.trim().length > 0
      ? "listening"
      : "idle");

  function stopVoice() {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setVoiceActive(false);
  }

  function handleVoiceToggle() {
    if (voiceActive) {
      stopVoice();
      return;
    }

    const win = window as Window & {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const RecognitionCtor =
      win.SpeechRecognition ?? win.webkitSpeechRecognition;

    setVoiceActive(true);
    inputRef.current?.focus();

    if (!RecognitionCtor) {
      return;
    }

    try {
      const rec = new RecognitionCtor();
      rec.lang = "id-ID";
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.onresult = (e) => {
        const lastIdx = e.results.length - 1;
        const transcript = e.results[lastIdx]?.[0]?.transcript ?? "";
        if (transcript) {
          lastKeyAtRef.current = performance.now();
          setPrompt(transcript);
        }
      };
      rec.onerror = () => {
        recognitionRef.current = null;
        setVoiceActive(false);
      };
      rec.onend = () => {
        recognitionRef.current = null;
        setVoiceActive(false);
      };
      recognitionRef.current = rec;
      rec.start();
    } catch {
      recognitionRef.current = null;
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = prompt.trim();
    if (!cleaned) {
      inputRef.current?.focus();
      return;
    }

    if (voiceActive) {
      stopVoice();
    }

    if (handoffTimerRef.current !== null) {
      window.clearTimeout(handoffTimerRef.current);
    }

    // Brief Handoff Beam shimmer pulse before handing the prompt over to the floating Lumi Agent
    setPhaseOverride("thinking");
    setPrompt("");
    setFocused(false);
    inputRef.current?.blur();

    handoffTimerRef.current = window.setTimeout(() => {
      handoffTimerRef.current = null;
      setPhaseOverride(null);
      openLumiChat(cleaned);
    }, 220);
  }

  function getBeamLevel(): number | [number, number, number] {
    if (voiceActive) {
      return simulatedVoice();
    }
    const elapsed = performance.now() - lastKeyAtRef.current;
    if (lastKeyAtRef.current > 0 && elapsed < 750) {
      const burst = 0.72 * Math.exp(-elapsed / 260);
      return [
        Math.min(1, 0.24 + burst),
        Math.min(1, 0.18 + burst * 0.8),
        Math.min(1, 0.12 + burst * 0.6),
      ];
    }
    return focused ? 0.16 : 0;
  }

  const canSend = prompt.trim().length > 0;

  return (
    <section
      aria-label="Asisten Lumi Jelajahin"
      className="bg-canvas py-10 md:py-14"
    >
      <div className="page-shell">
        <div className="lumi-banner-card relative overflow-hidden rounded-3xl border px-6 py-6 sm:px-9 md:px-12 md:py-7">
          {/* Subtle aquatic bubbles behind mascot (left) & coastal water splash lines (right) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 200"
            fill="none"
            className="pointer-events-none absolute -bottom-4 left-2 h-40 w-44 opacity-55 sm:left-12 sm:h-48 sm:w-52 lg:left-[18%]"
          >
            <circle
              cx="42"
              cy="152"
              r="30"
              className="fill-[#7dd3fc]/25 stroke-[#38bdf8]/40"
              strokeWidth="1.2"
            />
            <circle
              cx="154"
              cy="142"
              r="22"
              className="fill-[#7dd3fc]/20 stroke-[#38bdf8]/35"
              strokeWidth="1.2"
            />
            <circle
              cx="26"
              cy="66"
              r="14"
              className="fill-[#bae6fd]/30 stroke-[#38bdf8]/35"
              strokeWidth="1"
            />
            <circle
              cx="178"
              cy="44"
              r="10"
              className="fill-[#bae6fd]/25 stroke-[#38bdf8]/30"
              strokeWidth="1"
            />
          </svg>

          <svg
            aria-hidden="true"
            viewBox="0 0 420 220"
            fill="none"
            className="pointer-events-none absolute top-0 right-0 h-full w-auto opacity-45"
          >
            <path
              d="M110 215C165 150 225 135 288 84C334 46 376 16 418 6"
              className="stroke-[#60a5fa]/35"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M168 218C228 172 288 158 348 112C376 90 398 72 418 58"
              className="stroke-[#38bdf8]/30"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="294" cy="48" r="4" className="fill-[#60a5fa]/35" />
            <circle cx="348" cy="146" r="5" className="fill-[#38bdf8]/30" />
            <circle cx="238" cy="182" r="3.5" className="fill-[#93c5fd]/40" />
          </svg>

          <div className="relative z-10 mx-auto flex w-full max-w-[780px] flex-col items-center justify-center gap-6 sm:flex-row sm:gap-9 md:gap-11">
            <div className="relative h-32 w-28 shrink-0 sm:h-40 sm:w-32 md:h-44 md:w-36">
              <Image
                src="/photos/lumi-mascot.png"
                alt="Maskot Lumi Jelajahin"
                fill
                unoptimized
                sizes="144px"
                className="object-contain object-center drop-shadow-[0_12px_18px_rgba(0,51,160,0.14)]"
              />
            </div>

            <div className="w-full min-w-0 max-w-[560px] flex-1 space-y-4">
              <h2
                className="text-center text-2xl font-extrabold tracking-tight text-ink sm:text-left sm:text-3xl lg:text-[2.15rem]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Ada yang bisa Lumi bantu?
              </h2>

              <form
                onSubmit={handleSubmit}
                data-lumi-trigger="true"
                className="w-full"
              >
                <HandoffBeam
                  phase={derivedPhase}
                  level={getBeamLevel}
                  palette="lumi"
                  surfaceTone="light"
                  radius={32}
                  reach={24}
                  intensity={1.1}
                  attract={!focused && !canSend && !voiceActive}
                  className="lumi-prompt-bar"
                >
                  <div className="flex min-h-[58px] items-center gap-2 pr-2.5 pl-5 sm:pl-6">
                    <input
                      ref={inputRef}
                      type="text"
                      value={prompt}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setFocused(false)}
                      onChange={(e) => {
                        lastKeyAtRef.current = performance.now();
                        setPrompt(e.target.value);
                      }}
                      placeholder="Tanyain Lumi aja"
                      aria-label="Tanyain Lumi aja"
                      className="min-w-0 flex-1 bg-transparent py-3 text-sm font-medium text-[#0f2347] placeholder:text-[#64748b] focus:outline-none sm:text-[15px]"
                    />

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleVoiceToggle}
                        aria-pressed={voiceActive}
                        aria-label={
                          voiceActive
                            ? "Hentikan input suara"
                            : "Gunakan input suara"
                        }
                        title={
                          voiceActive
                            ? "Hentikan suara"
                            : "Tanya lewat suara"
                        }
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                          voiceActive
                            ? "border-[#06b6d4] bg-[#cffafe] text-[#0e7490]"
                            : "border-[#bae6fd] bg-[#f0faff] text-[#0284c7] hover:border-[#7dd3fc] hover:bg-[#e0f2fe]"
                        }`}
                      >
                        {voiceActive ? (
                          <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        ) : (
                          <Mic className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="submit"
                        aria-label="Kirim ke Lumi"
                        className={`btn-press inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all ${
                          canSend
                            ? "border-[#0ea5e9] bg-[#0ea5e9] text-white shadow-sm hover:border-[#0284c7] hover:bg-[#0284c7]"
                            : "border-[#bae6fd] bg-[#eff8ff] text-[#64748b] hover:border-[#7dd3fc] hover:bg-[#e0f2fe] hover:text-[#0284c7]"
                        }`}
                      >
                        <ArrowUp className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </HandoffBeam>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
