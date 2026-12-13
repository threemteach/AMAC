import type { Locale } from "@/i18n/config";
import type { ArticleBlock, CmsArticle, CmsProduct, LocalizedText } from "@/types/cms";
import { normalizeArticleBlock } from "@/types/cms";

export type TranslationProvider = "gemini" | "google" | "mymemory" | "glossary";

export function splitIntoChunks(text: string, maxLen = 420): string[] {
  if (text.length <= maxLen) return [text];
  const chunks: string[] = [];
  let remaining = text.trim();
  while (remaining.length > maxLen) {
    let cut = -1;
    for (const sep of [". ", "! ", "? ", "؟ ", "。", "！", "？"]) {
      const idx = remaining.lastIndexOf(sep, maxLen);
      if (idx > cut) cut = idx;
    }
    if (cut < maxLen * 0.4) {
      cut = Math.max(remaining.lastIndexOf(" ", maxLen), remaining.lastIndexOf("，", maxLen));
    }
    if (cut <= 0) cut = maxLen;
    else cut += 1;
    chunks.push(remaining.slice(0, cut).trim());
    remaining = remaining.slice(cut).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

/**
 * Strips leading bullet artifacts and splits dictionary comma lists ONLY for
 * short 1-2 word terms so multi-word sentences keep their natural punctuation.
 */
export function cleanProviderTranslation(
  source: string,
  translated: string,
  provider: "google" | "mymemory",
): string {
  let out = translated.trim().replace(/^[•·\-–]\s*/, "");
  if (provider === "mymemory") {
    const trimmedSource = source.trim();
    const isShortTerm = trimmedSource.length <= 24 && trimmedSource.split(/\s+/).length <= 2;
    if (isShortTerm && !/[,،]/.test(trimmedSource) && /[,،]/.test(out)) {
      out = out.split(/[,،]/)[0]?.trim() || out;
    }
  }
  return out;
}

export function pickSourceLocale(
  field: LocalizedText | undefined,
  preferred: Locale,
  allLocales: Locale[],
  allowFallback: boolean,
): Locale | null {
  if (field?.[preferred]?.trim()) return preferred;
  if (!allowFallback) return null;
  const order: Locale[] = ["en", "ar", ...allLocales];
  for (const loc of order) {
    if (field?.[loc]?.trim()) return loc;
  }
  return null;
}

export function applyLocalizedTranslations(
  field: LocalizedText | undefined,
  srcLocale: Locale,
  allLocales: Locale[],
  overwrite: boolean,
  translationsByTarget: Partial<Record<string, Record<string, string>>> | undefined,
): { next: LocalizedText; changedCount: number } {
  const current: LocalizedText = { ...(field ?? {}) };
  const src = current[srcLocale]?.trim();
  if (!src) return { next: current, changedCount: 0 };

  let changedCount = 0;
  for (const tl of allLocales) {
    if (tl === srcLocale) continue;
    const prev = current[tl]?.trim() ?? "";
    if (!overwrite && prev) continue;
    const translated = translationsByTarget?.[tl]?.[src]?.trim();
    if (translated && translated !== prev) {
      current[tl] = translated;
      changedCount += 1;
    }
  }
  return { next: current, changedCount };
}

export function collectProductTextEntries(
  product: CmsProduct,
  specRows: NonNullable<CmsProduct["specRows"]>,
): Array<{ key: string; field: LocalizedText }> {
  return [
    { key: "title", field: product.title },
    { key: "description", field: product.description },
    ...(product.featured ? [{ key: "featuredDescription", field: product.featuredDescription }] : []),
    { key: "packagingOptions", field: product.packagingOptions ?? {} },
    { key: "exportImportance", field: product.exportImportance ?? {} },
    { key: "nutritionBasis", field: product.nutritionBasis ?? {} },
    { key: "nutritionNote", field: product.nutritionNote ?? {} },
    { key: "seoTitle", field: product.seoTitle },
    { key: "seoDescription", field: product.seoDescription },
    ...product.cuts.map((c, i) => ({ key: `cut:${c.id || i}:label`, field: c.label })),
    ...specRows.flatMap((r, i) => [
      { key: `spec:${r.id || i}:label`, field: r.label },
      { key: `spec:${r.id || i}:value`, field: r.value },
    ]),
    ...(product.nutritionRows ?? []).flatMap((r, i) => [
      { key: `nut:${r.id || i}:label`, field: r.label },
      { key: `nut:${r.id || i}:amount`, field: r.amount },
      { key: `nut:${r.id || i}:dailyValue`, field: r.dailyValue ?? {} },
    ]),
    ...product.attributes.flatMap((a, i) => [
      { key: `attr:${a.id || i}:label`, field: a.label },
      ...a.values.map((v, j) => ({ key: `attr:${a.id || i}:val:${v.id || j}`, field: v.label })),
    ]),
  ];
}

export function buildArticleMissingTasks(
  article: CmsArticle,
  preferredLocale: Locale,
  allLocales: Locale[],
  overwrite: boolean,
): {
  textsBySource: Map<Locale, Set<string>>;
  fieldSources: Map<string, Locale>;
  bodySrcLocale: Locale | null;
} {
  const textsBySource = new Map<Locale, Set<string>>();
  const addText = (srcLocale: Locale, value: string) => {
    if (!textsBySource.has(srcLocale)) textsBySource.set(srcLocale, new Set());
    textsBySource.get(srcLocale)!.add(value);
  };

  const localizedEntries: Array<[string, LocalizedText]> = [
    ["title", article.title],
    ["summary", article.summary],
    ["imageAlt", article.imageAlt],
    ["seoTitle", article.seoTitle],
    ["seoDescription", article.seoDescription],
  ];

  const fieldSources = new Map<string, Locale>();
  for (const [key, field] of localizedEntries) {
    const srcLocale = pickSourceLocale(field, preferredLocale, allLocales, !overwrite);
    if (!srcLocale) continue;
    const src = field?.[srcLocale]?.trim();
    if (!src) continue;
    const targetLocales = allLocales.filter((loc) => loc !== srcLocale);
    const hasMissing = targetLocales.some((tl) => !field?.[tl]?.trim());
    if (overwrite || hasMissing) {
      addText(srcLocale, src);
      fieldSources.set(key, srcLocale);
    }
  }

  let bodySrcLocale: Locale | null = (article.body[preferredLocale] ?? []).length > 0 ? preferredLocale : null;
  if (!bodySrcLocale && !overwrite) {
    for (const candidate of ["en", "ar", ...allLocales] as Locale[]) {
      if ((article.body[candidate] ?? []).length > 0) {
        bodySrcLocale = candidate;
        break;
      }
    }
  }

  if (bodySrcLocale) {
    const sourceBody = (article.body[bodySrcLocale] ?? []).map(normalizeArticleBlock);
    const bodyTargets = allLocales.filter((loc) => loc !== bodySrcLocale);
    for (let i = 0; i < sourceBody.length; i++) {
      const block = sourceBody[i];
      const checkProp = (srcVal: string, getTargetVal: (tb: ArticleBlock | undefined) => string) => {
        if (!srcVal) return;
        const hasMissing = bodyTargets.some((tl) => {
          const tb = (article.body[tl] ?? []).map(normalizeArticleBlock)[i];
          return !tb || tb.type !== block.type || !getTargetVal(tb);
        });
        if (overwrite || hasMissing) {
          addText(bodySrcLocale!, srcVal);
        }
      };

      if (block.type === "text" || block.type === "split") {
        checkProp(block.heading.trim(), (tb) => (tb && (tb.type === "text" || tb.type === "split") ? tb.heading.trim() : ""));
        checkProp(block.body.trim(), (tb) => (tb && (tb.type === "text" || tb.type === "split") ? tb.body.trim() : ""));
      }
      if (block.type === "image") {
        checkProp(block.caption?.trim() || "", (tb) => (tb?.type === "image" ? tb.caption?.trim() || "" : ""));
      }
      if (block.type === "image" || block.type === "split") {
        checkProp(block.alt?.trim() || "", (tb) => (tb && (tb.type === "image" || tb.type === "split") ? tb.alt?.trim() || "" : ""));
      }
    }
  }

  return { textsBySource, fieldSources, bodySrcLocale };
}

export function applyArticleTranslationResults(
  article: CmsArticle,
  allLocales: Locale[],
  overwrite: boolean,
  fieldSources: Map<string, Locale>,
  bodySrcLocale: Locale | null,
  translationsBySource: Partial<Record<Locale, Record<string, Record<string, string>>>>,
): { patch: Partial<CmsArticle>; changedCount: number } {
  let changedCount = 0;

  const applyField = (key: string, field: LocalizedText | undefined): LocalizedText => {
    const srcLocale = fieldSources.get(key);
    if (!srcLocale) return { ...(field ?? {}) };
    const { next, changedCount: c } = applyLocalizedTranslations(
      field,
      srcLocale,
      allLocales,
      overwrite,
      translationsBySource[srcLocale],
    );
    changedCount += c;
    return next;
  };

  const nextBody = { ...article.body };
  if (bodySrcLocale) {
    const sourceBlocks = (article.body[bodySrcLocale] ?? []).map(normalizeArticleBlock);
    if (sourceBlocks.length > 0) {
      const resolveProp = (
        tl: Locale,
        srcText: string | undefined,
        existingText: string | undefined,
      ): string => {
        const cleanSrc = srcText?.trim() || "";
        const cleanExisting = existingText?.trim() || "";
        if (!overwrite && cleanExisting) return cleanExisting;
        if (!cleanSrc) return "";
        const translated = translationsBySource[bodySrcLocale]?.[tl]?.[cleanSrc]?.trim();
        if (translated) {
          if (translated !== cleanExisting) changedCount += 1;
          return translated;
        }
        return cleanExisting;
      };

      for (const tl of allLocales) {
        if (tl === bodySrcLocale) continue;
        const currentBlocks = (article.body[tl] ?? []).map(normalizeArticleBlock);
        const mappedBlocks = sourceBlocks
          .map((block, i): ArticleBlock | null => {
            const existing = currentBlocks[i];
            if (block.type === "text") {
              const ex = existing?.type === "text" ? existing : undefined;
              const heading = resolveProp(tl, block.heading, ex?.heading);
              const blockBody = resolveProp(tl, block.body, ex?.body);
              if (!ex && !blockBody && block.body.trim()) return null;
              return { type: "text", heading, body: blockBody };
            }
            if (block.type === "image") {
              const ex = existing?.type === "image" ? existing : undefined;
              return {
                type: "image",
                image: block.image,
                caption: resolveProp(tl, block.caption, ex?.caption),
                alt: resolveProp(tl, block.alt, ex?.alt),
              };
            }
            const ex = existing?.type === "split" ? existing : undefined;
            const heading = resolveProp(tl, block.heading, ex?.heading);
            const blockBody = resolveProp(tl, block.body, ex?.body);
            if (!ex && !blockBody && block.body.trim()) return null;
            return {
              type: "split",
              heading,
              body: blockBody,
              image: block.image,
              alt: resolveProp(tl, block.alt, ex?.alt),
              mediaSide: block.mediaSide,
            };
          })
          .filter((b): b is ArticleBlock => b !== null);

        if (mappedBlocks.length > 0 || currentBlocks.length > 0) {
          nextBody[tl] = mappedBlocks;
        }
      }
    }
  }

  return {
    patch: {
      title: applyField("title", article.title),
      summary: applyField("summary", article.summary),
      imageAlt: applyField("imageAlt", article.imageAlt),
      seoTitle: applyField("seoTitle", article.seoTitle),
      seoDescription: applyField("seoDescription", article.seoDescription),
      body: nextBody,
    },
    changedCount,
  };
}
