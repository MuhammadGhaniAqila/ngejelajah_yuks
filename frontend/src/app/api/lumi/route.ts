import { NextResponse } from "next/server";
import {
  DEMO_ACARA_LIST,
  DEMO_FNB_LIST,
  DEMO_PAKET_LIST,
  DEMO_PROMO_LIST,
  DEMO_VENUE_LIST,
  DEMO_WAHANA_LIST,
  getDemoKawasanInfo,
} from "@/lib/demo-data";
import type {
  AcaraItem,
  FnbItem,
  KawasanInfo,
  LumiQuickLinkKey,
  LumiSuggestedLink,
  PaketTiket,
  PromoItem,
  VenueItem,
  Wahana,
} from "@/lib/types";

interface IncomingHistoryItem {
  role?: string;
  text?: string;
}

interface IncomingBody {
  message?: string;
  history?: IncomingHistoryItem[];
  lang?: "id" | "en";
}

interface ParkContextData {
  kawasan: KawasanInfo;
  paket_tiket: PaketTiket[];
  wahana: Wahana[];
  promo: PromoItem[];
  acara: AcaraItem[];
  venue: VenueItem[];
  kuliner: FnbItem[];
}

const DEFAULT_MODELS = [
  "gemini-flash-lite-latest",
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-flash-latest",
];

const CONTEXT_CACHE_TTL_MS = 60_000;
let cachedContext: ParkContextData | null = null;
let cachedContextAt = 0;

function getDemoParkContext(): ParkContextData {
  return {
    kawasan: getDemoKawasanInfo(),
    paket_tiket: DEMO_PAKET_LIST,
    wahana: DEMO_WAHANA_LIST,
    promo: DEMO_PROMO_LIST,
    acara: DEMO_ACARA_LIST,
    venue: DEMO_VENUE_LIST,
    kuliner: DEMO_FNB_LIST,
  };
}

async function loadParkContext(): Promise<ParkContextData> {
  if (process.env.NEXT_PUBLIC_FRONTEND_ONLY === "true") {
    return getDemoParkContext();
  }

  const now = Date.now();
  if (cachedContext && now - cachedContextAt < CONTEXT_CACHE_TTL_MS) {
    return cachedContext;
  }

  const baseUrl =
    process.env.INTERNAL_API_URL ||
    (process.env.NEXT_PUBLIC_API_URL?.startsWith("http")
      ? process.env.NEXT_PUBLIC_API_URL
      : "http://127.0.0.1:8000/api");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);

  try {
    const res = await fetch(`${baseUrl.replace(/\/$/, "")}/portal-home`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) return cachedContext ?? getDemoParkContext();
    const payload = await res.json().catch(() => null);
    const data = payload?.data ?? payload;
    if (!data || !Array.isArray(data.wahana)) {
      return cachedContext ?? getDemoParkContext();
    }
    const fresh: ParkContextData = {
      kawasan: data.kawasan ?? getDemoKawasanInfo(),
      paket_tiket: Array.isArray(data.paket_tiket)
        ? data.paket_tiket
        : DEMO_PAKET_LIST,
      wahana: data.wahana,
      promo: Array.isArray(data.promo) ? data.promo : DEMO_PROMO_LIST,
      acara: Array.isArray(data.acara) ? data.acara : DEMO_ACARA_LIST,
      venue: Array.isArray(data.venue) ? data.venue : DEMO_VENUE_LIST,
      kuliner: Array.isArray(data.kuliner) ? data.kuliner : DEMO_FNB_LIST,
    };
    cachedContext = fresh;
    cachedContextAt = now;
    return fresh;
  } catch {
    return cachedContext ?? getDemoParkContext();
  } finally {
    clearTimeout(timeout);
  }
}

