"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckIcon } from "@/components/ui/ArrowIcon";
import { CountryPicker } from "@/components/ui/CountryPicker";
import { ProductPicker, type ProductOption } from "@/components/ui/ProductPicker";
import type { ContactCopy } from "@/data/contact";
import type { enquiryText } from "@/data/product-details";
import { enquiryKinds, enquiryPath, type EnquiryKind, type Locale } from "@/i18n/config";
import { clearQuoteList, removeFromQuoteList, useQuoteList } from "@/services/quote-list.service";
import { submitQuote } from "@/services/quotes.service";
import styles from "./contact.module.css";

interface SelectedQuoteItem {
  key: string;
  productId: string;
  title: string;
  image: ProductOption["image"];
  cutId?: string;
  cutLabel: string;
  volume: string;
  cuts: { id: string; label: string }[];
}

const multiCopy: Record<Locale, { addAnother: string; missingProduct: string; qtyPlaceholder: string; productsHeading: string; remove: string }> = {
  en: { addAnother: "Add another product…", missingProduct: "Please select at least one product.", qtyPlaceholder: "Qty (e.g. 5 Tons)", productsHeading: "Selected products", remove: "Remove" },
  ar: { addAnother: "أضف منتجاً آخر…", missingProduct: "يرجى اختيار منتج واحد على الأقل.", qtyPlaceholder: "الكمية (مثال: 5 طن)", productsHeading: "المنتجات المختارة", remove: "إزالة" },
  fr: { addAnother: "Ajouter un autre produit…", missingProduct: "Veuillez sélectionner au moins un produit.", qtyPlaceholder: "Qté (ex. 5 t)", productsHeading: "Produits sélectionnés", remove: "Retirer" },
  de: { addAnother: "Weiteres Produkt hinzufügen…", missingProduct: "Bitte wählen Sie mindestens ein Produkt aus.", qtyPlaceholder: "Menge (z. B. 5 t)", productsHeading: "Ausgewählte Produkte", remove: "Entfernen" },
  it: { addAnother: "Aggiungi un altro prodotto…", missingProduct: "Seleziona almeno un prodotto.", qtyPlaceholder: "Qtà (es. 5 t)", productsHeading: "Prodotti selezionati", remove: "Rimuovi" },
  ru: { addAnother: "Добавить ещё продукт…", missingProduct: "Выберите хотя бы один продукт.", qtyPlaceholder: "Кол-во (напр. 5 т)", productsHeading: "Выбранные товары", remove: "Удалить" },
  es: { addAnother: "Añadir otro producto…", missingProduct: "Selecciona al menos un producto.", qtyPlaceholder: "Cant. (ej. 5 t)", productsHeading: "Productos seleccionados", remove: "Quitar" },
};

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

const errorText: Record<Locale, string> = {
  en: "Could not send your request. Please check your details and try again.",
  ar: "تعذّر إرسال الطلب. يرجى التحقق من البيانات والمحاولة مرة أخرى.",
  fr: "Impossible d'envoyer votre demande. Veuillez vérifier vos informations.",
  de: "Ihre Anfrage konnte nicht gesendet werden. Bitte prüfen Sie Ihre Angaben.",
  it: "Impossibile inviare la richiesta. Controlla i dati e riprova.",
  ru: "Не удалось отправить запрос. Проверьте данные и повторите попытку.",
  es: "No se pudo enviar tu solicitud. Revisa tus datos e inténtalo de nuevo.",
};

const confirmationNote: Record<Locale, string> = {
  en: "Our export team has received your request and will reply by email shortly.",
  ar: "استلم فريق التصدير طلبك بنجاح وسيتواصل معك عبر البريد الإلكتروني قريباً.",
  fr: "Notre équipe export a bien reçu votre demande et vous répondra par e-mail sous peu.",
  de: "Unser Exportteam hat Ihre Anfrage erhalten und wird sich in Kürze per E-Mail bei Ihnen melden.",
  it: "Il nostro team export ha ricevuto la tua richiesta e ti risponderà via e-mail a breve.",
  ru: "Наша экспортная команда получила ваш запрос и скоро ответит по электронной почте.",
  es: "Nuestro equipo de exportación ha recibido tu solicitud y responderá por correo en breve.",
};

