import type { MetadataRoute } from "next";
import { absoluteSiteUrl } from "@/config/site";
import { getCatalog } from "@/data/catalog";
import { getJournal } from "@/data/journal";
import { aboutPath, categoryIds, categoryPath, contactPath, homePaths, journalPath, productPath, productsPath, termsPath, type Locale } from "@/i18n/config";
import { ensureCmsLoaded } from "@/lib/cms-server";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await ensureCmsLoaded();
  const lastModified = new Date();
  return (Object.keys(homePaths) as Locale[]).flatMap((locale) => [
    homePaths[locale],
    productsPath(locale),
    ...categoryIds.map((category) => categoryPath(locale, category)),
    aboutPath(locale),
    contactPath(locale),
    termsPath(locale),
    journalPath(locale),
    ...getCatalog(locale).products.map(({ id, category }) => productPath(locale, id, category)),
    ...getJournal(locale).articles.map(({ id }) => journalPath(locale, id)),
  ]).map((path) => ({ url: absoluteSiteUrl(path), lastModified }));
}
