import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { StructuredData } from "@/components/ui/StructuredData";
import { absoluteSiteUrl } from "@/config/site";
import { getBaseHomeContent } from "@/data/home-localized";
import { ContactBanner } from "@/features/home/contact-banner";
import { CatalogBrowser } from "@/features/products/catalog-browser";
import { categoryPath, homePaths, productsPath, readCategory, type Locale } from "@/i18n/config";
import { fetchCatalog } from "@/services/products.service";

export function ProductsPage({ locale, category }: { locale: Locale; category: string | string[] | undefined }) {
  const activeCategory = readCategory(category);
  const catalog = fetchCatalog(locale);
  const [homeLabel, productsLabel] = getBaseHomeContent(locale).header.navigation;
  const activeCategoryCard = activeCategory !== "all" ? catalog.categories.find((c) => c.id === activeCategory) : undefined;
  const breadcrumbItems = [
    { "@type": "ListItem", position: 1, name: homeLabel, item: absoluteSiteUrl(homePaths[locale]) },
    { "@type": "ListItem", position: 2, name: productsLabel, item: absoluteSiteUrl(productsPath(locale)) },
    ...(activeCategoryCard
      ? [{ "@type": "ListItem", position: 3, name: activeCategoryCard.title, item: absoluteSiteUrl(categoryPath(locale, activeCategoryCard.id)) }]
      : []),
  ];

  return (
    <>
      <StructuredData data={{ "@type": "BreadcrumbList", itemListElement: breadcrumbItems }} />
      <SiteHeader locale={locale} view="products" category={activeCategory === "all" ? undefined : activeCategory} />
      <main>
        <CatalogBrowser locale={locale} catalog={catalog} initialCategory={activeCategory} />
        <ContactBanner locale={locale} kind="product" />
      </main>
      <SiteFooter locale={locale} />
      <MotionReveal />
    </>
  );
}
