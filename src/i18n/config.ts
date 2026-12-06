import {
  additionalLocales,
  allAdditionalLocales,
  type AdditionalLocale,
  type Locale,
} from "@/types/locale";
import {
  categoryIds,
  enquiryKinds,
  journalIds,
  productIds,
  type Category,
  type EnquiryKind,
  type JournalArticle,
  type ProductId,
  type SiteView,
} from "@/types/catalog";

export {
  additionalLocales,
  allAdditionalLocales,
  categoryIds,
  enquiryKinds,
  journalIds,
  productIds,
  type AdditionalLocale,
  type Category,
  type EnquiryKind,
  type JournalArticle,
  type Locale,
  type ProductId,
  type SiteView,
};

export const homePaths = {
  en: "/", ar: "/ar", fr: "/fr", de: "/de", it: "/it", ru: "/ru", es: "/es",
} satisfies Record<Locale, string>;

export const languageNames = {
  en: "English", ar: "العربية", fr: "Français", de: "Deutsch", it: "Italiano", ru: "Русский", es: "Español",
} satisfies Record<Locale, string>;

export const localeLabels = {
  en: {
    brand: "AMAC Group", navigation: "Main navigation", menu: "Menu",
    sidebar: "Navigation menu", close: "Close menu", standards: "Industry standards shown for reference", language: "Choose a language",
  },
  ar: {
    brand: "مجموعة أماك", navigation: "القائمة الرئيسية", menu: "القائمة",
    sidebar: "قائمة التنقل", close: "إغلاق القائمة", standards: "معايير صناعية للاطلاع", language: "اختر اللغة",
  },
  fr: {
    brand: "AMAC Group", navigation: "Navigation principale", menu: "Menu",
    sidebar: "Menu de navigation", close: "Fermer le menu", standards: "Normes du secteur présentées à titre indicatif", language: "Choisir la langue",
  },
  de: {
    brand: "AMAC Group", navigation: "Hauptnavigation", menu: "Menü",
    sidebar: "Navigationsmenü", close: "Menü schließen", standards: "Branchenstandards zur Orientierung", language: "Sprache auswählen",
  },
  it: {
    brand: "AMAC Group", navigation: "Navigazione principale", menu: "Menu",
    sidebar: "Menu di navigazione", close: "Chiudi menu", standards: "Standard di settore riportati a titolo informativo", language: "Scegli la lingua",
  },
  es: {
    brand: "AMAC Group", navigation: "Navegación principal", menu: "Menú",
    sidebar: "Menú de navegación", close: "Cerrar menú", standards: "Normas del sector a título informativo", language: "Elegir idioma",
  },
  ru: {
    brand: "AMAC Group", navigation: "Основная навигация", menu: "Меню",
    sidebar: "Меню навигации", close: "Закрыть меню", standards: "Отраслевые стандарты для справки", language: "Выбрать язык",
  },
};

export function aboutPath(locale: Locale) {
  return locale === "en" ? "/about" : homePaths[locale] + "/about";
}

export function contactPath(locale: Locale) {
  return locale === "en" ? "/contact" : homePaths[locale] + "/contact";
}

export function termsPath(locale: Locale) {
  return locale === "en" ? "/terms" : homePaths[locale] + "/terms";
}

export function productsPath(locale: Locale) {
  return locale === "en" ? "/products" : homePaths[locale] + "/products";
}

export function categoryPath(locale: Locale, category: Category) {
  return productsPath(locale) + "/" + category;
}

export function readCategory(value: string | string[] | undefined): Category | "all" {
  return categoryIds.find((category) => category === value) ?? "all";
}

export function productPath(locale: Locale, product: ProductId, category?: Category) {
  return (category ? categoryPath(locale, category) : productsPath(locale)) + "/" + product;
}

export function journalPath(locale: Locale, article?: JournalArticle) {
  const base = locale === "en" ? "/journal" : homePaths[locale] + "/journal";
  return article ? base + "/" + article : base;
}

export function readEnquiryKind(value: string | string[] | undefined): EnquiryKind {
  return value === "general" ? "general" : "product";
}

export function enquiryPath(locale: Locale, kind: EnquiryKind, product?: ProductId) {
  const params = new URLSearchParams();
  if (kind !== "product") params.set("type", kind);
  if (product) params.set("product", product);
  const query = params.toString();
  return contactPath(locale) + (query ? "?" + query : "") + "#enquiry";
}
