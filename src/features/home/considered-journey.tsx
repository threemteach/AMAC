import type { CSSProperties } from "react";
import { getHomeContent } from "@/data/home-localized";
import type { Locale } from "@/i18n/config";
import { bricolage, myriadPro } from "@/features/home/home-fonts";
import { JourneyIcon } from "./journey-icons";
import styles from "./considered-journey.module.css";

export function ConsideredJourney({ locale }: { locale: Locale }) {
  const { journey } = getHomeContent(locale);
  return (
    <section
      id="considered-journey"
      className={`${styles.section} ${bricolage.variable} ${myriadPro.variable}`}
      aria-labelledby="journey-heading"
    >
      <p className={styles.eyebrow}>{journey.eyebrow}</p>
      <h2 data-reveal id="journey-heading" className={styles.heading}>
        {journey.heading.map((line) => <span key={line}>{line}{" "}</span>)}
      </h2>
      <p className={styles.description}>{journey.description}</p>

      <ol className={styles.steps}>
        {journey.steps.map((step, index) => {
          const num = String(index + 1).padStart(2, "0");
          const progress = `${((index + 1) / journey.steps.length) * 100}%`;
          return (
            <li
              className={styles.step}
              key={step.stage}
              style={{ "--step-progress": progress } as CSSProperties}
              data-reveal
            >
              <span className={styles.watermark} aria-hidden="true">{num}</span>
              <div className={styles.cardHeader}>
                <p className={styles.stage}>
                  <span className={styles.stageDot} aria-hidden="true" />
                  <span aria-hidden="true">{num} / </span>
                  {step.stage}
                </p>
                <div className={styles.iconRing} aria-hidden="true">
                  <div className={styles.iconPanel}>
                    <JourneyIcon index={index} />
                  </div>
                </div>
              </div>
              <div className={styles.body}>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepDescription}>{step.description}</p>
              </div>
              <div className={styles.stepFooter} aria-hidden="true">
                <span className={styles.progressTrack}>
                  <span className={styles.progressFill} />
                </span>
                <span className={styles.stepArrow}>
                  {index === journey.steps.length - 1 ? "✓" : locale === "ar" ? "←" : "→"}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
