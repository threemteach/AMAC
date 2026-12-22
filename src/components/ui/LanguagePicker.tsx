"use client";

import { useEffect, useRef } from "react";
import {
  aboutPath,
  categoryPath,
  contactPath,
  enquiryPath,
  homePaths,
  journalPath,
  languageNames,
  localeLabels,
  productPath,
  productsPath,
  type Category,
  type EnquiryKind,
  type Locale,
  type SiteView,
} from "@/i18n/config";
import styles from "@/components/layout/SiteHeader.module.css";
import { LocaleFlag } from "@/components/ui/LocaleFlag";

export function LanguagePicker({ locale, view, slug, category, enquiryKind, availableLocales }: {
  locale: Locale; view: SiteView; slug?: string; category?: Category; enquiryKind?: EnquiryKind; availableLocales?: Locale[];
}) {
  const picker = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);

  useEffect(() => {
    // Close only on outside interactions; onBlur closes <details> before iOS taps register on <a>.
    function closeIfOutside(target: EventTarget | null) {
      if (picker.current?.open && target instanceof Node && !picker.current.contains(target)) {
        picker.current.open = false;
      }
    }

    function handleClick(event: MouseEvent) {
      closeIfOutside(event.target);
    }

    function handleFocusIn(event: FocusEvent) {
      closeIfOutside(event.target);
    }

    document.addEventListener("click", handleClick);
    document.addEventListener("focusin", handleFocusIn);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("focusin", handleFocusIn);
    };
  }, []);

  function link(language: Locale) {
    if (view === "home") return homePaths[language];
    if (view === "products") return category ? categoryPath(language, category) : productsPath(language);
    if (view === "about") return aboutPath(language);
    if (view === "contact") return enquiryKind && enquiryKind !== "product" ? enquiryPath(language, enquiryKind) : contactPath(language);
    if (view === "journal" || view === "article") return journalPath(language, availableLocales?.includes(language) ? slug : undefined);
    return slug ? productPath(language, slug, category) : productsPath(language);
  }

  return (
    <details
      ref={picker}
      className={styles.languagePicker}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !picker.current?.open) return;
        event.preventDefault();
        picker.current.open = false;
        trigger.current?.focus();
      }}
    >
      <summary ref={trigger} className={styles.language} aria-label={localeLabels[locale].language}>
        <span className={styles.languageCurrent}>
          <LocaleFlag locale={locale} />
          <span>{languageNames[locale]}</span>
        </span>
      </summary>
      <ul className={styles.languageOptions}>
        {(Object.keys(languageNames) as Locale[]).map((language) => (
          <li key={language}>
            <a
              href={link(language)}
              hrefLang={language}
              lang={language}
              dir={language === "ar" ? "rtl" : "ltr"}
              aria-current={language === locale ? "page" : undefined}
            >
              <LocaleFlag locale={language} />
              <span>{languageNames[language]}</span>
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