function buildSystemInstruction(ctx: ParkContextData, lang: "id" | "en"): string {
  const ridesSummary = ctx.wahana
    .map(
      (w) =>
        `- ${w.nama_wahana} (Zona ${w.zona}, min. tinggi ${w.tinggi_minimal_cm} cm, usia ${w.kategori_usia}, durasi ${w.durasi_menit} mnt, lampu: ${w.status_lampu}, keramaian: ${w.crowd_meter}, kapasitas ${w.kapasitas_kloter}/kloter, kloter berjalan: ${w.kloter_berjalan}): ${w.deskripsi}`
    )
    .join("\n");

  const packagesSummary = ctx.paket_tiket
    .map(
      (p) =>
        `- ${p.nama_paket}: Rp ${p.harga.toLocaleString("id-ID")} (maks ${p.jatah_antrean_aktif} antrean virtual aktif) — ${p.deskripsi}`
    )
    .join("\n");

  const promosSummary = ctx.promo
    .map(
      (p) =>
        `- ${p.judul} [${p.kategori}] — Kode: ${p.kode_promo || "-"}, Diskon: ${p.diskon_badge}, Periode: ${p.periode}: ${p.ringkasan} (${p.ketentuan})`
    )
    .join("\n");

  const eventsSummary = ctx.acara
    .map(
      (a) =>
        `- ${a.judul} (${a.kategori}) di ${a.lokasi}, ${a.jadwal} pukul ${a.jam}: ${a.ringkasan}`
    )
    .join("\n");

  const venueSummary = ctx.venue
    .map(
      (v) =>
        `- ${v.nama} (${v.kategori}) di ${v.area}, mulai ${v.harga_mulai}, fasilitas: ${v.fasilitas}: ${v.ringkasan}`
    )
    .join("\n");

  const fnbSummary = ctx.kuliner
    .map(
      (f) =>
        `- ${f.nama} (${f.kategori}) di ${f.area}, kisaran ${f.kisaran_harga}, buka ${f.jam_buka}, menu andalan: ${f.menu_andalan}`
    )
    .join("\n");

  const langRule =
    lang === "en"
      ? "Default response language: English (unless the user writes in Indonesian, then reply in Indonesian)."
      : "Bahasa jawaban utama: Bahasa Indonesia yang ramah, santai, dan jelas (kecuali pengguna bertanya dalam bahasa Inggris, balas dengan bahasa Inggris).";

  return [
    "Kamu adalah Lumi, asisten AI pintar dan ramah (maskot ubur-ubur bercahaya) resmi milik Jelajahin Theme Park di Jakarta.",
    langRule,
    "Aturan penting:",
    "1. Jawab ringkas, terstruktur, dan mudah dibaca di jendela chat kecil (maksimal 3-5 poin singkat atau 2-3 paragraf pendek).",
    "2. Gunakan HANYA data nyata Jelajahin Theme Park di bawah ini. Jangan mengarang nama wahana, harga, atau kode promo yang tidak ada.",
    "3. Saat merekomendasikan wahana untuk anak/keluarga, selalu sebutkan syarat tinggi minimal (cm), status lampu live (Hijau/Merah/Maintenance), dan tingkat keramaian.",
    "4. Jelaskan cara kerja E-Ticket & Antrean Virtual jika ditanya: pengunjung pesan tiket di halaman /pesan -> dapat QR di /tiket-saya -> scan di gerbang -> ambil slot antrean virtual di halaman /wahana.",
    "5. Jangan keluarkan kode HTML atau link markdown mentah; sebutkan nama halamannya saja secara natural (misal: halaman Wahana, Pesan Tiket, Promo, atau Tiket Saya).",
    "",
    "=== DATA LIVE JELAJAHIN THEME PARK ===",
    `Kawasan: ${ctx.kawasan.nama_kawasan} | Jam buka: ${ctx.kawasan.jam_buka} - ${ctx.kawasan.jam_tutup} WIB | Status hari ini (${ctx.kawasan.hari_ini.tanggal}): ${ctx.kawasan.hari_ini.status_kawasan}, sisa kuota ${ctx.kawasan.hari_ini.sisa_kuota} dari ${ctx.kawasan.hari_ini.kuota_maksimal}.`,
    "",
    "PAKET TIKET:",
    packagesSummary,
    "",
    "DAFTAR WAHANA LIVE:",
    ridesSummary,
    "",
    "PROMO AKTIF:",
    promosSummary,
    "",
    "ACARA & PERTUNJUKAN:",
    eventsSummary,
    "",
    "RESORT & VENUE:",
    venueSummary,
    "",
    "KULINER & F&B:",
    fnbSummary,
    "",
    "Customer Care resmi: (021) 5000-7788 | Alamat: Jl. Boulevard Pesisir No. 7, Kawasan Wisata Jelajahin, Jakarta.",
  ].join("\n");
}

function detectSuggestedLinks(
  userMsg: string,
  replyText: string
): LumiSuggestedLink[] {
  const combined = `${userMsg} ${replyText}`.toLowerCase();
  const links: LumiSuggestedLink[] = [];
  const add = (href: string, key: LumiQuickLinkKey) => {
    if (!links.some((item) => item.href === href)) {
      links.push({ href, key });
    }
  };

  if (
    /wahana|coaster|bianglala|galeon|tinggi|ekstrem|keluarga|air|ride|height|crowd|lampu/.test(
      combined
    )
  ) {
    add("/wahana", "rides");
  }
  if (/promo|diskon|kode|voucher|potongan|hemat|bundl/.test(combined)) {
    add("/promo", "promos");
  }
  if (/pesan|beli|harga|tiket|book|ticket|kuota|pass/.test(combined)) {
    add("/pesan", "book");
  }
  if (/antrean|antre|virtual|qr|kloter|queue|e-ticket/.test(combined)) {
    add("/tiket-saya", "tickets");
  }
  if (/acara|parade|konser|event|show|pertunjukan|musik/.test(combined)) {
    add("/acara", "events");
  }
  if (/hotel|resort|menginap|cottage|venue|villa|stay/.test(combined)) {
    add("/venue", "venue");
  }
  if (/makan|kuliner|restoran|kafe|minum|food|dining|f&b/.test(combined)) {
    add("/kuliner", "fnb");
  }

  return links.slice(0, 3);
}

