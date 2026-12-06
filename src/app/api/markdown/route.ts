import { type NextRequest } from "next/server";
import { absoluteSiteUrl, siteEmail, siteFacebook, siteName, sitePhone } from "@/config/site";
import { getAboutCopy } from "@/data/about";
import { getCatalog } from "@/data/catalog";
import { getJournal } from "@/data/journal";
import { getHomeContent } from "@/data/home-localized";
import {
  aboutPath,
  allAdditionalLocales,
  contactPath,
  journalPath,
  productPath,
  productsPath,
  termsPath,
  type Locale,
} from "@/i18n/config";
import { ensureCmsLoaded } from "@/lib/cms-server";

export const dynamic = "force-dynamic";

function parseLocaleAndRoute(rawPath: string): { locale: Locale; segments: string[] } {
  const cleaned = rawPath.replace(/^\/+|\/+$/g, "");
  const parts = cleaned ? cleaned.split("/") : [];
  const maybeLang = parts[0] as Locale | undefined;
  if (maybeLang && (allAdditionalLocales as readonly string[]).includes(maybeLang)) {
    return { locale: maybeLang, segments: parts.slice(1) };
  }
  return { locale: "en", segments: parts };
}

function markdownResponse(markdown: string, status = 200) {
  return new Response(markdown, {
    status,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Vary": "Accept",
      "Cache-Control": "public, max-age=300",
    },
  });
}

export async function GET(request: NextRequest) {
  await ensureCmsLoaded();
  const rawPath = request.nextUrl.searchParams.get("path") || "/";
  const { locale, segments } = parseLocaleAndRoute(rawPath);
  const section = segments[0] || "";

  if (!section) {
    const home = getHomeContent(locale);
    const products = getCatalog(locale).products;
    const md = [
      `# ${siteName} (Akromax Frozen Food)`,
      "",
      home.hero.eyebrow ? `*${home.hero.eyebrow}*` : "",
      "",
      `## ${home.hero.heading.join(" ")}`,
      ...home.hero.description,
      "",
      "## Featured Products",
      ...products.map((p) => {
        const cuts = p.cuts.map((c) => c.label).filter(Boolean).join(", ");
        return `- **${p.title}** (${p.category}${cuts ? ` · ${cuts}` : ""}) — [Details](${absoluteSiteUrl(productPath(locale, p.id, p.category))})`;
      }),
      "",
      "## Key Links",
      `- [Products](${absoluteSiteUrl(productsPath(locale))})`,
      `- [About](${absoluteSiteUrl(aboutPath(locale))})`,
      `- [Contact](${absoluteSiteUrl(contactPath(locale))})`,
      `- [Journal](${absoluteSiteUrl(journalPath(locale))})`,
      `- [Terms & Standards](${absoluteSiteUrl(termsPath(locale))})`,
      "",
      `Contact: ${siteEmail} | ${sitePhone} | ${siteFacebook}`,
    ].filter((line) => line !== undefined).join("\n");
    return markdownResponse(md);
  }

  if (section === "about") {
    const about = getAboutCopy(locale);
    const md = [
      `# ${about.title}`,
      "",
      about.intro,
      "",
      `## ${about.companyHeading}`,
      ...about.company,
      "",
      `## ${about.valuesHeading}`,
      ...about.values.map(([title, desc]) => `- **${title}**: ${desc}`),
    ].join("\n\n");
    return markdownResponse(md);
  }

  if (section === "contact") {
    const md = [
      `# Contact ${siteName}`,
      "",
      `- Email: ${siteEmail}`,
      `- Telephone: ${sitePhone}`,
      `- Location: Alexandria, Egypt`,
      `- Facebook: ${siteFacebook}`,
      `- Enquiry form: ${absoluteSiteUrl(contactPath(locale))}`,
    ].join("\n");
    return markdownResponse(md);
  }

  if (section === "terms") {
    const md = [
      `# ${siteName} — Terms & Quality Standards`,
      "",
      "AMAC Group (including the Akromax frozen food brand) is an Egyptian company specialized in the export of Individually Quick Frozen (IQF) and blast-frozen fruits and vegetables.",
      "",
      `- Contact: ${siteEmail} | ${sitePhone}`,
      `- Full page: ${absoluteSiteUrl(termsPath(locale))}`,
    ].join("\n");
    return markdownResponse(md);
  }

  if (section === "products") {
    const catalog = getCatalog(locale).products;
    const category = segments[1];
    const productSlug = segments[2];
    if (productSlug) {
      const product = catalog.find((p) => p.id === productSlug);
      if (product) {
        const md = [
          `# ${product.title}`,
          "",
          `Category: ${product.category}`,
          "",
          product.sizes?.length ? `Pack sizes (kg): ${product.sizes.join(", ")}` : "",
          product.cuts?.length ? `Available cuts: ${product.cuts.map((c) => c.label).join(", ")}` : "",
          "",
          `Enquire: ${absoluteSiteUrl(contactPath(locale))}`,
        ].filter(Boolean).join("\n");
        return markdownResponse(md);
      }
    }
    const filtered = category ? catalog.filter((p) => p.category === category) : catalog;
    const md = [
      `# ${siteName} — Frozen Products${category ? ` (${category})` : ""}`,
      "",
      ...filtered.map((p) => `- **${p.title}** (${p.category}) ([View](${absoluteSiteUrl(productPath(locale, p.id, p.category))}))`),
    ].join("\n");
    return markdownResponse(md);
  }

  if (section === "journal") {
    const articles = getJournal(locale).articles;
    const slug = segments[1];
    if (slug) {
      const article = articles.find((a) => a.id === slug);
      if (article) {
        const body = article.blocks
          .map((b) => (b.type === "text" || b.type === "split" ? [b.heading ? `## ${b.heading}` : "", b.body].filter(Boolean).join("\n\n") : ""))
          .filter(Boolean)
          .join("\n\n");
        const md = [`# ${article.title}`, "", article.summary, "", body].filter(Boolean).join("\n");
        return markdownResponse(md);
      }
    }
    const md = [
      `# ${siteName} — Journal`,
      "",
      ...articles.map((a) => `- **${a.title}**: ${a.summary} ([Read](${absoluteSiteUrl(journalPath(locale, a.id))}))`),
    ].join("\n");
    return markdownResponse(md);
  }

  return markdownResponse(`# ${siteName}\n\nPage not found: ${rawPath}\n\nSee [Home](${absoluteSiteUrl("/")}) or [llms.txt](${absoluteSiteUrl("/llms.txt")}).`, 404);
}
