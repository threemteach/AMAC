import Image from "next/image";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { StructuredData } from "@/components/ui/StructuredData";
import { getAboutCopy } from "@/data/about";
import { getBaseHomeContent } from "@/data/home-localized";
import { seoCopy } from "@/data/seo";
import styles from "@/features/about/about.module.css";
import { CoreValues } from "@/features/about/core-values";
import { StrategicPillars } from "@/features/about/strategic-pillars";
import { ContactBanner } from "@/features/home/contact-banner";
import { bricolage } from "@/features/home/home-fonts";
import { OurStory } from "@/features/home/our-story";
import { QualityConfidence } from "@/features/home/quality-confidence";
import { aboutPath, type Locale } from "@/i18n/config";
import { breadcrumbNode, webPageNode } from "@/lib/structured-data";

export function AboutPage({ locale }: { locale: Locale }) {
  const copy = getAboutCopy(locale);
  const [homeLabel, , aboutLabel] = getBaseHomeContent(locale).header.navigation;
  const [seoTitle, seoDescription] = seoCopy[locale].about;

  return (
    <>
      <StructuredData data={{ "@graph": [
        webPageNode({ locale, path: aboutPath(locale), title: seoTitle, description: seoDescription, type: "AboutPage" }),
        breadcrumbNode(locale, homeLabel, [{ name: aboutLabel, path: aboutPath(locale) }]),
      ] }} />
      <SiteHeader locale={locale} view="about" />
      <main className={styles.page}>
        <section className={styles.hero} aria-labelledby="about-title">
          <p className={styles.eyebrow}>AMAC GROUP</p>
          <h1 id="about-title" className={locale === "en" ? bricolage.className : undefined} data-reveal>{copy.title}</h1>
          <p className={styles.intro} data-reveal>{copy.intro}</p>
        </section>
        <OurStory locale={locale} actionHref="#who-we-are" />

        <section id="who-we-are" className={styles.company} aria-labelledby="company-title">
          <Image className={styles.watermark} src="/images/fields-watermark.svg" width={520} height={546} alt="" unoptimized />
          <div className={styles.companyInner} data-reveal>
            <h2 id="company-title">{copy.companyHeading}</h2>
            {copy.company.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </section>

        <StrategicPillars label={copy.pillarsLabel} pillars={copy.pillars} />

        <section className={`${styles.values} ${bricolage.variable}`} aria-labelledby="values-title">
          <h2 id="values-title" data-reveal>{copy.valuesHeading}</h2>
          <CoreValues values={copy.values} />
        </section>

        <section className={`${styles.process} ${bricolage.variable}`} aria-labelledby="process-title">
          <h2 id="process-title" data-reveal>
            {copy.processHeading.map((line) => <span key={line}>{line}{" "}</span>)}
          </h2>
          <ol className={styles.steps}>
            {copy.steps.map(([title, description], index) => (
              <li key={title} data-reveal>
                <span className={styles.stepNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <QualityConfidence locale={locale} />
        <ContactBanner
          locale={locale}
          message={{ heading: copy.contactHeading, description: copy.contactDescription, detail: copy.partner }}
        />
      </main>
      <SiteFooter locale={locale} />
      <MotionReveal />
    </>
  );
}
