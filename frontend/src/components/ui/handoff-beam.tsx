"use client";

import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useColorScheme } from "@/lib/preferences";

export type BeamPhase = "idle" | "listening" | "thinking" | "speaking";
export type BeamLevel = number | (() => number | [number, number, number]);

export interface HandoffBeamProps {
  phase: BeamPhase;
  level?: BeamLevel;
  children?: ReactNode;
  /** Corner radius of the host container so the beam clips to it. */
  radius?: number;
  /** Height in px the beam wave may rise from the bottom edge. */
  reach?: number;
  intensity?: number;
  /** Visual palette: Lumi cyan-aqua (default), warm "ember", or "ocean". */
  palette?: "lumi" | "ember" | "ocean";
  /** Surface tone behind the beam; auto-follows active theme when omitted. */
  surfaceTone?: "light" | "dark";
  gatherOffset?: number;
  heldLevel?: number;
  attack?: number;
  release?: number;
  threshold?: number;
  sensitivity?: number;
  attract?: boolean;
  className?: string;
}

interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
}

interface SpringState {
  x: number;
  v: number;
}

const PHASE_INDEX: Record<BeamPhase, number> = {
  idle: 0,
  listening: 1,
  thinking: 2,
  speaking: 3,
};

const MORPH: SpringConfig = { stiffness: 64, damping: 16, mass: 1 };
const SPAN = [0.2, 0.62, 0.34, 0.52];
const BRIGHT = [0.46, 0.6, 0.88, 0.66];
const BRIGHT_GAIN = [0, 0.45, 0, 0.35];

const POINTS = 96;
const RAMP = 96;
const SHIMMER_S = 1.5;
const SHIMMER_W = 0.22;
const IDLE_BREATH_HZ = 0.24;
const LISTEN_FLOOR = 0.08;
const RESUME_IDLE_S = 3.5;
const DPR_CAP = 2;
const STATIC_CLOCK = 0.8;
const STATIC_RAW: [number, number, number] = [0.55, 0.4, 0.28];

const ATTRACT_SEGMENTS: Array<{ phase: BeamPhase; until: number }> = [
  { phase: "listening", until: 2.8 },
  { phase: "thinking", until: 4.8 },
  { phase: "speaking", until: 7.4 },
  { phase: "idle", until: 9.2 },
];
const ATTRACT_PERIOD = 9.2;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep01(u: number): number {
  const c = clamp01(u);
  return c * c * (3 - 2 * c);
}

function bump(p: number): number {
  return 0.5 + 0.5 * Math.cos(2 * Math.PI * p);
}

function stepSpring(
  s: SpringState,
  target: number,
  c: SpringConfig,
  dt: number
): void {
  if (dt <= 0) return;
  const w0 = Math.sqrt(c.stiffness / c.mass);
  const z = c.damping / (2 * Math.sqrt(c.stiffness * c.mass));
  const y0 = s.x - target;
  const v0 = s.v;

  if (Math.abs(z - 1) < 1e-9) {
    const e = Math.exp(-w0 * dt);
    const b = v0 + w0 * y0;
    s.x = target + e * (y0 + b * dt);
    s.v = e * (b - w0 * (y0 + b * dt));
    return;
  }
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z);
    const a = z * w0;
    const B = (v0 + a * y0) / wd;
    const e = Math.exp(-a * dt);
    const cos = Math.cos(wd * dt);
    const sin = Math.sin(wd * dt);
    s.x = target + e * (y0 * cos + B * sin);
    s.v = e * (-a * (y0 * cos + B * sin) + wd * (-y0 * sin + B * cos));
    return;
  }
  const sq = w0 * Math.sqrt(z * z - 1);
  const r1 = -z * w0 + sq;
  const r2 = -z * w0 - sq;
  const B = (v0 - r1 * y0) / (r2 - r1);
  const A = y0 - B;
  const e1 = Math.exp(r1 * dt);
  const e2 = Math.exp(r2 * dt);
  s.x = target + A * e1 + B * e2;
  s.v = A * r1 * e1 + B * r2 * e2;
}

