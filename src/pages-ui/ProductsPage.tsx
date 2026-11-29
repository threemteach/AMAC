import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { ContactBanner } from "@/features/home/contact-banner";
import { CatalogBrowser } from "@/features/products/catalog-browser";
import { readCategory, type Locale } from "@/i18n/config";
import { fetchCatalog } from "@/services/products.service";

export function ProductsPage({ locale, category }: { locale: Locale; category: string | string[] | undefined }) {
  const activeCategory = readCategory(category);
  return (
    <>
      <SiteHeader locale={locale} view="products" category={activeCategory === "all" ? undefined : activeCategory} />
      <main>
        <CatalogBrowser locale={locale} catalog={fetchCatalog(locale)} initialCategory={activeCategory} />
        <ContactBanner locale={locale} kind="product" />
      </main>
      <SiteFooter locale={locale} />
      <MotionReveal />
    </>
  );
}
