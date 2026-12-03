import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { ContactBanner } from "@/features/home/contact-banner";
import { bricolage } from "@/features/home/home-fonts";
import styles from "@/features/journal/journal.module.css";
import { JournalList } from "@/features/journal/journal-list";
import { journalPath, type JournalArticle, type Locale } from "@/i18n/config";
import { fetchJournal } from "@/services/journal.service";

export function JournalPage({ locale, id }: { locale: Locale; id?: JournalArticle }) {
  const journal = fetchJournal(locale);
  const { copy, articles } = journal;
  const article = articles.find((entry) => entry.id === id);
  if (id && !article) notFound();

  return (
    <>
      <SiteHeader locale={locale} view={article ? "article" : "journal"} slug={id} availableLocales={article?.locales} />
      <main>
        {article ? (
          <article className={styles.article}>
            <Link data-text-link className={styles.back} href={journalPath(locale)}>
              <ArrowIcon direction="right" rtl={locale !== "ar"} /> {copy.back}
            </Link>
            <p className={styles.eyebrow}>{copy.tag}</p>
            <h1 data-reveal>{article.title}</h1>
            <div className={styles.articlePhoto} data-reveal>
              <Image src={article.image} alt={article.imageAlt} fill sizes="(max-width: 850px) 92vw, 790px" preload />
            </div>
            <div className={styles.articleBody}>
              {article.sections.map(([heading, paragraph]) => (
                <section key={heading} data-reveal><h2>{heading}</h2><p>{paragraph}</p></section>
              ))}
            </div>
          </article>
        ) : (
          <>
            <section className={styles.hero}>
              <p className={styles.eyebrow}>AMAC GROUP</p>
              <h1 className={locale === "en" ? bricolage.className : undefined} data-reveal>{copy.title}</h1>
              <p className={styles.intro} data-reveal>{copy.intro}</p>
            </section>
            <JournalList locale={locale} journal={journal} />
          </>
        )}
        <ContactBanner locale={locale} />
      </main>
      <SiteFooter locale={locale} />
      <MotionReveal key={id ?? "journal"} />
    </>
  );
}