function valueNoise1D(seed: number): (x: number) => number {
  const hash = (i: number) => {
    let h = Math.imul(i | 0, 374761393) ^ Math.imul(seed | 0, 2246822519);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return ((h >>> 0) / 4294967295) * 2 - 1;
  };
  return (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const t = f * f * (3 - 2 * f);
    const a = hash(i);
    const b = hash(i + 1);
    return a + (b - a) * t;
  };
}

/**
 * Generates realistic multi-band cadence levels for the simulated idle/voice beam.
 */
export function createSimulatedVoice(
  seed: number
): () => [number, number, number] {
  const phrase = valueNoise1D(seed);
  const pitch = valueNoise1D(seed + 53);
  const out: [number, number, number] = [0, 0, 0];
  let t0 = -1;
  return () => {
    const now = typeof performance !== "undefined" ? performance.now() : 0;
    if (t0 < 0) t0 = now;
    const x = (now - t0) / 1000;
    const carrier =
      0.5 + 0.5 * Math.sin(2 * Math.PI * 3.1 * x + 1.7 * pitch(x * 0.6));
    const speaking = clamp01(phrase(x * 0.7) * 2);
    const env = clamp01(carrier * carrier * speaking);
    out[0] = clamp01(env * (0.9 + 0.1 * pitch(x * 1.9)));
    out[1] = clamp01(env * (0.7 + 0.2 * pitch(x * 2.6)));
    out[2] = clamp01(env * (0.45 + 0.2 * pitch(x * 3.4)));
    return out;
  };
}

function hexToRgb(hex: string, out: Float32Array, at: number) {
  let h = hex.trim().replace("#", "");
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h.slice(0, 6), 16);
  const ok = Number.isFinite(n);
  out[at] = ok ? (n >> 16) & 255 : 236;
  out[at + 1] = ok ? (n >> 8) & 255 : 92;
  out[at + 2] = ok ? n & 255 : 19;
}

interface PaletteSpec {
  key: string;
  core: string[];
  edge: string[];
  glow: number;
  gain: number;
}

function resolvePalette(
  palette: HandoffBeamProps["palette"],
  tone: "light" | "dark"
): PaletteSpec {
  if (palette === "lumi") {
    if (tone === "light") {
      // Vivid Lumi aqua-cyan tuned for crisp visibility on a pure white pill
      return {
        key: "lumi:light",
        core: ["#0ea5e9", "#06b6d4", "#22d3ee", "#0284c7"],
        edge: ["#38bdf8", "#67e8f9", "#7dd3fc", "#38bdf8"],
        glow: 0.72,
        gain: 1.68,
      };
    }
    return {
      key: "lumi:dark",
      core: ["#22d3ee", "#38bdf8", "#a5f3fc", "#06b6d4"],
      edge: ["#0ea5e9", "#67e8f9", "#38bdf8", "#7dd3fc"],
      glow: 1.05,
      gain: 1.15,
    };
  }
  if (palette === "ocean") {
    return {
      key: `ocean:${tone}`,
      core: ["#38bdf8", "#60a5fa", "#bae6fd", "#22d3ee"],
      edge: ["#0284c7", "#818cf8", "#38bdf8", "#0ea5e9"],
      glow: tone === "dark" ? 1 : 0.7,
      gain: tone === "dark" ? 1.05 : 1.55,
    };
  }
  if (tone === "light") {
    return {
      key: "ember:light",
      core: ["#dc4a0c", "#e0601c", "#ec7d2e", "#d4541a"],
      edge: ["#dc4a0c", "#d63c86", "#d4541a", "#e8862f"],
      glow: 0.65,
      gain: 1.65,
    };
  }
  return {
    key: "ember:dark",
    core: ["#ec5c13", "#ff7a2e", "#ffd1a1", "#ff8a3d"],
    edge: ["#ec5c13", "#ff5ea8", "#ff8a3d", "#ffb36b"],
    glow: 1,
    gain: 1.08,
  };
}

