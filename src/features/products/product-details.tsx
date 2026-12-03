"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckIcon } from "@/components/ui/ArrowIcon";
import { CountryPicker } from "@/components/ui/CountryPicker";
import type { ContactCopy } from "@/data/contact";
import type { getProductDetails } from "@/data/product-details";
import type { Locale } from "@/i18n/config";
import { submitQuote } from "@/services/quotes.service";
import contactStyles from "@/features/contact/contact.module.css";
import styles from "./product-details.module.css";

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
  es: { exportBtn: "Valor de Exportación y Usos", nutritionBtn: "Valores nutricionales (100 g)", nutrientCol: "Nutriente", amountCol: "Por 100 g", dailyCol: "% IR*", defaultBasis: "Valores medios por 100 g" },
};

const packingsHeading: Record<Locale, string> = {
  en: "Available packings",
  ar: "العبوات المتاحة",
  fr: "Conditionnements disponibles",
  de: "Verfügbare Verpackungen",
  it: "Confezioni disponibili",
  ru: "Доступная фасовка",
  es: "Envases disponibles",
};

const submitLabels: Record<Locale, [submit: string, sending: string, sent: string, another: string]> = {
  en: ["Send quote request", "Sending…", "Quote request received", "Send another request"],
  ar: ["إرسال طلب عرض السعر", "جاري الإرسال…", "تم استلام طلب عرض السعر", "إرسال طلب آخر"],
  fr: ["Envoyer la demande", "Envoi…", "Demande reçue", "Envoyer une autre demande"],
  de: ["Anfrage senden", "Wird gesendet…", "Anfrage erhalten", "Weitere Anfrage senden"],
  it: ["Invia richiesta", "Invio…", "Richiesta ricevuta", "Invia un'altra richiesta"],
  ru: ["Отправить запрос", "Отправка…", "Запрос получен", "Отправить ещё"],
  es: ["Enviar solicitud", "Enviando…", "Solicitud recibida", "Enviar otra solicitud"],
};

