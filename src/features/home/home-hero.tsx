import Link from "next/link";
import heroMobileImage from "../../../public/images/hero-mobile.jpg";
import { aboutPath, productsPath, type Locale } from "@/i18n/config";
import { getHomeContent } from "@/data/home-localized";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import { HomeLoader } from "./home-loader";
import { HeroRibbons } from "./hero-ribbons";
import { bricolage } from "@/features/home/home-fonts";
import styles from "./home-hero.module.css";

export function HomeHero({ locale }: { locale: Locale }) {
  const { hero } = getHomeContent(locale);
  const isDefaultHero = typeof hero.image !== "string";
  const desktopSrc = typeof hero.image === "string" ? hero.image : hero.image.src;

  return (
    <section className={`${styles.hero} ${bricolage.variable}`} aria-labelledby="home-heading">
      <div className={styles.backdrop}>
        <picture className={styles.picture}>
          {isDefaultHero && <source media="(max-width: 600px)" srcSet={heroMobileImage.src} />}
          <img id="home-farm-image" src={desktopSrc} alt="" fetchPriority="high" decoding="async" />
        </picture>
      </div>
      <div className={styles.content} data-reveal>
        <p className={styles.eyebrow}>{hero.eyebrow}</p>
        <h1 id="home-heading" className={styles.heading}>
          {hero.heading.map((line) => <span key={line}>{line}{" "}</span>)}
        </h1>
        <p className={styles.description}>
          {hero.description.map((line) => <span key={line}>{line}{" "}</span>)}
        </p>
        <div className={styles.actions}>
          <Link data-frost-button className={styles.primary} href={productsPath(locale)}>
            {hero.primaryAction} <ArrowIcon direction="up-right" rtl={locale === "ar"} />
          </Link>
          <Link data-text-link className={styles.secondary} href={aboutPath(locale)}>
            {hero.secondaryAction} <ArrowIcon direction="up-right" rtl={locale === "ar"} />
          </Link>
        </div>
      </div>
      <HomeLoader locale={locale} />
      <HeroRibbons items={hero.ribbonItems} />
    </section>
  );
}
