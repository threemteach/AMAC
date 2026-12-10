"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import { isArticleBlockComplete, normalizeArticleBlock, type ArticleBlock, type CmsArticle, type CmsProduct, type LocalizedText } from "@/types/cms";
import { languageNames, type Locale } from "@/i18n/config";
import { adminUiCopy, type AdminUiLang } from "./admin-i18n";
import { SearchIcon } from "./admin-icons";
import { CheckField, Field, ImageField, LocalizedField, SelectField, TranslateIconButton } from "./admin-fields";
import { ConfirmModal } from "./ConfirmModal";
import styles from "./admin.module.css";

type EntryPatch<T> = Partial<T> | ((entry: T) => Partial<T>);
type EntryProps<T> = {
  entries: T[];
  locale: Locale;
  uiLang: AdminUiLang;
  onAdd: (entry: T) => void;
  onChange: (slug: string, patch: EntryPatch<T>) => void;
  onRemove: (slug: string) => void;
  onMove?: (slug: string, direction: -1 | 1) => void;
  onLocaleChange?: (locale: Locale) => void;
  onBusy: (value: number) => void;
};

function normalizeSlugInput(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 75)
    .replace(/^-+|-+$/g, "");
}

function SlugField({
  slug,
  existingSlugs,
  prefix,
  uiLang,
  onCommit,
}: {
  slug: string;
  existingSlugs: string[];
  prefix: string;
  uiLang: AdminUiLang;
  onCommit: (nextSlug: string) => void;
}) {
  const [draft, setDraft] = useState(slug);
  useEffect(() => {
    setDraft(slug);
  }, [slug]);

  const normalized = normalizeSlugInput(draft);
  const unchanged = normalized === slug;
  const duplicate = Boolean(normalized && !unchanged && existingSlugs.includes(normalized));
  const invalid = !normalized || duplicate;

  function commit() {
    if (invalid || unchanged) {
      setDraft(slug);
      return;
    }
    onCommit(normalized);
  }

  return (
    <label className={styles.field}>
      <span className={styles.fieldLabelRow}>
        <span>{uiLang === "en" ? "URL Slug (Link)" : "رابط الصفحة (Slug)"}</span>
        {!unchanged && !invalid && (
          <button type="button" className={styles.textButton} onClick={commit}>
            {uiLang === "en" ? "Apply" : "تطبيق"}
          </button>
        )}
      </span>
      <input
        type="text"
        dir="ltr"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit();
          }
        }}
      />
      <small className={duplicate ? styles.error : undefined}>
        {duplicate
          ? (uiLang === "en" ? "This slug is already used by another item." : "هذا الرابط مستخدم بالفعل في سجل آخر.")
          : `${prefix}/${normalized || slug}`}
      </small>
    </label>
  );
}

