import { getCmsDefaults } from "@/data/cms-defaults";
import { languageNames } from "@/i18n/config";
import { prisma } from "@/lib/prisma";
import { ensureInitialData } from "@/lib/seed";
import type { CmsArticle, CmsContent, CmsProduct } from "@/types/cms";

const VALID_LOCALE_KEYS = new Set<string>(Object.keys(languageNames));

function pickValidLocales<T extends Record<string, unknown>>(obj: unknown): T {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return {} as T;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (VALID_LOCALE_KEYS.has(k)) out[k] = v;
  }
  return out as T;
}

const globalForCms = globalThis as unknown as {
  __amacCmsCache?: CmsContent | null;
  __amacCmsPromise?: Promise<CmsContent>;
};

export async function loadCmsFromDb(): Promise<CmsContent> {
  await ensureInitialData();
  const defaults = getCmsDefaults();

  const [productRows, articleRows, certRows] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.journalArticle.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.certificate.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const sortedProductRows = [...productRows].sort((a, b) => {
    const aOrder = (a.translationsJson as { sortOrder?: number } | null)?.sortOrder ?? Number.MAX_SAFE_INTEGER;
    const bOrder = (b.translationsJson as { sortOrder?: number } | null)?.sortOrder ?? Number.MAX_SAFE_INTEGER;
    return aOrder - bOrder;
  });

  const products: CmsProduct[] = sortedProductRows.map((row) => {
    const t = (row.translationsJson || {}) as Record<string, any>;
    return {
      slug: row.slug,
      category: row.category as CmsProduct["category"],
      published: row.published,
      featured: row.featured,
      image: row.image,
      featuredImage: row.featuredImage,
      gallery: Array.isArray(t.gallery) ? (t.gallery as string[]) : [],
      botanicalName: row.botanicalName,
      palette: row.paletteJson as CmsProduct["palette"],
      sizes: row.sizesJson as CmsProduct["sizes"],
      cuts: ((row.cutsJson as CmsProduct["cuts"]) || []).map((cut) => ({
        ...cut,
        label: pickValidLocales(cut.label),
      })),
      attributes: ((row.attributesJson as CmsProduct["attributes"]) || []).map((attr) => ({
        ...attr,
        label: pickValidLocales(attr.label),
        values: (attr.values || []).map((val) => ({ ...val, label: pickValidLocales(val.label) })),
      })),
      title: pickValidLocales(t.title || { en: row.slug }),
      description: pickValidLocales(t.description),
      featuredDescription: pickValidLocales(t.featuredDescription),
      origin: pickValidLocales(t.origin),
      packaging: pickValidLocales(t.packaging),
      availability: pickValidLocales(t.availability),
      packWeight: pickValidLocales(t.packWeight),
      packagingType: pickValidLocales(t.packagingType),
      packagingOptions: pickValidLocales(t.packagingOptions),
      qualityStandards: pickValidLocales(t.qualityStandards),
      storageConditions: pickValidLocales(t.storageConditions),
      specRows: Array.isArray(t.specRows)
        ? t.specRows.map((r: { id: string; label?: unknown; value?: unknown }) => ({
            id: r.id,
            label: pickValidLocales(r.label),
            value: pickValidLocales(r.value),
          }))
        : undefined,
      exportImportance: pickValidLocales(t.exportImportance),
      nutritionBasis: pickValidLocales(t.nutritionBasis),
      nutritionNote: pickValidLocales(t.nutritionNote),
      nutritionRows: Array.isArray(t.nutritionRows)
        ? t.nutritionRows.map((r: { id: string; label?: unknown; amount?: unknown; dailyValue?: unknown }) => ({
            id: r.id,
            label: pickValidLocales(r.label),
            amount: pickValidLocales(r.amount),
            dailyValue: pickValidLocales(r.dailyValue),
          }))
        : [],
      seoTitle: pickValidLocales(t.seoTitle),
      seoDescription: pickValidLocales(t.seoDescription),
    };
  });

  const articles: CmsArticle[] = articleRows.map((row) => {
    const t = (row.translationsJson || {}) as Record<string, any>;
    return {
      slug: row.slug,
      category: row.category as CmsArticle["category"],
      published: row.published,
      image: row.image,
      title: pickValidLocales(t.title),
      summary: pickValidLocales(t.summary),
      imageAlt: pickValidLocales(t.imageAlt),
      body: pickValidLocales(t.body),
      seoTitle: pickValidLocales(t.seoTitle),
      seoDescription: pickValidLocales(t.seoDescription),
    };
  });

  const certificates: CmsContent["certificates"] = certRows.map((row) => ({
    name: row.name,
    image: row.image,
    shape: row.shape === "wordmark" ? "wordmark" : "seal",
  }));

  const content: CmsContent = {
    ...defaults,
    products,
    articles,
    certificates,
  };

  globalForCms.__amacCmsCache = content;
  return content;
}

export async function ensureCmsLoaded(): Promise<CmsContent> {
  if (process.env.NODE_ENV === "development" && !process.env.DATABASE_URL?.trim()) {
    return getCmsDefaults();
  }

  if (globalForCms.__amacCmsCache) {
    return globalForCms.__amacCmsCache;
  }

  if (!globalForCms.__amacCmsPromise) {
    globalForCms.__amacCmsPromise = loadCmsFromDb()
      .catch((error) => {
        console.error("[cms-server] Failed to load CMS from MySQL, falling back to defaults:", error);
        return getCmsDefaults();
      })
      .finally(() => {
        globalForCms.__amacCmsPromise = undefined;
      });
  }

  return globalForCms.__amacCmsPromise;
}

export function invalidateCmsCache() {
  globalForCms.__amacCmsCache = undefined;
}
