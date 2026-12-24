import { NextResponse } from "next/server";
import { siteEmail } from "@/config/site";
import { languageNames, type Locale } from "@/i18n/config";
import { getSessionAdmin } from "@/lib/auth";
import {
  cleanProviderTranslation,
  splitIntoChunks,
  type TranslationProvider,
} from "@/lib/translation-helpers";

const VALID_LOCALES = new Set<string>(Object.keys(languageNames));
const translationCache = new Map<string, { text: string; provider: TranslationProvider }>();
const MAX_CACHE_ENTRIES = 2000;

function cacheGet(key: string) {
  return translationCache.get(key);
}

function cacheSet(key: string, text: string, provider: TranslationProvider) {
  if (translationCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = translationCache.keys().next().value;
    if (oldest) translationCache.delete(oldest);
  }
  translationCache.set(key, { text, provider });
}

const DOMAIN_GLOSSARY: Record<string, Partial<Record<Locale, string>>> = {
  origin: { en: "Origin", ar: "بلد المنشأ", fr: "Origine", de: "Herkunft", it: "Origine", ru: "Происхождение", zh: "原产地" },
  availability: { en: "Availability", ar: "التوفر", fr: "Disponibilité", de: "Verfügbarkeit", it: "Disponibilità", ru: "Наличие", zh: "供应情况" },
  "pack weight": { en: "Pack Weight", ar: "وزن العبوة", fr: "Poids du conditionnement", de: "Packungsgewicht", it: "Peso della confezione", ru: "Вес упаковки", zh: "包装重量" },
  "quality standards": { en: "Quality Standards", ar: "معايير الجودة", fr: "Normes de qualité", de: "Qualitätsstandards", it: "Standard di qualità", ru: "Стандарты качества", zh: "质量标准" },
  "storage conditions": { en: "Storage Conditions", ar: "شروط التخزين", fr: "Conditions de stockage", de: "Lagerbedingungen", it: "Condizioni di conservazione", ru: "Условия хранения", zh: "储存条件" },
  whole: { en: "Whole", ar: "حبة كاملة", fr: "Entières", de: "Ganz", it: "Intere", ru: "Целая", zh: "整颗" },
  halves: { en: "Halves", ar: "أنصاف", fr: "Moitiés", de: "Halbiert", it: "A metà", ru: "Половинки", zh: "半切" },
  diced: { en: "Diced", ar: "مكعبات", fr: "En dés", de: "Gewürfelt", it: "A cubetti", ru: "Кубиками", zh: "切丁" },
  sliced: { en: "Sliced", ar: "شرائح", fr: "Tranchées", de: "In Scheiben", it: "A fette", ru: "Ломтики", zh: "切片" },
  bulk: { en: "Bulk", ar: "جملة", fr: "Vrac", de: "Großpackung", it: "Sfuso", ru: "Опт", zh: "散装" },
  "bulk: 10 kg": { en: "Bulk: 10 kg", ar: "جملة: 10 كجم", fr: "Vrac : 10 kg", de: "Großpackung: 10 kg", it: "Sfuso: 10 kg", ru: "Опт: 10 кг", zh: "散装：10 千克" },
  "private label": { en: "Private label", ar: "علامة خاصة (Private Label)", fr: "Marque privée", de: "Private Label", it: "Private Label", ru: "СТМ (Private Label)", zh: "贴牌定制 (Private Label)" },
};

type ProviderResult = { text: string | null; rateLimited?: boolean };

function toProviderLocale(locale: string): string {
  return locale === "zh" ? "zh-CN" : locale;
}

async function translateViaGoogle(text: string, sl: string, tl: string): Promise<ProviderResult> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(toProviderLocale(sl))}&tl=${encodeURIComponent(toProviderLocale(tl))}&dt=t`;
  const res = await fetch(url, {
    method: "POST",
    cache: "no-store",
    redirect: "manual",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    },
    body: `q=${encodeURIComponent(text)}`,
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 429 || (res.status >= 300 && res.status < 400)) {
    return { text: null, rateLimited: true };
  }
  if (!res.ok) return { text: null };
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data) || !Array.isArray(data[0])) return { text: null };
  const raw = (data[0] as unknown[])
    .map((part) => (Array.isArray(part) && typeof part[0] === "string" ? part[0] : ""))
    .join("");
  const translated = cleanProviderTranslation(text, raw, "google");
  return { text: translated || null };
}

async function translateViaMyMemory(text: string, sl: string, tl: string): Promise<ProviderResult> {
  if (text.length > 480) return { text: null };
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(`${toProviderLocale(sl)}|${toProviderLocale(tl)}`)}&de=${encodeURIComponent(siteEmail)}`;
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (res.status === 429) return { text: null, rateLimited: true };
  if (!res.ok) return { text: null };
  const data = (await res.json()) as { responseStatus?: number; responseData?: { translatedText?: string } };
  if (data.responseStatus === 429) return { text: null, rateLimited: true };
  if (data.responseStatus && data.responseStatus !== 200) return { text: null };
  const raw = data.responseData?.translatedText?.trim() || "";
  if (!raw || /QUERY LENGTH LIMIT EXCEEDED|MYMEMORY WARNING/i.test(raw)) {
    return { text: null, rateLimited: /MYMEMORY WARNING/i.test(raw) };
  }
  const translated = cleanProviderTranslation(text, raw, "mymemory");
  return { text: translated || null };
}

