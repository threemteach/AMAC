"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { ContactCopy } from "@/data/contact";
import type { getProductDetails } from "@/data/product-details";
import { enquiryPath, type Locale } from "@/i18n/config";
import { addToQuoteList, isSameQuoteItem, toggleInQuoteList, useQuoteList } from "@/services/quote-list.service";
import styles from "./product-details.module.css";

const quoteListLabels: Record<Locale, { add: string; added: string }> = {
  en: { add: "+ Add to quote list", added: "✓ In quote list" },
  ar: { add: "+ أضف لقائمة التسعير", added: "✓ في قائمة التسعير" },
  fr: { add: "+ Ajouter au devis", added: "✓ Dans le devis" },
  de: { add: "+ Zur Anfrageliste", added: "✓ In der Liste" },
  it: { add: "+ Aggiungi al preventivo", added: "✓ Nel preventivo" },
  ru: { add: "+ В список запроса", added: "✓ В списке" },
  zh: { add: "+ 加入询价单", added: "✓ 已在询价单中" },
};

const insightCopy: Record<Locale, {
  exportBtn: string;
  nutritionBtn: string;
  nutrientCol: string;
  amountCol: string;
  dailyCol: string;
  defaultBasis: string;
}> = {
  en: { exportBtn: "Export Value & Applications", nutritionBtn: "Nutritional Values (Per 100 g)", nutrientCol: "Nutrient", amountCol: "Per 100 g", dailyCol: "% RI*", defaultBasis: "Average values per 100 g of product" },
  ar: { exportBtn: "الأهمية التصديرية والاستخدامات", nutritionBtn: "القيمة الغذائية (لكل 100 جم)", nutrientCol: "الخصائص الغذائية", amountCol: "لكل 100 جم", dailyCol: "النسبة %", defaultBasis: "متوسط لكل 100 جم من المنتج" },
  fr: { exportBtn: "Valeur d’exportation & Usages", nutritionBtn: "Valeurs nutritionnelles (100 g)", nutrientCol: "Nutriment", amountCol: "Pour 100 g", dailyCol: "% AR*", defaultBasis: "Valeurs moyennes pour 100 g" },
  de: { exportBtn: "Exportbedeutung & Verwendung", nutritionBtn: "Nährwerte (pro 100 g)", nutrientCol: "Nährstoff", amountCol: "Pro 100 g", dailyCol: "% RM*", defaultBasis: "Durchschnittswerte je 100 g" },
  it: { exportBtn: "Valore Export & Applicazioni", nutritionBtn: "Valori nutrizionali (100 g)", nutrientCol: "Nutriente", amountCol: "Per 100 g", dailyCol: "% AR*", defaultBasis: "Valori medi per 100 g di prodotto" },
  ru: { exportBtn: "Экспортная ценность и применение", nutritionBtn: "Пищевая ценность (на 100 г)", nutrientCol: "Нутриент", amountCol: "На 100 г", dailyCol: "% СН*", defaultBasis: "Средние значения на 100 г продукта" },
  zh: { exportBtn: "出口价值与用途", nutritionBtn: "营养成分表（每 100 克）", nutrientCol: "营养成分", amountCol: "每 100 克", dailyCol: "参考值 %*", defaultBasis: "每 100 克产品平均营养值" },
};

const packingsHeading: Record<Locale, string> = {
  en: "Available packings",
  ar: "العبوات المتاحة",
  fr: "Conditionnements disponibles",
  de: "Verfügbare Verpackungen",
  it: "Confezioni disponibili",
  ru: "Доступная фасовка",
  zh: "可选包装规格",
};

