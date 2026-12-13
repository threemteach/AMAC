import Image from "next/image";
import Link from "next/link";
import { siteSocialLinks } from "@/config/site";
import { productsPath } from "@/i18n/config";
import { enquiryPath } from "@/i18n/config";
import { contentText, enquiryRecipient, getCms, lines } from "@/services/content.service";
import { journalPath } from "@/i18n/config";
import { aboutPath, contactPath, localeLabels, termsPath, type Locale } from "@/i18n/config";
import { getFooterContent } from "@/data/site";
import { SiteCredit } from "@/components/layout/SiteCredit";
import styles from "./SiteFooter.module.css";

const termsLabels: Record<Locale, string> = {
  en: "Terms & Standards",
  ar: "الشروط والأحكام",
  fr: "Conditions & Normes",
  de: "Bedingungen & Standards",
  it: "Termini e Standard",
  ru: "Условия и стандарты",
  zh: "条款与质量标准",
};

export function SiteFooter({ locale }: { locale: Locale }) {
  const footerContent = getFooterContent(locale);
  const cms = getCms();
  const contacts = cms?.contacts;
  const generalEmail = enquiryRecipient("general");
  const exportEmail = enquiryRecipient("export");
  const summary = lines(contentText(cms?.copy.footerSummary, locale, footerContent.brandSummary.join("\n")));
  const [productsLabel, storyLabel, journalLabel, contactLabel] = footerContent.explore;
  const [generalLabel, exportLabel] = footerContent.contacts;
  return (
    <footer id="site-footer" className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.columns} data-reveal>
          <div className={styles.brand}>
            <Image
              className={styles.logo}
              src="/images/amac-logo.svg"
              alt={localeLabels[locale].brand}
              width={177}
              height={78}
              unoptimized
            />
            <p className={styles.summary}>
              {summary.map((line, index) => <span key={index}>{line}</span>)}
            </p>
            <p className={styles.location}>{contentText(cms?.copy.footerLocation, locale, footerContent.location)}</p>
          </div>

          <div className={`${styles.column} ${styles.exploreColumn}`}>
            <h2>{footerContent.exploreHeading}</h2>
            <ul data-text-links className={styles.list}>
              <li><Link href={productsPath(locale)}>{productsLabel}</Link></li>
              <li><Link href={aboutPath(locale)}>{storyLabel}</Link></li>
              <li><Link href={journalPath(locale)}>{journalLabel}</Link></li>
              <li><Link href={contactPath(locale)}>{contactLabel}</Link></li>
              <li><Link href={termsPath(locale)}>{termsLabels[locale]}</Link></li>
            </ul>
          </div>

          <div className={`${styles.column} ${styles.connectColumn}`}>
            <h2>{footerContent.contactHeading}</h2>
            <ul data-text-links className={styles.contacts}>
              <li><Link href={enquiryPath(locale, "general")}>{generalLabel}</Link>
                {generalEmail && <a className={styles.address} dir="ltr" href={"mailto:" + generalEmail}>{generalEmail}</a>}
              </li>
              <li><Link href={enquiryPath(locale, "product")}>{exportLabel}</Link>
                {exportEmail && <a className={styles.address} dir="ltr" href={"mailto:" + exportEmail}>{exportEmail}</a>}
              </li>
            </ul>
          </div>

          <div className={`${styles.column} ${styles.socialColumn}`}>
            <h2>{footerContent.socialHeading}</h2>
            <ul className={styles.socials}>
              {footerContent.socials.map(({ name, mark }) => {
                const social = contacts?.social[name as keyof typeof contacts.social];
                const fallbackUrl = siteSocialLinks[name as keyof typeof siteSocialLinks];
                const icon = name === "TikTok" ? (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.02-.07Z" />
                  </svg>
                ) : mark;
                const badge = <><span className={styles.srOnly}>{name}</span><span aria-hidden="true" className={styles.mark}>{icon}</span></>;
                const href = social?.url || fallbackUrl || (social?.email && "mailto:" + social.email);
                const isExternal = Boolean(href && href.startsWith("http"));
                const attributes = {
                  className: styles.social,
                  "data-network": name.toLowerCase(),
                  ...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {}),
                };
                return <li key={name}>{href ? <a href={href} {...attributes}>{badge}</a> : <span {...attributes}>{badge}</span>}</li>;
              })}
            </ul>
            {contacts && <ul data-text-links className={styles.list}>
              {Object.entries(contacts.social).flatMap(([name, social]) => social?.email && social?.url ? [
                <li key={name}><a className={styles.address} href={"mailto:" + social.email}>{social.email}</a></li>,
              ] : [])}
            </ul>}
          </div>
        </div>

        <div className={styles.bottom}>
          <p>{footerContent.copyright}</p>
          <p>{contentText(cms?.copy.footerTagline, locale, footerContent.tagline)}</p>
          <SiteCredit locale={locale} className={styles.credit} />
        </div>
      </div>
    </footer>
  );
}