async function translateBatchViaGemini(
  texts: string[],
  sl: string,
  targets: Locale[],
): Promise<{ result: Record<string, Record<string, string>> | null; error?: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return { result: null, error: "GEMINI_API_KEY is not set on server" };

  const targetList = targets.map((t) => `${t} (${languageNames[t]})`).join(", ");
  const prompt = [
    `Translate each item in the JSON array from ${sl} into all of these target languages: ${targetList}.`,
    `Return ONLY valid JSON matching this shape: { "<targetLocale>": { "<exact original text>": "<translated text>" } }.`,
    `Preserve formatting, line breaks, and middle-dot separators (·). Do not add commentary.`,
    `Input texts: ${JSON.stringify(texts)}`,
  ].join("\n");

  const errors: string[] = [];
  for (const model of ["gemini-3.8-flash", "gemini-2.5-flash"]) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
          }),
          signal: AbortSignal.timeout(55000),
        },
      );
      if (!res.ok) {
        const errJson = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
        errors.push(`${model}: HTTP ${res.status}${errJson?.error?.message ? ` - ${errJson.error.message}` : ""}`);
        continue;
      }
      const data = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
      const raw = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (!raw) {
        errors.push(`${model}: Empty response`);
        continue;
      }
      const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      const parsed = JSON.parse(cleaned) as Record<string, Record<string, string>>;
      if (parsed && typeof parsed === "object") return { result: parsed };
    } catch (err) {
      errors.push(`${model}: ${err instanceof Error ? err.message : "Request failed"}`);
    }
  }
  return { result: null, error: errors.join(" | ") || "Gemini failed" };
}

async function translateSegment(
  segment: string,
  sl: string,
  tl: Locale,
  state: { rateLimited: boolean },
): Promise<{ text: string; provider: TranslationProvider } | null> {
  const glossaryHit = DOMAIN_GLOSSARY[segment.toLowerCase()]?.[tl];
  if (glossaryHit) return { text: glossaryHit, provider: "glossary" };

  const cacheKey = `${sl}->${tl}:${segment}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  try {
    const primary = await translateViaGoogle(segment, sl, tl);
    if (primary.rateLimited) state.rateLimited = true;
    if (primary.text) {
      cacheSet(cacheKey, primary.text, "google");
      return { text: primary.text, provider: "google" };
    }
  } catch {
    // Fall through to MyMemory.
  }

  try {
    const secondary = await translateViaMyMemory(segment, sl, tl);
    if (secondary.rateLimited) state.rateLimited = true;
    if (secondary.text) {
      cacheSet(cacheKey, secondary.text, "mymemory");
      return { text: secondary.text, provider: "mymemory" };
    }
  } catch {
    return null;
  }
  return null;
}

async function translateSingle(
  text: string,
  sl: string,
  tl: Locale,
  state: { rateLimited: boolean },
): Promise<{ text: string; provider: TranslationProvider } | null> {
  const cacheKey = `${sl}->${tl}:${text}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  if (text.includes("·")) {
    const parts = text.split("·").map((p) => p.trim()).filter(Boolean);
    const out = await Promise.all(parts.map((part) => translateSegment(part, sl, tl, state)));
    if (out.every(Boolean)) {
      const joined = out.map((o) => o!.text).join(" · ");
      const prov = out.find((o) => o!.provider !== "glossary")?.provider ?? "glossary";
      cacheSet(cacheKey, joined, prov);
      return { text: joined, provider: prov };
    }
    return null;
  }

  if (text.includes("\n")) {
    const lines = text.split(/\r?\n/).map((p) => p.trim()).filter(Boolean);
    const out = await Promise.all(lines.map((line) => translateSingle(line, sl, tl, state)));
    if (out.every(Boolean)) {
      const joined = out.map((o) => o!.text).join("\n");
      const prov = out.find((o) => o!.provider !== "glossary")?.provider ?? "glossary";
      cacheSet(cacheKey, joined, prov);
      return { text: joined, provider: prov };
    }
    return null;
  }

  if (text.length > 420) {
    const chunks = splitIntoChunks(text, 420);
    const out = await Promise.all(chunks.map((chunk) => translateSegment(chunk, sl, tl, state)));
    if (out.every(Boolean)) {
      const joined = out.map((o) => o!.text).join(" ");
      const prov = out.find((o) => o!.provider !== "glossary")?.provider ?? "glossary";
      cacheSet(cacheKey, joined, prov);
      return { text: joined, provider: prov };
    }
    return null;
  }

  return translateSegment(text, sl, tl, state);
}

