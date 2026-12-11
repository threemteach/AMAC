import { NextResponse } from "next/server";
import { siteEmail } from "@/config/site";
import { languageNames, type Locale } from "@/i18n/config";
import { getSessionAdmin } from "@/lib/auth";

const VALID_LOCALES = new Set<string>(Object.keys(languageNames));
const translationCache = new Map<string, string>();
const MAX_CACHE_ENTRIES = 2000;

function cacheGet(key: string): string | undefined {
  return translationCache.get(key);
}

function cacheSet(key: string, value: string) {
  if (translationCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = translationCache.keys().next().value;
    if (oldest) translationCache.delete(oldest);
  }
  translationCache.set(key, value);
}

const DOMAIN_GLOSSARY: Record<string, Partial<Record<Locale, string>>> = {
  origin: { en: "Origin", ar: "بلد المنشأ", fr: "Origine", de: "Herkunft", it: "Origine", ru: "Происхождение", es: "Origen" },
  availability: { en: "Availability", ar: "التوفر", fr: "Disponibilité", de: "Verfügbarkeit", it: "Disponibilità", ru: "Наличие", es: "Disponibilidad" },
  "pack weight": { en: "Pack Weight", ar: "وزن العبوة", fr: "Poids du conditionnement", de: "Packungsgewicht", it: "Peso della confezione", ru: "Вес упаковки", es: "Peso del envase" },
  "quality standards": { en: "Quality Standards", ar: "معايير الجودة", fr: "Normes de qualité", de: "Qualitätsstandards", it: "Standard di qualità", ru: "Стандарты качества", es: "Estándares de calidad" },
  "storage conditions": { en: "Storage Conditions", ar: "شروط التخزين", fr: "Conditions de stockage", de: "Lagerbedingungen", it: "Condizioni di conservazione", ru: "Условия хранения", es: "Condiciones de almacenamiento" },
  whole: { en: "Whole", ar: "حبة كاملة", fr: "Entières", de: "Ganz", it: "Intere", ru: "Целая", es: "Enteras" },
  halves: { en: "Halves", ar: "أنصاف", fr: "Moitiés", de: "Halbiert", it: "A metà", ru: "Половинки", es: "Mitades" },
  diced: { en: "Diced", ar: "مكعبات", fr: "En dés", de: "Gewürfelt", it: "A cubetti", ru: "Кубиками", es: "En dados" },
  sliced: { en: "Sliced", ar: "شرائح", fr: "Tranchées", de: "In Scheiben", it: "A fette", ru: "Ломтики", es: "En rodajas" },
  "private label": { en: "Private label", ar: "علامة خاصة (Private Label)", fr: "Marque privée", de: "Private Label", it: "Private Label", ru: "СТМ (Private Label)", es: "Marca privada" },
};

type ProviderResult = { text: string | null; rateLimited?: boolean };

async function translateViaGoogle(text: string, sl: string, tl: string): Promise<ProviderResult> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t`;
  const res = await fetch(url, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    },
    body: `q=${encodeURIComponent(text)}`,
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 429) return { text: null, rateLimited: true };
  if (!res.ok) return { text: null };
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data) || !Array.isArray(data[0])) return { text: null };
  const translated = (data[0] as unknown[])
    .map((part) => (Array.isArray(part) && typeof part[0] === "string" ? part[0] : ""))
    .join("")
    .trim()
    .replace(/^[•·\-–]\s*/, "");
  return { text: translated || null };
}

async function translateViaMyMemory(text: string, sl: string, tl: string): Promise<ProviderResult> {
  if (text.length > 480) return { text: null };
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(`${sl}|${tl}`)}&de=${encodeURIComponent(siteEmail)}`;
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (res.status === 429) return { text: null, rateLimited: true };
  if (!res.ok) return { text: null };
  const data = (await res.json()) as { responseStatus?: number; responseData?: { translatedText?: string } };
  if (data.responseStatus === 429) return { text: null, rateLimited: true };
  if (data.responseStatus && data.responseStatus !== 200) return { text: null };
  let translated = data.responseData?.translatedText?.trim() || "";
  if (!translated || /QUERY LENGTH LIMIT EXCEEDED|MYMEMORY WARNING/i.test(translated)) {
    return { text: null, rateLimited: /MYMEMORY WARNING/i.test(translated) };
  }
  if (!/[,،]/.test(text) && /[,،]/.test(translated)) {
    translated = translated.split(/[,،]/)[0]?.trim() || translated;
  }
  return { text: translated.replace(/^[•·\-–]\s*/, "") };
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
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
        }),
        signal: AbortSignal.timeout(20000),
      },
    );
    if (!res.ok) {
      const errJson = await res.json().catch(() => null) as { error?: { message?: string } } | null;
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
  }
  return { result: null, error: errors.join(" | ") || "Gemini failed" };
}

