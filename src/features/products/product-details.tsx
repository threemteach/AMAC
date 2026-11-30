"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CountryPicker } from "@/components/ui/CountryPicker";
import type { ContactCopy } from "@/data/contact";
import type { getProductDetails } from "@/data/product-details";
import type { Locale } from "@/i18n/config";
import { submitQuote } from "@/services/quotes.service";
import contactStyles from "@/features/contact/contact.module.css";
import styles from "./product-details.module.css";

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
  const { id, title, botanicalName, copy, extraLabels, extraSpecs, cuts, gallery, sizes, defaultCut, defaultSize, enquiry } = product;
  const savedProductKey = "amac:saved-" + id;
  const [cutIndex, setCutIndex] = useState(defaultCut);
  const [selectedGalleryIndex, setSelectedGalleryIndex] = useState<number | null>(null);
  const [hasChangedCut, setHasChangedCut] = useState(false);
  const [size, setSize] = useState<number | undefined>(defaultSize);
  const [savedSelection, setSavedSelection] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const enquiryDialog = useRef<HTMLDialogElement>(null);
  const cut = cuts[cutIndex];
  const selection = cut.id + ":" + (size ?? "");
  const saved = savedSelection === selection;
  const formatSize = (value: number) => value + " " + copy.unit;
  const format = size === undefined ? cut.label : cut.label + " · " + formatSize(size);
  const [submitLabel, sendingLabel, sentLabel, anotherLabel] = submitLabels[locale];

  useEffect(() => {
    try {
      const record = window.localStorage.getItem(savedProductKey);
      if (!record) return;
      const [savedCut, savedSize] = record.split(":");
      const index = cuts.findIndex((option) => option.id === savedCut);
      const matchedSize = sizes.find((option) => String(option) === savedSize);
      if (index === -1 || (sizes.length > 0 && matchedSize === undefined)) return;

      setCutIndex(index);
      setSize(matchedSize);
      setSavedSelection(record);
    } catch {
      // The selectors and save button also work for this visit with storage disabled.
    }
  }, [cuts, savedProductKey, sizes]);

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

          {sizes.length > 0 && (
            <fieldset className={styles.options}>
              <legend><span aria-hidden="true">02 — </span>{copy.sizeLabel}</legend>
              <div className={styles.optionList}>
                {sizes.map((option) => (
                  <label className={styles.option} key={option}>
                    <input type="radio" name="product-size" value={option} checked={size === option} onChange={() => setSize(option)} />
                    <span>{formatSize(option)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className={styles.actions}>
            <button type="button" className={styles.enquire} onClick={openEnquiry}>{copy.enquire}</button>
            <button type="button" className={styles.save} aria-pressed={saved} onClick={toggleSavedSelection}>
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
            <div className={styles.successBadge} aria-hidden="true">✓</div>
            <p className={styles.dialogSuccessTitle}>{sentLabel}</p>
            <span className={styles.refBadge} dir="ltr">{submittedRef}</span>
            <p className={styles.dialogProductTag}>{title} · {format}</p>
            <div className={styles.dialogActions}>
              <button className={contactStyles.primary} type="button" onClick={() => setSubmittedRef("")}>{anotherLabel}</button>
              <button className={contactStyles.close} type="button" onClick={() => enquiryDialog.current?.close()}>{enquiry.close}</button>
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
            <button className={contactStyles.primary} type="submit" disabled={submitting}>
              {submitting ? sendingLabel : submitLabel}
            </button>
          </form>
        )}
      </dialog>

      <section className={styles.specifications} aria-labelledby="specifications-heading">
        <div className={styles.specificationCopy}>
          <p className={styles.eyebrow}>{copy.detailsLabel}</p>
          <h2 id="specifications-heading" data-reveal>{copy.detailsHeading}</h2>
          <table data-reveal className={styles.specTable} aria-labelledby="specifications-heading">
            <tbody>
              {copy.specs.map((label, index) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{values[index]}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">{extraLabels.packWeight}</th>
                <td>{extraSpecs.packWeight}</td>
              </tr>
              <tr>
                <th scope="row">{extraLabels.packagingType}</th>
                <td>{extraSpecs.packagingType}</td>
              </tr>
              <tr>
                <th scope="row">{extraLabels.packagingOptions}</th>
                <td>{extraSpecs.packagingOptions}</td>
              </tr>
              <tr>
                <th scope="row">{extraLabels.availableForms}</th>
                <td>{extraSpecs.availableForms}</td>
              </tr>
              <tr>
                <th scope="row">{extraLabels.qualityStandards}</th>
                <td>{extraSpecs.qualityStandards}</td>
              </tr>
              <tr>
                <th scope="row">{extraLabels.storageConditions}</th>
                <td>{extraSpecs.storageConditions}</td>
              </tr>
              {product.attributes.map(({ id, label, values }) => (
                <tr key={id}><th scope="row">{label}</th><td>{values.map((value) => value.label).join(" · ")}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <aside data-reveal className={styles.requirements}>
          <h2>{copy.requirementsHeading.map((line) => <span key={line}>{line}</span>)}</h2>
          <p>{copy.requirements}</p>
        </aside>
      </section>
    </>
  );
}
