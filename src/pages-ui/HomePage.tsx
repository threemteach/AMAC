import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { StructuredData } from "@/components/ui/StructuredData";
import { absoluteSiteUrl, siteEmail, siteLogo, siteName, siteSocialLinks } from "@/config/site";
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
import type { Locale } from "@/i18n/config";

export function HomePage({ locale }: { locale: Locale }) {
  const homeUrl = absoluteSiteUrl("/");
  return (
    <>
      {locale === "en" && <StructuredData data={{ "@graph": [
        {
          "@type": "WebSite", "@id": homeUrl + "#website", name: siteName, url: homeUrl,
          alternateName: "AMAC", publisher: { "@id": homeUrl + "#organization" },
        },
        {
          "@type": "Organization", "@id": homeUrl + "#organization", name: siteName, url: homeUrl,
          logo: absoluteSiteUrl(siteLogo), email: siteEmail, description: seoCopy.en.about[1],
          sameAs: Object.values(siteSocialLinks),
          address: { "@type": "PostalAddress", addressLocality: "Alexandria", addressCountry: "EG" },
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
