"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { enquiryPath, type Locale } from "@/i18n/config";
import { clearQuoteList, useQuoteList } from "@/services/quote-list.service";
import styles from "./QuoteListBar.module.css";

const barCopy: Record<Locale, { label: (count: number) => string; action: string; clear: string }> = {
  en: {
    label: (n) => `${n} ${n === 1 ? "product" : "products"} in your quote list`,
    action: "Request quote",
    clear: "Clear",
  },
  ar: {
    label: (n) => `${n} ${n === 1 ? "منتج" : "منتجات"} في قائمة التسعير`,
    action: "إرسال طلب السعر",
    clear: "مسح",
  },
  fr: {
    label: (n) => `${n} ${n === 1 ? "produit" : "produits"} dans votre demande`,
    action: "Demander un devis",
    clear: "Vider",
  },
  de: {
    label: (n) => `${n} ${n === 1 ? "Produkt" : "Produkte"} in der Anfrageliste`,
    action: "Angebot anfordern",
    clear: "Leeren",
  },
  it: {
    label: (n) => `${n} ${n === 1 ? "prodotto" : "prodotti"} nella lista preventivo`,
    action: "Richiedi preventivo",
    clear: "Svuota",
  },
  ru: {
    label: (n) => `Выбрано товаров: ${n}`,
    action: "Запросить цену",
    clear: "Очистить",
  },
  es: {
    label: (n) => `${n} ${n === 1 ? "producto" : "productos"} en tu lista`,
    action: "Solicitar cotización",
    clear: "Vaciar",
  },
};

export function QuoteListBar({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const items = useQuoteList();

  if (items.length === 0) return null;
  if (pathname?.startsWith("/admin") || pathname?.includes("/contact")) return null;

  const t = barCopy[locale];

  return (
    <aside className={styles.bar} aria-live="polite" aria-label={t.label(items.length)}>
      <div className={styles.info}>
        <span className={styles.count}>{items.length}</span>
        <span className={styles.text}>{t.label(items.length)}</span>
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.clear} onClick={clearQuoteList}>
          {t.clear}
        </button>
        <Link href={enquiryPath(locale, "product")} data-frost-button className={styles.cta}>
          {t.action}
        </Link>
      </div>
    </aside>
  );
}
