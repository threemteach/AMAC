import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAboutCopy } from "@/data/about";
import { getCatalog } from "@/data/catalog";
import { getContactCopy } from "@/data/contact";
import { getJournal } from "@/data/journal";
import { getProductDetails } from "@/data/product-details";
import {
  aboutPath,
  categoryPath,
  contactPath,
  homePaths,
  journalPath,
  productPath,
  productsPath,
  type Category,
  type JournalArticle,
  type Locale,
  type ProductId,
} from "@/i18n/config";
import { contentText, getCms } from "@/services/content.service";

export const homeDescriptions: Record<Locale, [string, string]> = {
  en: ["AMAC Group | Frozen Fruits & Vegetables", "Egyptian frozen fruits and vegetables from AMAC Group, based in Alexandria."],
  ar: ["مجموعة أماك | فواكه وخضروات مجمّدة", "فواكه وخضروات مصرية مجمّدة للتصدير من مجموعة أماك في الإسكندرية."],
  fr: ["AMAC Group | Fruits et légumes surgelés", "Fruits et légumes surgelés d’Égypte pour l’exportation, par AMAC Group à Alexandrie."],
  de: ["AMAC Group | Tiefgekühltes Obst und Gemüse", "Tiefgekühltes Obst und Gemüse aus Ägypten für den Export, von AMAC Group in Alexandria."],
  it: ["AMAC Group | Frutta e verdura surgelate", "Frutta e verdura surgelate egiziane per l’esportazione, da AMAC Group ad Alessandria d’Egitto."],
  es: ["AMAC Group | Frutas y verduras congeladas", "Frutas y verduras congeladas de Egipto para exportación, de AMAC Group en Alejandría."],
  ru: ["AMAC Group | Замороженные фрукты и овощи", "Замороженные фрукты и овощи из Египта на экспорт от компании AMAC Group из Александрии."],
};

export function getHomeMetadata(locale: Locale): Metadata {
  const [title, description] = homeDescriptions[locale];
  const seo = getCms()?.seo;
  const siteUrl = process.env.AMAC_SITE_URL;
  return {
    metadataBase: siteUrl ? new URL(siteUrl) : undefined,
    title: contentText(seo?.title, locale, title),
    description: contentText(seo?.description, locale, description),
    keywords: contentText(seo?.keywords, locale).split(/[,،\n]/).map((keyword) => keyword.trim()).filter(Boolean),
    alternates: { canonical: homePaths[locale], languages: { ...homePaths, "x-default": homePaths.en } },
  };
}

export function getAboutMetadata(locale: Locale): Metadata {
  const { title, intro } = getAboutCopy(locale);
  const languages = Object.fromEntries((Object.keys(homePaths) as Locale[]).map((lang) => [lang, aboutPath(lang)]));
  return {
    title: title + " | AMAC Group",
    description: intro,
    alternates: { canonical: aboutPath(locale), languages: { ...languages, "x-default": aboutPath("en") } },
  };
}

export function getCatalogMetadata(locale: Locale, category?: Category): Metadata {
  const { copy, categories } = getCatalog(locale);
  const activeCategory = category ? categories.find((entry) => entry.id === category) : undefined;
  const title = activeCategory ? activeCategory.title : copy.title;
  const canonical = category ? categoryPath(locale, category) : productsPath(locale);
  const languages = Object.fromEntries(
    (Object.keys(homePaths) as Locale[]).map((lang) => [lang, category ? categoryPath(lang, category) : productsPath(lang)]),
  );
  return {
    title: title + " | AMAC Group",
    description: copy.intro,
    alternates: { canonical, languages: { ...languages, "x-default": category ? categoryPath("en", category) : productsPath("en") } },
  };
}

export function getProductMetadata(locale: Locale, id: ProductId): Metadata {
  const product = getProductDetails(locale, id);
  if (!product) notFound();
  const catalogEntry = getCatalog(locale).products.find((entry) => entry.id === id);
  const category = catalogEntry?.category;
  const languages = Object.fromEntries((Object.keys(homePaths) as Locale[]).map((lang) => [lang, productPath(lang, id, category)]));
  return {
    title: product.seoTitle || product.title + " | AMAC Group",
    description: product.seoDescription || product.copy.description,
    alternates: { canonical: productPath(locale, id, category), languages: { ...languages, "x-default": productPath("en", id, category) } },
  };
}

export function getJournalMetadata(locale: Locale, id?: JournalArticle): Metadata {
  const { copy, articles } = getJournal(locale);
  const article = articles.find((entry) => entry.id === id);
  if (id && !article) notFound();
  const title = article?.seoTitle || (article?.title ?? copy.title) + " | AMAC Group";
  const firstText = article?.blocks.find((block) => block.type === "text" || block.type === "split")?.body;
  const description = article?.seoDescription || (article ? article.summary || firstText : copy.intro);
  const path = journalPath(locale, id);
  const languages = Object.fromEntries((article?.locales ?? Object.keys(homePaths) as Locale[]).map((lang) => [lang, journalPath(lang, id)]));
  return {
    title,
    description,
    alternates: { canonical: path, languages: { ...languages, "x-default": journalPath("en", id) } },
    openGraph: article ? {
      type: "article", title, description, url: path,
      images: process.env.AMAC_SITE_URL ? [{ url: article.image, alt: article.imageAlt }] : undefined,
    } : undefined,
  };
}

export function getContactMetadata(locale: Locale): Metadata {
  const copy = getContactCopy(locale);
  const languages = Object.fromEntries((Object.keys(homePaths) as Locale[]).map((lang) => [lang, contactPath(lang)]));
  return {
    title: copy.title + " | AMAC Group",
    description: copy.intro,
    alternates: { canonical: contactPath(locale), languages: { ...languages, "x-default": contactPath("en") } },
  };
}
