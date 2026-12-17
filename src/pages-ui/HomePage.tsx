import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { StructuredData } from "@/components/ui/StructuredData";
import { absoluteSiteUrl } from "@/config/site";
import { getCatalog } from "@/data/catalog";
import { seoCopy } from "@/data/seo";
import { ConsideredJourney } from "@/features/home/considered-journey";
import { ContactBanner } from "@/features/home/contact-banner";
import { FactoryProcess } from "@/features/home/factory-process";
import { FeaturedHarvest } from "@/features/home/featured-harvest";
import { FieldsIntro } from "@/features/home/fields-intro";
import { HomeHero } from "@/features/home/home-hero";
import { IngredientCollections } from "@/features/home/ingredient-collections";
import { OurStory } from "@/features/home/our-story";
import { QualityConfidence } from "@/features/home/quality-confidence";
import { ShippingRoutes } from "@/features/home/shipping-routes";
import { homePaths, productPath, type Locale } from "@/i18n/config";
import { organizationId, organizationNode, webPageNode, websiteNode } from "@/lib/structured-data";

export function HomePage({ locale }: { locale: Locale }) {
  const homeUrl = absoluteSiteUrl("/");
  const catalog = getCatalog(locale).products.slice(0, 8);
  const [homeTitle, homeDescription] = seoCopy[locale].home;
  const graph: Array<Record<string, unknown>> = [
    websiteNode(),
    organizationNode(locale),
    webPageNode({ locale, path: homePaths[locale], title: homeTitle, description: homeDescription }),
    {
      "@type": "Service",
      "@id": `${homeUrl}#export-service`,
      name: "IQF & Blast-Frozen Fruit and Vegetable Export",
      provider: { "@id": organizationId() },
      serviceType: "Frozen Food Processing & Global Export",
      areaServed: "Worldwide",
      description: "Export of Individually Quick Frozen (IQF) and blast-frozen Egyptian fruits and vegetables under strict quality control and international food safety standards.",
    },
    {
      "@type": "ItemList",
      "@id": `${homeUrl}#featured-products`,
      name: "AMAC Group Frozen Produce Catalog",
      itemListElement: catalog.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteSiteUrl(productPath(locale, item.id, item.category)),
        name: item.title,
      })),
    },
  ];
  if (locale === "en") {
    graph.push({
      "@type": "FAQPage",
      "@id": `${homeUrl}#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "What freezing methods does AMAC Group offer?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "AMAC Group offers Individually Quick Frozen (IQF) processing to preserve natural flavor, texture, and nutrients, as well as blast freezing upon specific customer and country-regulation requirements.",
          },
        },
        {
          "@type": "Question",
          name: "Does AMAC Group export worldwide?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes, AMAC Group exports frozen Egyptian fruits and vegetables globally by sea and air freight with full export documentation and cold-chain compliance.",
          },
        },
        {
          "@type": "Question",
          name: "How can importers request a quotation?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Importers can request export pricing and product specifications directly through the Contact & Export Enquiries page or by contacting info@amacgroup-eg.com.",
          },
        },
      ],
    });
  }
  return (
    <>
      <StructuredData data={{ "@graph": graph }} />
      <SiteHeader locale={locale} />
      <main>
        <HomeHero locale={locale} />
        <FieldsIntro locale={locale} />
        <IngredientCollections locale={locale} />
        <FeaturedHarvest locale={locale} />
        <QualityConfidence locale={locale} />
        <OurStory locale={locale} />
        <ConsideredJourney locale={locale} />
        <FactoryProcess locale={locale} />
        <ShippingRoutes locale={locale} />
        <ContactBanner locale={locale} />
      </main>
      <SiteFooter locale={locale} />
      <MotionReveal />
    </>
  );
}
