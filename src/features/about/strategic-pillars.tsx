"use client";

import { useState } from "react";
import { bricolage } from "@/features/home/home-fonts";
import styles from "./about.module.css";

export function StrategicPillars({
  label,
  pillars,
}: {
  label: string;
  pillars: [string, string][];
}) {
  const [open, setOpen] = useState(false);

  return (
    <section className={`${styles.pillarsSection} ${bricolage.variable}`} aria-label={label}>
      <div className={styles.pillarsTrigger}>
        <button
          type="button"
          className={styles.pillarsToggle}
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          <span>{label}</span>
          <svg
            className={styles.pillarsChevron}
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 6l4 4 4-4" />
          </svg>
        </button>
      </div>

      <div className={styles.pillarsCollapse} data-open={open}>
        <div className={styles.pillarsCollapseInner}>
          <ol className={styles.pillarsGrid}>
            {pillars.map(([title, description], index) => (
              <li className={styles.pillarCard} key={title}>
                <span className={styles.stepNumber} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
