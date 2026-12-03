import { NextResponse } from "next/server";
import { languageNames, type Locale } from "@/i18n/config";
import { getSessionAdmin } from "@/lib/auth";

const VALID_LOCALES = new Set<string>(Object.keys(languageNames));

async function translateViaGoogle(text: string, sl: string, tl: string): Promise<string | null> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
  const translated = (data[0] as unknown[])
    .map((part) => (Array.isArray(part) && typeof part[0] === "string" ? part[0] : ""))
    .join("")
    .trim();
  return translated || null;
}

async function translateViaMyMemory(text: string, sl: string, tl: string): Promise<string | null> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(`${sl}|${tl}`)}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return null;
  const data = (await res.json()) as { responseData?: { translatedText?: string } };
  let translated = data.responseData?.translatedText?.trim() || "";
  if (!translated) return null;
  // MyMemory sometimes returns comma-separated synonyms for a single word without commas.
  if (!/[,،]/.test(text) && /[,،]/.test(translated)) {
    translated = translated.split(/[,،]/)[0]?.trim() || translated;
  }
  return translated;
}

async function translateSingle(text: string, sl: string, tl: string): Promise<string | null> {
  try {
    const primary = await translateViaGoogle(text, sl, tl);
    if (primary) return primary;
  } catch {
    // Fall through to secondary provider.
  }
  try {
    return await translateViaMyMemory(text, sl, tl);
  } catch {
    return null;
  }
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
    const tasks: Array<{ tl: string; text: string }> = [];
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