export async function POST(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as {
      sourceLocale?: string;
      targetLocales?: string[];
      texts?: string[];
    };

    const sourceLocale = body.sourceLocale || "en";
    if (!VALID_LOCALES.has(sourceLocale)) {
      return NextResponse.json({ error: "Invalid source locale." }, { status: 400 });
    }

    const targets = (body.targetLocales ?? Object.keys(languageNames)).filter(
      (loc): loc is Locale => VALID_LOCALES.has(loc) && loc !== sourceLocale,
    );
    const uniqueTexts = [...new Set((body.texts ?? []).map((t) => t.trim()).filter(Boolean))].slice(0, 60);

    if (targets.length === 0 || uniqueTexts.length === 0) {
      return NextResponse.json({ translations: {}, provider: "none", providersUsed: [] });
    }

    const translations: Record<string, Record<string, string>> = {};
    for (const tl of targets) translations[tl] = {};

    const providersUsed = new Set<TranslationProvider>();
    let externalCount = 0;
    let geminiError = "";

    // Pre-fill glossary hits immediately so Gemini doesn't waste tokens on static domain labels
    const nonGlossaryTexts: string[] = [];
    for (const text of uniqueTexts) {
      let allGlossary = true;
      for (const tl of targets) {
        const hit = DOMAIN_GLOSSARY[text.toLowerCase()]?.[tl];
        if (hit) {
          translations[tl][text] = hit;
          providersUsed.add("glossary");
        } else {
          allGlossary = false;
        }
      }
      if (!allGlossary) nonGlossaryTexts.push(text);
    }

    if (nonGlossaryTexts.length > 0) {
      const gemini = await translateBatchViaGemini(nonGlossaryTexts, sourceLocale, targets);
      if (gemini.error) geminiError = gemini.error;
      if (gemini.result) {
        for (const tl of targets) {
          const map = gemini.result[tl];
          if (!map || typeof map !== "object") continue;
          const trimmedEntries = new Map(
            Object.entries(map).map(([k, v]) => [k.trim(), typeof v === "string" ? v.trim() : ""]),
          );
          for (const text of nonGlossaryTexts) {
            if (translations[tl][text]) continue;
            const val = (map[text]?.trim() || trimmedEntries.get(text) || "").trim();
            if (val) {
              translations[tl][text] = val;
              cacheSet(`${sourceLocale}->${tl}:${text}`, val, "gemini");
              providersUsed.add("gemini");
              externalCount += 1;
            }
          }
        }
      }
    }

    const tasks: Array<{ tl: Locale; text: string }> = [];
    let hasNonGlossaryTasks = false;
    for (const tl of targets) {
      for (const text of uniqueTexts) {
        if (!translations[tl][text]) {
          tasks.push({ tl, text });
          if (!DOMAIN_GLOSSARY[text.toLowerCase()]?.[tl]) {
            hasNonGlossaryTasks = true;
          }
        }
      }
    }

    const state = { rateLimited: false };
    const CONCURRENCY = 2;
    for (let i = 0; i < tasks.length; i += CONCURRENCY) {
      const batch = tasks.slice(i, i + CONCURRENCY);
      const results = await Promise.all(
        batch.map(async ({ tl, text }) => ({
          tl,
          text,
          out: await translateSingle(text, sourceLocale, tl, state),
        })),
      );
      for (const { tl, text, out } of results) {
        if (out) {
          translations[tl][text] = out.text;
          providersUsed.add(out.provider);
          if (out.provider !== "glossary") externalCount += 1;
        }
      }
      if (i + CONCURRENCY < tasks.length) {
        await new Promise((r) => setTimeout(r, 100));
      }
    }

    if (externalCount === 0 && hasNonGlossaryTasks) {
      return NextResponse.json(
        {
          error: `تعذّرت الترجمة التلقائية (${geminiError || (state.rateLimited ? "تم تجاوز حد الترجمة المجانية مؤقتاً 429" : "فشلت كل خدمات الترجمة")}).`,
        },
        { status: 503 },
      );
    }

    const externalProviders = [...providersUsed].filter((p) => p !== "glossary");
    const provider =
      externalProviders.length === 1
        ? externalProviders[0]
        : externalProviders.length > 1
          ? "mixed"
          : providersUsed.has("glossary")
            ? "glossary"
            : "none";

    return NextResponse.json({
      translations,
      provider,
      providersUsed: [...providersUsed],
    });
  } catch (error) {
    console.error("[translate POST] Error:", error);
    return NextResponse.json({ error: "Translation service failed. Please try again." }, { status: 500 });
  }
}