export function ProductDetails({
  product,
  locale,
  contactCopy,
}: {
  product: NonNullable<ReturnType<typeof getProductDetails>>;
  locale: Locale;
  contactCopy: ContactCopy;
}) {
  const { id, title, botanicalName, copy, extraLabels, extraSpecs, cuts, gallery, specRows, exportImportance, nutritionBasis, nutritionNote, nutritionRows, defaultCut, enquiry } = product;
  const savedProductKey = "amac:saved-" + id;
  const [cutIndex, setCutIndex] = useState(defaultCut);
  const [selectedGalleryIndex, setSelectedGalleryIndex] = useState<number | null>(null);
  const [hasChangedCut, setHasChangedCut] = useState(false);
  const [savedSelection, setSavedSelection] = useState<string | null>(null);
  const [openInsight, setOpenInsight] = useState<"export" | "nutrition" | null>(null);
  const [submittedRef, setSubmittedRef] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const enquiryDialog = useRef<HTMLDialogElement>(null);
  const cut = cuts[cutIndex];
  const selection = cut.id;
  const saved = savedSelection === selection;
  const format = cut.label;
  const packingTags = extraSpecs.packagingOptions
    .split(/[·•|\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
  const [submitLabel, sendingLabel, sentLabel, anotherLabel] = submitLabels[locale];

  useEffect(() => {
    try {
      const record = window.localStorage.getItem(savedProductKey);
      if (!record) return;
      const [savedCut] = record.split(":");
      const index = cuts.findIndex((option) => option.id === savedCut);
      if (index === -1) return;

      setCutIndex(index);
      setSavedSelection(savedCut);
    } catch {
      // The selectors and save button also work for this visit with storage disabled.
    }
  }, [cuts, savedProductKey]);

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

  function toggleSavedSelection() {
    const next = saved ? null : selection;
    setSavedSelection(next);
    try {
      if (next) window.localStorage.setItem(savedProductKey, next);
      else window.localStorage.removeItem(savedProductKey);
    } catch {
      // The current visit still retains the user's selection.
    }
  }

  function openEnquiry() {
    setSubmittedRef("");
    enquiryDialog.current?.showModal();
  }

  async function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const form = new FormData(event.currentTarget);
      const val = (key: string) => String(form.get(key) ?? "").trim();
      const quote = await submitQuote({
        name: val("name"),
        company: val("company"),
        email: val("email"),
        country: val("country"),
        product: `${title} (${format})`,
        volume: val("volume"),
        details: val("details"),
      });
      setSubmittedRef(quote.reference);
    } finally {
      setSubmitting(false);
    }
  }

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
            <div className={styles.options}>
              <p className={styles.optionsHeading}><span aria-hidden="true">02 — </span>{packingsHeading[locale]}</p>
              <ul className={styles.packingList} aria-label={packingsHeading[locale]}>
                {packingTags.map((packing) => (
                  <li className={styles.packingTag} key={packing}>
                    <span>{packing}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={styles.actions}>
            <button type="button" data-frost-button className={styles.enquire} onClick={openEnquiry}>{copy.enquire}</button>
            <button type="button" data-frost-button="outline" className={styles.save} aria-pressed={saved} onClick={toggleSavedSelection}>
              {saved ? copy.saved : copy.save}
            </button>
          </div>
        </div>
      </section>

      <dialog
        className={styles.enquiryDialog}
        ref={enquiryDialog}
        aria-labelledby="enquiry-heading"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className={styles.dialogHeader}>
          <h2 id="enquiry-heading">{copy.enquire} — {title}</h2>
          <button
            type="button"
            className={styles.dialogClose}
            aria-label={enquiry.close}
            onClick={() => enquiryDialog.current?.close()}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        {submittedRef ? (
          <div className={styles.dialogSuccess}>
            <div className={styles.successBadge} aria-hidden="true"><CheckIcon /></div>
            <p className={styles.dialogSuccessTitle}>{sentLabel}</p>
            <span className={styles.refBadge} dir="ltr">{submittedRef}</span>
            <p className={styles.dialogProductTag}>{title} · {format}</p>
            <div className={styles.dialogActions}>
              <button data-frost-button className={contactStyles.primary} type="button" onClick={() => setSubmittedRef("")}>{anotherLabel}</button>
              <button data-frost-button="outline" className={contactStyles.close} type="button" onClick={() => enquiryDialog.current?.close()}>{enquiry.close}</button>
            </div>
          </div>
        ) : (
          <form onSubmit={submitEnquiry} className={contactStyles.form}>
            <p className={`${contactStyles.wideField} ${styles.dialogProductTag}`}>{title} · {format}</p>
            <label>
              <span>{contactCopy.labels[0]} *</span>
              <input name="name" type="text" required autoComplete="name" placeholder={contactCopy.placeholders[0]} maxLength={180} />
            </label>
            <label>
              <span>{contactCopy.labels[1]}</span>
              <input name="company" type="text" autoComplete="organization" placeholder={contactCopy.placeholders[1]} maxLength={180} />
            </label>
            <label>
              <span>{contactCopy.labels[2]} *</span>
              <input name="email" type="email" required autoComplete="email" placeholder={contactCopy.placeholders[2]} maxLength={180} />
            </label>
            <CountryPicker locale={locale} label={contactCopy.labels[3]} placeholder={contactCopy.placeholders[3]} />
            <label className={contactStyles.wideField}>
              <span>{contactCopy.labels[5]}</span>
              <input name="volume" type="text" placeholder={contactCopy.placeholders[5]} maxLength={180} />
            </label>
            <label className={contactStyles.wideField}>
              <span>{contactCopy.labels[6]}</span>
              <textarea name="details" rows={3} placeholder={contactCopy.placeholders[6]} maxLength={2000} />
            </label>
            <button data-frost-button className={contactStyles.primary} type="submit" disabled={submitting}>
              {submitting ? sendingLabel : submitLabel}
            </button>
          </form>
        )}
      </dialog>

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

      {(exportImportance.trim() || nutritionRows.length > 0) && (() => {
        const insights = insightCopy[locale];
        const hasDailyValue = nutritionRows.some((r) => r.dailyValue.trim());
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
              {nutritionRows.length > 0 && (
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

            {nutritionRows.length > 0 && (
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
                          {nutritionRows.map((row) => (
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
