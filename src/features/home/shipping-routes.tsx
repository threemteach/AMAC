import { getHomeContent } from "@/data/home-localized";
import Link from "next/link";
import { enquiryPath, type Locale } from "@/i18n/config";
import { bricolage, myriadPro } from "@/features/home/home-fonts";
import { ShippingRoutesTrack } from "./shipping-routes-track";
import styles from "./shipping-routes.module.css";

export function ShippingRoutes({ locale }: { locale: Locale }) {
  const { shippingRoutes } = getHomeContent(locale);
  return (
    <section
      id="shipping-routes"
      className={`${styles.section} ${bricolage.variable} ${myriadPro.variable}`}
      aria-labelledby="shipping-heading"
    >
      <p className={styles.eyebrow}>{shippingRoutes.eyebrow}</p>
      <h2 data-reveal id="shipping-heading" className={styles.heading}>
        {shippingRoutes.heading.map((line) => <span key={line}>{line}{" "}</span>)}
      </h2>
      <p className={styles.intro}>{shippingRoutes.description}</p>

      <ShippingRoutesTrack methods={shippingRoutes.methods} />

      <p className={styles.note}>{shippingRoutes.note}</p>
      <Link data-frost-button className={styles.action} href={enquiryPath(locale, "product")}>{shippingRoutes.actionLabel}</Link>
    </section>
  );
}
