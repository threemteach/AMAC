"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type CSSProperties } from "react";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import { getBaseHomeContent } from "@/data/home-localized";
import type { getCatalog } from "@/data/catalog";
import { categoryPath, homePaths, productPath, productsPath, type Category, type Locale } from "@/i18n/config";
import { removeFromQuoteList, toggleInQuoteList, useQuoteList } from "@/services/quote-list.service";
import { searchCatalog } from "./catalog-search";
import { bricolage } from "@/features/home/home-fonts";
import styles from "./catalog.module.css";

type Filter = Category | "all";
const paletteProperties = ["--product-surface", "--product-border", "--product-ink", "--product-accent", "--product-accent-text"];
const allLabels: Record<Locale, string> = {
  en: "All", ar: "الكل", fr: "Tous", de: "Alle", it: "Tutti", ru: "Все", es: "Todos",
};

const categorySubtitles: Record<Locale, Record<Category, string>> = {
  en: {
    fruits: "Sun-ripened Egyptian fruits, Individually Quick Frozen at peak harvest to lock in natural sweetness, color, and nutrients.",
    vegetables: "Farm-fresh Egyptian vegetables, carefully sorted, blanched, and IQF frozen for consistent quality year-round.",
  },
  ar: {
    fruits: "فواكه مصرية ناضجة في الشمس، مجمّدة بتقنية IQF في ذروة الحصاد للحفاظ على الطعم واللون والقيمة الغذائية.",
    vegetables: "خضروات مصرية طازجة من المزرعة، مفروزة ومجهّزة ومجمّدة بتقنية IQF لضمان جودة ثابتة طوال العام.",
  },
  fr: {
    fruits: "Fruits égyptiens mûris au soleil, surgelés IQF à maturité optimale pour préserver saveur, couleur et nutriments.",
    vegetables: "Légumes égyptiens triés avec soin, blanchis et surgelés IQF pour une qualité constante toute l’année.",
  },
  de: {
    fruits: "Sonnengereifte ägyptische Früchte, zum optimalen Erntezeitpunkt IQF-schockgefrostet für volles Aroma und natürliche Farbe.",
    vegetables: "Frisches ägyptisches Gemüse, sorgfältig sortiert, blanchiert und IQF-tiefgekühlt für gleichbleibende Qualität.",
  },
  it: {
    fruits: "Frutta egiziana maturata al sole, surgelata IQF al momento ideale per preservare dolcezza, colore e proprietà nutritive.",
    vegetables: "Verdure egiziane selezionate, sbollentate e surgelate IQF per garantire qualità costante tutto l’anno.",
  },
  ru: {
    fruits: "Спелые египетские фрукты, подвергнутые шоковой заморозке IQF на пике зрелости для сохранения вкуса и витаминов.",
    vegetables: "Свежие египетские овощи, бережно отсортированные и замороженные по технологии IQF для стабильного качества круглый год.",
  },
  es: {
    fruits: "Frutas egipcias maduradas al sol, ultracongeladas IQF en su punto óptimo para conservar dulzor, color y nutrientes.",
    vegetables: "Verduras egipcias seleccionadas, escaldadas y ultracongeladas IQF para ofrecer una calidad constante todo el año.",
  },
};

