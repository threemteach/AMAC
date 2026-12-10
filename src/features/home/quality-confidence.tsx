import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { getHomeContent } from "@/data/home-localized";
import { localeLabels, type Locale } from "@/i18n/config";
import { enquiryPath } from "@/i18n/config";
import { bricolage, myriadPro } from "@/features/home/home-fonts";
import styles from "./quality-confidence.module.css";

const logoRepeats = 8;

export function QualityConfidence({ locale }: { locale: Locale }) {
  const { qualityConfidence } = getHomeContent(locale);
  const standards = qualityConfidence.standards.filter((standard) => Boolean(standard.image));
  const repeats = Math.max(logoRepeats, Math.ceil(16 / Math.max(standards.length, 1)));
  return (
    <section
      id="quality-confidence"
      className={`${styles.section} ${bricolage.variable} ${myriadPro.variable}`}
      aria-labelledby="quality-heading"
    >
      <p className={styles.eyebrow}>{qualityConfidence.eyebrow}</p>
      <h2 data-reveal id="quality-heading" className={styles.heading}>
        {qualityConfidence.heading.map((line) => <span key={line}>{line}{" "}</span>)}
      </h2>
      <p className={styles.description}>{qualityConfidence.description}</p>

      {standards.length > 0 && <div className={styles.marquee} data-reveal>
        <div
          className={styles.track}
          style={{ "--logo-repeats": repeats } as CSSProperties}
        >
          {Array.from({ length: repeats }, (_, repeat) => (
            <ul
              className={styles.logos}
              key={repeat}
              aria-label={localeLabels[locale].standards}
              aria-hidden={repeat > 0}
            >
              {standards.map((standard, index) => (
                <li className={standard.shape === "seal" ? styles.seal : styles.wordmark} key={`${standard.name}-${index}`}>
                  <Image
                    className={styles.logo}
                    src={standard.image}
                    alt={repeat === 0 ? standard.name : ""}
                    width={300}
                    height={164}
                    unoptimized
                  />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>}

      <p className={styles.note}>{qualityConfidence.standardsNote}</p>
      <Link data-frost-button="outline" className={styles.action} href={enquiryPath(locale, "general")}>{qualityConfidence.actionLabel}</Link>
    </section>
  );
}
