import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { StructuredData } from "@/components/ui/StructuredData";
import { absoluteSiteUrl } from "@/config/site";
import { getBaseHomeContent } from "@/data/home-localized";
import { seoCopy } from "@/data/seo";
import { ContactBanner } from "@/features/home/contact-banner";
import { bricolage } from "@/features/home/home-fonts";
import styles from "@/features/journal/journal.module.css";
import { JournalList } from "@/features/journal/journal-list";
import { journalPath, type JournalArticle, type Locale } from "@/i18n/config";
import { breadcrumbNode, organizationId, webPageNode } from "@/lib/structured-data";
import { fetchJournal } from "@/services/journal.service";

export function JournalPage({ locale, id }: { locale: Locale; id?: JournalArticle }) {
  const journal = fetchJournal(locale);
  const { copy, articles } = journal;
  const article = articles.find((entry) => entry.id === id);
  if (id && !article) notFound();
  const [homeLabel, , , journalLabel] = getBaseHomeContent(locale).header.navigation;
  const [seoTitle, seoDescription] = seoCopy[locale].journal;

  const schemaGraph = article
    ? [
        {
          "@type": "Article",
          headline: article.title,
          inLanguage: locale,
          image: absoluteSiteUrl(article.image),
          mainEntityOfPage: absoluteSiteUrl(journalPath(locale, article.id)),
          publisher: { "@id": organizationId() },
        },
        breadcrumbNode(locale, homeLabel, [
          { name: journalLabel, path: journalPath(locale) },
          { name: article.title, path: journalPath(locale, article.id) },
        ]),
      ]
    : [
        webPageNode({ locale, path: journalPath(locale), title: seoTitle, description: seoDescription, type: "CollectionPage" }),
        breadcrumbNode(locale, homeLabel, [{ name: journalLabel, path: journalPath(locale) }]),
      ];

  return (
    <>
      <StructuredData data={{ "@graph": schemaGraph }} />
      <SiteHeader locale={locale} view={article ? "article" : "journal"} slug={id} availableLocales={article?.locales} />
      <main>
        {article ? (
          <article className={styles.article}>
            <Link data-text-link className={styles.back} href={journalPath(locale)}>
              <ArrowIcon direction="right" rtl={locale !== "ar"} /> {copy.back}
            </Link>
            <h1 data-reveal>{article.title}</h1>
            <div className={styles.articlePhoto} data-reveal>
              <Image src={article.image} alt={article.imageAlt} fill sizes="(max-width: 850px) 92vw, 790px" preload />
            </div>
            <div className={styles.articleBody}>
              {article.blocks.map((block, index) => {
                if (block.type === "image") {
                  return (
                    <figure key={`img-${index}`} className={styles.inlineFigure} data-reveal>
                      <div className={styles.inlinePhoto}>
                        <Image
                          src={block.image}
                          alt={block.alt || block.caption || article.title}
                          fill
                          sizes="(max-width: 850px) 92vw, 790px"
                        />
                      </div>
                      {block.caption && <figcaption>{block.caption}</figcaption>}
                    </figure>
                  );
                }
                if (block.type === "split") {
                  return (
                    <section
                      key={`split-${index}`}
                      className={styles.splitBlock}
                      data-side={block.mediaSide ?? "right"}
                      data-reveal
                    >
                      <div className={styles.splitText}>
                        {block.heading && <h2>{block.heading}</h2>}
                        <p>{block.body}</p>
                      </div>
                      <div className={styles.splitPhoto}>
                        <Image
                          src={block.image}
                          alt={block.alt || block.heading || article.title}
                          fill
                          sizes="(max-width: 850px) 92vw, 380px"
                        />
                      </div>
                    </section>
                  );
                }
                return (
                  <section key={`text-${index}`} data-reveal>
                    {block.heading && <h2>{block.heading}</h2>}
                    <p>{block.body}</p>
                  </section>
                );
              })}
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
