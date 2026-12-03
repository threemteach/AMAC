import Image from "next/image";
import Link from "next/link";
import { getCatalog } from "@/data/catalog";
import { productsPath, productIds, productPath } from "@/i18n/config";
import { getHomeContent } from "@/data/home-localized";
import { contentText, getCms } from "@/services/content.service";
import type { Locale } from "@/i18n/config";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import { bricolage, myriadPro } from "@/features/home/home-fonts";
import styles from "./featured-harvest.module.css";

export function FeaturedHarvest({ locale }: { locale: Locale }) {
  const { featuredHarvest } = getHomeContent(locale);
  const { products, categories } = getCatalog(locale);
  const cms = getCms();
  const featured = products.filter((product) => product.featured).map((product) => {
    const base = featuredHarvest.products[productIds.findIndex((id) => id === product.id)];
    const entry = cms?.products.find(({ slug }) => slug === product.id);
    return {
      ...base, id: product.id, categoryId: product.category, name: entry ? product.title : base?.name ?? product.title,
      category: entry ? categories.find(({ id }) => id === product.category)?.title : base?.category,
      description: contentText(entry?.featuredDescription, locale, contentText(entry?.description, locale, base?.description)),
      image: product.image || product.featuredImage || base?.image,
    };
  });
  if (featured.length === 0) return null;
  return (
    <section
      id="featured-harvest"
      className={`${styles.section} ${bricolage.variable} ${myriadPro.variable}`}
      aria-labelledby="harvest-heading"
    >
      <h2 data-reveal id="harvest-heading" className={styles.heading}>
        {featuredHarvest.heading.map((line) => <span key={line}>{line}{" "}</span>)}
      </h2>
      <ol className={styles.products}>
        {featured.map((product, index) => (
          <li data-reveal key={product.id} className={styles.product}>
            <div className={styles.productImage}>
              <div className={styles.imageFrame}>
                <Image
                  src={product.image}
                  alt=""
                  fill
                  sizes="(max-width: 820px) 140px, (max-width: 1110px) 22vw, 260px"
                  className={styles.photo}
                  style={{ objectPosition: product.imagePosition, scale: product.imageScale }}
                />
              </div>
              <span className={styles.number} aria-hidden="true">{index + 1}</span>
            </div>
            <div className={styles.details}>
              <p className={styles.category}>{product.category}</p>
              <h3 className={styles.name}>{product.name}</h3>
              <p className={styles.description}>{product.description}</p>
              <Link data-frost-button className={styles.productAction} href={productPath(locale, product.id, product.categoryId)}>
                {featuredHarvest.productAction} <ArrowIcon direction="up-right" rtl={locale === "ar"} />
              </Link>
            </div>
          </li>
        ))}
      </ol>
      <div className={styles.catalog}>
        <Link data-frost-button="outline" className={styles.catalogAction} href={productsPath(locale)}>{featuredHarvest.catalogAction}</Link>
      </div>
    </section>
  );
}
