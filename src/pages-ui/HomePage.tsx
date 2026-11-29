import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionReveal } from "@/components/ui/MotionReveal";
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
  return (
    <>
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
