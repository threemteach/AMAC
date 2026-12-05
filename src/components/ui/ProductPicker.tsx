"use client";

import Image, { type StaticImageData } from "next/image";
import { useId, useMemo, useRef, useState } from "react";
import type { Category, Locale } from "@/i18n/config";
import styles from "@/features/contact/contact.module.css";

export interface ProductOption {
  id: string;
  title: string;
  category: Category;
  categoryLabel: string;
  image: string | StaticImageData;
  cuts?: { id: string; label: string }[];
  packings?: string[];
}

const emptyText: Record<Locale, string> = {
  en: "No products found.",
  ar: "لا توجد منتجات مطابقة.",
  fr: "Aucun produit trouvé.",
  de: "Keine Produkte gefunden.",
  it: "Nessun prodotto trovato.",
  ru: "Продукты не найдены.",
  es: "No se encontraron productos.",
};

export function ProductPicker({
  locale,
  label,
  placeholder,
  products,
  initialProduct,
  required,
  onAddProduct,
}: {
  locale: Locale;
  label: string;
  placeholder: string;
  products: ProductOption[];
  initialProduct?: string;
  required?: boolean;
  onAddProduct?: (item: ProductOption) => void;
}) {
  const initial = !onAddProduct && initialProduct
    ? products.find((p) => p.title === initialProduct || p.id === initialProduct)
    : undefined;
  const [query, setQuery] = useState(initial?.title ?? "");
  const [selected, setSelected] = useState<ProductOption | undefined>(initial);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const listId = inputId + "-options";

  const results = useMemo(() => {
    const q = query.trim().toLocaleLowerCase(locale);
    if (!q || (selected && query === selected.title)) return products;
    return products.filter(
      (item) =>
        item.title.toLocaleLowerCase(locale).includes(q) ||
        item.categoryLabel.toLocaleLowerCase(locale).includes(q) ||
        item.id.toLowerCase().includes(q),
    );
  }, [locale, products, query, selected]);

  const active = open ? results[activeIndex] : undefined;

  function choose(item: ProductOption) {
    if (onAddProduct) {
      onAddProduct(item);
      setSelected(undefined);
      setQuery("");
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    setSelected(item);
    setQuery(item.title);
    setOpen(false);
    setActiveIndex(-1);
  }

  return (
    <div className={styles.countryPicker}>
      <label htmlFor={inputId}><span>{label}{required ? " *" : ""}</span></label>
      <div className={styles.countryControl}>
        <input
          id={inputId}
          ref={input}
          type="search"
          role="combobox"
          autoComplete="off"
          required={required}
          maxLength={120}
          placeholder={placeholder}
          value={query}
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={active ? listId + "-" + active.id : undefined}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onBlur={() => {
            setOpen(false);
            setActiveIndex(-1);
          }}
          onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            const exact = products.find((p) => p.title.toLocaleLowerCase(locale) === value.trim().toLocaleLowerCase(locale));
            setSelected(exact);
            setActiveIndex(-1);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape" && open) {
              event.preventDefault();
              setOpen(false);
              setActiveIndex(-1);
              return;
            }
            if (event.key === "Enter" && open && results.length > 0 && (active || query.trim())) {
              event.preventDefault();
              choose(active ?? selected ?? results[0]);
              return;
            }
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            if (!results.length) return;
            event.preventDefault();
            setOpen(true);
            setActiveIndex((index) =>
              event.key === "ArrowDown" ? (index + 1) % results.length : index <= 0 ? results.length - 1 : index - 1,
            );
          }}
        />
        <span className={styles.countryChevron} aria-hidden="true" />
      </div>
      <input type="hidden" name="product" value={selected?.title ?? query} />
      {open && (
        <div className={styles.countryPopup}>
          <ul id={listId} className={styles.countryOptions} role="listbox" aria-label={label}>
            {results.map((item, index) => (
              <li
                id={listId + "-" + item.id}
                key={item.id}
                role="option"
                aria-selected={active ? activeIndex === index : selected?.id === item.id}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(item)}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                  <Image
                    src={item.image}
                    alt=""
                    width={28}
                    height={28}
                    style={{ width: 28, height: 28, borderRadius: 6, objectFit: "cover", flexShrink: 0 }}
                  />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.title}</span>
                </span>
                <span className={styles.countryCode}>{item.categoryLabel}</span>
              </li>
            ))}
          </ul>
          {results.length === 0 && <p role="status">{emptyText[locale]}</p>}
        </div>
      )}
    </div>
  );
}
