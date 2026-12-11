import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { StructuredData } from "@/components/ui/StructuredData";
import { absoluteSiteUrl, siteEmail, siteFacebook, siteLogo, siteName, sitePhone, siteSocialLinks } from "@/config/site";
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
import { productPath, type Locale } from "@/i18n/config";
import { getCms } from "@/services/content.service";

export function HomePage({ locale }: { locale: Locale }) {
  const homeUrl = absoluteSiteUrl("/");
  const contacts = getCms()?.contacts;
  const socialUrls = [
    ...new Set([
      siteFacebook,
      ...Object.values(siteSocialLinks),
      ...(contacts ? Object.values(contacts.social).map((entry) => entry?.url?.trim()).filter(Boolean) : []),
    ]),
  ];
  const catalog = getCatalog("en").products.slice(0, 8);
  return (
    <>
      {locale === "en" && <StructuredData data={{ "@graph": [
        {
          "@type": "WebSite", "@id": homeUrl + "#website", name: siteName, url: homeUrl,
          alternateName: "AMAC", publisher: { "@id": homeUrl + "#organization" },
        },
        {
          "@type": "Organization", "@id": homeUrl + "#organization", name: siteName, url: homeUrl,
          logo: absoluteSiteUrl(siteLogo), email: contacts?.general || siteEmail, telephone: sitePhone,
          description: seoCopy.en.about[1],
          address: { "@type": "PostalAddress", addressLocality: "Alexandria", addressCountry: "EG" },
          sameAs: socialUrls,
        },
        {
          "@type": "Service",
          "@id": homeUrl + "#export-service",
          name: "IQF & Blast-Frozen Fruit and Vegetable Export",
          provider: { "@id": homeUrl + "#organization" },
          serviceType: "Frozen Food Processing & Global Export",
          areaServed: "Worldwide",
          description: "Export of Individually Quick Frozen (IQF) and blast-frozen Egyptian fruits and vegetables under strict quality control and international food safety standards.",
        },
        {
          "@type": "ItemList",
          "@id": homeUrl + "#featured-products",
          name: "AMAC Group Frozen Produce Catalog",
          itemListElement: catalog.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: absoluteSiteUrl(productPath("en", item.id, item.category)),
            name: item.title,
          })),
        },
        {
          "@type": "FAQPage",
          "@id": homeUrl + "#faq",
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
        },
      ] }} />}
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
