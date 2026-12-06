import { absoluteSiteUrl, siteEmail, siteFacebook, siteName, sitePhone } from "@/config/site";
import { getCatalog } from "@/data/catalog";
import { getJournal } from "@/data/journal";
import { aboutPath, contactPath, journalPath, productPath, productsPath, termsPath } from "@/i18n/config";
import { ensureCmsLoaded } from "@/lib/cms-server";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureCmsLoaded();
  const products = getCatalog("en").products;
  const articles = getJournal("en").articles;

  const lines = [
    `# ${siteName} (Akromax Frozen Food)`,
    "",
    "> Egyptian agricultural processor and global exporter of Individually Quick Frozen (IQF) and blast-frozen fruits and vegetables, headquartered in Alexandria, Egypt.",
    "",
    "## Contact & Entity",
    `- Website: ${absoluteSiteUrl("/")}`,
    `- Email: ${siteEmail}`,
    `- Telephone: ${sitePhone}`,
    `- Facebook: ${siteFacebook}`,
    "- Location: Alexandria, Egypt",
    "",
    "## Key Pages",
    `- [Home](${absoluteSiteUrl("/")})`,
    `- [Products Catalog](${absoluteSiteUrl(productsPath("en"))})`,
    `- [About Us](${absoluteSiteUrl(aboutPath("en"))})`,
    `- [Contact & Export Enquiries](${absoluteSiteUrl(contactPath("en"))})`,
    `- [Journal](${absoluteSiteUrl(journalPath("en"))})`,
    `- [Terms & Quality Standards](${absoluteSiteUrl(termsPath("en"))})`,
    "",
    "## Frozen Produce Catalog",
    ...products.map((p) => {
      const cuts = p.cuts.map((c) => c.label).filter(Boolean).join(", ");
      return `- [${p.title}](${absoluteSiteUrl(productPath("en", p.id, p.category))}) (${p.category}${cuts ? ` · ${cuts}` : ""})`;
    }),
    "",
    "## Journal & Insights",
    ...articles.map((a) => `- [${a.title}](${absoluteSiteUrl(journalPath("en", a.id))})${a.summary ? `: ${a.summary}` : ""}`),
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