async function translateSegment(
  segment: string,
  sl: string,
  tl: Locale,
  state: { rateLimited: boolean },
): Promise<string | null> {
  const glossaryHit = DOMAIN_GLOSSARY[segment.toLowerCase()]?.[tl];
  if (glossaryHit) return glossaryHit;

  const cacheKey = `${sl}->${tl}:${segment}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  try {
    const primary = await translateViaGoogle(segment, sl, tl);
    if (primary.rateLimited) state.rateLimited = true;
    if (primary.text) {
      cacheSet(cacheKey, primary.text);
      return primary.text;
    }
  } catch {
    // Fall through to secondary provider.
  }
  try {
    const secondary = await translateViaMyMemory(segment, sl, tl);
    if (secondary.rateLimited) state.rateLimited = true;
    if (secondary.text) {
      cacheSet(cacheKey, secondary.text);
      return secondary.text;
    }
  } catch {
    return null;
  }
  return null;
}

function splitIntoChunks(text: string, maxLen = 420): string[] {
  if (text.length <= maxLen) return [text];
  const chunks: string[] = [];
  let remaining = text.trim();
  while (remaining.length > maxLen) {
    let cut = remaining.lastIndexOf(". ", maxLen);
    if (cut < maxLen * 0.4) cut = remaining.lastIndexOf(" ", maxLen);
    if (cut <= 0) cut = maxLen;
    else cut += 1;
    chunks.push(remaining.slice(0, cut).trim());
    remaining = remaining.slice(cut).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

async function translateSingle(
  text: string,
  sl: string,
  tl: Locale,
  state: { rateLimited: boolean },
): Promise<string | null> {
  const cacheKey = `${sl}->${tl}:${text}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  let result: string | null = null;
  if (text.includes("·")) {
    const parts = text.split("·").map((p) => p.trim()).filter(Boolean);
    const out = await Promise.all(parts.map((part) => translateSegment(part, sl, tl, state)));
    if (out.every(Boolean)) result = out.join(" · ");
  } else if (text.includes("\n")) {
    const lines = text.split(/\r?\n/).map((p) => p.trim()).filter(Boolean);
    const out = await Promise.all(lines.map((line) => translateSingle(line, sl, tl, state)));
    if (out.every(Boolean)) result = out.join("\n");
  } else if (text.length > 420) {
    const chunks = splitIntoChunks(text, 420);
    const out = await Promise.all(chunks.map((chunk) => translateSegment(chunk, sl, tl, state)));
    if (out.every(Boolean)) result = out.join(" ");
  } else {
    result = await translateSegment(text, sl, tl, state);
  }

  if (result) cacheSet(cacheKey, result);
  return result;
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
      return NextResponse.json({ translations: {} });
    }

    const translations: Record<string, Record<string, string>> = {};
    for (const tl of targets) translations[tl] = {};

    let usedGemini = false;
    let geminiError = "";
    let externalCount = 0;
    try {
      const gemini = await translateBatchViaGemini(uniqueTexts, sourceLocale, targets);
      if (gemini.error) geminiError = gemini.error;
      if (gemini.result) {
        for (const tl of targets) {
          for (const text of uniqueTexts) {
            const val = gemini.result[tl]?.[text]?.trim();
            if (val) {
              translations[tl][text] = val;
              cacheSet(`${sourceLocale}->${tl}:${text}`, val);
              usedGemini = true;
              externalCount += 1;
            }
          }
        }
      }
    } catch (err) {
      geminiError = err instanceof Error ? err.message : "Gemini error";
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
          isGlossary: Boolean(DOMAIN_GLOSSARY[text.toLowerCase()]?.[tl]),
          out: await translateSingle(text, sourceLocale, tl, state),
        })),
      );
      for (const { tl, text, isGlossary, out } of results) {
        if (out) {
          translations[tl][text] = out;
          if (!isGlossary) externalCount += 1;
        }
      }
      if (i + CONCURRENCY < tasks.length) {
        await new Promise((r) => setTimeout(r, 100));
      }
    }

    if (externalCount === 0 && hasNonGlossaryTasks) {
      return NextResponse.json(
        {
          error: `تعذّرت الترجمة التلقائية للنصوص الجديدة (${geminiError || (state.rateLimited ? "تم تجاوز حد الترجمة المجانية مؤقتاً 429" : "فشلت كل خدمات الترجمة")}).`,
        },
        { status: 503 },
      );
    }

    return NextResponse.json({
      translations,
      provider: usedGemini ? "gemini" : externalCount > 0 ? "fallback" : "glossary",
    });
  } catch (error) {
    console.error("[translate POST] Error:", error);
    return NextResponse.json({ error: "Translation service failed. Please try again." }, { status: 500 });
  }
}
