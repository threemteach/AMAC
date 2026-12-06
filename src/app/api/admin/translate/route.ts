import { NextResponse } from "next/server";
import { siteEmail } from "@/config/site";
import { languageNames, type Locale } from "@/i18n/config";
import { getSessionAdmin } from "@/lib/auth";

const VALID_LOCALES = new Set<string>(Object.keys(languageNames));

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

async function translateViaGoogle(text: string, sl: string, tl: string): Promise<string | null> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t`;
  const res = await fetch(url, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    },
    body: `q=${encodeURIComponent(text)}`,
  });
  if (!res.ok) return null;
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
  const translated = (data[0] as unknown[])
    .map((part) => (Array.isArray(part) && typeof part[0] === "string" ? part[0] : ""))
    .join("")
    .trim()
    .replace(/^[•·\-–]\s*/, "");
  return translated || null;
}

async function translateViaMyMemory(text: string, sl: string, tl: string): Promise<string | null> {
  if (text.length > 480) return null;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(`${sl}|${tl}`)}&de=${encodeURIComponent(siteEmail)}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return null;
  const data = (await res.json()) as { responseStatus?: number; responseData?: { translatedText?: string } };
  if (data.responseStatus && data.responseStatus !== 200) return null;
  let translated = data.responseData?.translatedText?.trim() || "";
  if (!translated || /QUERY LENGTH LIMIT EXCEEDED|MYMEMORY WARNING/i.test(translated)) return null;
  if (!/[,،]/.test(text) && /[,،]/.test(translated)) {
    translated = translated.split(/[,،]/)[0]?.trim() || translated;
  }
  return translated.replace(/^[•·\-–]\s*/, "");
}

async function translateSegment(segment: string, sl: string, tl: Locale): Promise<string | null> {
  const glossaryHit = DOMAIN_GLOSSARY[segment.toLowerCase()]?.[tl];
  if (glossaryHit) return glossaryHit;

  try {
    const primary = await translateViaGoogle(segment, sl, tl);
    if (primary) return primary;
  } catch {
    // Fall through to secondary provider.
  }
  try {
    return await translateViaMyMemory(segment, sl, tl);
  } catch {
    return null;
  }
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

async function translateSingle(text: string, sl: string, tl: Locale): Promise<string | null> {
  if (text.includes("·")) {
    const parts = text.split("·").map((p) => p.trim()).filter(Boolean);
    const out = await Promise.all(parts.map((part) => translateSegment(part, sl, tl)));
    if (out.every(Boolean)) return out.join(" · ");
  }
  if (text.includes("\n")) {
    const lines = text.split(/\r?\n/).map((p) => p.trim()).filter(Boolean);
    const out = await Promise.all(lines.map((line) => translateSingle(line, sl, tl)));
    if (out.every(Boolean)) return out.join("\n");
  }
  if (text.length > 420) {
    const chunks = splitIntoChunks(text, 420);
    const out = await Promise.all(chunks.map((chunk) => translateSegment(chunk, sl, tl)));
    if (out.every(Boolean)) return out.join(" ");
  }
  return translateSegment(text, sl, tl);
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
    const tasks: Array<{ tl: Locale; text: string }> = [];
    for (const tl of targets) {
      translations[tl] = {};
      for (const text of uniqueTexts) {
        tasks.push({ tl, text });
      }
    }

    const CONCURRENCY = 5;
    for (let i = 0; i < tasks.length; i += CONCURRENCY) {
      const batch = tasks.slice(i, i + CONCURRENCY);
      const results = await Promise.all(
        batch.map(async ({ tl, text }) => ({
          tl,
          text,
          out: await translateSingle(text, sourceLocale, tl),
        })),
      );
      for (const { tl, text, out } of results) {
        if (out) translations[tl][text] = out;
      }
    }

    return NextResponse.json({ translations });
  } catch (error) {
    console.error("[translate POST] Error:", error);
    return NextResponse.json({ error: "Translation service failed. Please try again." }, { status: 500 });
  }
}
