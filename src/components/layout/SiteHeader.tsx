import Image from "next/image";
import Link from "next/link";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import { LanguagePicker } from "@/components/ui/LanguagePicker";
import { catalogCopy } from "@/data/catalog-copy";
import { getHomeContent } from "@/data/home-localized";
import {
  aboutPath,
  categoryPath,
  contactPath,
  homePaths,
  journalPath,
  localeLabels,
  productsPath,
  type Category,
  type EnquiryKind,
  type Locale,
  type SiteView,
} from "@/i18n/config";
import styles from "./SiteHeader.module.css";

export function SiteHeader({ locale, view = "home", slug, category, enquiryKind, availableLocales }: {
  locale: Locale; view?: SiteView; slug?: string; category?: Category; enquiryKind?: EnquiryKind; availableLocales?: Locale[];
}) {
  const home = getHomeContent(locale);
  const { announcement, navigation, quoteLabel } = home.header;
  const [homeLabel, productsLabel, aboutLabel, journalLabel, contactLabel] = navigation;
  const [fruitsCard, vegetablesCard] = home.ingredientCollections.cards;
  const allProductsLabel = catalogCopy[locale].all;
  const labels = localeLabels[locale];

  const links = (
    <nav className={styles.navigation} aria-label={labels.navigation}>
      <ul>
        <li><Link data-text-link href={homePaths[locale]} aria-current={view === "home" ? "page" : undefined}>{homeLabel}</Link></li>
        <li className={styles.navItemWithMenu}>
          <Link data-text-link href={productsPath(locale)} aria-current={view === "products" && !category ? "page" : view === "product" || category ? "location" : undefined}>
            {productsLabel}
          </Link>
          <ul className={styles.subMenu} aria-label={productsLabel}>
            <li><Link data-text-link href={productsPath(locale)} aria-current={view === "products" && !category ? "page" : undefined}>{allProductsLabel}</Link></li>
            <li><Link data-text-link href={categoryPath(locale, "fruits")} aria-current={category === "fruits" ? "page" : undefined}>{fruitsCard.title}</Link></li>
            <li><Link data-text-link href={categoryPath(locale, "vegetables")} aria-current={category === "vegetables" ? "page" : undefined}>{vegetablesCard.title}</Link></li>
          </ul>
        </li>
        <li><Link data-text-link href={aboutPath(locale)} aria-current={view === "about" ? "page" : undefined}>{aboutLabel}</Link></li>
        <li><Link data-text-link href={journalPath(locale)} aria-current={view === "journal" ? "page" : view === "article" ? "location" : undefined}>{journalLabel}</Link></li>
        <li><Link data-text-link href={contactPath(locale)} aria-current={view === "contact" ? "page" : undefined}>{contactLabel}</Link></li>
      </ul>
    </nav>
  );

  const quote = (
    <Link data-frost-button className={styles.quote} href={contactPath(locale) + "#enquiry"}>
      {quoteLabel} <ArrowIcon direction="up-right" rtl={locale === "ar"} />
    </Link>
  );

  const languagePicker = (
    <LanguagePicker locale={locale} view={view} slug={slug} category={category} enquiryKind={enquiryKind} availableLocales={availableLocales} />
  );

  return (
    <header className={styles.header} data-view={view === "home" ? "home" : "products"}>
      <p className={styles.announcement}>{announcement}</p>
      <div className={styles.navigationBar}>
        <MobileMenu locale={locale}>{links}{languagePicker}</MobileMenu>
        {links}
        <Link href={homePaths[locale]} className={styles.logo} aria-label={labels.brand}>
          <Image src="/images/amac-logo.svg" width={177} height={78} alt={labels.brand} unoptimized />
        </Link>
        <div className={styles.actions}>
          {quote}
          {languagePicker}
        </div>
      </div>
    </header>
  );
}
