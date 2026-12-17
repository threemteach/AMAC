import {
  absoluteSiteUrl,
  siteEmail,
  siteFacebook,
  siteLogo,
  siteName,
  sitePhone,
  siteSocialLinks,
} from "@/config/site";
import { seoCopy } from "@/data/seo";
import { homePaths, type Locale } from "@/i18n/config";
import { contentText, getCms } from "@/services/content.service";

const locales = Object.keys(homePaths) as Locale[];
const availableLanguages = ["English", "Arabic", "French", "German", "Italian", "Russian", "Chinese"];

function normalizeSocialUrl(url: string) {
  const trimmed = url.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  return trimmed.replace(/^https?:\/\/web\.facebook\.com/i, "https://www.facebook.com");
}

function realAddress(locale: Locale) {
  const copy = getCms()?.copy;
  const locality = contentText(copy?.footerLocation, locale, "Alexandria").trim() || "Alexandria";
  const street = contentText(copy?.contactAddress, locale, "").trim();
  const isPlaceholder = !street || /to be added/i.test(street);
  return {
    "@type": "PostalAddress",
    ...(isPlaceholder ? {} : { streetAddress: street }),
    addressLocality: locality,
    addressCountry: "EG",
  };
}

export const organizationId = () => `${absoluteSiteUrl("/")}#organization`;
export const websiteId = () => `${absoluteSiteUrl("/")}#website`;

export function websiteNode() {
  const homeUrl = absoluteSiteUrl("/");
  return {
    "@type": "WebSite",
    "@id": websiteId(),
    name: siteName,
    alternateName: ["AMAC", "AMAC Group Egypt", "مجموعة أماك"],
    url: homeUrl,
    inLanguage: locales,
    publisher: { "@id": organizationId() },
  };
}

export function organizationNode(locale: Locale) {
  const homeUrl = absoluteSiteUrl("/");
  const contacts = getCms()?.contacts;
  const generalEmail = contacts?.general?.trim() || siteEmail;
  const socialUrls = [
    ...new Set(
      [
        siteFacebook,
        ...Object.values(siteSocialLinks),
        ...(contacts ? Object.values(contacts.social).map((entry) => entry?.url || "") : []),
      ]
        .map(normalizeSocialUrl)
        .filter(Boolean),
    ),
  ];

  return {
    "@type": "Organization",
    "@id": organizationId(),
    name: siteName,
    alternateName: ["AMAC", "Akromax", "مجموعة أماك"],
    url: homeUrl,
    logo: {
      "@type": "ImageObject",
      url: absoluteSiteUrl(siteLogo),
    },
    email: generalEmail,
    telephone: sitePhone,
    description: seoCopy[locale].about[1],
    address: realAddress(locale),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: sitePhone,
      email: generalEmail,
      areaServed: "Worldwide",
      availableLanguage: availableLanguages,
    },
    sameAs: socialUrls,
  };
}

export function webPageNode({
  locale,
  path,
  title,
  description,
  type = "WebPage",
}: {
  locale: Locale;
  path: string;
  title: string;
  description?: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
}) {
  const url = absoluteSiteUrl(path);
  return {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name: title,
    ...(description ? { description } : {}),
    inLanguage: locale,
    isPartOf: { "@id": websiteId() },
    about: { "@id": organizationId() },
  };
}

export function breadcrumbNode(locale: Locale, homeLabel: string, items: Array<{ name: string; path: string }>) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: homeLabel, item: absoluteSiteUrl(homePaths[locale]) },
      ...items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 2,
        name: item.name,
        item: absoluteSiteUrl(item.path),
      })),
    ],
  };
}
