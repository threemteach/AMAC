import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { absoluteSiteUrl, getSiteOrigin, siteName, siteShareImage } from "@/config/site";
import { getCatalog } from "@/data/catalog";
import { getJournal } from "@/data/journal";
import { getProductSearchCopy } from "@/data/product-seo";
import { legacyHomeTitles, seoCopy } from "@/data/seo";
import { aboutPath, categoryPath, contactPath, homePaths, journalPath, productPath, productsPath, termsPath, type Category, type JournalArticle, type Locale, type ProductId } from "@/i18n/config";
import { ensureCmsLoaded } from "@/lib/cms-server";

type PagePath = (locale: Locale) => string;
const locales = Object.keys(homePaths) as Locale[];
const socialLocales: Record<Locale, string> = {
  en: "en_US", ar: "ar_EG", fr: "fr_FR", de: "de_DE", it: "it_IT", ru: "ru_RU", zh: "zh_CN",
};

function articleSnippet(text: string) {
  const normalized = text.trim().replace(/\s+/g, " ");
  if (normalized.length <= 160) return normalized;
  return normalized.slice(0, 160).replace(/\s+\S*$/, "") + "…";
}

function pageMetadata({
  locale, page, title, description, keywords, image = siteShareImage, imageAlt = siteName,
  available = locales, isArticle = false,
}: {
  locale: Locale;
  page: PagePath;
  title: string;
  description: string;
  keywords: string[];
  image?: string;
  imageAlt?: string;
  available?: Locale[];
  isArticle?: boolean;
}): Metadata {
  const canonical = absoluteSiteUrl(page(locale));
  const languages = Object.fromEntries(available.map((lang) => [lang, absoluteSiteUrl(page(lang))]));
  if (available.includes("en")) languages["x-default"] = absoluteSiteUrl(page("en"));

  return {
    metadataBase: new URL(getSiteOrigin()),
    applicationName: siteName,
    title,
    description,
    keywords: [...new Set(keywords.filter(Boolean))],
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    alternates: { canonical, languages },
    openGraph: {
      type: isArticle ? "article" : "website", url: canonical, siteName, title, description,
      locale: socialLocales[locale], alternateLocale: available.filter((lang) => lang !== locale).map((lang) => socialLocales[lang]),
      images: [{ url: absoluteSiteUrl(image), alt: imageAlt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [{ url: absoluteSiteUrl(image), alt: imageAlt }] },
  };
}

export async function getHomeMetadata(locale: Locale): Promise<Metadata> {
  const { seo, media } = await ensureCmsLoaded();
  const copy = seoCopy[locale];
  const storedTitle = seo.title[locale]?.trim();
  const title = !storedTitle || storedTitle === legacyHomeTitles[locale] ? copy.home[0] : storedTitle;
  return pageMetadata({
    locale, page: (lang) => homePaths[lang],
    title,
    description: seo.description[locale]?.trim() || copy.home[1],
    keywords: [siteName, ...(seo.keywords[locale] ?? "").split(/[,،\n]/).map((term) => term.trim()), ...copy.keywords],
    image: media.hero,
  });
}

export function getAboutMetadata(locale: Locale): Metadata {
  const copy = seoCopy[locale];
  const [title, description] = copy.about;
  return pageMetadata({ locale, page: aboutPath, title, description, keywords: [siteName, ...copy.keywords] });
}

export function getCatalogMetadata(locale: Locale, category?: Category): Metadata {
  const copy = seoCopy[locale];
  const [title, description] = copy[category ?? "catalog"];
  return pageMetadata({
    locale, page: category ? (lang) => categoryPath(lang, category) : productsPath,
    title, description, keywords: [title.split(" | ")[0], ...copy.keywords],
  });
}

export async function getProductMetadata(locale: Locale, id: ProductId): Promise<Metadata> {
  const cms = await ensureCmsLoaded();
  const item = getCatalog(locale).products.find((entry) => entry.id === id);
  if (!item) notFound();
  const entry = cms.products.find((product) => product.slug === id);
  const copy = seoCopy[locale];
  const { title, description, keyword } = getProductSearchCopy(locale, item.title, entry);
  return pageMetadata({
    locale, page: (lang) => productPath(lang, id, item.category),
    title,
    description,
    keywords: [item.title, keyword, ...copy.keywords.slice(0, 2)],
    image: typeof item.image === "string" ? item.image : item.image.src, imageAlt: item.title,
  });
}

export async function getJournalMetadata(locale: Locale, id?: JournalArticle): Promise<Metadata> {
  const copy = seoCopy[locale];
  const [title, description] = copy.journal;
  if (!id) {
    return pageMetadata({
      locale, page: journalPath, title, description,
      keywords: [title.split(" | ")[0], ...copy.keywords.slice(0, 3)],
    });
  }

  await ensureCmsLoaded();
  const article = getJournal(locale).articles.find((entry) => entry.id === id);
  if (!article) notFound();
  const firstText = article.blocks.find((block) => block.type === "text" || block.type === "split")?.body;
  return pageMetadata({
    locale, page: (lang) => journalPath(lang, id),
    title: article.seoTitle.trim() || article.title + " | " + siteName,
    description: article.seoDescription.trim() || article.summary.trim() || articleSnippet(firstText || article.title),
    keywords: [article.title, ...copy.keywords.slice(0, 3)],
    image: article.image, imageAlt: article.imageAlt || article.title, available: article.locales, isArticle: true,
  });
}

export function getContactMetadata(locale: Locale): Metadata {
  const copy = seoCopy[locale];
  const [title, description] = copy.contact;
  return pageMetadata({
    locale, page: contactPath, title, description,
    keywords: [title.split(" | ")[0], siteName, ...copy.keywords.slice(0, 3)],
  });
}

export function getTermsMetadata(locale: Locale): Metadata {
  const isAr = locale === "ar";
  const title = isAr ? `الشروط والأحكام | ${siteName}` : `Terms & Quality Standards | ${siteName}`;
  const description = isAr
    ? "الشروط العامة للاستخدام وطلبات التصدير ومعايير الجودة الخاصة بشركة AMAC Group وعلامة Akromax."
    : "General website terms, export quotation conditions, and quality assurance standards for AMAC Group and Akromax frozen produce.";
  return pageMetadata({
    locale, page: termsPath, title, description,
    keywords: [siteName, "Akromax", isAr ? "الشروط والأحكام" : "Terms of Use", ...seoCopy[locale].keywords.slice(0, 3)],
  });
}
