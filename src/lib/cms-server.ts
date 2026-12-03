import { getCmsDefaults } from "@/data/cms-defaults";
import { prisma } from "@/lib/prisma";
import { ensureInitialData } from "@/lib/seed";
import type { CmsArticle, CmsContent, CmsProduct } from "@/types/cms";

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
      aliases: row.aliasesJson as CmsProduct["aliases"],
      sizes: row.sizesJson as CmsProduct["sizes"],
      cuts: row.cutsJson as CmsProduct["cuts"],
      attributes: row.attributesJson as CmsProduct["attributes"],
      title: t.title || { en: row.slug },
      description: t.description || {},
      featuredDescription: t.featuredDescription || {},
      origin: t.origin || {},
      packaging: t.packaging || {},
      availability: t.availability || {},
      packWeight: t.packWeight || {},
      packagingType: t.packagingType || {},
      packagingOptions: t.packagingOptions || {},
      qualityStandards: t.qualityStandards || {},
      storageConditions: t.storageConditions || {},
      specRows: Array.isArray(t.specRows) ? t.specRows : undefined,
      exportImportance: t.exportImportance || {},
      nutritionBasis: t.nutritionBasis || {},
      nutritionNote: t.nutritionNote || {},
      nutritionRows: Array.isArray(t.nutritionRows) ? t.nutritionRows : [],
      seoTitle: t.seoTitle || {},
      seoDescription: t.seoDescription || {},
    };
  });

  const articles: CmsArticle[] = articleRows.map((row) => {
    const t = (row.translationsJson || {}) as Record<string, any>;
    return {
      slug: row.slug,
      category: row.category as CmsArticle["category"],
      published: row.published,
      image: row.image,
      title: t.title || {},
      summary: t.summary || {},
      imageAlt: t.imageAlt || {},
      body: t.body || {},
      seoTitle: t.seoTitle || {},
      seoDescription: t.seoDescription || {},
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
