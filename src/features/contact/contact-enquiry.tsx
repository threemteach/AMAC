"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { CheckIcon } from "@/components/ui/ArrowIcon";
import { CountryPicker } from "@/components/ui/CountryPicker";
import { ProductPicker, type ProductOption } from "@/components/ui/ProductPicker";
import type { ContactCopy } from "@/data/contact";
import type { enquiryText } from "@/data/product-details";
import { enquiryKinds, enquiryPath, type EnquiryKind, type Locale } from "@/i18n/config";
import { submitQuote } from "@/services/quotes.service";
import styles from "./contact.module.css";

const fields = [
  { key: "name", autoComplete: "name", required: true },
  { key: "company", autoComplete: "organization" },
  { key: "email", autoComplete: "email", type: "email", required: true },
  { key: "country" },
  { key: "product" },
  { key: "volume" },
  { key: "details" },
];

const savedText: Record<Locale, string> = {
  en: "Quote request saved",
  ar: "تم تسجيل طلب عرض السعر",
  fr: "Demande enregistrée",
  de: "Anfrage gespeichert",
  it: "Richiesta salvata",
  ru: "Запрос сохранён",
  es: "Solicitud guardada",
};

const sendingText: Record<Locale, string> = {
  en: "Sending…",
  ar: "جاري الإرسال…",
  fr: "Envoi…",
  de: "Wird gesendet…",
  it: "Invio…",
  ru: "Отправка…",
  es: "Enviando…",
};

export function ContactEnquiry({
  locale,
  kind,
  kindLabels,
  recipient,
  generalPlaceholder,
  copy,
  products,
  initialProduct,
  dialogLabels,
}: {
  locale: Locale;
  kind: EnquiryKind;
  kindLabels: Record<EnquiryKind, string>;
  recipient?: string;
  generalPlaceholder: string;
  copy: ContactCopy;
  products: ProductOption[];
  initialProduct?: string;
  dialogLabels: (typeof enquiryText)["en"];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const previewText = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState("");
  const [reference, setReference] = useState("");
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const title = kindLabels[kind];
  const emailLink = recipient
    ? "mailto:" + encodeURIComponent(recipient).replace("%40", "@") + "?subject=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(message)
    : undefined;

  async function preview(event: FormEvent<HTMLFormElement>) {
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
        product: val("product") || title,
        volume: val("volume"),
        details: val("details"),
      });
      setReference(quote.reference);

      const lines = fields.flatMap(({ key }, index) => {
        const content = val(key);
        return content ? [copy.labels[index] + ": " + content] : [];
      });
      setMessage(lines.join("\n"));
      setFeedback("");
      dialog.current?.showModal();
    } finally {
      setSubmitting(false);
    }
  }

  async function copyEnquiry() {
    try {
      await navigator.clipboard.writeText(message);
      setFeedback(dialogLabels.copied);
    } catch {
      previewText.current?.focus();
      previewText.current?.select();
      setFeedback(dialogLabels.manual);
    }
  }

  return (
    <section className={styles.enquiry} id="enquiry" aria-labelledby="enquiry-title" data-reveal>
      <h2 id="enquiry-title">{title}</h2>
      <ul className={styles.enquiryTypes}>
        {enquiryKinds.map((option) => (
          <li key={option}>
            <Link href={enquiryPath(locale, option)} aria-current={kind === option ? "true" : undefined}>
              {kindLabels[option]}
            </Link>
          </li>
        ))}
      </ul>
      <form className={styles.form} onSubmit={preview}>
        {fields.map(({ key, autoComplete, type, required }, index) => {
          if (kind === "general" && (key === "product" || key === "volume")) return null;
          const label = copy.labels[index];
          const placeholder = copy.placeholders[index];
          if (key === "country") {
            return <CountryPicker key={key} locale={locale} label={label} placeholder={placeholder} />;
          }
          if (key === "product") {
            return (
              <ProductPicker
                key={key}
                locale={locale}
                label={label}
                placeholder={placeholder}
                products={products}
                initialProduct={initialProduct}
              />
            );
          }
          return (
            <label key={key} className={key === "details" ? styles.wideField : undefined}>
              <span>{label}</span>
              {key === "details" ? (
                <textarea name={key} placeholder={kind === "general" ? generalPlaceholder : placeholder} rows={3} maxLength={2000} />
              ) : (
                <input name={key} type={type ?? "text"} autoComplete={autoComplete} required={required} placeholder={placeholder} maxLength={180} />
              )}
            </label>
          );
        })}
        <button data-frost-button className={styles.primary} type="submit" disabled={submitting}>
          {submitting ? sendingText[locale] : copy.preview}
        </button>
      </form>
      <dialog
        className={styles.preview}
        ref={dialog}
        aria-labelledby="preview-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className={styles.previewCard}>
          <button
            type="button"
            className={styles.closeIconBtn}
            aria-label={dialogLabels.close}
            onClick={() => dialog.current?.close()}
          >
            <span aria-hidden="true">×</span>
          </button>
          <div className={styles.successBadge} aria-hidden="true"><CheckIcon /></div>
          <h2 id="preview-title">{savedText[locale]}</h2>
          {reference && <span className={styles.refBadge} dir="ltr">{reference}</span>}
          <pre className={styles.summaryBox}>{message}</pre>
          <div className={styles.previewActions}>
            {emailLink && <a data-frost-button className={styles.primary} href={emailLink}>{copy.email}</a>}
            <button type="button" data-frost-button="outline" className={styles.close} onClick={copyEnquiry}>{dialogLabels.copy}</button>
            <button type="button" data-frost-button="outline" className={styles.close} onClick={() => dialog.current?.close()}>{dialogLabels.close}</button>
          </div>
          {feedback && <p className={styles.copyFeedback} role="status">{feedback}</p>}
        </div>
      </dialog>
    </section>
  );
}