export function ProductDetails({
  product,
  locale,
}: {
  product: NonNullable<ReturnType<typeof getProductDetails>>;
  locale: Locale;
  contactCopy?: ContactCopy;
}) {
  const { id, title, botanicalName, copy, extraLabels, extraSpecs, cuts, gallery, specRows, exportImportance, nutritionBasis, nutritionNote, nutritionRows, defaultCut } = product;
  const [cutIndex, setCutIndex] = useState(defaultCut);
  const [selectedGalleryIndex, setSelectedGalleryIndex] = useState<number | null>(null);
  const [hasChangedCut, setHasChangedCut] = useState(false);
  const [openInsight, setOpenInsight] = useState<"export" | "nutrition" | null>(null);
  const validNutritionRows = nutritionRows.filter(
    (r) => r.label?.trim() && r.amount?.trim() && !/\bundefined\b|\bnull\b/i.test(r.amount),
  );
  const quoteItems = useQuoteList();
  const cut = cuts[cutIndex];
  const format = cut.label;
  const packingTags = extraSpecs.packagingOptions
    .split(/[·•|\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
  const [selectedPacking, setSelectedPacking] = useState<string>(packingTags[0] ?? "");
  const activePacking = packingTags.includes(selectedPacking) ? selectedPacking : (packingTags[0] ?? "");
  const inQuoteList = quoteItems.some((item) =>
    isSameQuoteItem(item, { productId: id, cutId: cut.id, packing: activePacking || undefined }),
  );

  function chooseCut(index: number) {
    setSelectedGalleryIndex(null);
    if (index === cutIndex) return;
    setHasChangedCut(true);
    setCutIndex(index);
  }

  const galleryItems = [
    ...cuts.map((option, index) => ({
      key: `cut-${option.id}`,
      image: option.image,
      label: option.label,
      position: option.position,
      illustrative: option.illustrative,
      cutIndex: index,
    })),
    ...(gallery ?? []).map((img, index) => ({
      key: `sub-${index}`,
      image: img,
      label: `${title} ${index + 1}`,
      position: undefined,
      illustrative: false,
      cutIndex: undefined as number | undefined,
    })),
  ];

  const activePhoto = selectedGalleryIndex !== null && galleryItems[selectedGalleryIndex]
    ? galleryItems[selectedGalleryIndex]
    : { key: `cut-${cut.id}`, image: cut.image, label: cut.label, position: cut.position, illustrative: cut.illustrative };

  const values = [copy.range, copy.origin, format, copy.packaging, copy.availability];

  return (
    <>
      <section className={styles.overview} aria-labelledby="product-title" data-gallery={galleryItems.length > 1 ? "multiple" : "single"}>
        <figure data-reveal className={styles.gallery} aria-label={copy.gallery}>
          <div className={styles.mainPhoto}>
            <Image
              key={activePhoto.key}
              className={hasChangedCut || selectedGalleryIndex !== null ? styles.cutPhoto : undefined}
              onLoad={(event) => { event.currentTarget.dataset.ready = "true"; }}
              src={activePhoto.image}
              alt={title + " · " + activePhoto.label}
              fill
              loading="eager"
              sizes={galleryItems.length > 1 ? "(max-width: 760px) 92vw, (max-width: 1440px) 38vw, 540px" : "(max-width: 760px) 92vw, 46vw"}
              style={{ objectPosition: activePhoto.position }}
            />
            {activePhoto.illustrative && <span className={styles.photoNote}>{copy.referencePhoto}</span>}
          </div>
          {galleryItems.length > 1 && (
            <ul className={styles.thumbnails}>
              {galleryItems.map((option, index) => {
                const pressed = selectedGalleryIndex !== null ? selectedGalleryIndex === index : option.cutIndex === cutIndex;
                return (
                  <li key={option.key}>
                    <button
                      type="button"
                      aria-label={option.label}
                      aria-pressed={pressed}
                      onClick={() => {
                        if (option.cutIndex !== undefined) {
                          chooseCut(option.cutIndex);
                        } else {
                          setSelectedGalleryIndex(index);
                        }
                      }}
                    >
                      <Image src={option.image} alt="" fill sizes="100px" style={{ objectPosition: option.position }} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </figure>

        <div className={styles.productInfo} data-reveal>
          <p className={styles.eyebrow}>{copy.category}</p>
          <h1 id="product-title" className={styles.title}>{title}</h1>
          {botanicalName && <p className={styles.botanicalName}><i lang="la" dir="ltr">{botanicalName}</i></p>}
          <p className={styles.description}>{copy.description}</p>

          {cuts.length > 1 ? (
            <fieldset className={styles.options}>
              <legend><span aria-hidden="true">01 — </span>{copy.cutLabel}</legend>
              <div className={styles.optionList}>
                {cuts.map((option, index) => (
                  <label className={styles.option} key={option.id}>
                    <input type="radio" name="product-cut" value={option.id} checked={cutIndex === index} onChange={() => chooseCut(index)} />
                    <span className={styles.optionPhoto}>
                      <Image src={option.image} alt="" fill sizes="36px" style={{ objectPosition: option.position }} />
                    </span>
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : (
            <dl className={styles.format}>
              <dt>{copy.specs[2]}</dt>
              <dd>{cut.label}</dd>
            </dl>
          )}

          {packingTags.length > 0 && (
            <fieldset className={styles.options}>
              <legend><span aria-hidden="true">02 — </span>{packingsHeading[locale]}</legend>
              <div className={styles.optionList}>
                {packingTags.map((packing) => (
                  <label className={styles.option} key={packing}>
                    <input
                      type="radio"
                      name="product-packing"
                      value={packing}
                      checked={activePacking === packing}
                      onChange={() => setSelectedPacking(packing)}
                    />
                    <span>{packing}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className={styles.actions}>
            <Link
              href={enquiryPath(locale, "product", id)}
              data-frost-button
              className={styles.enquire}
              onClick={() => addToQuoteList({
                productId: id,
                cutId: cut.id,
                cutLabel: cut.label,
                packing: activePacking || undefined,
              })}
            >
              {copy.enquire}
            </Link>
            <button
              type="button"
              data-frost-button="outline"
              className={styles.quoteToggle}
              aria-pressed={inQuoteList}
              onClick={() => toggleInQuoteList({
                productId: id,
                cutId: cut.id,
                cutLabel: cut.label,
                packing: activePacking || undefined,
              })}
            >
              {inQuoteList ? quoteListLabels[locale].added : quoteListLabels[locale].add}
            </button>
          </div>
        </div>
      </section>

      <section className={styles.specifications} aria-labelledby="specifications-heading">
        <div className={styles.specificationCopy}>
          <p className={styles.eyebrow}>{copy.detailsLabel}</p>
          <h2 id="specifications-heading" data-reveal>{copy.detailsHeading}</h2>
          <div className={styles.specTableWrap} data-reveal>
            <table className={styles.specTable} aria-labelledby="specifications-heading">
              <tbody>
                {[
                  ...(specRows !== undefined
                    ? specRows.map((row) => ({ key: row.id, label: row.label, value: row.value }))
                    : [
                        ...copy.specs.map((label, index) => ({ key: `spec-${index}`, label, value: values[index] })),
                        { key: "packWeight", label: extraLabels.packWeight, value: extraSpecs.packWeight },
                        { key: "packagingType", label: extraLabels.packagingType, value: extraSpecs.packagingType },
                        { key: "packagingOptions", label: extraLabels.packagingOptions, value: extraSpecs.packagingOptions },
                        { key: "availableForms", label: extraLabels.availableForms, value: extraSpecs.availableForms },
                        { key: "qualityStandards", label: extraLabels.qualityStandards, value: extraSpecs.qualityStandards },
                        { key: "storageConditions", label: extraLabels.storageConditions, value: extraSpecs.storageConditions },
                      ]),
                  ...product.attributes.map(({ id: attrId, label, values: attrValues }) => ({
                    key: `attr-${attrId}`,
                    label,
                    value: attrValues.map((value) => value.label).filter(Boolean).join(" · "),
                  })),
                ]
                  .filter((row) => row.label?.trim() && row.value?.trim())
                  .map((row) => (
                    <tr key={row.key}>
                      <th scope="row">{row.label}</th>
                      <td>{row.value}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
        <aside data-reveal className={styles.requirements}>
          <h2>{copy.requirementsHeading.map((line) => <span key={line}>{line}</span>)}</h2>
          <p>{copy.requirements}</p>
        </aside>
      </section>

      {(exportImportance.trim() || validNutritionRows.length > 0) && (() => {
        const insights = insightCopy[locale];
        const hasDailyValue = validNutritionRows.some((r) => r.dailyValue.trim());
        const chevron = (
          <svg className={styles.insightChevron} width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 6l4 4 4-4" />
          </svg>
        );
        return (
          <section className={styles.insightsSection} aria-label={insights.exportBtn}>
            <div className={styles.insightsTriggers}>
              {exportImportance.trim() && (
                <button
                  type="button"
                  className={styles.insightToggle}
                  aria-expanded={openInsight === "export"}
                  onClick={() => setOpenInsight((prev) => (prev === "export" ? null : "export"))}
                >
                  <span>{insights.exportBtn}</span>
                  {chevron}
                </button>
              )}
              {validNutritionRows.length > 0 && (
                <button
                  type="button"
                  className={styles.insightToggle}
                  aria-expanded={openInsight === "nutrition"}
                  onClick={() => setOpenInsight((prev) => (prev === "nutrition" ? null : "nutrition"))}
                >
                  <span>{insights.nutritionBtn}</span>
                  {chevron}
                </button>
              )}
            </div>

            {exportImportance.trim() && (
              <div className={styles.insightCollapse} data-open={openInsight === "export"}>
                <div className={styles.insightCollapseInner}>
                  <div className={styles.insightCard}>
                    <h3>{insights.exportBtn}</h3>
                    <p className={styles.insightProse}>{exportImportance}</p>
                  </div>
                </div>
              </div>
            )}

            {validNutritionRows.length > 0 && (
              <div className={styles.insightCollapse} data-open={openInsight === "nutrition"}>
                <div className={styles.insightCollapseInner}>
                  <div className={styles.insightCard}>
                    <div className={styles.nutritionHead}>
                      <h3>{insights.nutritionBtn}</h3>
                      <span>{nutritionBasis.trim() || insights.defaultBasis}</span>
                    </div>
                    <div className={styles.specTableWrap}>
                      <table className={styles.nutritionTable}>
                        <thead>
                          <tr>
                            <th scope="col">{insights.nutrientCol}</th>
                            <th scope="col">{insights.amountCol}</th>
                            {hasDailyValue && <th scope="col">{insights.dailyCol}</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {validNutritionRows.map((row) => (
                            <tr key={row.id}>
                              <th scope="row">{row.label}</th>
                              <td>{row.amount}</td>
                              {hasDailyValue && <td>{row.dailyValue || "—"}</td>}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {nutritionNote.trim() && <p className={styles.nutritionNote}>{nutritionNote}</p>}
                  </div>
                </div>
              </div>
            )}
          </section>
        );
      })()}
    </>
  );
}