function EntryManager({
  entries,
  locale,
  uiLang,
  categories,
  emptyText,
  onAdd,
  onSelect,
  onDelete,
  onMove,
  urlPrefix,
}: {
  entries: (CmsProduct | CmsArticle)[];
  locale: Locale;
  uiLang: AdminUiLang;
  categories: { id: string; label: string }[];
  emptyText: string;
  onAdd: (slug: string, titleEn: string) => void;
  onSelect: (slug: string) => void;
  onDelete: (slug: string) => void;
  onMove?: (slug: string, direction: -1 | 1) => void;
  urlPrefix: string;
}) {
  const t = adminUiCopy[uiLang].records;
  const [rawName, setRawName] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const baseSlug = normalizeSlugInput(rawName).slice(0, 70).replace(/-+$/g, "");
  const generatedSlug = (() => {
    if (!baseSlug) return "";
    const used = new Set(entries.map((entry) => entry.slug));
    if (!used.has(baseSlug)) return baseSlug;
    let n = 2;
    while (used.has(`${baseSlug}-${n}`)) n += 1;
    return `${baseSlug}-${n}`;
  })();
  const valid = generatedSlug.length > 0;
  const query = search.trim().toLocaleLowerCase(locale);
  const matches = entries.filter((entry) => {
    const matchesCategory = categoryFilter === "all" || entry.category === categoryFilter;
    const matchesQuery =
      !query ||
      [entry.slug, ...Object.values(entry.title)].some((value) => value.toLocaleLowerCase(locale).includes(query));
    return matchesCategory && matchesQuery;
  });

  return (
    <div className={styles.sections}>
      <section className={styles.panel}>
        <div className={styles.quotesToolbar}>
          <div className={styles.filterPills}>
            <button
              type="button"
              className={styles.outline}
              aria-pressed={categoryFilter === "all"}
              onClick={() => setCategoryFilter("all")}
            >
              {t.all} ({entries.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={styles.outline}
                aria-pressed={categoryFilter === cat.id}
                onClick={() => setCategoryFilter(cat.id)}
              >
                {cat.label} ({entries.filter((e) => e.category === cat.id).length})
              </button>
            ))}
          </div>
          <div className={styles.quotesToolbarEnd}>
            <div className={styles.searchWrap}>
              <SearchIcon />
              <input
                type="search"
                className={styles.searchBox}
                placeholder={t.search}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <button type="button" className={styles.primary} onClick={() => setShowCreate((v) => !v)}>
              + {t.add}
            </button>
          </div>
        </div>

        {showCreate && (
          <form
            className={styles.createBanner}
            onSubmit={(event) => {
              event.preventDefault();
              if (!valid) return;
              onAdd(generatedSlug, rawName.trim());
              setRawName("");
              setShowCreate(false);
            }}
          >
            <Field
              label={t.newSlug}
              dir="ltr"
              value={rawName}
              onChange={setRawName}
              hint={generatedSlug ? `${urlPrefix}/${generatedSlug}` : t.slugHint}
            />
            <div className={styles.fieldActions}>
              <button className={styles.primary} type="submit" disabled={!valid}>{t.add}</button>
              <button className={styles.outline} type="button" onClick={() => setShowCreate(false)}>
                {uiLang === "en" ? "Cancel" : "إلغاء"}
              </button>
            </div>
          </form>
        )}

        {matches.length === 0 ? (
          <p className={styles.empty}>{entries.length === 0 ? emptyText : t.noMatch}</p>
        ) : (
          <div className={styles.entryCardsGrid}>
            {matches.map((entry) => {
              const catLabel = categories.find((c) => c.id === entry.category)?.label ?? entry.category;
              const title = entry.title[locale] || entry.title.en || entry.slug;
              return (
                <article key={entry.slug} className={styles.entryCard}>
                  <div className={styles.entryCardMedia} onClick={() => onSelect(entry.slug)}>
                    {entry.image ? (
                      <img src={entry.image} alt={title} />
                    ) : (
                      <span className={styles.entryCardPlaceholder}>{title}</span>
                    )}
                    <span className={styles.entryStatusBadge} data-published={entry.published}>
                      {entry.published ? t.published : t.draft}
                    </span>
                  </div>
                  <div className={styles.entryCardBody}>
                    <span className={styles.entryCategory}>{catLabel}</span>
                    <h3 dir="auto" onClick={() => onSelect(entry.slug)}>{title}</h3>
                    <code dir="ltr">
                      {"category" in entry && urlPrefix === "/products"
                        ? `${urlPrefix}/${entry.category}/${entry.slug}`
                        : `${urlPrefix}/${entry.slug}`}
                    </code>
                  </div>
                  <div className={styles.entryCardActions}>
                    {onMove && (
                      <>
                        <button
                          type="button"
                          className={styles.outline}
                          disabled={entries[0]?.slug === entry.slug}
                          onClick={() => onMove(entry.slug, -1)}
                          aria-label={uiLang === "en" ? `Move ${title} earlier` : `تقديم ${title}`}
                          title={uiLang === "en" ? "Move earlier" : "تقديم"}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className={styles.outline}
                          disabled={entries[entries.length - 1]?.slug === entry.slug}
                          onClick={() => onMove(entry.slug, 1)}
                          aria-label={uiLang === "en" ? `Move ${title} later` : `تأخير ${title}`}
                          title={uiLang === "en" ? "Move later" : "تأخير"}
                        >
                          ↓
                        </button>
                      </>
                    )}
                    <button type="button" className={styles.outline} onClick={() => onSelect(entry.slug)}>
                      {uiLang === "en" ? "Edit" : "تعديل"}
                    </button>
                    <button
                      type="button"
                      className={styles.danger}
                      onClick={() => onDelete(entry.slug)}
                    >
                      {uiLang === "en" ? "Delete" : "حذف"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

const paletteLabels = ["الخلفية", "الإطار", "النص", "خلفية الزر", "نص الزر"];
const newPalette: CmsProduct["palette"] = ["#e6edde", "#9dae9b", "#203b31", "#244b3d", "#ffffff"];
const palettePresets: { id: string; ar: string; en: string; palette: CmsProduct["palette"] }[] = [
  { id: "sage", ar: "أخضر AMAC (الافتراضي)", en: "AMAC Sage (Default)", palette: ["#e6edde", "#9dae9b", "#203b31", "#244b3d", "#ffffff"] },
  { id: "berry", ar: "وردي", en: "Pink", palette: ["#f9ecee", "#dfbcc2", "#4a1c24", "#7b2635", "#ffffff"] },
  { id: "mango", ar: "ذهبي المانجو", en: "Golden Mango", palette: ["#fbf4e4", "#e1cca3", "#4a3610", "#8a5a10", "#ffffff"] },
  { id: "emerald", ar: "أخضر زمردي", en: "Deep Emerald", palette: ["#e3efe7", "#9bbfa9", "#17372a", "#17372a", "#ffffff"] },
  { id: "ivory", ar: "كريمي كلاسيك", en: "Warm Ivory", palette: ["#f6f4ee", "#d2cfc3", "#2b362f", "#2f4f3f", "#ffffff"] },
];
function newProduct(slug: string, titleEn = ""): CmsProduct {
  return {
    slug, published: false, featured: false, category: "vegetables", title: titleEn ? { en: titleEn } : {}, description: {}, featuredDescription: {}, image: "", featuredImage: "",
    palette: [...newPalette], sizes: [], cuts: [{ id: "standard", label: { en: "Standard" }, image: "", illustrative: false }],
    botanicalName: "", origin: {}, packaging: {}, availability: {},
    specRows: [
      { id: "origin", label: { en: "Origin" }, value: {} },
      { id: "availability", label: { en: "Availability" }, value: {} },
      { id: "pack-weight", label: { en: "Pack Weight" }, value: {} },
      { id: "quality", label: { en: "Quality Standards" }, value: {} },
      { id: "storage", label: { en: "Storage Conditions" }, value: {} },
    ],
    attributes: [], seoTitle: {}, seoDescription: {},
  };
}

function CutsSection({ product, locale, uiLang, change, onBusy }: {
  product: CmsProduct; locale: Locale; uiLang: AdminUiLang;
  change: (patch: EntryPatch<CmsProduct>) => void; onBusy: (value: number) => void;
}) {
  return (
    <fieldset className={styles.group}>
      <legend>{uiLang === "en" ? "3 · Cuts & Forms (01 on Product Page)" : "٣ · الأشكال والتقطيعات المتاحة (قسم 01 أعلى الصفحة)"}</legend>
      <small>
        {uiLang === "en"
          ? "Visitors can switch between these cuts on the product page, and each cut can have its own photo."
          : "تظهر كأزرار اختيار تحت عنوان 01 في صفحة المنتج، وتتغير الصورة تلقائياً حسب التقطيع المختار."}
      </small>
      {product.cuts.map((cut, index) => (
        <div className={styles.subCard} key={cut.id}>
          <LocalizedField label={uiLang === "en" ? `Cut Name ${index + 1}` : `اسم التقطيع ${index + 1}`} locale={locale} value={cut.label} maxLength={80}
            onChange={(label) => change({ cuts: product.cuts.map((item, i) => i === index ? { ...item, label } : item) })} />
          <ImageField label={uiLang === "en" ? `Cut Photo ${index + 1}` : `صورة التقطيع ${index + 1}`} value={cut.image} preset="product" optional onBusy={onBusy}
            onChange={(image) => change((current) => ({
              cuts: current.cuts.map((item) => item.id === cut.id ? { ...item, image } : item),
            }))} />
          <CheckField label={uiLang === "en" ? "Illustrative photo badge" : "إظهار شارة (صورة توضيحية)"} value={cut.illustrative}
            onChange={(illustrative) => change({ cuts: product.cuts.map((item, i) => i === index ? { ...item, illustrative } : item) })} />
          <button type="button" className={styles.textButton} disabled={product.cuts.length === 1}
            onClick={() => change({ cuts: product.cuts.filter((_, i) => i !== index) })}>
            {uiLang === "en" ? "Delete Cut" : "حذف التقطيع"}
          </button>
        </div>
      ))}
      <button className={styles.outline} type="button" onClick={() => change({
        cuts: [...product.cuts, { id: "cut-" + crypto.randomUUID().slice(0, 8), label: {}, image: "", illustrative: false }],
      })}>
        {uiLang === "en" ? "+ Add Cut / Form" : "+ إضافة نوع تقطيع"}
      </button>
    </fieldset>
  );
}

function buildInitialSpecRows(product: CmsProduct): NonNullable<CmsProduct["specRows"]> {
  if (product.specRows) return product.specRows;
  return [
    { id: "origin", label: { en: "Origin", ar: "بلد المنشأ" }, value: product.origin ?? {} },
    { id: "availability", label: { en: "Availability", ar: "الموسم / التوفر" }, value: product.availability ?? {} },
    { id: "pack-weight", label: { en: "Pack Weight", ar: "التعبئة بالوزن" }, value: product.packWeight ?? {} },
    { id: "packaging-type", label: { en: "Packaging Type", ar: "نوع التعبئة" }, value: product.packagingType ?? {} },
    { id: "packaging", label: { en: "Packaging Summary", ar: "ملخص التعبئة" }, value: product.packaging ?? {} },
    { id: "quality", label: { en: "Quality Standards", ar: "معايير الجودة" }, value: product.qualityStandards ?? {} },
    { id: "storage", label: { en: "Storage Conditions", ar: "شروط التخزين" }, value: product.storageConditions ?? {} },
  ];
}

function SpecificationRows({ product, locale, uiLang, change }: {
  product: CmsProduct; locale: Locale; uiLang: AdminUiLang; change: (patch: Partial<CmsProduct>) => void;
}) {
  const rows = buildInitialSpecRows(product);
  const extraRows = product.attributes;
  function editSpecRow(index: number, patch: Partial<NonNullable<CmsProduct["specRows"]>[number]>) {
    change({ specRows: rows.map((item, i) => (i === index ? { ...item, ...patch } : item)) });
  }
  function moveSpecRow(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    change({ specRows: next });
  }
  function editExtraRow(index: number, patch: Partial<CmsProduct["attributes"][number]>) {
    change({ attributes: extraRows.map((item, i) => i === index ? { ...item, ...patch } : item) });
  }
  return (
    <fieldset className={styles.group}>
      <legend>{uiLang === "en" ? "5 · Specifications Table (Bottom of Product Page)" : "٥ · جدول المواصفات والتفاصيل (أسفل صفحة المنتج)"}</legend>
      <small>
        {uiLang === "en"
          ? "Every row title and value below is fully editable. Empty rows are hidden automatically on the website."
          : "يمكنك تعديل عنوان كل صف وقيمته أو حذفه أو إضافة صفوف جديدة — والصفوف الفارغة لا تظهر في الموقع."}
      </small>
      {rows.map((row, index) => (
        <div className={styles.subCard} key={row.id || index}>
          <div className={styles.grid}>
            <LocalizedField
              label={uiLang === "en" ? `Row Title ${index + 1}` : `عنوان الصف ${index + 1}`}
              locale={locale}
              value={row.label}
              maxLength={120}
              onChange={(label) => editSpecRow(index, { label })}
            />
            <LocalizedField
              label={uiLang === "en" ? `Row Value ${index + 1}` : `قيمة الصف ${index + 1}`}
              locale={locale}
              value={row.value}
              maxLength={240}
              onChange={(value) => editSpecRow(index, { value })}
            />
          </div>
          <div className={styles.fieldActions}>
            <button
              type="button"
              className={styles.outline}
              disabled={index === 0}
              onClick={() => moveSpecRow(index, -1)}
              aria-label={uiLang === "en" ? `Move row ${index + 1} up` : `نقل الصف ${index + 1} لأعلى`}
            >
              {uiLang === "en" ? "↑ Move Up" : "↑ لأعلى"}
            </button>
            <button
              type="button"
              className={styles.outline}
              disabled={index === rows.length - 1}
              onClick={() => moveSpecRow(index, 1)}
              aria-label={uiLang === "en" ? `Move row ${index + 1} down` : `نقل الصف ${index + 1} لأسفل`}
            >
              {uiLang === "en" ? "↓ Move Down" : "↓ لأسفل"}
            </button>
            <button
              type="button"
              className={styles.textButton}
              onClick={() => change({ specRows: rows.filter((_, i) => i !== index) })}
            >
              {uiLang === "en" ? "Delete Row" : "حذف الصف"}
            </button>
          </div>
        </div>
      ))}
      {extraRows.map((row, index) => (
        <div className={styles.subCard} key={row.id || `extra-${index}`}>
          <LocalizedField
            label={uiLang === "en" ? `Extra Row Title ${index + 1}` : `عنوان بند إضافي ${index + 1}`}
            locale={locale}
            value={row.label}
            maxLength={120}
            onChange={(label) => editExtraRow(index, { label, id: row.id || "spec-" + crypto.randomUUID().slice(0, 8) })}
          />
          {row.values.map((item, position) => (
            <div className={styles.grid} key={item.id || position}>
              <LocalizedField
                label={uiLang === "en" ? (row.values.length > 1 ? `Value ${position + 1}` : "Value") : (row.values.length > 1 ? `القيمة ${position + 1}` : "قيمة البند")}
                locale={locale}
                value={item.label}
                maxLength={240}
                onChange={(label) => editExtraRow(index, {
                  values: row.values.map((value, i) => i === position
                    ? { ...value, label, id: value.id || "val-" + crypto.randomUUID().slice(0, 8) }
                    : value),
                })}
              />
              {row.values.length > 1 && (
                <button
                  type="button"
                  className={styles.textButton}
                  onClick={() => editExtraRow(index, { values: row.values.filter((_, i) => i !== position) })}
                >
                  {uiLang === "en" ? "Remove value" : "حذف القيمة"}
                </button>
              )}
            </div>
          ))}
          <div className={styles.fieldActions}>
            <button
              type="button"
              className={styles.textButton}
              onClick={() => change({ attributes: extraRows.filter((_, i) => i !== index) })}
            >
              {uiLang === "en" ? "Delete Row" : "حذف الصف"}
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        className={styles.outline}
        onClick={() => change({
          specRows: [
            ...rows,
            { id: "spec-" + crypto.randomUUID().slice(0, 8), label: {}, value: {} },
          ],
        })}
      >
        {uiLang === "en" ? "+ Add Specification Row" : "+ إضافة صف جديد للجدول"}
      </button>
    </fieldset>
  );
}

type ProductSectionTab = "basic" | "media" | "specs" | "nutrition";

function collectProductFields(product: CmsProduct): Array<{ key: string; field: LocalizedText }> {
  const specRows = buildInitialSpecRows(product);
  return [
    { key: "title", field: product.title },
    { key: "description", field: product.description },
    ...(product.featured ? [{ key: "featuredDescription", field: product.featuredDescription }] : []),
    { key: "packagingOptions", field: product.packagingOptions ?? {} },
    { key: "exportImportance", field: product.exportImportance ?? {} },
    { key: "nutritionBasis", field: product.nutritionBasis ?? {} },
    { key: "nutritionNote", field: product.nutritionNote ?? {} },
    { key: "seoTitle", field: product.seoTitle },
    { key: "seoDescription", field: product.seoDescription },
    ...product.cuts.map((c, i) => ({ key: `cut:${c.id || i}:label`, field: c.label })),
    ...specRows.flatMap((r, i) => [
      { key: `spec:${r.id || i}:label`, field: r.label },
      { key: `spec:${r.id || i}:value`, field: r.value },
    ]),
    ...(product.nutritionRows ?? []).flatMap((r, i) => [
      { key: `nut:${r.id || i}:label`, field: r.label },
      { key: `nut:${r.id || i}:amount`, field: r.amount },
      { key: `nut:${r.id || i}:dailyValue`, field: r.dailyValue ?? {} },
    ]),
    ...product.attributes.flatMap((a, i) => [
      { key: `attr:${a.id || i}:label`, field: a.label },
      ...a.values.map((v, j) => ({ key: `attr:${a.id || i}:val:${v.id || j}`, field: v.label })),
    ]),
  ];
}

function pickSourceLocale(
  field: LocalizedText | undefined,
  preferred: Locale,
  allLocales: Locale[],
  allowFallback: boolean,
): Locale | null {
  if (field?.[preferred]?.trim()) return preferred;
  if (!allowFallback) return null;
  const order: Locale[] = ["en", "ar", ...allLocales];
  for (const loc of order) {
    if (field?.[loc]?.trim()) return loc;
  }
  return null;
}

export function ProductsEditor({ entries, locale, uiLang, onAdd, onChange, onRemove, onMove, onLocaleChange, onBusy }: EntryProps<CmsProduct>) {
  const [selected, select] = useState<string | null>(null);
  const [sectionTab, setSectionTab] = useState<ProductSectionTab>("basic");
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translateMsg, setTranslateMsg] = useState<{ text: string; isError?: boolean } | null>(null);
  const baselineRef = useRef<Record<string, Record<string, string>>>({});
  const product = selected ? entries.find((entry) => entry.slug === selected) : undefined;
  const change = (patch: EntryPatch<CmsProduct>) => product && onChange(product.slug, patch);
  const t = adminUiCopy[uiLang].records;

  useEffect(() => {
    setTranslateMsg(null);
  }, [product?.slug]);

  useEffect(() => {
    if (!product || baselineRef.current[product.slug]) return;
    const allLocales = Object.keys(languageNames) as Locale[];
    const snapshot: Record<string, string> = {};
    for (const { key, field } of collectProductFields(product)) {
      for (const loc of allLocales) {
        snapshot[`${key}:${loc}`] = field?.[loc]?.trim() || "";
      }
    }
    baselineRef.current[product.slug] = snapshot;
  }, [product]);

  async function autoTranslateProduct(overwrite = false) {
    if (!product || translating) return;
    setTranslateMsg(null);
    const allLocales = Object.keys(languageNames) as Locale[];
    const slug = product.slug;
    const baselineMap = baselineRef.current[slug] ?? {};

    const textsBySource = new Map<Locale, Set<string>>();
    const fieldPlan = new Map<string, { srcLocale: Locale; forceField: boolean }>();

    const hasBaseline = slug in baselineRef.current;
    for (const { key, field } of collectProductFields(product)) {
      const srcLocale = pickSourceLocale(field, locale, allLocales, !overwrite);
      if (!srcLocale) continue;
      const src = field?.[srcLocale]?.trim();
      if (!src) continue;

      const targetLocales = allLocales.filter((loc) => loc !== srcLocale);
      const baseline = hasBaseline ? (baselineMap[`${key}:${srcLocale}`] ?? "") : undefined;
      const isEdited = srcLocale === locale && baseline !== undefined && src !== baseline;
      const hasMissing = targetLocales.some((tl) => !field?.[tl]?.trim());

      if (overwrite || isEdited || hasMissing) {
        if (!textsBySource.has(srcLocale)) textsBySource.set(srcLocale, new Set());
        textsBySource.get(srcLocale)!.add(src);
        fieldPlan.set(key, { srcLocale, forceField: overwrite || isEdited });
      }
    }

    if (fieldPlan.size === 0) {
      setTranslateMsg({
        text: uiLang === "en"
          ? "All filled fields already have translations in every language."
          : "كل الحقول المكتوبة مترجمة بالفعل في جميع اللغات.",
      });
      return;
    }

    setTranslating(true);
    try {
      const translationsBySource: Partial<Record<Locale, Record<string, Record<string, string>>>> = {};
      const CHUNK_SIZE = 40;

      for (const [srcLocale, textSet] of textsBySource.entries()) {
        const allTexts = [...textSet];
        const targetLocales = allLocales.filter((loc) => loc !== srcLocale);
        const merged: Record<string, Record<string, string>> = {};

        for (let i = 0; i < allTexts.length; i += CHUNK_SIZE) {
          const batch = allTexts.slice(i, i + CHUNK_SIZE);
          const res = await fetch("/api/admin/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sourceLocale: srcLocale,
              targetLocales,
              texts: batch,
            }),
          });
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.error || "Translation failed.");
          }
          const { translations } = (await res.json()) as { translations: Record<string, Record<string, string>> };
          for (const tl of targetLocales) {
            if (!merged[tl]) merged[tl] = {};
            Object.assign(merged[tl], translations[tl] ?? {});
          }
        }

        translationsBySource[srcLocale] = merged;
      }

      let filledCount = 0;
      const nextBaseline = { ...(baselineRef.current[slug] ?? {}) };

      const fill = (key: string, field: LocalizedText | undefined): LocalizedText => {
        const current = { ...(field ?? {}) };
        const plan = fieldPlan.get(key);
        if (!plan) return current;
        const { srcLocale, forceField } = plan;
        const src = current[srcLocale]?.trim();
        if (!src) return current;

        let fieldUpdated = false;
        for (const tl of allLocales) {
          if (tl === srcLocale) continue;
          if (forceField || !current[tl]?.trim()) {
            const translated = translationsBySource[srcLocale]?.[tl]?.[src];
            if (translated) {
              current[tl] = translated;
              nextBaseline[`${key}:${tl}`] = translated.trim();
              filledCount += 1;
              fieldUpdated = true;
            }
          }
        }
        if (fieldUpdated) {
          nextBaseline[`${key}:${srcLocale}`] = src;
        }
        return current;
      };

      const currentSpecRows = buildInitialSpecRows(product);
      const patch: Partial<CmsProduct> = {
        title: fill("title", product.title),
        description: fill("description", product.description),
        featuredDescription: product.featured
          ? fill("featuredDescription", product.featuredDescription)
          : product.featuredDescription,
        packagingOptions: fill("packagingOptions", product.packagingOptions),
        seoTitle: fill("seoTitle", product.seoTitle),
        seoDescription: fill("seoDescription", product.seoDescription),
        cuts: product.cuts.map((c, i) => ({ ...c, label: fill(`cut:${c.id || i}:label`, c.label) })),
        specRows: currentSpecRows.map((r, i) => ({
          ...r,
          label: fill(`spec:${r.id || i}:label`, r.label),
          value: fill(`spec:${r.id || i}:value`, r.value),
        })),
        exportImportance: fill("exportImportance", product.exportImportance),
        nutritionBasis: fill("nutritionBasis", product.nutritionBasis),
        nutritionNote: fill("nutritionNote", product.nutritionNote),
        nutritionRows: (product.nutritionRows ?? []).map((r, i) => ({
          ...r,
          label: fill(`nut:${r.id || i}:label`, r.label),
          amount: fill(`nut:${r.id || i}:amount`, r.amount),
          dailyValue: fill(`nut:${r.id || i}:dailyValue`, r.dailyValue),
        })),
        attributes: product.attributes.map((a, i) => ({
          ...a,
          label: fill(`attr:${a.id || i}:label`, a.label),
          values: a.values.map((v, j) => ({ ...v, label: fill(`attr:${a.id || i}:val:${v.id || j}`, v.label) })),
        })),
      };

      change(patch);
      baselineRef.current[slug] = nextBaseline;

      setTranslateMsg({
        text: filledCount > 0
          ? (uiLang === "en"
              ? `Updated ${filledCount} translations across languages. Review and click Save.`
              : `تم تحديث ${filledCount} ترجمة عبر اللغات — يمكنك المراجعة والتعديل ثم الضغط على حفظ.`)
          : (uiLang === "en"
              ? "Translation service did not return new results. Please try again."
              : "تعذّر جلب ترجمات جديدة الآن. حاول مرة أخرى."),
        isError: filledCount === 0,
      });
    } catch (err) {
      setTranslateMsg({
        text: err instanceof Error ? err.message : (uiLang === "en" ? "Translation failed." : "فشلت الترجمة التلقائية."),
        isError: true,
      });
    } finally {
      setTranslating(false);
    }
  }

  function confirmDeleteProduct() {
    if (!pendingDelete) return;
    onRemove(pendingDelete);
    if (selected === pendingDelete) select(null);
    setPendingDelete(null);
  }

  const deleteModal = (
    <ConfirmModal
      open={Boolean(pendingDelete)}
      uiLang={uiLang}
      title={uiLang === "en" ? "Delete Product" : "حذف المنتج"}
      message={t.confirmDeleteProduct}
      onConfirm={confirmDeleteProduct}
      onCancel={() => setPendingDelete(null)}
    />
  );

  if (!product) {
    return (
      <>
        <EntryManager
          entries={entries}
          locale={locale}
          uiLang={uiLang}
          categories={[
            { id: "fruits", label: t.fruits },
            { id: "vegetables", label: t.vegetables },
          ]}
          emptyText={t.emptyProducts}
          urlPrefix="/products"
          onAdd={(slug, titleEn) => { onAdd(newProduct(slug, titleEn)); select(slug); }}
          onSelect={(slug) => select(slug)}
          onDelete={(slug) => setPendingDelete(slug)}
          onMove={onMove}
        />
        {deleteModal}
      </>
    );
  }

  return (
    <div className={styles.sections}>
      {deleteModal}
      <article className={styles.editor} key={product.slug}>
        <div className={styles.recordHeader}>
          <div className={styles.fieldActions}>
            <button type="button" className={styles.outline} onClick={() => select(null)}>
              <ArrowIcon direction="right" rtl={uiLang === "en"} /> {uiLang === "en" ? "All Products" : "كل المنتجات"}
            </button>
            <div>
              <h3 dir="auto">{product.title[locale] || product.title.en || product.slug}</h3>
              <code dir="ltr">/products/{product.category}/{product.slug}</code>
            </div>
          </div>
          <div className={styles.fieldActions}>
            <CheckField label={t.published} value={product.published} onChange={(published) => change({ published })} />
            <CheckField label={uiLang === "en" ? "Featured on Home" : "يظهر في الرئيسية"} value={product.featured} onChange={(featured) => change({ featured })} />
            <button type="button" className={styles.outline} disabled={translating} onClick={() => autoTranslateProduct(false)}>
              {translating
                ? (uiLang === "en" ? "Translating…" : "جاري الترجمة…")
                : (uiLang === "en" ? "Translate New & Edited" : "ترجمة الفارغة والمعدّلة")}
            </button>
            <button type="button" className={styles.outline} disabled={translating} onClick={() => autoTranslateProduct(true)}>
              {uiLang === "en" ? "Re-translate All" : "إعادة ترجمة الكل"}
            </button>
            <a
              href={`/products/${product.category}/${product.slug}`}
              target="_blank"
              rel="noreferrer"
              className={styles.outline}
            >
              {uiLang === "en" ? "Preview on Site" : "معاينة على الموقع"} <ArrowIcon direction="up-right" rtl={uiLang === "ar"} />
            </a>
            <button type="button" className={styles.danger} onClick={() => setPendingDelete(product.slug)}>
              {uiLang === "en" ? "Delete Product" : "حذف المنتج"}
            </button>
          </div>
        </div>
        {onLocaleChange && (
          <div className={styles.langPills} role="group" aria-label={uiLang === "en" ? "Language completion" : "حالة الترجمة للغات"}>
            {(Object.keys(languageNames) as Locale[]).map((lang) => {
              const done = Boolean(product.title[lang]?.trim() && product.description[lang]?.trim());
              return (
                <button
                  key={lang}
                  type="button"
                  className={styles.langPill}
                  aria-pressed={locale === lang}
                  onClick={() => onLocaleChange(lang)}
                >
                  <span className={styles.langDot} data-done={done} aria-hidden="true" />
                  <span>{languageNames[lang]}</span>
                </button>
              );
            })}
          </div>
        )}
        {translateMsg && (
          <p role="status" className={translateMsg.isError ? styles.error : undefined}>
            {translateMsg.text}
          </p>
        )}

        <nav className={styles.productStudioTabs} aria-label={uiLang === "en" ? "Product editor sections" : "أقسام تعديل المنتج"}>
          {([
            {
              id: "basic" as const,
              label: uiLang === "en" ? "1 · Basic Info & Card" : "١ · الأساسيات والبطاقة",
            },
            {
              id: "media" as const,
              label: uiLang === "en" ? `2 · Photos & Cuts (${product.cuts.length})` : `٢ · الصور والتقطيعات (${product.cuts.length})`,
            },
            {
              id: "specs" as const,
              label: uiLang === "en" ? "3 · Packings & Specs" : "٣ · العبوات والمواصفات",
            },
            {
              id: "nutrition" as const,
              label: uiLang === "en" ? `4 · Export & Nutrition (${(product.nutritionRows ?? []).length})` : `٤ · التصدير والقيمة الغذائية (${(product.nutritionRows ?? []).length})`,
            },
          ]).map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.productStudioTab}
              aria-pressed={sectionTab === item.id}
              onClick={() => setSectionTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className={styles.productStudioLayout}>
          <div className={styles.sections}>
            {sectionTab === "basic" && (
              <fieldset className={styles.group}>
                <legend>{uiLang === "en" ? "Basic Info & Card Colors" : "البيانات الأساسية وألوان البطاقة"}</legend>
                <div className={styles.grid}>
                  <LocalizedField
                    locale={locale}
                    label={uiLang === "en" ? "Product Name" : "اسم المنتج"}
                    value={product.title}
                    maxLength={120}
                    hint={uiLang === "en" ? "Shown as the main heading and catalog card title." : "يظهر كعنوان رئيسي في صفحة المنتج وبطاقة الكتالوج."}
                    onChange={(title) => change({ title })}
                  />
                  <SelectField label={uiLang === "en" ? "Category" : "التصنيف"} value={product.category} onChange={(value) => change({ category: value as CmsProduct["category"] })}>
                    <option value="fruits">{t.fruits}</option><option value="vegetables">{t.vegetables}</option>
                  </SelectField>
                  <Field
                    label={uiLang === "en" ? "Botanical Name" : "الاسم العلمي (Botanical Name)"}
                    dir="ltr"
                    value={product.botanicalName}
                    maxLength={240}
                    hint={uiLang === "en" ? "Optional italic subtitle under the product name." : "اختياري — يظهر بخط مائل تحت اسم المنتج."}
                    onChange={(botanicalName) => change({ botanicalName })}
                  />
                  <SlugField
                    slug={product.slug}
                    existingSlugs={entries.map((entry) => entry.slug)}
                    prefix={`/products/${product.category}`}
                    uiLang={uiLang}
                    onCommit={(nextSlug) => {
                      change({ slug: nextSlug });
                      select(nextSlug);
                    }}
                  />
                </div>
                <LocalizedField
                  locale={locale}
                  label={uiLang === "en" ? "Product Description" : "وصف المنتج"}
                  value={product.description}
                  maxLength={1200}
                  hint={uiLang === "en" ? "Short intro shown right below the product title." : "نبذة قصيرة تظهر مباشرة أسفل اسم المنتج."}
                  onChange={(description) => change({ description })}
                  multiline
                />
                {product.featured && (
                  <LocalizedField
                    locale={locale}
                    label={uiLang === "en" ? "Homepage Featured Description" : "وصف المنتج في الصفحة الرئيسية"}
                    value={product.featuredDescription}
                    maxLength={400}
                    hint={uiLang === "en" ? "Shown in the Homepage Featured Harvest section." : "يظهر في قسم الحصاد المختار بالصفحة الرئيسية."}
                    onChange={(featuredDescription) => change({ featuredDescription })}
                    multiline
                  />
                )}
                <div className={styles.fieldActions}>
                  {palettePresets.map((preset) => {
                    const active = preset.palette.every((color, idx) => product.palette[idx]?.toLowerCase() === color.toLowerCase());
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        className={styles.outline}
                        aria-pressed={active}
                        onClick={() => change({ palette: [...preset.palette] as CmsProduct["palette"] })}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: "50%",
                            background: preset.palette[3],
                            border: `2px solid ${preset.palette[0]}`,
                            boxShadow: `0 0 0 1px ${preset.palette[1]}`,
                            display: "inline-block",
                          }}
                        />
                        <span>{uiLang === "en" ? preset.en : preset.ar}</span>
                      </button>
                    );
                  })}
                </div>
                <details className={styles.blocks}>
                  <summary>{uiLang === "en" ? "Customize Colors Manually (Optional)" : "تخصيص الألوان يدوياً (اختياري)"}</summary>
                  <div className={styles.swatches} style={{ marginTop: 12 }}>
                    {paletteLabels.map((label, index) => <label className={styles.swatch} key={label}>
                      <input type="color" value={product.palette[index] || newPalette[index]} onChange={(event) => {
                        const palette = [...product.palette] as CmsProduct["palette"];
                        palette[index] = event.target.value;
                        change({ palette });
                      }} />{label}
                    </label>)}
                  </div>
                </details>
              </fieldset>
            )}

            {sectionTab === "media" && (
              <>
                <fieldset className={styles.group}>
                  <legend>{uiLang === "en" ? "Product Photos (Gallery)" : "صور المنتج (المعرض الرئيسي والفرعي)"}</legend>
                  <ImageField
                    label={uiLang === "en" ? "Main Product Photo (Home & Catalog)" : "صورة المنتج الرئيسية (تظهر في الرئيسية والكتالوج)"}
                    preset="product"
                    value={product.image}
                    onChange={(image) => change({ image, featuredImage: "" })}
                    onBusy={onBusy}
                  />
                  {(product.gallery ?? []).map((subImage, index) => (
                    <div key={index} className={styles.subCard}>
                      <div className={styles.subHead}>
                        <strong>{uiLang === "en" ? `Sub-Photo ${index + 1}` : `صورة فرعية ${index + 1}`}</strong>
                        <button
                          type="button"
                          className={styles.textButton}
                          onClick={() => change({ gallery: (product.gallery ?? []).filter((_, i) => i !== index) })}
                        >
                          {uiLang === "en" ? "Remove slot" : "إزالة الخانة"}
                        </button>
                      </div>
                      <ImageField
                        label={uiLang === "en" ? `Gallery Image ${index + 1}` : `صورة المعرض ${index + 1}`}
                        preset="product"
                        value={subImage}
                        optional
                        onChange={(nextUrl) => {
                          change((current) => {
                            const list = [...(current.gallery ?? [])];
                            if (!nextUrl) {
                              return { gallery: list.filter((_, i) => i !== index) };
                            }
                            list[index] = nextUrl;
                            return { gallery: list };
                          });
                        }}
                        onBusy={onBusy}
                      />
                    </div>
                  ))}
                  {(product.gallery ?? []).length < 12 && (
                    <button
                      type="button"
                      className={styles.outline}
                      onClick={() => change({ gallery: [...(product.gallery ?? []), ""] })}
                    >
                      {uiLang === "en" ? "+ Add Sub-Photo" : "+ إضافة صورة فرعية"}
                    </button>
                  )}
                </fieldset>

                <CutsSection product={product} locale={locale} uiLang={uiLang} change={change} onBusy={onBusy} />
              </>
            )}

            {sectionTab === "specs" && (
              <>
                <fieldset className={styles.group}>
                  <legend>{uiLang === "en" ? "Available Packings (02 on Product Page)" : "العبوات المتاحة (قسم 02 أعلى الصفحة والجدول)"}</legend>
                  <PackingsField
                    locale={locale}
                    uiLang={uiLang}
                    value={product.packagingOptions}
                    onChange={(packagingOptions) => change({ packagingOptions })}
                  />
                </fieldset>

                <SpecificationRows product={product} locale={locale} uiLang={uiLang} change={change} />
              </>
            )}

            {sectionTab === "nutrition" && (
              <ExportNutritionSection product={product} locale={locale} uiLang={uiLang} change={change} />
            )}
          </div>

          <aside className={styles.productStudioSidebar}>
            <div className={styles.studioPreviewBox}>
              <p className={styles.studioSideTitle}>{uiLang === "en" ? "Live Card Preview" : "معاينة البطاقة المباشرة"}</p>
              <div className={styles.liveCardPreview} style={{ background: product.palette[0], borderColor: product.palette[1], color: product.palette[2] }}>
                <div className={styles.liveCardMedia}>
                  {product.image ? <img src={product.image} alt="" /> : <span>{uiLang === "en" ? "No photo" : "بدون صورة"}</span>}
                </div>
                <div className={styles.liveCardBody}>
                  <strong dir="auto">{product.title[locale] || product.title.en || product.slug}</strong>
                  <small>{product.category === "fruits" ? t.fruits : t.vegetables}</small>
                </div>
                <span className={styles.liveCardBtn} style={{ background: product.palette[3], color: product.palette[4] }}>
                  {uiLang === "en" ? "Explore" : "تصفّح المنتج"} <ArrowIcon direction="right" rtl={uiLang === "ar"} />
                </span>
              </div>
            </div>

            <div className={styles.studioReadinessBox}>
              <p className={styles.studioSideTitle}>{uiLang === "en" ? "Product Readiness" : "جاهزية المنتج"}</p>
              <ul className={styles.readinessList}>
                <li data-ok={Boolean(product.image)}>
                  <span>{product.image ? "✓" : "•"}</span>
                  <span>{uiLang === "en" ? "Main photo uploaded" : "الصورة الرئيسية"}</span>
                </li>
                <li data-ok={Boolean(product.title.en?.trim())}>
                  <span>{product.title.en?.trim() ? "✓" : "•"}</span>
                  <span>{uiLang === "en" ? "English title" : "الاسم بالإنجليزية"}</span>
                </li>
                <li data-ok={Boolean(product.title.ar?.trim())}>
                  <span>{product.title.ar?.trim() ? "✓" : "•"}</span>
                  <span>{uiLang === "en" ? "Arabic title" : "الاسم بالعربية"}</span>
                </li>
                <li data-ok={Boolean(product.packagingOptions?.[locale]?.trim())}>
                  <span>{product.packagingOptions?.[locale]?.trim() ? "✓" : "•"}</span>
                  <span>{uiLang === "en" ? "Available packings" : "العبوات المتاحة"}</span>
                </li>
                <li data-ok={(product.nutritionRows ?? []).length > 0}>
                  <span>{(product.nutritionRows ?? []).length > 0 ? "✓" : "•"}</span>
                  <span>{uiLang === "en" ? `Nutrition rows (${(product.nutritionRows ?? []).length})` : `القيم الغذائية (${(product.nutritionRows ?? []).length})`}</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </article>
    </div>
  );
}

const commonPackingPresets = ["400 g", "1 kg", "2 kg", "2.5 kg", "10 kg", "20 kg (Totes)"];

function PackingsField({
  locale,
  uiLang,
  value,
  onChange,
}: {
  locale: Locale;
  uiLang: AdminUiLang;
  value: LocalizedText | undefined;
  onChange: (next: LocalizedText) => void;
}) {
  const [draft, setDraft] = useState("");
  const currentText = value?.[locale] ?? "";
  const items = currentText
    .split(/[·•|\n]/)
    .map((entry) => entry.trim())
    .filter(Boolean);

  function saveItems(nextItems: string[]) {
    onChange({ ...(value ?? {}), [locale]: nextItems.join(" · ") });
  }

  function addPacking(raw: string) {
    const clean = raw.trim();
    if (!clean) return;
    if (items.some((item) => item.toLowerCase() === clean.toLowerCase())) {
      setDraft("");
      return;
    }
    saveItems([...items, clean]);
    setDraft("");
  }

  return (
    <div className={styles.packingsBuilder}>
      {items.length > 0 && (
        <ul className={styles.packingChips}>
          {items.map((item, idx) => (
            <li key={`${idx}-${item}`} className={styles.packingChip}>
              <span>{item}</span>
              <button
                type="button"
                aria-label={uiLang === "en" ? `Remove ${item}` : `حذف ${item}`}
                onClick={() => saveItems(items.filter((_, i) => i !== idx))}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className={styles.packingAdder}>
        <input
          type="text"
          value={draft}
          placeholder={uiLang === "en" ? "Type a packing (e.g. 5 kg carton) and press Enter" : "اكتب العبوة (مثال: 5 kg carton) واضغط Enter أو إضافة"}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addPacking(draft);
            }
          }}
        />
        <button type="button" className={styles.outline} onClick={() => addPacking(draft)}>
          {uiLang === "en" ? "+ Add" : "+ إضافة"}
        </button>
      </div>
      <div className={styles.packingPresets}>
        <small>{uiLang === "en" ? "Quick add:" : "إضافة سريعة:"}</small>
        {commonPackingPresets.map((preset) => {
          const exists = items.some((item) => item.toLowerCase() === preset.toLowerCase());
          return (
            <button
              key={preset}
              type="button"
              className={styles.outline}
              disabled={exists}
              onClick={() => addPacking(preset)}
            >
              {exists ? `✓ ${preset}` : `+ ${preset}`}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function newArticle(slug: string, titleEn = ""): CmsArticle {
  return {
    slug,
    title: titleEn ? { en: titleEn } : {},
    summary: {},
    category: "company",
    published: false,
    image: "",
    imageAlt: {},
    body: { en: [{ type: "text", heading: "", body: "" }] },
    seoTitle: {},
    seoDescription: {},
  };
}

const STANDARD_NUTRIENTS: Array<{ id: string; label: LocalizedText }> = [
  { id: "energy", label: { en: "Energy", ar: "الطاقة" } },
  { id: "fat", label: { en: "Fat", ar: "الدهون" } },
  { id: "carbohydrates", label: { en: "Carbohydrates", ar: "الكربوهيدرات" } },
  { id: "sugars", label: { en: "Of which sugars", ar: "منها السكريات" } },
  { id: "fiber", label: { en: "Dietary fiber", ar: "الألياف الغذائية" } },
  { id: "protein", label: { en: "Protein", ar: "البروتين" } },
  { id: "vitamin-c", label: { en: "Vitamin C", ar: "فيتامين ج" } },
  { id: "potassium", label: { en: "Potassium", ar: "البوتاسيوم" } },
  { id: "iron", label: { en: "Iron", ar: "الحديد" } },
  { id: "sodium", label: { en: "Sodium", ar: "الصوديوم" } },
];

function ExportNutritionSection({ product, locale, uiLang, change }: {
  product: CmsProduct; locale: Locale; uiLang: AdminUiLang; change: (patch: Partial<CmsProduct>) => void;
}) {
  const rows = product.nutritionRows ?? [];
  function editRow(index: number, patch: Partial<NonNullable<CmsProduct["nutritionRows"]>[number]>) {
    change({ nutritionRows: rows.map((item, i) => (i === index ? { ...item, ...patch } : item)) });
  }
  function moveRow(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    change({ nutritionRows: next });
  }
  return (
    <fieldset className={styles.group}>
      <legend>{uiLang === "en" ? "6 · Export Importance & Nutritional Values (Expandable)" : "٦ · الأهمية التصديرية والقيمة الغذائية (تظهر عند الضغط عليها)"}</legend>
      <small>
        {uiLang === "en"
          ? "Hidden behind clean toggle buttons on the product page so it never clutters the layout."
          : "تظهر للزائر داخل أزرار تفاعلية أنيقة أسفل الجدول حتى لا تزدحم صفحة المنتج (وإذا تُركت فارغة لا تظهر أزرارها)."}
      </small>
      <LocalizedField
        locale={locale}
        label={uiLang === "en" ? "Export Importance & Culinary Uses" : "الأهمية التصديرية واستخدامات المحصول"}
        value={product.exportImportance}
        maxLength={2000}
        hint={uiLang === "en" ? "Explain export demand, industrial/culinary applications, and product benefits." : "اكتب نبذة عن أهمية المحصول التصديرية واستخداماته في المصانع والحلويات والعصائر والمطاعم."}
        onChange={(exportImportance) => change({ exportImportance })}
        multiline
      />
      <div className={styles.grid}>
        <LocalizedField
          locale={locale}
          label={uiLang === "en" ? "Nutrition Basis (Subtitle)" : "مرجع الجدول الغذائي (اختياري)"}
          value={product.nutritionBasis}
          maxLength={120}
          hint={uiLang === "en" ? "Default: Average values per 100 g of product" : "الافتراضي: متوسط لكل 100 جم من المنتج"}
          onChange={(nutritionBasis) => change({ nutritionBasis })}
        />
        <LocalizedField
          locale={locale}
          label={uiLang === "en" ? "Nutrition Footnote (Optional)" : "ملاحظة أسفل الجدول الغذائي (اختياري)"}
          value={product.nutritionNote}
          maxLength={600}
          hint={uiLang === "en" ? "Example: * Reference intake of an average adult (8400 kJ / 2000 kcal)." : "مثال: * تشير النسبة المئوية إلى الاحتياج اليومي لشخص بالغ (2000 سعر حراري)."}
          onChange={(nutritionNote) => change({ nutritionNote })}
        />
      </div>
      {rows.map((row, index) => (
        <div className={styles.subCard} key={row.id || index}>
          <div className={styles.grid}>
            <LocalizedField
              locale={locale}
              label={uiLang === "en" ? `Nutrient ${index + 1}` : `العنصر الغذائي ${index + 1}`}
              value={row.label}
              maxLength={120}
              onChange={(label) => editRow(index, { label })}
            />
            <LocalizedField
              locale={locale}
              label={uiLang === "en" ? "Amount per 100 g" : "الكمية لكل 100 جم"}
              value={row.amount}
              maxLength={120}
              hint={uiLang === "en" ? "Example: 32 kcal / 0.3 g" : "مثال: 32 سعرة / 0.3 جم"}
              onChange={(amount) => editRow(index, { amount })}
            />
            <LocalizedField
              locale={locale}
              label={uiLang === "en" ? "% Daily Value (Optional)" : "النسبة % (اختياري)"}
              value={row.dailyValue}
              maxLength={60}
              hint={uiLang === "en" ? "Example: 18%" : "مثال: 18%"}
              onChange={(dailyValue) => editRow(index, { dailyValue })}
            />
          </div>
          <div className={styles.fieldActions}>
            <button type="button" className={styles.outline} disabled={index === 0} onClick={() => moveRow(index, -1)}>
              {uiLang === "en" ? "↑ Move Up" : "↑ لأعلى"}
            </button>
            <button type="button" className={styles.outline} disabled={index === rows.length - 1} onClick={() => moveRow(index, 1)}>
              {uiLang === "en" ? "↓ Move Down" : "↓ لأسفل"}
            </button>
            <button type="button" className={styles.textButton} onClick={() => change({ nutritionRows: rows.filter((_, i) => i !== index) })}>
              {uiLang === "en" ? "Delete Row" : "حذف الصف"}
            </button>
          </div>
        </div>
      ))}
      <div className={styles.fieldActions}>
        <button
          type="button"
          className={styles.outline}
          onClick={() => change({
            nutritionRows: [...rows, { id: "nut-" + crypto.randomUUID().slice(0, 8), label: {}, amount: {}, dailyValue: {} }],
          })}
        >
          {uiLang === "en" ? "+ Add Nutrient Row" : "+ إضافة صف قيمة غذائية"}
        </button>
        {rows.length === 0 && (
          <button
            type="button"
            className={styles.outline}
            onClick={() => change({
              nutritionRows: STANDARD_NUTRIENTS.map((n) => ({ id: n.id, label: { ...n.label }, amount: {}, dailyValue: {} })),
            })}
          >
            {uiLang === "en" ? "+ Load Standard Nutrients" : "+ تعبئة العناصر الغذائية القياسية"}
          </button>
        )}
      </div>
    </fieldset>
  );
}

export function ArticlesEditor({ entries, locale, uiLang, onAdd, onChange, onRemove, onLocaleChange, onBusy }: EntryProps<CmsArticle>) {
  const [selected, select] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translateMsg, setTranslateMsg] = useState<{ text: string; isError?: boolean } | null>(null);
  const baselineRef = useRef<Record<string, Record<string, string>>>({});
  const article = selected ? entries.find((entry) => entry.slug === selected) : undefined;
  const change = (patch: EntryPatch<CmsArticle>) => article && onChange(article.slug, patch);
  const rawBody = article?.body[locale] ?? [];
  const body = rawBody.map(normalizeArticleBlock);
  const editBody = (next: ArticleBlock[]) => article && change({ body: { ...article.body, [locale]: next } });
  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= body.length) return;
    const next = [...body];
    [next[index], next[target]] = [next[target], next[index]];
    editBody(next);
  };
  const updateBlock = (index: number, nextBlock: ArticleBlock) =>
    editBody(body.map((item, i) => (i === index ? nextBlock : item)));
  const t = adminUiCopy[uiLang].records;

  useEffect(() => {
    setTranslateMsg(null);
  }, [article?.slug]);

  useEffect(() => {
    if (!article || baselineRef.current[article.slug]) return;
    const allLocales = Object.keys(languageNames) as Locale[];
    const snapshot: Record<string, string> = {};
    const localizedEntries: Array<[string, LocalizedText]> = [
      ["title", article.title],
      ["summary", article.summary],
      ["imageAlt", article.imageAlt],
      ["seoTitle", article.seoTitle],
      ["seoDescription", article.seoDescription],
    ];
    for (const [key, field] of localizedEntries) {
      for (const loc of allLocales) {
        snapshot[`${key}:${loc}`] = field?.[loc]?.trim() || "";
      }
    }
    for (const loc of allLocales) {
      const blocks = (article.body[loc] ?? []).map(normalizeArticleBlock);
      blocks.forEach((b, i) => {
        snapshot[`block:${loc}:${i}:type`] = b.type;
        snapshot[`block:${loc}:${i}:heading`] = b.type === "text" || b.type === "split" ? b.heading.trim() : "";
        snapshot[`block:${loc}:${i}:body`] = b.type === "text" || b.type === "split" ? b.body.trim() : "";
        snapshot[`block:${loc}:${i}:caption`] = b.type === "image" ? (b.caption?.trim() || "") : "";
        snapshot[`block:${loc}:${i}:alt`] = b.type === "image" || b.type === "split" ? (b.alt?.trim() || "") : "";
      });
    }
    baselineRef.current[article.slug] = snapshot;
  }, [article]);

  async function autoTranslateArticle(overwrite = false) {
    if (!article || translating) return;
    setTranslateMsg(null);
    const allLocales = Object.keys(languageNames) as Locale[];
    const slug = article.slug;
    const baselineMap = baselineRef.current[slug] ?? {};

    const textsBySource = new Map<Locale, Set<string>>();
    const addText = (srcLocale: Locale, value: string) => {
      if (!textsBySource.has(srcLocale)) textsBySource.set(srcLocale, new Set());
      textsBySource.get(srcLocale)!.add(value);
    };

    const localizedEntries: Array<[string, LocalizedText]> = [
      ["title", article.title],
      ["summary", article.summary],
      ["imageAlt", article.imageAlt],
      ["seoTitle", article.seoTitle],
      ["seoDescription", article.seoDescription],
    ];

    const hasBaseline = slug in baselineRef.current;
    const fieldPlan = new Map<string, { srcLocale: Locale; forceField: boolean }>();
    for (const [key, field] of localizedEntries) {
      const srcLocale = pickSourceLocale(field, locale, allLocales, !overwrite);
      if (!srcLocale) continue;
      const src = field?.[srcLocale]?.trim();
      if (!src) continue;
      const targetLocales = allLocales.filter((loc) => loc !== srcLocale);
      const baseline = hasBaseline ? (baselineMap[`${key}:${srcLocale}`] ?? "") : undefined;
      const isEdited = srcLocale === locale && baseline !== undefined && src !== baseline;
      const hasMissing = targetLocales.some((tl) => !field?.[tl]?.trim());
      if (overwrite || isEdited || hasMissing) {
        addText(srcLocale, src);
        fieldPlan.set(key, { srcLocale, forceField: overwrite || isEdited });
      }
    }

    let bodySrcLocale: Locale | null = body.length > 0 ? locale : null;
    if (!bodySrcLocale && !overwrite) {
      for (const candidate of ["en", "ar", ...allLocales] as Locale[]) {
        if ((article.body[candidate] ?? []).length > 0) {
          bodySrcLocale = candidate;
          break;
        }
      }
    }
    const sourceBody = bodySrcLocale ? (article.body[bodySrcLocale] ?? []).map(normalizeArticleBlock) : [];
    const blockPlans: Array<{ heading?: boolean; body?: boolean; caption?: boolean; alt?: boolean }> = [];

    if (bodySrcLocale && sourceBody.length > 0) {
      const bodyTargets = allLocales.filter((loc) => loc !== bodySrcLocale);
      for (let i = 0; i < sourceBody.length; i++) {
        const block = sourceBody[i];
        const plan: { heading?: boolean; body?: boolean; caption?: boolean; alt?: boolean } = {};
        const checkProp = (prop: "heading" | "body" | "caption" | "alt", srcVal: string, getTargetVal: (tb: ArticleBlock | undefined) => string) => {
          if (!srcVal) return;
          const baseKey = `block:${bodySrcLocale}:${i}:${prop}`;
          const baseline = hasBaseline ? (baselineMap[baseKey] ?? "") : undefined;
          const isEdited = bodySrcLocale === locale && baseline !== undefined && srcVal !== baseline;
          const hasMissing = bodyTargets.some((tl) => {
            const tb = (article.body[tl] ?? []).map(normalizeArticleBlock)[i];
            return !tb || tb.type !== block.type || !getTargetVal(tb);
          });
          if (overwrite || isEdited || hasMissing) {
            addText(bodySrcLocale!, srcVal);
            plan[prop] = overwrite || isEdited;
          }
        };

        if (block.type === "text" || block.type === "split") {
          checkProp("heading", block.heading.trim(), (tb) => (tb && (tb.type === "text" || tb.type === "split") ? tb.heading.trim() : ""));
          checkProp("body", block.body.trim(), (tb) => (tb && (tb.type === "text" || tb.type === "split") ? tb.body.trim() : ""));
        }
        if (block.type === "image") {
          checkProp("caption", block.caption?.trim() || "", (tb) => (tb?.type === "image" ? tb.caption?.trim() || "" : ""));
        }
        if (block.type === "image" || block.type === "split") {
          checkProp("alt", block.alt?.trim() || "", (tb) => (tb && (tb.type === "image" || tb.type === "split") ? tb.alt?.trim() || "" : ""));
        }
        blockPlans[i] = plan;
      }
    }

    if (textsBySource.size === 0) {
      setTranslateMsg({
        text: uiLang === "en"
          ? "All filled fields already have translations in every language."
          : "كل الحقول المكتوبة مترجمة بالفعل في جميع اللغات.",
      });
      return;
    }

    setTranslating(true);
    try {
      const translationsBySource: Partial<Record<Locale, Record<string, Record<string, string>>>> = {};
      const CHUNK_SIZE = 40;

      for (const [srcLocale, textSet] of textsBySource.entries()) {
        const allTexts = [...textSet];
        const targetLocales = allLocales.filter((loc) => loc !== srcLocale);
        const merged: Record<string, Record<string, string>> = {};

        for (let i = 0; i < allTexts.length; i += CHUNK_SIZE) {
          const batch = allTexts.slice(i, i + CHUNK_SIZE);
          const res = await fetch("/api/admin/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sourceLocale: srcLocale,
              targetLocales,
              texts: batch,
            }),
          });
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.error || "Translation failed.");
          }
          const { translations } = (await res.json()) as { translations: Record<string, Record<string, string>> };
          for (const tl of targetLocales) {
            if (!merged[tl]) merged[tl] = {};
            Object.assign(merged[tl], translations[tl] ?? {});
          }
        }

        translationsBySource[srcLocale] = merged;
      }

      let filledCount = 0;
      const nextBaseline = { ...(baselineRef.current[slug] ?? {}) };

      const fill = (key: string, field: LocalizedText | undefined): LocalizedText => {
        const current = { ...(field ?? {}) };
        const plan = fieldPlan.get(key);
        if (!plan) return current;
        const { srcLocale, forceField } = plan;
        const src = current[srcLocale]?.trim();
        if (!src) return current;

        let updated = false;
        for (const tl of allLocales) {
          if (tl === srcLocale) continue;
          if (forceField || !current[tl]?.trim()) {
            const translated = translationsBySource[srcLocale]?.[tl]?.[src];
            if (translated) {
              current[tl] = translated;
              nextBaseline[`${key}:${tl}`] = translated.trim();
              filledCount += 1;
              updated = true;
            }
          }
        }
        if (updated) {
          nextBaseline[`${key}:${srcLocale}`] = src;
        }
        return current;
      };

      const nextBody = { ...article.body };
      if (bodySrcLocale) {
        const curSourceBody = (article.body[bodySrcLocale] ?? []).map(normalizeArticleBlock);
        if (curSourceBody.length > 0) {
          const tr = (
            tl: Locale,
            idx: number,
            prop: "heading" | "body" | "caption" | "alt",
            srcText: string | undefined,
            existingText: string | undefined,
          ) => {
            const cleanSrc = srcText?.trim() || "";
            const cleanExisting = existingText?.trim() || "";
            const force = Boolean(blockPlans[idx]?.[prop]);
            if (!force && cleanExisting) return cleanExisting;
            if (!cleanSrc) return "";
            const translated = translationsBySource[bodySrcLocale]?.[tl]?.[cleanSrc];
            if (translated) {
              nextBaseline[`block:${tl}:${idx}:${prop}`] = translated.trim();
              nextBaseline[`block:${bodySrcLocale}:${idx}:${prop}`] = cleanSrc;
              filledCount += 1;
              return translated;
            }
            return cleanExisting;
          };

          for (const tl of allLocales) {
            if (tl === bodySrcLocale) continue;
            const currentBlocks = (article.body[tl] ?? []).map(normalizeArticleBlock);
            const mappedBlocks = curSourceBody.map((block, i): ArticleBlock | null => {
              const existing = currentBlocks[i];
              if (block.type === "text") {
                const ex = existing?.type === "text" ? existing : undefined;
                const heading = tr(tl, i, "heading", block.heading, ex?.heading);
                const blockBody = tr(tl, i, "body", block.body, ex?.body);
                if (!ex && !blockBody) return null;
                return { type: "text", heading, body: blockBody };
              }
              if (block.type === "image") {
                const ex = existing?.type === "image" ? existing : undefined;
                return {
                  type: "image",
                  image: block.image,
                  caption: tr(tl, i, "caption", block.caption, ex?.caption),
                  alt: tr(tl, i, "alt", block.alt, ex?.alt),
                };
              }
              const ex = existing?.type === "split" ? existing : undefined;
              const heading = tr(tl, i, "heading", block.heading, ex?.heading);
              const blockBody = tr(tl, i, "body", block.body, ex?.body);
              if (!ex && !blockBody && block.body.trim()) return null;
              return {
                type: "split",
                heading,
                body: blockBody,
                image: block.image,
                alt: tr(tl, i, "alt", block.alt, ex?.alt),
                mediaSide: block.mediaSide,
              };
            }).filter((b): b is ArticleBlock => b !== null);
            if (mappedBlocks.length > 0 || currentBlocks.length > 0) {
              nextBody[tl] = mappedBlocks;
            }
          }
        }
      }

      change({
        title: fill("title", article.title),
        summary: fill("summary", article.summary),
        imageAlt: fill("imageAlt", article.imageAlt),
        seoTitle: fill("seoTitle", article.seoTitle),
        seoDescription: fill("seoDescription", article.seoDescription),
        body: nextBody,
      });

      baselineRef.current[slug] = nextBaseline;

      setTranslateMsg({
        text: filledCount > 0
          ? (uiLang === "en"
              ? `Updated ${filledCount} translations across languages. Review and click Save.`
              : `تم تحديث ${filledCount} ترجمة عبر اللغات — يمكنك المراجعة والتعديل ثم الضغط على حفظ.`)
          : (uiLang === "en"
              ? "Translation service did not return new results. Please try again."
              : "تعذّر جلب ترجمات جديدة الآن. حاول مرة أخرى."),
        isError: filledCount === 0,
      });
    } catch (err) {
      setTranslateMsg({
        text: err instanceof Error ? err.message : (uiLang === "en" ? "Translation failed." : "فشلت الترجمة التلقائية."),
        isError: true,
      });
    } finally {
      setTranslating(false);
    }
  }

  function applyBlockFieldTranslation(
    index: number,
    fieldKey: "heading" | "body" | "caption" | "alt",
    mapped: Record<string, string>,
  ) {
    if (!article) return;
    const srcBlock = body[index];
    if (!srcBlock) return;
    const nextBody = { ...article.body };
    for (const [tl, translated] of Object.entries(mapped)) {
      const targetLocale = tl as Locale;
      const currentBlocks = (article.body[targetLocale] ?? []).map(normalizeArticleBlock);
      const padded = body.map((item, i) => currentBlocks[i] ?? item);
      const target = padded[index];
      if (!target) continue;
      if (target.type === "text" && (fieldKey === "heading" || fieldKey === "body")) {
        padded[index] = { ...target, [fieldKey]: translated };
      } else if (target.type === "image" && (fieldKey === "caption" || fieldKey === "alt")) {
        padded[index] = { ...target, [fieldKey]: translated };
      } else if (target.type === "split" && (fieldKey === "heading" || fieldKey === "body" || fieldKey === "alt")) {
        padded[index] = { ...target, [fieldKey]: translated };
      }
      nextBody[targetLocale] = padded;
    }
    change({ body: nextBody });
  }

  function confirmDeleteArticle() {
    if (!pendingDelete) return;
    onRemove(pendingDelete);
    if (selected === pendingDelete) select(null);
    setPendingDelete(null);
  }

  const deleteModal = (
    <ConfirmModal
      open={Boolean(pendingDelete)}
      uiLang={uiLang}
      title={uiLang === "en" ? "Delete Journal Article" : "حذف المقال"}
      message={t.confirmDeleteArticle}
      onConfirm={confirmDeleteArticle}
      onCancel={() => setPendingDelete(null)}
    />
  );

  if (!article) {
    return (
      <>
        <EntryManager
          entries={entries}
          locale={locale}
          uiLang={uiLang}
          categories={[
            { id: "company", label: t.company },
            { id: "season", label: t.season },
            { id: "product", label: t.product },
          ]}
          emptyText={t.emptyArticles}
          urlPrefix="/journal"
          onAdd={(slug, titleEn) => { onAdd(newArticle(slug, titleEn)); select(slug); }}
          onSelect={(slug) => select(slug)}
          onDelete={(slug) => setPendingDelete(slug)}
        />
        {deleteModal}
      </>
    );
  }

  const englishBlocksReady = Boolean(article.body.en?.length && article.body.en.every(isArticleBlockComplete));
  const previewPath = locale === "en" ? `/journal/${article.slug}` : `/${locale}/journal/${article.slug}`;
  const categoryLabel =
    article.category === "company" ? t.company : article.category === "season" ? t.season : t.product;
  const firstParagraph = body.find((b) => b.type === "text" || b.type === "split")?.body?.trim() ?? "";
  const previewSummary = (article.summary[locale] || article.summary.en || firstParagraph).trim();

  return (
    <div className={styles.sections}>
      {deleteModal}
      <article className={styles.editor} key={article.slug}>
        <div className={styles.recordHeader}>
          <div className={styles.fieldActions}>
            <button type="button" className={styles.outline} onClick={() => select(null)}>
              <ArrowIcon direction="right" rtl={uiLang === "en"} /> {uiLang === "en" ? "All Journals" : "كل المقالات"}
            </button>
            <div>
              <h3 dir="auto">{article.title[locale] || article.title.en || t.newSlug}</h3>
              <code dir="ltr">/journal/{article.slug}</code>
            </div>
          </div>
          <div className={styles.fieldActions}>
            <CheckField label={t.published} value={article.published} onChange={(published) => change({ published })} />
            <button type="button" className={styles.outline} disabled={translating} onClick={() => autoTranslateArticle(false)}>
              {translating
                ? (uiLang === "en" ? "Translating…" : "جاري الترجمة…")
                : (uiLang === "en" ? "Translate New & Edited" : "ترجمة الفارغة والمعدّلة")}
            </button>
            <button type="button" className={styles.outline} disabled={translating} onClick={() => autoTranslateArticle(true)}>
              {uiLang === "en" ? "Re-translate All" : "إعادة ترجمة الكل"}
            </button>
            {article.published && (
              <a
                href={previewPath}
                target="_blank"
                rel="noreferrer"
                className={styles.outline}
              >
                {uiLang === "en" ? "Preview on Site" : "معاينة على الموقع"} <ArrowIcon direction="up-right" rtl={uiLang === "ar"} />
              </a>
            )}
            <button type="button" className={styles.danger} onClick={() => setPendingDelete(article.slug)}>
              {uiLang === "en" ? "Delete Article" : "حذف المقال"}
            </button>
          </div>
        </div>
        {onLocaleChange && (
          <div className={styles.langPills} role="group" aria-label={uiLang === "en" ? "Language completion" : "حالة الترجمة للغات"}>
            {(Object.keys(languageNames) as Locale[]).map((lang) => {
              const done = Boolean(article.title[lang]?.trim() && (article.body[lang]?.length ?? 0) > 0);
              return (
                <button
                  key={lang}
                  type="button"
                  className={styles.langPill}
                  aria-pressed={locale === lang}
                  onClick={() => onLocaleChange(lang)}
                >
                  <span className={styles.langDot} data-done={done} aria-hidden="true" />
                  <span>{languageNames[lang]}</span>
                </button>
              );
            })}
          </div>
        )}
        {translateMsg && (
          <p role="status" className={translateMsg.isError ? styles.error : undefined}>
            {translateMsg.text}
          </p>
        )}

        <div className={styles.productStudioLayout}>
          <div className={styles.sections}>
            <fieldset className={styles.group}>
              <legend>{uiLang === "en" ? "Title & Cover" : "العنوان وصورة الغلاف"}</legend>
              <div className={styles.grid}>
                <LocalizedField
                  label={uiLang === "en" ? "Article Title" : "عنوان المقال"}
                  locale={locale}
                  value={article.title}
                  maxLength={120}
                  onChange={(title) => change({ title })}
                />
                <SelectField
                  label={uiLang === "en" ? "Category" : "تصنيف المقال"}
                  value={article.category}
                  onChange={(value) => change({ category: value as CmsArticle["category"] })}
                >
                  <option value="company">{t.company}</option>
                  <option value="season">{t.season}</option>
                  <option value="product">{t.product}</option>
                </SelectField>
              </div>
              <ImageField
                label={uiLang === "en" ? "Cover Image" : "صورة غلاف المقال"}
                value={article.image}
                onChange={(image) => change({ image })}
                onBusy={onBusy}
                preset="article"
              />
            </fieldset>

            <fieldset className={styles.group}>
              <legend>{uiLang === "en" ? "Article Content" : "محتوى المقال"}</legend>
              <small>
                {uiLang === "en"
                  ? "Write paragraphs, add standalone photos, or combine text + photo blocks in any order."
                  : "اكتب فقرات المقال، أو أضف صوراً مستقلة، أو أقسام (نص + صورة) بأي ترتيب."}
              </small>
              {body.length === 0 && (
                <p className={styles.note}>
                  {uiLang === "en"
                    ? "No content blocks yet for this language. Use the buttons below to add your first section."
                    : "لا توجد أقسام بعد في هذه اللغة. استخدم الأزرار بالأسفل لإضافة أول فقرة أو صورة."}
                </p>
              )}
              {body.map((block, index) => {
                const typeLabel =
                  block.type === "image"
                    ? (uiLang === "en" ? "Image Block" : "صورة")
                    : block.type === "split"
                      ? (uiLang === "en" ? "Text + Image" : "نص + صورة")
                      : (uiLang === "en" ? "Text Section" : "فقرة نصية");
                return (
                  <div className={styles.subCard} key={`${block.type}-${index}`}>
                    <div className={styles.recordHeader}>
                      <span className={styles.blockBadge}>{index + 1}. {typeLabel}</span>
                      <div className={styles.fieldActions}>
                        <button type="button" className={styles.outline} disabled={index === 0} onClick={() => moveBlock(index, -1)} aria-label="Move up">↑</button>
                        <button type="button" className={styles.outline} disabled={index === body.length - 1} onClick={() => moveBlock(index, 1)} aria-label="Move down">↓</button>
                        <button type="button" className={styles.textButton} onClick={() => editBody(body.filter((_, i) => i !== index))}>
                          {uiLang === "en" ? "Remove" : "حذف"}
                        </button>
                      </div>
                    </div>

                    {block.type === "text" && (
                      <>
                        <Field
                          label={uiLang === "en" ? "Section heading (optional)" : "عنوان فرعي (اختياري)"}
                          value={block.heading}
                          maxLength={240}
                          dir={locale === "ar" ? "rtl" : "ltr"}
                          onChange={(heading) => updateBlock(index, { ...block, heading })}
                          labelAction={<TranslateIconButton text={block.heading} locale={locale} onTranslated={(tr) => applyBlockFieldTranslation(index, "heading", tr)} />}
                        />
                        <Field
                          label={uiLang === "en" ? "Paragraph text" : "نص الفقرة"}
                          value={block.body}
                          maxLength={8000}
                          dir={locale === "ar" ? "rtl" : "ltr"}
                          multiline
                          onChange={(value) => updateBlock(index, { ...block, body: value })}
                          labelAction={<TranslateIconButton text={block.body} locale={locale} onTranslated={(tr) => applyBlockFieldTranslation(index, "body", tr)} />}
                        />
                      </>
                    )}

                    {block.type === "image" && (
                      <>
                        <ImageField
                          label={uiLang === "en" ? "Article image" : "صورة داخل المقال"}
                          value={block.image}
                          onChange={(image) => updateBlock(index, { ...block, image })}
                          onBusy={onBusy}
                          preset="article"
                        />
                        <div className={styles.grid}>
                          <Field
                            label={uiLang === "en" ? "Image caption (optional)" : "تعليق أسفل الصورة (اختياري)"}
                            value={block.caption ?? ""}
                            maxLength={240}
                            dir={locale === "ar" ? "rtl" : "ltr"}
                            onChange={(caption) => updateBlock(index, { ...block, caption })}
                            labelAction={<TranslateIconButton text={block.caption ?? ""} locale={locale} onTranslated={(tr) => applyBlockFieldTranslation(index, "caption", tr)} />}
                          />
                          <Field
                            label={uiLang === "en" ? "Image alt text (optional)" : "وصف الصورة (اختياري)"}
                            value={block.alt ?? ""}
                            maxLength={240}
                            dir={locale === "ar" ? "rtl" : "ltr"}
                            onChange={(alt) => updateBlock(index, { ...block, alt })}
                            labelAction={<TranslateIconButton text={block.alt ?? ""} locale={locale} onTranslated={(tr) => applyBlockFieldTranslation(index, "alt", tr)} />}
                          />
                        </div>
                      </>
                    )}

                    {block.type === "split" && (
                      <>
                        <div className={styles.field}>
                          <span>{uiLang === "en" ? "Side-by-side layout on website" : "ترتيب النص والصورة في نفس الصف"}</span>
                          <div className={styles.filterPills}>
                            <button
                              type="button"
                              className={styles.outline}
                              aria-pressed={(block.mediaSide ?? "right") === "right"}
                              onClick={() => updateBlock(index, { ...block, mediaSide: "right" })}
                            >
                              {uiLang === "en" ? "Text first · Image second" : "النص أولاً · ثم الصورة"}
                            </button>
                            <button
                              type="button"
                              className={styles.outline}
                              aria-pressed={block.mediaSide === "left"}
                              onClick={() => updateBlock(index, { ...block, mediaSide: "left" })}
                            >
                              {uiLang === "en" ? "Image first · Text second" : "الصورة أولاً · ثم النص"}
                            </button>
                          </div>
                        </div>
                        <div className={styles.grid}>
                          <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
                            <Field
                              label={uiLang === "en" ? "Section heading (optional)" : "عنوان فرعي (اختياري)"}
                              value={block.heading}
                              maxLength={240}
                              dir={locale === "ar" ? "rtl" : "ltr"}
                              onChange={(heading) => updateBlock(index, { ...block, heading })}
                              labelAction={<TranslateIconButton text={block.heading} locale={locale} onTranslated={(tr) => applyBlockFieldTranslation(index, "heading", tr)} />}
                            />
                            <Field
                              label={uiLang === "en" ? "Text beside the image" : "النص بجانب الصورة"}
                              value={block.body}
                              maxLength={8000}
                              dir={locale === "ar" ? "rtl" : "ltr"}
                              multiline
                              onChange={(value) => updateBlock(index, { ...block, body: value })}
                              labelAction={<TranslateIconButton text={block.body} locale={locale} onTranslated={(tr) => applyBlockFieldTranslation(index, "body", tr)} />}
                            />
                          </div>
                          <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
                            <ImageField
                              label={uiLang === "en" ? "Side image" : "الصورة الجانبية"}
                              value={block.image}
                              onChange={(image) => updateBlock(index, { ...block, image })}
                              onBusy={onBusy}
                              preset="article"
                            />
                            <Field
                              label={uiLang === "en" ? "Image alt text (optional)" : "وصف الصورة (اختياري)"}
                              value={block.alt ?? ""}
                              maxLength={240}
                              dir={locale === "ar" ? "rtl" : "ltr"}
                              onChange={(alt) => updateBlock(index, { ...block, alt })}
                              labelAction={<TranslateIconButton text={block.alt ?? ""} locale={locale} onTranslated={(tr) => applyBlockFieldTranslation(index, "alt", tr)} />}
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
              <div className={styles.addBlockBar}>
                <button className={styles.outline} type="button" onClick={() => editBody([...body, { type: "text", heading: "", body: "" }])}>
                  {uiLang === "en" ? "+ Add Text Section" : "+ إضافة فقرة نصية"}
                </button>
                <button className={styles.outline} type="button" onClick={() => editBody([...body, { type: "image", image: "", caption: "", alt: "" }])}>
                  {uiLang === "en" ? "+ Add Image" : "+ إضافة صورة"}
                </button>
                <button className={styles.outline} type="button" onClick={() => editBody([...body, { type: "split", heading: "", body: "", image: "", alt: "", mediaSide: "right" }])}>
                  {uiLang === "en" ? "+ Add Text + Image" : "+ إضافة نص + صورة"}
                </button>
              </div>
            </fieldset>

            <details className={`${styles.group} ${styles.optionalDetails}`}>
              <summary>
                {uiLang === "en" ? "Optional Settings (Custom Excerpt, URL Slug & Cover Alt)" : "إعدادات إضافية اختيارية (مقتطف البطاقة، رابط الصفحة، ووصف الغلاف)"}
              </summary>
              <div style={{ display: "grid", gap: 14, marginTop: 14 }}>
                <SlugField
                  slug={article.slug}
                  existingSlugs={entries.map((entry) => entry.slug)}
                  prefix="/journal"
                  uiLang={uiLang}
                  onCommit={(nextSlug) => {
                    change({ slug: nextSlug });
                    select(nextSlug);
                  }}
                />
                <LocalizedField
                  label={uiLang === "en" ? "Custom Card Excerpt (Optional)" : "مقتطف مخصص لبطاقة المقال (اختياري)"}
                  locale={locale}
                  value={article.summary}
                  maxLength={400}
                  hint={uiLang === "en"
                    ? "Leave empty to automatically use the opening lines of your article."
                    : "اتركه فارغاً ليتم أخذ أول سطرين من المقال تلقائياً على بطاقة المجلة."}
                  onChange={(summary) => change({ summary })}
                  multiline
                />
                <LocalizedField
                  label={uiLang === "en" ? "Cover Image Alt Text (Optional)" : "وصف صورة الغلاف (اختياري)"}
                  locale={locale}
                  value={article.imageAlt}
                  maxLength={240}
                  onChange={(imageAlt) => change({ imageAlt })}
                />
              </div>
            </details>
          </div>

          <aside className={styles.productStudioSidebar}>
            <div className={styles.studioPreviewBox}>
              <p className={styles.studioSideTitle}>{uiLang === "en" ? "Live Card Preview" : "معاينة بطاقة المقال"}</p>
              <div className={styles.liveCardPreview}>
                <div className={styles.liveCardMedia}>
                  {article.image ? <img src={article.image} alt="" /> : <span>{uiLang === "en" ? "No cover" : "بدون غلاف"}</span>}
                </div>
                <div className={styles.liveCardBody}>
                  <small>{categoryLabel}</small>
                  <strong dir="auto">{article.title[locale] || article.title.en || article.slug}</strong>
                  {previewSummary && (
                    <small dir="auto">{previewSummary.slice(0, 100)}</small>
                  )}
                </div>
              </div>
            </div>

            <div className={styles.studioReadinessBox}>
              <p className={styles.studioSideTitle}>{uiLang === "en" ? "Publish Readiness" : "جاهزية النشر"}</p>
              <ul className={styles.readinessList}>
                <li data-ok={Boolean(article.image)}>
                  <span>{article.image ? "✓" : "•"}</span>
                  <span>{uiLang === "en" ? "Cover image uploaded" : "صورة غلاف المقال"}</span>
                </li>
                <li data-ok={Boolean(article.title.en?.trim())}>
                  <span>{article.title.en?.trim() ? "✓" : "•"}</span>
                  <span>{uiLang === "en" ? "English title" : "العنوان بالإنجليزية"}</span>
                </li>
                <li data-ok={englishBlocksReady}>
                  <span>{englishBlocksReady ? "✓" : "•"}</span>
                  <span>{uiLang === "en" ? "Complete English content" : "فقرة إنجليزية مكتملة"}</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </article>
    </div>
  );
}
