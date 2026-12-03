import Link from "next/link";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { bricolage } from "@/features/home/home-fonts";
import { homePaths, productsPath } from "@/i18n/config";
import styles from "./NotFound.module.css";

export function NotFoundView() {
  return (
    <>
      <SiteHeader locale="en" view="products" />
      <main className={`${styles.page} ${bricolage.variable}`}>
        <div className={styles.inner}>
          <p className={styles.eyebrow}>AMAC GROUP</p>
          <p className={styles.code} aria-hidden="true">404</p>
          <h1 className={styles.title}>Page not found.</h1>
          <p className={styles.description}>
            The page you are looking for may have been moved, renamed, or is no longer available.
          </p>
          <div className={styles.actions}>
            <Link href={homePaths.en} data-frost-button className={styles.primary}>
              Back to Home <ArrowIcon direction="up-right" />
            </Link>
            <Link href={productsPath("en")} data-frost-button="outline" className={styles.secondary}>
              Explore Our Products
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter locale="en" />
    </>
  );
}
