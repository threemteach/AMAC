import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { StructuredData } from "@/components/ui/StructuredData";
import { absoluteSiteUrl } from "@/config/site";
import { getProductSearchFacts } from "@/data/product-seo";
import { getContactCopy } from "@/data/contact";
import { getBaseHomeContent } from "@/data/home-localized";
import { ContactBanner } from "@/features/home/contact-banner";
import { ProductDetails } from "@/features/products/product-details";
import styles from "@/features/products/product-details.module.css";
import { ProductSwitcher } from "@/features/products/product-switcher";
import { categoryPath, homePaths, productPath, productsPath, type Category, type Locale, type ProductId } from "@/i18n/config";
import { getCms } from "@/services/content.service";
import { fetchCatalog, fetchProductDetails } from "@/services/products.service";

export function ProductDetailsPage({ locale, id, category }: { locale: Locale; id: ProductId; category?: Category }) {
  const product = fetchProductDetails(locale, id);
  if (!product) notFound();
  const catalog = fetchCatalog(locale);
  const catalogItem = catalog.products.find((entry) => entry.id === id);
  const activeCategory = catalogItem?.category ?? category;
  if (category && activeCategory && category !== activeCategory) notFound();

  const entry = getCms()?.products.find((item) => item.slug === id);
  const facts = getProductSearchFacts(locale, entry);
  const categoryCard = catalog.categories.find((entry) => entry.id === activeCategory);
  const [homeLabel, productsLabel] = getBaseHomeContent(locale).header.navigation;
  const choices = catalog.products.map(({ id, title, category }) => ({ id, title, category }));

  const breadcrumbItems = [
    { "@type": "ListItem", position: 1, name: homeLabel, item: absoluteSiteUrl(homePaths[locale]) },
    { "@type": "ListItem", position: 2, name: productsLabel, item: absoluteSiteUrl(productsPath(locale)) },
    ...(categoryCard && activeCategory
      ? [{ "@type": "ListItem", position: 3, name: categoryCard.title, item: absoluteSiteUrl(categoryPath(locale, activeCategory)) }]
      : []),
    { "@type": "ListItem", position: categoryCard && activeCategory ? 4 : 3, name: product.title, item: absoluteSiteUrl(productPath(locale, id, activeCategory)) },
  ];

  return (
    <>
      {catalogItem && <StructuredData data={{ "@graph": [
        {
          "@type": "Product",
          name: product.title,
          description: product.copy.description,
          url: absoluteSiteUrl(productPath(locale, id, activeCategory)),
          image: absoluteSiteUrl(typeof catalogItem.image === "string" ? catalogItem.image : catalogItem.image.src),
          category: categoryCard?.title,
          additionalProperty: facts.length ? facts.map(({ name, value }) => ({ "@type": "PropertyValue", name, value })) : undefined,
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: breadcrumbItems,
        },
      ] }} />}
      <SiteHeader locale={locale} view="product" slug={id} category={activeCategory} />
      <main>
        <div className={styles.container}>
          <div className={styles.productNavigation}>
            <nav data-text-links className={styles.breadcrumb} aria-label={productsLabel}>
              <ol>
                <li><Link href={homePaths[locale]}>{homeLabel}</Link></li>
                <li><Link href={productsPath(locale)}>{productsLabel}</Link></li>
                {activeCategory && categoryCard && (
                  <li><Link href={categoryPath(locale, activeCategory)}>{categoryCard.title}</Link></li>
                )}
                <li aria-current="page">{product.title}</li>
              </ol>
            </nav>
            <ProductSwitcher key={id} locale={locale} current={id} choices={choices} />
          </div>
          <ProductDetails key={id} product={product} locale={locale} contactCopy={getContactCopy(locale)} />
        </div>
        <ContactBanner locale={locale} kind="product" product={id} />
      </main>
      <SiteFooter locale={locale} />
      <MotionReveal key={id} />
    </>
  );
}
