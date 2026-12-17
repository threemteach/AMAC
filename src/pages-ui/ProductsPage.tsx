import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { StructuredData } from "@/components/ui/StructuredData";
import { getBaseHomeContent } from "@/data/home-localized";
import { seoCopy } from "@/data/seo";
import { ContactBanner } from "@/features/home/contact-banner";
import { CatalogBrowser } from "@/features/products/catalog-browser";
import { categoryPath, productsPath, readCategory, type Locale } from "@/i18n/config";
import { breadcrumbNode, webPageNode } from "@/lib/structured-data";
import { fetchCatalog } from "@/services/products.service";

export function ProductsPage({ locale, category }: { locale: Locale; category: string | string[] | undefined }) {
  const activeCategory = readCategory(category);
  const catalog = fetchCatalog(locale);
  const [homeLabel, productsLabel] = getBaseHomeContent(locale).header.navigation;
  const activeCategoryCard = activeCategory !== "all" ? catalog.categories.find((c) => c.id === activeCategory) : undefined;
  const pagePath = activeCategoryCard ? categoryPath(locale, activeCategoryCard.id) : productsPath(locale);
  const [seoTitle, seoDescription] = seoCopy[locale][activeCategoryCard ? activeCategoryCard.id : "catalog"];
  const crumbs = [
    { name: productsLabel, path: productsPath(locale) },
    ...(activeCategoryCard ? [{ name: activeCategoryCard.title, path: categoryPath(locale, activeCategoryCard.id) }] : []),
  ];

  return (
    <>
      <StructuredData data={{ "@graph": [
        webPageNode({ locale, path: pagePath, title: seoTitle, description: seoDescription, type: "CollectionPage" }),
        breadcrumbNode(locale, homeLabel, crumbs),
      ] }} />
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