interface Engine {
  w: [SpringState, SpringState, SpringState, SpringState];
  env: Float32Array;
  lvl: Float32Array;
  raw: [number, number, number];
  clock: number;
  now: number;
  inputAt: number;
  attractT: number;
  shimmerT: number;
  lastPhase: BeamPhase | null;
  ys: Float32Array;
  win: Float32Array;
  colors: Float32Array;
  colorKey: string;
  voiceListen: () => [number, number, number];
  voiceSpeak: () => [number, number, number];
  ramp: HTMLCanvasElement | null;
  rampData: ImageData | null;
}

interface Latest {
  phase: BeamPhase;
  level: BeamLevel | undefined;
  attract: boolean;
  reduce: boolean;
  palette: PaletteSpec;
  intensity: number;
  center: number;
  heldLevel: number;
  attack: number;
  release: number;
  threshold: number;
  sensitivity: number;
  cssW: number;
  cssH: number;
}

function createEngine(phase: BeamPhase): Engine {
  const k = PHASE_INDEX[phase];
  const spring = (i: number): SpringState => ({ x: i === k ? 1 : 0, v: 0 });
  const win = new Float32Array(POINTS + 1);
  for (let i = 0; i <= POINTS; i++) {
    const u = (i / POINTS) * 2 - 1;
    const q = 1 - u * u;
    win[i] = q * q;
  }
  return {
    w: [spring(0), spring(1), spring(2), spring(3)],
    env: new Float32Array(3),
    lvl: new Float32Array(3),
    raw: [0, 0, 0],
    clock: 0,
    now: 0,
    inputAt: Number.NEGATIVE_INFINITY,
    attractT: 0,
    shimmerT: 0,
    lastPhase: null,
    ys: new Float32Array(POINTS + 1),
    win,
    colors: new Float32Array(24),
    colorKey: "",
    voiceListen: createSimulatedVoice(11),
    voiceSpeak: createSimulatedVoice(29),
    ramp: null,
    rampData: null,
  };
}

function readLevel(e: Engine, level: BeamLevel | undefined) {
  const s =
    level === undefined ? 0 : typeof level === "function" ? level() : level;
  if (Array.isArray(s)) {
    e.raw[0] = s[0] ?? 0;
    e.raw[1] = s[1] ?? 0;
    e.raw[2] = s[2] ?? 0;
  } else {
    e.raw[0] = s;
    e.raw[1] = s * 0.8;
    e.raw[2] = s * 0.6;
  }
}

function ensureColors(e: Engine, spec: PaletteSpec) {
  if (e.colorKey === spec.key) return;
  for (let k = 0; k < 4; k++) {
    hexToRgb(spec.core[k], e.colors, k * 3);
    hexToRgb(spec.edge[k], e.colors, 12 + k * 3);
  }
  e.colorKey = spec.key;
  if (!e.ramp) {
    e.ramp = document.createElement("canvas");
    e.ramp.width = RAMP;
    e.ramp.height = 1;
    const rctx = e.ramp.getContext("2d");
    e.rampData = rctx ? rctx.createImageData(RAMP, 1) : null;
  }
}

function thickness(e: Engine, i: number, shimmerAt: number): number {
  if (Number.isNaN(shimmerAt)) return 0.25 + 0.75 * Math.sqrt(e.win[i]);
  const u = (i / POINTS) * 2 - 1;
  const d = (u - shimmerAt) / SHIMMER_W;
  return Math.exp(-d * d) * e.win[i];
}