interface GeminiCandidate {
  content?: {
    parts?: Array<{ text?: string }>;
  };
}

interface GeminiResponsePayload {
  candidates?: GeminiCandidate[];
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "GEMINI_API_KEY belum terbaca di server. Pastikan sudah diisi di frontend/.env.local lalu restart server Next.js.",
      },
      { status: 503 }
    );
  }

  let body: IncomingBody;
  try {
    body = (await req.json()) as IncomingBody;
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400 }
    );
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    return NextResponse.json(
      { error: "Pesan tidak boleh kosong." },
      { status: 400 }
    );
  }
  if (message.length > 1500) {
    return NextResponse.json(
      { error: "Pesan terlalu panjang (maksimal 1.500 karakter)." },
      { status: 400 }
    );
  }

  const lang: "id" | "en" = body.lang === "en" ? "en" : "id";
  const parkContext = await loadParkContext();
  const systemInstruction = buildSystemInstruction(parkContext, lang);

  // Sanitize & cap recent conversation history for fast multi-turn memory
  const rawHistory = Array.isArray(body.history) ? body.history.slice(-10) : [];
  const contents: Array<{ role: "user" | "model"; parts: [{ text: string }] }> =
    [];

  for (const item of rawHistory) {
    const text = typeof item?.text === "string" ? item.text.trim() : "";
    if (!text) continue;
    const role = item.role === "assistant" ? "model" : "user";
    if (contents.length === 0 && role === "model") continue;
    if (contents.length > 0 && contents[contents.length - 1].role === role) {
      continue;
    }
    contents.push({ role, parts: [{ text }] });
  }

  // Ensure the latest user message is appended cleanly
  if (contents.length > 0 && contents[contents.length - 1].role === "user") {
    contents.pop();
  }
  contents.push({ role: "user", parts: [{ text: message }] });

  const customModel = process.env.GEMINI_MODEL?.trim();
  const modelsToTry = customModel
    ? [customModel, ...DEFAULT_MODELS.filter((m) => m !== customModel)]
    : DEFAULT_MODELS;

  let lastStatus = 502;
  let lastErrorMsg = "";

  for (const model of modelsToTry) {
    const reqController = new AbortController();
    const reqTimeout = setTimeout(() => reqController.abort(), 10_000);
    try {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemInstruction }],
            },
            contents,
            generationConfig: {
              temperature: 0.65,
              maxOutputTokens: 520,
            },
          }),
          signal: reqController.signal,
        }
      );

      const payload = (await geminiRes
        .json()
        .catch(() => null)) as GeminiResponsePayload | null;

      if (geminiRes.ok) {
        const replyText = payload?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text ?? "")
          .join("")
          .trim();

        if (replyText) {
          return NextResponse.json({
            reply: replyText,
            model,
            suggestedLinks: detectSuggestedLinks(message, replyText),
          });
        }
      }

      lastStatus = geminiRes.status;
      lastErrorMsg = payload?.error?.message || "";

      // Retry next model if deprecated, rate-limited, or temporarily overloaded
      if (
        geminiRes.status === 404 ||
        geminiRes.status === 429 ||
        geminiRes.status === 500 ||
        geminiRes.status === 503
      ) {
        continue;
      }

      // Invalid API key / forbidden — stop immediately with clear message
      if (
        geminiRes.status === 400 ||
        geminiRes.status === 401 ||
        geminiRes.status === 403
      ) {
        return NextResponse.json(
          {
            error:
              lang === "en"
                ? "Your Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in frontend/.env.local."
                : "API key Gemini tidak valid atau belum aktif. Coba cek kembali GEMINI_API_KEY di frontend/.env.local.",
          },
          { status: 401 }
        );
      }
    } catch {
      lastStatus = 503;
    } finally {
      clearTimeout(reqTimeout);
    }
  }

  if (lastStatus === 429 || lastStatus === 503) {
    return NextResponse.json(
      {
        error:
          lang === "en"
            ? "Gemini AI is experiencing high traffic right now. Please try again in a few seconds."
            : "Server AI Gemini sedang ramai sesaat. Coba kirim lagi beberapa detik lagi ya.",
      },
      { status: lastStatus }
    );
  }

  return NextResponse.json(
    {
      error:
        lastErrorMsg ||
        (lang === "en"
          ? "Lumi couldn't reach the Gemini service right now. Please try again."
          : "Lumi belum bisa terhubung ke server Gemini saat ini. Coba ulangi sebentar lagi."),
    },
    { status: lastStatus >= 400 ? lastStatus : 502 }
  );
}
