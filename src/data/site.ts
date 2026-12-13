import type { AdditionalLocale, Locale } from "@/i18n/config";

export const siteCredit = {
  name: "3mtechs",
  href: "https://www.3mtechs.com/",
};

export const footerContent = {
  brandSummary: ["Egyptian produce.", "A world of possibilities."],
  location: "Alexandria, Egypt",
  exploreHeading: "Explore",
  explore: ["Our products", "Our story", "Journal", "Get in touch"],
  contactHeading: "Let’s connect",
  contacts: ["General enquiries", "Export enquiries"],
  socialHeading: "Follow AMAC",
  socials: [
    { name: "Facebook", mark: "f" },
    { name: "Instagram", mark: "" },
    { name: "TikTok", mark: "" },
    { name: "LinkedIn", mark: "in" },
  ],
  copyright: "© 2026 AMAC Group.",
  tagline: "Alexandria, Egypt · Frozen fruit & vegetables",
};

const arabicFooter: typeof footerContent = {
  ...footerContent,
  brandSummary: ["محاصيل مصرية.", "وفرص في كل العالم."],
  location: "الإسكندرية، مصر",
  exploreHeading: "تصفّح",
  explore: ["منتجاتنا", "قصتنا", "المجلة", "تواصل معنا"],
  contactHeading: "تواصل معنا",
  contacts: ["استفسارات عامة", "استفسارات التصدير"],
  socialHeading: "تابع مجموعة أماك",
  copyright: "© 2026 مجموعة أماك.",
  tagline: "الإسكندرية، مصر · فواكه وخضروات مجمّدة",
};

type FooterCopy = Omit<typeof footerContent, "socials">;

const translatedFooters: Record<AdditionalLocale, FooterCopy> = {
  fr: {
    brandSummary: ["Des récoltes égyptiennes.", "Un monde de possibilités."],
    location: "Alexandrie, Égypte",
    exploreHeading: "Découvrir", explore: ["Nos produits", "Notre histoire", "Actualités", "Nous contacter"],
    contactHeading: "Échangeons", contacts: ["Demandes générales", "Demandes d’exportation"],
    socialHeading: "Suivre AMAC", copyright: "© 2026 AMAC Group.",
    tagline: "Alexandrie, Égypte · Fruits et légumes surgelés",
  },
  de: {
    brandSummary: ["Ägyptische Erzeugnisse.", "Eine Welt voller Möglichkeiten."],
    location: "Alexandria, Ägypten",
    exploreHeading: "Entdecken", explore: ["Produkte", "Unsere Geschichte", "Magazin", "Kontakt"],
    contactHeading: "Kontakt aufnehmen", contacts: ["Allgemeine Anfragen", "Exportanfragen"],
    socialHeading: "AMAC folgen", copyright: "© 2026 AMAC Group.",
    tagline: "Alexandria, Ägypten · Tiefgekühltes Obst und Gemüse",
  },
  it: {
    brandSummary: ["Raccolti egiziani.", "Un mondo di possibilità."],
    location: "Alessandria d’Egitto, Egitto",
    exploreHeading: "Esplora", explore: ["Prodotti", "La nostra storia", "Notizie", "Contattaci"],
    contactHeading: "Parliamone", contacts: ["Richieste generali", "Richieste per l’esportazione"],
    socialHeading: "Segui AMAC", copyright: "© 2026 AMAC Group.",
    tagline: "Alessandria d’Egitto · Frutta e verdura surgelate",
  },
  zh: {
    brandSummary: ["源自埃及沃土，", "创造无限可能。"],
    location: "埃及 · 亚历山大港",
    exploreHeading: "快速导航", explore: ["产品中心", "品牌故事", "新闻资讯", "联系我们"],
    contactHeading: "商务联系", contacts: ["常规咨询", "出口业务咨询"],
    socialHeading: "关注 AMAC", copyright: "© 2026 AMAC Group.",
    tagline: "埃及亚历山大港 · 速冻水果与蔬菜出口商",
  },
  ru: {
    brandSummary: ["Египетский урожай.", "Мир возможностей."],
    location: "Александрия, Египет",
    exploreHeading: "Разделы", explore: ["Продукция", "Наша история", "Журнал", "Контакты"],
    contactHeading: "Свяжитесь с нами", contacts: ["Общие вопросы", "Вопросы по экспорту"],
    socialHeading: "Следите за AMAC", copyright: "© 2026 AMAC Group.",
    tagline: "Александрия, Египет · Замороженные фрукты и овощи",
  },
};

export const creditLabels: Record<Locale, [string, string]> = {
  en: ["Designed &", "developed by"],
  ar: ["تصميم", "وتطوير"],
  fr: ["Conception &", "développement par"],
  de: ["Design &", "Entwicklung von"],
  it: ["Design &", "sviluppo a cura di"],
  ru: ["Дизайн и", "разработка"],
  zh: ["设计与", "技术开发"],
};

export function getFooterContent(locale: Locale): typeof footerContent {
  if (locale === "en") return footerContent;
  if (locale === "ar") return arabicFooter;
  return { ...translatedFooters[locale], socials: footerContent.socials };
}