export function CatalogBrowser({
  locale,
  catalog,
  initialCategory,
}: {
  locale: Locale;
  catalog: ReturnType<typeof getCatalog>;
  initialCategory: Filter;
}) {
  const { copy, categories, products } = catalog;
  const router = useRouter();
  const [hasFiltered, setHasFiltered] = useState(false);
  const [query, setQuery] = useState("");
  const [attributeFilters, setAttributeFilters] = useState<Record<string, string>>({});
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const suggestionsId = useId();
  const collection = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const arrow = <ArrowIcon direction="up-right" rtl={locale === "ar"} />;
  const attributes = new Map<string, { label: string; values: Map<string, string> }>();
  for (const { attributes: options } of products) {
    for (const option of options) {
      const filter = attributes.get(option.id) ?? { label: option.label, values: new Map<string, string>() };
      for (const { id, label } of option.values) if (!filter.values.has(id)) filter.values.set(id, label);
      attributes.set(option.id, filter);
    }
  }
  const allLabel = allLabels[locale];
  const [homeLabel, productsLabel] = getBaseHomeContent(locale).header.navigation;
  const activeCategoryCard = initialCategory !== "all" ? categories.find((card) => card.id === initialCategory) : undefined;
  const otherCategoryCard = initialCategory !== "all" ? categories.find((card) => card.id !== initialCategory) : undefined;
  const heroTitle = activeCategoryCard ? activeCategoryCard.title : copy.title;
  const heroIntro = activeCategoryCard ? categorySubtitles[locale][activeCategoryCard.id] : copy.intro;
  const visibleProducts = searchCatalog(products, initialCategory, query).filter((product) =>
    Object.entries(attributeFilters).every(([id, value]) =>
      !value || product.attributes.some((option) => option.id === id && option.values.some((entry) => entry.id === value)),
    ),
  );
  const suggestions = visibleProducts.slice(0, 4);
  const showSuggestions = suggestionsOpen && /[\p{L}\p{N}]/u.test(query) && suggestions.length > 0;
  const activeSuggestion = showSuggestions ? suggestions[activeIndex] : undefined;
  const quoteItems = useQuoteList();
  const addQuoteLabel = locale === "ar" ? "أضف لقائمة التسعير" : "Add to quote list";
  const removeQuoteLabel = locale === "ar" ? "إزالة من قائمة التسعير" : "Remove from quote list";

  function jumpToCollection() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    collection.current?.focus({ preventScroll: true });
    collection.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }

  function openSuggestion(product: (typeof products)[number]) {
    setSuggestionsOpen(false);
    setActiveIndex(-1);
    router.push(productPath(locale, product.id, product.category));
  }

  return (
    <>
      <section
        className={activeCategoryCard ? `${styles.hero} ${styles.categoryHero}` : styles.hero}
        aria-labelledby="catalog-heading"
      >
        {activeCategoryCard && (
          <div className={styles.categoryHeroMedia} aria-hidden="true">
            <Image
              src={activeCategoryCard.image}
              alt=""
              fill
              priority
              sizes="100vw"
              className={styles.categoryHeroBg}
              style={{ objectPosition: activeCategoryCard.imagePosition }}
            />
          </div>
        )}
        <div className={styles.heroInner}>
          {activeCategoryCard ? (
            <nav className={styles.categoryBreadcrumb} aria-label={productsLabel}>
              <Link href={homePaths[locale]}>{homeLabel}</Link>
              <span aria-hidden="true">/</span>
              <Link href={productsPath(locale)}>{productsLabel}</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{activeCategoryCard.title}</span>
            </nav>
          ) : (
            <p className={styles.eyebrow}>AMAC GROUP</p>
          )}
          {activeCategoryCard && <p className={styles.categoryHeroBadge}>{activeCategoryCard.label}</p>}
          <h1 data-reveal id="catalog-heading" className={[styles.heading, locale === "en" && !activeCategoryCard && bricolage.className].filter(Boolean).join(" ")}>{heroTitle}</h1>
          <p className={styles.intro} data-reveal>{heroIntro}</p>
        <form
          role="search"
          className={styles.search}
          onSubmit={(event) => {
            event.preventDefault();
            if (activeSuggestion) openSuggestion(activeSuggestion);
            else jumpToCollection();
          }}
          onBlur={() => {
            setSuggestionsOpen(false);
            setActiveIndex(-1);
          }}
        >
          <button type="submit" aria-label={copy.search}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.8" />
              <path d="m15 15 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
          <input
            ref={searchInput}
            type="search"
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={showSuggestions}
            aria-controls={showSuggestions ? suggestionsId : undefined}
            aria-activedescendant={activeSuggestion ? suggestionsId + "-" + activeSuggestion.id : undefined}
            aria-label={copy.search}
            placeholder={copy.search}
            value={query}
            onFocus={() => setSuggestionsOpen(true)}
            onChange={(event) => {
              setHasFiltered(true);
              setQuery(event.target.value);
              setActiveIndex(-1);
              setSuggestionsOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && showSuggestions) {
                event.preventDefault();
                setSuggestionsOpen(false);
                setActiveIndex(-1);
                return;
              }
              if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
              if (suggestions.length === 0 || query.trim() === "") return;
              event.preventDefault();
              setSuggestionsOpen(true);
              setActiveIndex((current) => {
                if (event.key === "ArrowDown") return (current + 1) % suggestions.length;
                return current <= 0 ? suggestions.length - 1 : current - 1;
              });
            }}
          />
          {showSuggestions && (
            <ul id={suggestionsId} className={styles.suggestions} role="listbox" aria-label={copy.search}>
              {suggestions.map((product, index) => {
                const categoryName = categories.find((card) => card.id === product.category)?.title;
                return (
                  <li
                    key={product.id}
                    id={suggestionsId + "-" + product.id}
                    role="option"
                    aria-selected={index === activeIndex}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => openSuggestion(product)}
                  >
                    <span className={styles.suggestionThumb}>
                      <Image src={product.image} alt="" width={40} height={40} />
                    </span>
                    <span className={styles.suggestionText}>
                      <strong>{product.title}</strong>
                      {categoryName && <small>{categoryName}</small>}
                    </span>
                    <span className={styles.suggestionArrow} aria-hidden="true">{arrow}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </form>
        </div>
      </section>

      {initialCategory === "all" && (
        <section className={styles.categories} aria-label={copy.collection}>
          {categories.map((card) => (
            <Link
              key={card.id}
              href={categoryPath(locale, card.id)}
              data-reveal
              className={styles.categoryCard}
            >
              <Image
                src={card.image}
                alt=""
                fill
                sizes="(max-width: 600px) 94vw, (max-width: 1440px) 45vw, 620px"
                style={{ objectPosition: card.imagePosition }}
              />
              <span className={styles.categoryLabel}>{card.label}</span>
              <span className={styles.categoryText}>
                <strong>{card.title}</strong>
                <span>{card.actionLabel} <span aria-hidden="true">{arrow}</span></span>
              </span>
            </Link>
          ))}
        </section>
      )}

      <section id="collection" className={styles.collection} ref={collection} tabIndex={-1} aria-labelledby="collection-heading">
        {!activeCategoryCard ? (
          <>
            <p className={styles.eyebrow}>{copy.collection}</p>
            <h2 data-reveal id="collection-heading" className={styles.collectionHeading}>{copy.heading}</h2>
          </>
        ) : (
          <div className={styles.categoryHeader}>
            <div>
              <p className={styles.eyebrow}>{activeCategoryCard.label}</p>
              <h2 data-reveal id="collection-heading" className={styles.collectionHeading}>{activeCategoryCard.title}</h2>
            </div>
            <div className={styles.categorySwitch}>
              <Link href={productsPath(locale)} data-frost-button="outline" className={styles.switchLink}>{copy.all}</Link>
              {otherCategoryCard && (
                <Link href={categoryPath(locale, otherCategoryCard.id)} data-frost-button className={styles.switchPrimary}>
                  {otherCategoryCard.title} <span aria-hidden="true">{arrow}</span>
                </Link>
              )}
            </div>
          </div>
        )}
        <div aria-live="polite" role="status" className={styles.feedback}>
          {visibleProducts.length === 0 && (
            <>
              <p>{copy.noResults}</p>
              <button type="button" onClick={() => {
                setQuery("");
                setAttributeFilters({});
                searchInput.current?.focus();
              }}>{copy.reset}</button>
            </>
          )}
        </div>
        {(() => {
          const renderProductCard = (product: (typeof visibleProducts)[number], categoryName?: string) => {
            const colors = Object.fromEntries(product.palette?.flatMap((color, index) => color ? [[paletteProperties[index], color]] : []) ?? []);
            const inQuote = quoteItems.some((item) => item.productId === product.id);
            return (
              <li key={product.id} className={styles.product} data-product={product.id} data-reveal={hasFiltered ? undefined : ""} style={colors as CSSProperties}>
                <button
                  type="button"
                  className={styles.quoteQuickBtn}
                  aria-pressed={inQuote}
                  aria-label={(inQuote ? removeQuoteLabel : addQuoteLabel) + ": " + product.title}
                  title={inQuote ? removeQuoteLabel : addQuoteLabel}
                  onClick={() => {
                    if (inQuote) removeFromQuoteList(product.id);
                    else toggleInQuoteList({ productId: product.id });
                  }}
                >
                  {inQuote ? "✓" : "+"}
                </button>
                <Link href={productPath(locale, product.id, product.category)} className={styles.productLink} aria-label={copy.explore + ": " + product.title}>
                  <div className={styles.productImage}>
                    <Image src={product.image} alt="" fill sizes="(max-width: 600px) 46vw, (max-width: 980px) 30vw, 280px" />
                  </div>
                  <div className={styles.productCopy}>
                    <h3>{product.title}</h3>
                    <p>{categoryName}</p>
                  </div>
                  <span className={styles.productAction}>
                    {copy.explore} <span aria-hidden="true">{arrow}</span>
                  </span>
                </Link>
              </li>
            );
          };

          if (!activeCategoryCard) {
            return (
              <div className={styles.categoryGroups}>
                {categories.map((cat) => {
                  const groupProducts = visibleProducts.filter((product) => product.category === cat.id);
                  if (groupProducts.length === 0) return null;
                  const shownProducts = hasFiltered ? groupProducts : groupProducts.slice(0, 4);
                  return (
                    <div className={styles.categoryGroup} key={cat.id}>
                      <div className={styles.groupHeader}>
                        <div>
                          <p className={styles.eyebrow}>{cat.label}</p>
                          <h3>
                            {cat.title} <span className={styles.groupCount}>({groupProducts.length})</span>
                          </h3>
                        </div>
                      </div>
                      <ul className={styles.products} data-filtered={hasFiltered}>
                        {shownProducts.map((product) => renderProductCard(product, cat.title))}
                      </ul>
                      <div className={styles.groupFooter}>
                        <Link href={categoryPath(locale, cat.id)} data-frost-button="outline" className={styles.switchLink}>
                          {cat.actionLabel} <span aria-hidden="true">{arrow}</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          }

          return (
            <ul className={styles.products} data-filtered={hasFiltered} data-category-view="true">
              {visibleProducts.map((product) =>
                renderProductCard(product, categories.find((card) => card.id === product.category)?.title),
              )}
            </ul>
          );
        })()}
      </section>
    </>
  );
}