export function ContactEnquiry({
  locale,
  kind,
  kindLabels,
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
  const [message, setMessage] = useState("");
  const [reference, setReference] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [selectedItems, setSelectedItems] = useState<SelectedQuoteItem[]>([]);
  const quoteList = useQuoteList();
  const title = kindLabels[kind];
  const m = multiCopy[locale];

  useEffect(() => {
    setSelectedItems((prev) => {
      const next = [...prev];
      const ensureItem = (option: ProductOption, cutId?: string, cutLabel?: string) => {
        const key = `${option.id}::${cutId ?? ""}`;
        if (next.some((entry) => entry.key === key)) return;
        const matchedCut = cutId ? option.cuts?.find((c) => c.id === cutId) : option.cuts?.[0];
        next.push({
          key,
          productId: option.id,
          title: option.title,
          image: option.image,
          cutId: matchedCut?.id ?? cutId,
          cutLabel: cutLabel || matchedCut?.label || "",
          volume: "",
          cuts: option.cuts ?? [],
        });
      };

      for (const saved of quoteList) {
        const opt = products.find((p) => p.id === saved.productId);
        if (opt) ensureItem(opt, saved.cutId, saved.cutLabel);
      }

      if (initialProduct) {
        const opt = products.find((p) => p.title === initialProduct || p.id === initialProduct);
        if (opt && !next.some((entry) => entry.productId === opt.id)) {
          ensureItem(opt);
        }
      }

      return next.length === prev.length ? prev : next;
    });
  }, [quoteList, initialProduct, products]);

  function addProductOption(option: ProductOption) {
    setSubmitError("");
    setSelectedItems((prev) => {
      const firstCut = option.cuts?.[0];
      if (prev.some((entry) => entry.productId === option.id && (entry.cutId ?? "") === (firstCut?.id ?? ""))) {
        return prev;
      }
      const key = `${option.id}::${firstCut?.id ?? ""}::${Date.now()}`;
      return [
        ...prev,
        {
          key,
          productId: option.id,
          title: option.title,
          image: option.image,
          cutId: firstCut?.id,
          cutLabel: firstCut?.label ?? "",
          volume: "",
          cuts: option.cuts ?? [],
        },
      ];
    });
  }

  function removeSelectedItem(item: SelectedQuoteItem) {
    setSelectedItems((prev) => prev.filter((entry) => entry.key !== item.key));
    removeFromQuoteList(item.productId, item.cutId);
  }

  async function preview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const formEl = event.currentTarget;
    if (kind === "product" && selectedItems.length === 0) {
      setSubmitError(m.missingProduct);
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    try {
      const form = new FormData(formEl);
      const val = (key: string) => String(form.get(key) ?? "").trim();

      const itemLabels = selectedItems.map((item) => {
        const extras = [item.cutLabel, item.volume.trim()].filter(Boolean).join(" · ");
        return extras ? `${item.title} (${extras})` : item.title;
      });

      let productSummary = itemLabels.join(", ");
      if (productSummary.length > 175) {
        const firstTwo = itemLabels.slice(0, 2).join(", ");
        const rest = itemLabels.length - 2;
        productSummary = rest > 0 ? `${firstTwo.slice(0, 155)} +${rest}` : productSummary.slice(0, 175);
      }

      const rawDetails = val("details");
      const productsBlock = itemLabels.length > 1 || selectedItems.some((i) => i.volume.trim() || i.cutLabel)
        ? `${m.productsHeading}:\n${itemLabels.map((line, i) => `${i + 1}. ${line}`).join("\n")}`
        : "";
      const combinedDetails = [productsBlock, rawDetails].filter(Boolean).join("\n\n").slice(0, 2000);

      const quote = await submitQuote({
        name: val("name"),
        company: val("company"),
        email: val("email"),
        country: val("country"),
        product: productSummary || val("product") || title,
        volume: val("volume"),
        details: combinedDetails,
        enquiryType: kind,
        locale,
      });
      setReference(quote.reference);

      const lines = fields.flatMap(({ key }, index) => {
        if (key === "product") {
          return itemLabels.length ? [copy.labels[index] + ": " + itemLabels.join(" | ")] : [];
        }
        const content = val(key);
        return content ? [copy.labels[index] + ": " + content] : [];
      });
      setMessage(lines.join("\n"));
      formEl.reset();
      setSelectedItems([]);
      clearQuoteList();
      setResetKey((value) => value + 1);
      dialog.current?.showModal();
    } catch (err) {
      setSubmitError(err instanceof Error && err.message ? err.message : errorText[locale]);
    } finally {
      setSubmitting(false);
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
            return <CountryPicker key={`${key}-${resetKey}`} locale={locale} label={label} placeholder={placeholder} />;
          }
          if (key === "product") {
            return (
              <div key={`${key}-${kind}-${resetKey}`} className={styles.wideField}>
                <ProductPicker
                  locale={locale}
                  label={label}
                  placeholder={selectedItems.length > 0 ? m.addAnother : placeholder}
                  products={products}
                  required={kind === "product" && selectedItems.length === 0}
                  onAddProduct={addProductOption}
                />
                {selectedItems.length > 0 && (
                  <ul className={styles.selectedProducts} aria-label={m.productsHeading}>
                    {selectedItems.map((item) => (
                      <li key={item.key} className={styles.selectedProductRow}>
                        <Image src={item.image} alt="" width={36} height={36} className={styles.selectedThumb} />
                        <span className={styles.selectedTitle}>{item.title}</span>
                        {item.cuts.length > 1 ? (
                          <select
                            className={styles.selectedCut}
                            aria-label={item.title}
                            value={item.cutId ?? ""}
                            onChange={(event) => {
                              const nextCut = item.cuts.find((c) => c.id === event.target.value);
                              setSelectedItems((prev) =>
                                prev.map((entry) =>
                                  entry.key === item.key
                                    ? { ...entry, cutId: nextCut?.id, cutLabel: nextCut?.label ?? "" }
                                    : entry,
                                ),
                              );
                            }}
                          >
                            {item.cuts.map((c) => (
                              <option key={c.id} value={c.id}>{c.label}</option>
                            ))}
                          </select>
                        ) : item.cutLabel ? (
                          <span className={styles.selectedCutTag}>{item.cutLabel}</span>
                        ) : null}
                        <input
                          type="text"
                          className={styles.selectedQty}
                          placeholder={m.qtyPlaceholder}
                          value={item.volume}
                          maxLength={60}
                          onChange={(event) => {
                            const value = event.target.value;
                            setSelectedItems((prev) =>
                              prev.map((entry) => (entry.key === item.key ? { ...entry, volume: value } : entry)),
                            );
                          }}
                        />
                        <button
                          type="button"
                          className={styles.removeProductBtn}
                          aria-label={`${m.remove}: ${item.title}`}
                          onClick={() => removeSelectedItem(item)}
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          }
          return (
            <label key={key} className={key === "details" ? styles.wideField : undefined}>
              <span>{label}{required ? " *" : ""}</span>
              {key === "details" ? (
                <textarea name={key} placeholder={kind === "general" ? generalPlaceholder : placeholder} rows={3} maxLength={2000} />
              ) : (
                <input name={key} type={type ?? "text"} autoComplete={autoComplete} required={required} placeholder={placeholder} maxLength={180} />
              )}
            </label>
          );
        })}
        {submitError && (
          <p className={styles.formError} role="alert">
            {submitError}
          </p>
        )}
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
          <p className={styles.copyFeedback}>{confirmationNote[locale]}</p>
          <pre className={styles.summaryBox}>{message}</pre>
          <div className={styles.previewActions}>
            <button type="button" data-frost-button className={styles.primary} onClick={() => dialog.current?.close()}>{dialogLabels.close}</button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