function ribbon(
  ctx: CanvasRenderingContext2D,
  e: Engine,
  x0: number,
  dx: number,
  base: number,
  half: number,
  shimmerAt: number
) {
  ctx.beginPath();
  for (let i = 0; i <= POINTS; i++) {
    const y = base - e.ys[i] - half * thickness(e, i, shimmerAt);
    if (i === 0) ctx.moveTo(x0, y);
    else ctx.lineTo(x0 + i * dx, y);
  }
  for (let i = POINTS; i >= 0; i--) {
    ctx.lineTo(x0 + i * dx, base - e.ys[i] + half * thickness(e, i, shimmerAt));
  }
  ctx.closePath();
  ctx.fill();
}

function subscribeReducedMotion(cb: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Canvas 2D spring-morphed bottom-edge AI light wave inspired by
 * 21st.dev/@isaiahbjork/components/handoff-beam.
 */
export function HandoffBeam({
  phase,
  level,
  children,
  radius = 32,
  reach = 22,
  intensity = 1,
  palette = "lumi",
  surfaceTone,
  gatherOffset = 0.5,
  heldLevel = 0.45,
  attack = 70,
  release = 260,
  threshold = 0.06,
  sensitivity = 1.4,
  attract = true,
  className = "",
}: HandoffBeamProps) {
  const scheme = useColorScheme();
  const resolvedTone = surfaceTone ?? scheme;
  const reduce = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const sizeRef = useRef({ width: 0, height: 0 });
  const latestRef = useRef<Latest | null>(null);

  const paletteSpec = resolvePalette(palette, resolvedTone);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (!box) return;
      sizeRef.current = {
        width: Math.round(box.width),
        height: Math.round(box.height),
      };
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const reachEff =
      sizeRef.current.height > 0
        ? Math.min(reach, sizeRef.current.height)
        : reach;
    latestRef.current = {
      phase,
      level,
      attract,
      reduce,
      palette: paletteSpec,
      intensity,
      center: gatherOffset,
      heldLevel,
      attack,
      release,
      threshold,
      sensitivity,
      cssW: sizeRef.current.width,
      cssH: reachEff,
    };
  });

  useEffect(() => {
    const el = rootRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas || typeof window === "undefined") return;

    if (!engineRef.current) {
      engineRef.current = createEngine(latestRef.current?.phase ?? phase);
    }

    let inView = true;
    let raf = 0;
    let last = performance.now();

    const drawFrame = (dtIn: number) => {
      const e = engineRef.current;
      const boxH = el.clientHeight || sizeRef.current.height;
      const boxW = el.clientWidth || sizeRef.current.width;
      const reachEff = boxH > 0 ? Math.min(reach, boxH) : reach;
      const L = latestRef.current;
      if (!e || !L || boxW <= 0 || reachEff <= 0) return;

      const cssW = boxW;
      const cssH = reachEff;
      const dt = L.reduce ? 0 : dtIn;
      e.clock += dt;
      e.now += dtIn;
      const t = L.reduce ? STATIC_CLOCK : e.clock;

      const inputActive =
        e.now >= e.inputAt && e.now - e.inputAt < RESUME_IDLE_S;
      let phaseNow: BeamPhase = L.phase;
      let levelSource: BeamLevel | undefined = L.level;

      if (L.attract && !inputActive && L.phase === "idle") {
        if (L.reduce) {
          phaseNow = "listening";
        } else {
          e.attractT = (e.attractT + dt) % ATTRACT_PERIOD;
          let seg = ATTRACT_SEGMENTS[0];
          for (let k = 0; k < ATTRACT_SEGMENTS.length; k++) {
            if (e.attractT < ATTRACT_SEGMENTS[k].until) {
              seg = ATTRACT_SEGMENTS[k];
              break;
            }
          }
          phaseNow = seg.phase;
          levelSource =
            seg.phase === "speaking" ? e.voiceSpeak : e.voiceListen;
        }
      }

      if (phaseNow === "thinking" && e.lastPhase !== "thinking") {
        e.shimmerT = 0;
      }
      e.lastPhase = phaseNow;

      const target = PHASE_INDEX[phaseNow];
      for (let k = 0; k < 4; k++) {
        const s = e.w[k];
        if (L.reduce) {
          s.x = k === target ? 1 : 0;
          s.v = 0;
        } else {
          stepSpring(s, k === target ? 1 : 0, MORPH, dt);
        }
      }

      const wI = clamp01(e.w[0].x);
      const wL = clamp01(e.w[1].x);
      const wT = clamp01(e.w[2].x);
      const wS = clamp01(e.w[3].x);

      if (L.reduce) {
        e.raw[0] = STATIC_RAW[0];
        e.raw[1] = STATIC_RAW[1];
        e.raw[2] = STATIC_RAW[2];
      } else {
        readLevel(e, levelSource);
      }

      const smoothTau = 0.07 + 0.2 * wS;
      for (let b = 0; b < 3; b++) {
        const r =
          e.raw[b] < L.threshold ? 0 : clamp01(e.raw[b] * L.sensitivity);
        if (L.reduce) {
          e.env[b] = r;
          e.lvl[b] = r;
        } else {
          const tau =
            Math.max(1, r > e.env[b] ? L.attack : L.release) / 1000;
          e.env[b] += (r - e.env[b]) * (1 - Math.exp(-dtIn / tau));
          e.lvl[b] += (e.env[b] - e.lvl[b]) * (1 - Math.exp(-dtIn / smoothTau));
        }
      }

      const low = e.lvl[0];
      const mid = e.lvl[1];
      const high = e.lvl[2];
      const energy = clamp01(low * 0.5 + mid * 0.3 + high * 0.2);

      if (!L.reduce) e.shimmerT += dt * (0.35 + 0.65 * wT);
      const shimmerAt = L.reduce
        ? 0
        : -1.4 + 2.8 * ((e.shimmerT / SHIMMER_S) % 1);
      const breath = L.reduce
        ? 0
        : Math.sin(2 * Math.PI * IDLE_BREATH_HZ * t);

      const span =
        wI * SPAN[0] + wL * SPAN[1] + wT * SPAN[2] + wS * SPAN[3];
      const bright =
        wI * (BRIGHT[0] + 0.1 * breath) +
        wL * (BRIGHT[1] + BRIGHT_GAIN[1] * energy) +
        wT * BRIGHT[2] +
        wS * (BRIGHT[3] + BRIGHT_GAIN[3] * energy);
      const amp = cssH * 0.72;
      const speakAmp = 0.28 + 0.72 * energy;
      const held = clamp01(L.heldLevel);

      for (let i = 0; i <= POINTS; i++) {
        const u = (i / POINTS) * 2 - 1;
        const d = Math.sqrt(u * u + 0.004);
        const listen =
          LISTEN_FLOOR * bump(1.1 * d + 0.55 * t) +
          low * 0.75 * bump(1.1 * d + 0.55 * t) +
          mid * 0.4 * bump(2.3 * d + 0.95 * t + 0.18 * u) +
          high * 0.24 * bump(3.8 * d + 1.5 * t - 0.3 * u);
        const speak =
          speakAmp *
          (0.22 +
            0.5 * bump(1.25 * d - 0.62 * t) +
            0.12 * bump(2.6 * d - 1.24 * t));
        const sd = (u - shimmerAt) / (SHIMMER_W * 1.6);
        const think = held * (0.14 + 0.44 * Math.exp(-sd * sd));
        e.ys[i] = amp * e.win[i] * (wL * listen + wS * speak + wT * think);
      }

      ensureColors(e, L.palette);
      const ramp = e.ramp;
      const data = e.rampData;
      if (!ramp || !data) return;

      const C = e.colors;
      let cr = 0;
      let cg = 0;
      let cb = 0;
      let er = 0;
      let eg = 0;
      let eb = 0;
      for (let k = 0; k < 4; k++) {
        const wk = clamp01(e.w[k].x);
        cr += wk * C[k * 3];
        cg += wk * C[k * 3 + 1];
        cb += wk * C[k * 3 + 2];
        er += wk * C[12 + k * 3];
        eg += wk * C[12 + k * 3 + 1];
        eb += wk * C[12 + k * 3 + 2];
      }

      const px = data.data;
      for (let j = 0; j < RAMP; j++) {
        const u = ((j + 0.5) / RAMP) * 2 - 1;
        const d = u < 0 ? -u : u;
        const m = smoothstep01((d - 0.15) / 0.75);
        const sd = (u - shimmerAt) / SHIMMER_W;
        const lift = wT * Math.exp(-sd * sd);
        const q = 1 - d * d;
        const a = clamp01(
          bright *
            L.palette.gain *
            L.intensity *
            q *
            Math.sqrt(q) *
            (1 + 0.55 * lift)
        );
        const o = j * 4;
        px[o] = cr + (er - cr) * m;
        px[o + 1] = cg + (eg - cg) * m;
        px[o + 2] = cb + (eb - cb) * m;
        px[o + 3] = a * 255;
      }

      const rctx = ramp.getContext("2d");
      if (!rctx) return;
      rctx.putImageData(data, 0, 0);

      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      const bw = Math.max(1, Math.round(cssW * dpr));
      const bh = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== bw) canvas.width = bw;
      if (canvas.height !== bh) canvas.height = bh;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(bw / cssW, 0, 0, bh / cssH, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, cssW, cssH);

      const spanPx = Math.max(8, span * cssW);
      const x0 = Math.min(
        cssW - spanPx,
        Math.max(0, L.center * cssW - spanPx / 2)
      );
      const dx = spanPx / POINTS;
      const base = cssH - 1;
      const glow = L.palette.glow;

      ctx.fillStyle = "#fff";
      for (let layer = 1; layer <= 3; layer++) {
        const f = layer / 3;
        ctx.globalAlpha = 0.048 * glow;
        ctx.beginPath();
        ctx.moveTo(x0, base);
        for (let i = 0; i <= POINTS; i++) {
          ctx.lineTo(x0 + i * dx, base - e.ys[i] * f);
        }
        ctx.lineTo(x0 + spanPx, base);
        ctx.closePath();
        ctx.fill();
      }

      ctx.globalAlpha = 0.08 * glow;
      ribbon(ctx, e, x0, dx, base, 5.5, Number.NaN);
      ctx.globalAlpha = 0.28 * glow;
      ribbon(ctx, e, x0, dx, base, 2.2, Number.NaN);
      ctx.globalAlpha = 1;
      ribbon(ctx, e, x0, dx, base, 0.9, Number.NaN);

      if (wT > 0.01) {
        ctx.globalAlpha = 0.55 * wT;
        ribbon(ctx, e, x0, dx, base, 1.7, shimmerAt);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-in";
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(ramp, x0, 0, spanPx, cssH);
      ctx.globalCompositeOperation = "source-over";
    };

    const tick = (now: number) => {
      raf = 0;
      if (!inView || document.visibilityState !== "visible") return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      drawFrame(dt);
      raf = requestAnimationFrame(tick);
    };

    const syncRun = () => {
      if (inView && document.visibilityState === "visible") {
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              inView = entry?.isIntersecting ?? true;
              syncRun();
            },
            { rootMargin: "96px" }
          )
        : null;
    observer?.observe(el);

    document.addEventListener("visibilitychange", syncRun);
    syncRun();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", syncRun);
    };
  }, [phase, reach]);

  const noteInput = () => {
    if (engineRef.current) {
      engineRef.current.inputAt = engineRef.current.now;
    }
  };

  return (
    <div
      ref={rootRef}
      data-phase={phase}
      onPointerDown={noteInput}
      onPointerMove={noteInput}
      onKeyDown={noteInput}
      className={`relative w-full overflow-hidden ${className}`}
      style={{ borderRadius: radius }}
    >
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 block w-full"
        style={{ height: reach }}
      />
    </div>
  );
}
