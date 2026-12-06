"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import { languageNames, type Locale } from "@/i18n/config";
import type { CmsContent } from "@/types/cms";
import type { ClientQuote } from "@/types/quote";
import { ArticlesEditor, ProductsEditor } from "./admin-entries";
import { Field, ImageField, SelectField } from "./admin-fields";
import {
  ArticlesIcon,
  CertificatesIcon,
  OverviewIcon,
  ProductsIcon,
  QuotesIcon,
  SignOutIcon,
} from "./admin-icons";
import { adminUiCopy, type AdminUiLang } from "./admin-i18n";
import { QuotesManager } from "./admin-quotes";
import styles from "./admin.module.css";

type Tab = "overview" | "products" | "quotes" | "articles" | "certificates";

const tabIcons: Record<Tab, () => React.JSX.Element> = {
  overview: OverviewIcon,
  products: ProductsIcon,
  quotes: QuotesIcon,
  articles: ArticlesIcon,
  certificates: CertificatesIcon,
};

function describePendingChanges(saved: CmsContent, current: CmsContent, uiLang: AdminUiLang, locale: Locale): string[] {
  if (saved === current) return [];
  const changes: string[] = [];
  const ar = uiLang === "ar";

  const savedProducts = new Map(saved.products.map((p) => [p.slug, p]));
  const currentProducts = new Map(current.products.map((p) => [p.slug, p]));
  for (const [slug, item] of currentProducts) {
    const name = item.title[locale] || item.title.en || item.title.ar || slug;
    const prev = savedProducts.get(slug);
    if (!prev) changes.push(ar ? `إضافة منتج: ${name}` : `Added product: ${name}`);
    else if (JSON.stringify(prev) !== JSON.stringify(item)) changes.push(ar ? `تعديل منتج: ${name}` : `Edited product: ${name}`);
  }
  for (const [slug, prev] of savedProducts) {
    if (!currentProducts.has(slug)) {
      const name = prev.title[locale] || prev.title.en || prev.title.ar || slug;
      changes.push(ar ? `حذف منتج: ${name}` : `Deleted product: ${name}`);
    }
  }
  if (saved.products.length === current.products.length && saved.products.some((p, i) => p.slug !== current.products[i]?.slug)) {
    changes.push(ar ? "إعادة ترتيب المنتجات" : "Reordered products");
  }

  const savedArticles = new Map(saved.articles.map((a) => [a.slug, a]));
  const currentArticles = new Map(current.articles.map((a) => [a.slug, a]));
  for (const [slug, item] of currentArticles) {
    const name = item.title[locale] || item.title.en || item.title.ar || slug;
    const prev = savedArticles.get(slug);
    if (!prev) changes.push(ar ? `إضافة مقال: ${name}` : `Added article: ${name}`);
    else if (JSON.stringify(prev) !== JSON.stringify(item)) changes.push(ar ? `تعديل مقال: ${name}` : `Edited article: ${name}`);
  }
  for (const [slug, prev] of savedArticles) {
    if (!currentArticles.has(slug)) {
      const name = prev.title[locale] || prev.title.en || prev.title.ar || slug;
      changes.push(ar ? `حذف مقال: ${name}` : `Deleted article: ${name}`);
    }
  }

  if (JSON.stringify(saved.certificates) !== JSON.stringify(current.certificates)) {
    changes.push(ar ? "تعديل الشهادات" : "Updated certificates");
  }

  return changes;
}

function isPlainEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== "object") return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((item, i) => isPlainEqual(item, b[i]));
  }
  const objA = a as Record<string, unknown>;
  const objB = b as Record<string, unknown>;
  const keysA = Object.keys(objA).filter((k) => objA[k] !== undefined);
  const keysB = Object.keys(objB).filter((k) => objB[k] !== undefined);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => Object.prototype.hasOwnProperty.call(objB, k) && isPlainEqual(objA[k], objB[k]));
}

export function AdminDashboard({ initial, onSignOut }: { initial: CmsContent; onSignOut?: () => void }) {
  const [uiLang, setUiLang] = useState<AdminUiLang>("ar");
  const [tab, setTab] = useState<Tab>("overview");
  const [locale, setLocale] = useState<Locale>("en");
  const [content, setContent] = useState<CmsContent>(initial);
  const [saved, setSaved] = useState<CmsContent>(initial);
  const [quotes, setQuotes] = useState<ClientQuote[]>([]);
  const [quotesLoading, setQuotesLoading] = useState(true);
  const [uploads, setUploads] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [showChanges, setShowChanges] = useState(false);
  const signingOut = useRef(false);

  const t = adminUiCopy[uiLang];
  const dirty = useMemo(() => !isPlainEqual(saved, content), [saved, content]);
  const pendingChanges = useMemo(
    () => (dirty ? describePendingChanges(saved, content, uiLang, locale) : []),
    [dirty, saved, content, uiLang, locale],
  );
  const onBusy = (change: number) => setUploads((value) => value + change);
  const edit = (update: (current: CmsContent) => CmsContent) => {
    setContent(update);
    setStatus("");
    setError("");
  };

  const refreshQuotes = useCallback(async () => {
    setQuotesLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/quotes", { cache: "no-store" });
      if (!res.ok) throw new Error(t.saveErr);
      const data = await res.json();
      if (Array.isArray(data?.quotes)) setQuotes(data.quotes);
    } catch {
      setError(t.saveErr);
    } finally {
      setQuotesLoading(false);
    }
  }, [t.saveErr]);

  useEffect(() => {
    void refreshQuotes();
  }, [refreshQuotes]);

  useEffect(() => {
    if (!dirty) return;
    function confirmLeave(event: BeforeUnloadEvent) {
      if (!signingOut.current) event.preventDefault();
    }
    window.addEventListener("beforeunload", confirmLeave);
    return () => window.removeEventListener("beforeunload", confirmLeave);
  }, [dirty]);

  async function publish() {
    if (uploads || publishing || !dirty) return;
    const snapshot = content;
    setPublishing(true);
    setError("");
    setStatus("");
    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(snapshot),
      });
      if (response.ok) {
        const result = await response.json();
        const next = { ...snapshot, revision: result.revision as number };
        setContent((current) => current === snapshot ? next : { ...current, revision: next.revision });
        setSaved(next);
        setStatus(t.savedMsg);
      } else {
        const errBody = await response.json().catch(() => null);
        const rawMsg = typeof errBody?.error === "string" ? errBody.error : "";
        const localizedErr =
          uiLang === "ar"
            ? rawMsg.includes("An English title is required.")
              ? "يجب إدخال الاسم بالإنجليزية للمنتج."
              : rawMsg.includes("Published products need an image.")
                ? "المنتج المنشور يجب أن يحتوي على صورة رئيسية قبل الحفظ."
                : rawMsg.includes("Published articles need a cover, title and complete sections in English.")
                  ? "المقال المنشور يجب أن يحتوي على صورة غلاف وعنوان إنجليزي وفقرة مكتملة بالإنجليزية."
                  : rawMsg.includes("Choose an image.")
                    ? "يجب اختيار صورة للشهادة."
                    : rawMsg.includes("must match pattern /^[a-z0-9]+(?:-[a-z0-9]+)*$/")
                      ? `الرابط (Slug) غير صالح (${rawMsg.split(":")[0] || "slug"}) — تأكد من عدم وجود شرطتين متتاليتين أو مسافات.`
                      : rawMsg || t.saveErr
            : rawMsg || t.saveErr;
        setError(localizedErr);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.saveErr);
    } finally {
      setPublishing(false);
    }
  }

  async function signOut() {
    if (dirty && !window.confirm(t.confirmLeave)) return;
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    signingOut.current = true;
    if (onSignOut) onSignOut();
    else window.location.replace("/admin");
  }

  function editCertificate(index: number, change: Partial<CmsContent["certificates"][number]>) {
    edit((current) => ({
      ...current, certificates: current.certificates.map((item, i) => i === index ? { ...item, ...change } : item),
    }));
  }

  const publishedProducts = content.products.filter((entry) => entry.published).length;
  const publishedArticles = content.articles.filter((entry) => entry.published).length;
  const newQuotes = quotes.filter((entry) => entry.status === "new").length;
  const contactedQuotes = quotes.filter((entry) => entry.status === "contacted").length;
  const closedQuotes = quotes.filter((entry) => entry.status === "closed").length;
  const fruitsCount = content.products.filter((entry) => entry.category === "fruits").length;
  const vegetablesCount = content.products.filter((entry) => entry.category === "vegetables").length;
  const featuredCount = content.products.filter((entry) => entry.featured).length;
  const draftProducts = content.products.filter((entry) => !entry.published).length;
  const missingPhotoProducts = content.products.filter((entry) => !entry.image).length;
  const missingArabicProducts = content.products.filter((entry) => !entry.title.ar?.trim()).length;
  const missingNutritionProducts = content.products.filter((entry) => !(entry.nutritionRows?.length)).length;
  const recentQuotes = quotes.slice(0, 5);

  return (
    <div className={styles.shell} lang={uiLang} dir={uiLang === "ar" ? "rtl" : "ltr"}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <Image src="/images/amac-logo.svg" alt="AMAC Group" width={116} height={51} unoptimized />
          <span>{t.brandSub}</span>
        </div>
        <nav aria-label={t.navLabel} className={styles.nav}>
          {(Object.keys(t.tabs) as Tab[]).map((id) => {
            const TabIcon = tabIcons[id];
            return (
              <button type="button" key={id} aria-current={id === tab ? "page" : undefined} onClick={() => setTab(id)}>
                <span className={styles.navItemLabel}>
                  <TabIcon />
                  <span>{t.tabs[id]}</span>
                </span>
                {id === "quotes" && newQuotes > 0 && <span className={styles.badge}>{newQuotes}</span>}
              </button>
            );
          })}
        </nav>
        <div className={styles.sidebarEnd}>
          <div className={styles.uiLangSwitch} role="group" aria-label={t.uiLangLabel}>
            <button type="button" aria-pressed={uiLang === "ar"} onClick={() => setUiLang("ar")}>العربية</button>
            <button type="button" aria-pressed={uiLang === "en"} onClick={() => setUiLang("en")}>English</button>
          </div>
          <a href="/" target="_blank" rel="noreferrer">{t.viewSite} <ArrowIcon direction="up-right" rtl={uiLang === "ar"} /></a>
          <button type="button" className={styles.signOutBtn} onClick={signOut}>
            <span className={styles.navItemLabel}>
              <SignOutIcon />
              <span>{t.signOut}</span>
            </span>
          </button>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.toolbar}>
          <div className={styles.toolbarTitleGroup}>
            <h1>{t.tabs[tab]}</h1>
            <div className={styles.status} aria-live="polite">
              {error ? (
                <p className={styles.error} role="alert">{error}</p>
              ) : (
                <p data-state={uploads ? "busy" : dirty ? "dirty" : "clean"}>
                  {status || (uploads ? t.uploadingMsg : dirty ? t.dirtyMsg : t.cleanMsg)}
                </p>
              )}
            </div>
          </div>
          <div className={styles.tools}>
            {(tab === "products" || tab === "articles") && (
              <SelectField label={t.contentLang} value={locale} onChange={(value) => setLocale(value as Locale)}>
                {(Object.keys(languageNames) as Locale[]).map((lang) => <option key={lang} value={lang}>{languageNames[lang]}</option>)}
              </SelectField>
            )}
            {(tab === "products" || tab === "articles" || tab === "certificates") && (
              <button type="button" className={styles.primary} disabled={!dirty || publishing || uploads > 0} onClick={publish}>
                {publishing ? t.publishing : t.publish}
              </button>
            )}
          </div>
        </header>

        {tab === "overview" && (
          <>
            <section className={styles.welcome}>
              <div>
                <p>AMAC GROUP</p>
                <h2>{t.welcomeTitle}</h2>
              </div>
            </section>
            <div className={styles.stats}>
              <article className={styles.statCard} onClick={() => setTab("products")} style={{ cursor: "pointer" }}>
                <div className={styles.statCardTop}>
                  <span className={styles.statIcon}><ProductsIcon /></span>
                  <span className={styles.statArrow}><ArrowIcon direction="right" rtl={uiLang === "ar"} /></span>
                </div>
                <strong>{publishedProducts}</strong>
                <span>{t.stats.products}</span>
              </article>
              <article className={styles.statCard} onClick={() => setTab("quotes")} style={{ cursor: "pointer" }}>
                <div className={styles.statCardTop}>
                  <span className={styles.statIcon}><QuotesIcon /></span>
                  <span className={styles.statArrow}><ArrowIcon direction="right" rtl={uiLang === "ar"} /></span>
                </div>
                <strong>{newQuotes}</strong>
                <span>{t.stats.quotes}</span>
              </article>
              <article className={styles.statCard} onClick={() => setTab("articles")} style={{ cursor: "pointer" }}>
                <div className={styles.statCardTop}>
                  <span className={styles.statIcon}><ArticlesIcon /></span>
                  <span className={styles.statArrow}><ArrowIcon direction="right" rtl={uiLang === "ar"} /></span>
                </div>
                <strong>{publishedArticles}</strong>
                <span>{t.stats.articles}</span>
              </article>
              <article className={styles.statCard} onClick={() => setTab("certificates")} style={{ cursor: "pointer" }}>
                <div className={styles.statCardTop}>
                  <span className={styles.statIcon}><CertificatesIcon /></span>
                  <span className={styles.statArrow}><ArrowIcon direction="right" rtl={uiLang === "ar"} /></span>
                </div>
                <strong>{content.certificates.length}</strong>
                <span>{t.stats.certificates}</span>
              </article>
            </div>

            <div className={styles.overviewGrid}>
              <section className={styles.panel}>
                <div className={styles.overviewPanelHead}>
                  <h2>{uiLang === "en" ? "Recent Client Requests" : "أحدث طلبات الأسعار"}</h2>
                  <button type="button" className={styles.textButton} onClick={() => setTab("quotes")}>
                    {uiLang === "en" ? "View all" : "عرض الكل"} ({quotes.length})
                  </button>
                </div>
                {quotesLoading && quotes.length === 0 ? (
                  <p className={styles.empty}>{t.quotes.loading}</p>
                ) : recentQuotes.length === 0 ? (
                  <p className={styles.empty}>{t.quotes.empty}</p>
                ) : (
                  <ul className={styles.recentQuotesList}>
                    {recentQuotes.map((item) => (
                      <li key={item.id}>
                        <button type="button" className={styles.recentQuoteItem} onClick={() => setTab("quotes")}>
                          <div className={styles.recentQuoteTop}>
                            <span className={styles.quoteRef} dir="ltr">{item.reference}</span>
                            <span className={styles.quoteStatusPill} data-status={item.status}>
                              {t.quotes[item.status]}
                            </span>
                          </div>
                          <strong>{item.company || item.name}</strong>
                          <small>
                            {item.product || "—"} {item.country ? `· ${item.country}` : ""}
                          </small>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className={styles.panel}>
                <div className={styles.overviewPanelHead}>
                  <h2>{uiLang === "en" ? "Catalog & Content Health" : "صحة وجاهزية المحتوى"}</h2>
                </div>

                <div className={styles.overviewPillsGrid}>
                  <div className={styles.overviewMiniStat}>
                    <span>{t.records.fruits}</span>
                    <strong>{fruitsCount}</strong>
                  </div>
                  <div className={styles.overviewMiniStat}>
                    <span>{t.records.vegetables}</span>
                    <strong>{vegetablesCount}</strong>
                  </div>
                  <div className={styles.overviewMiniStat}>
                    <span>{uiLang === "en" ? "Featured" : "مميز بالرئيسية"}</span>
                    <strong>{featuredCount}</strong>
                  </div>
                </div>

                <div className={styles.overviewPillsGrid}>
                  <div className={styles.overviewMiniStat}>
                    <span>{t.quotes.new}</span>
                    <strong>{newQuotes}</strong>
                  </div>
                  <div className={styles.overviewMiniStat}>
                    <span>{t.quotes.contacted}</span>
                    <strong>{contactedQuotes}</strong>
                  </div>
                  <div className={styles.overviewMiniStat}>
                    <span>{t.quotes.closed}</span>
                    <strong>{closedQuotes}</strong>
                  </div>
                </div>

                <ul className={styles.readinessList}>
                  <li data-ok={draftProducts === 0}>
                    <span>{draftProducts === 0 ? "✓" : "!"}</span>
                    <span>
                      {draftProducts === 0
                        ? (uiLang === "en" ? "All products are published" : "جميع المنتجات منشورة")
                        : (uiLang === "en" ? `${draftProducts} draft products not published` : `${draftProducts} منتجات مسودة غير منشورة`)}
                    </span>
                  </li>
                  <li data-ok={missingPhotoProducts === 0}>
                    <span>{missingPhotoProducts === 0 ? "✓" : "!"}</span>
                    <span>
                      {missingPhotoProducts === 0
                        ? (uiLang === "en" ? "Every product has a main photo" : "كل المنتجات لها صورة رئيسية")
                        : (uiLang === "en" ? `${missingPhotoProducts} products missing photo` : `${missingPhotoProducts} منتجات بدون صورة رئيسية`)}
                    </span>
                  </li>
                  <li data-ok={missingArabicProducts === 0}>
                    <span>{missingArabicProducts === 0 ? "✓" : "!"}</span>
                    <span>
                      {missingArabicProducts === 0
                        ? (uiLang === "en" ? "Arabic titles complete for all products" : "الأسماء العربية مكتملة لكل المنتجات")
                        : (uiLang === "en" ? `${missingArabicProducts} products missing Arabic title` : `${missingArabicProducts} منتجات ينقصها الاسم العربي`)}
                    </span>
                  </li>
                  <li data-ok={missingNutritionProducts === 0}>
                    <span>{missingNutritionProducts === 0 ? "✓" : "!"}</span>
                    <span>
                      {missingNutritionProducts === 0
                        ? (uiLang === "en" ? "Nutritional tables added for all products" : "الجداول الغذائية مضافة لكل المنتجات")
                        : (uiLang === "en" ? `${missingNutritionProducts} products missing nutrition table` : `${missingNutritionProducts} منتجات بدون جدول غذائي`)}
                    </span>
                  </li>
                </ul>
              </section>
            </div>
          </>
        )}

        {tab === "products" && (
          <ProductsEditor
            entries={content.products}
            locale={locale}
            uiLang={uiLang}
            onLocaleChange={setLocale}
            onBusy={onBusy}
            onAdd={(entry) => edit((current) => ({ ...current, products: [...current.products, entry] }))}
            onChange={(slug, patch) => edit((current) => ({
              ...current,
              products: current.products.map((entry) => entry.slug === slug
                ? { ...entry, ...(typeof patch === "function" ? patch(entry) : patch) } : entry),
            }))}
            onRemove={(slug) => edit((current) => ({ ...current, products: current.products.filter((entry) => entry.slug !== slug) }))}
            onMove={(slug, direction) => edit((current) => {
              const index = current.products.findIndex((entry) => entry.slug === slug);
              const target = index + direction;
              if (index < 0 || target < 0 || target >= current.products.length) return current;
              const next = [...current.products];
              [next[index], next[target]] = [next[target], next[index]];
              return { ...current, products: next };
            })}
          />
        )}

        {tab === "quotes" && (
          <QuotesManager
            quotes={quotes}
            loading={quotesLoading}
            uiLang={uiLang}
            onRefresh={refreshQuotes}
            onStatusChange={async (id, nextStatus) => {
              setError("");
              const previous = quotes;
              setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status: nextStatus } : q)));
              try {
                const res = await fetch("/api/admin/quotes", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id, status: nextStatus }),
                });
                if (!res.ok) throw new Error();
              } catch {
                setQuotes(previous);
                setError(t.saveErr);
              }
            }}
            onNotesSave={async (id, notes) => {
              setError("");
              const res = await fetch("/api/admin/quotes", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, notes }),
              });
              if (!res.ok) {
                setError(t.saveErr);
                throw new Error(t.saveErr);
              }
              const data = await res.json().catch(() => null);
              const savedNotes = data?.quote?.notes ?? notes;
              setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, notes: savedNotes } : q)));
              setStatus(t.savedMsg);
            }}
            onDelete={async (id) => {
              setError("");
              const previous = quotes;
              setQuotes((prev) => prev.filter((q) => q.id !== id));
              try {
                const res = await fetch(`/api/admin/quotes?id=${encodeURIComponent(id)}`, { method: "DELETE" });
                if (!res.ok) throw new Error();
              } catch {
                setQuotes(previous);
                setError(t.saveErr);
              }
            }}
          />
        )}

        {tab === "articles" && (
          <ArticlesEditor
            entries={content.articles}
            locale={locale}
            uiLang={uiLang}
            onLocaleChange={setLocale}
            onBusy={onBusy}
            onAdd={(entry) => edit((current) => ({ ...current, articles: [...current.articles, entry] }))}
            onChange={(slug, patch) => edit((current) => ({
              ...current,
              articles: current.articles.map((entry) => entry.slug === slug
                ? { ...entry, ...(typeof patch === "function" ? patch(entry) : patch) } : entry),
            }))}
            onRemove={(slug) => edit((current) => ({ ...current, articles: current.articles.filter((entry) => entry.slug !== slug) }))}
          />
        )}

        {tab === "certificates" && (
          <div className={styles.sections}>
            <section className={styles.panel}>
              <h2>{t.certificates.heading}</h2>
              <p className={styles.note}>{t.certificates.desc}</p>
              <div className={styles.grid}>
                {content.certificates.map((item, index) => (
                  <div className={styles.subCard} key={index}>
                    <Field label={`${t.certificates.name} ${index + 1}`} value={item.name} onChange={(name) => editCertificate(index, { name })} />
                    <SelectField label={t.certificates.shape} value={item.shape} onChange={(value) => editCertificate(index, { shape: value === "seal" ? "seal" : "wordmark" })}>
                      <option value="seal">{t.certificates.seal}</option>
                      <option value="wordmark">{t.certificates.wordmark}</option>
                    </SelectField>
                    <ImageField label={`${t.certificates.image} ${index + 1}`} preset="certificate" value={item.image} onBusy={onBusy}
                      onChange={(image) => editCertificate(index, { image })} />
                    <div className={styles.fieldActions}>
                      <button type="button" disabled={uploads > 0 || index === 0} className={styles.textButton} onClick={() => edit((current) => {
                        const certificates = [...current.certificates];
                        [certificates[index - 1], certificates[index]] = [certificates[index], certificates[index - 1]];
                        return { ...current, certificates };
                      })}>{t.certificates.moveUp}</button>
                      <button type="button" className={styles.danger} disabled={uploads > 0}
                        onClick={() => edit((current) => ({ ...current, certificates: current.certificates.filter((_, i) => i !== index) }))}>
                        {t.certificates.remove}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button className={styles.outline} type="button" onClick={() => edit((current) => ({
                ...current, certificates: [...current.certificates, { name: "", image: "", shape: "seal" }],
              }))}>{t.certificates.add}</button>
            </section>
          </div>
        )}

        {(dirty || uploads > 0) && (tab === "products" || tab === "articles" || tab === "certificates") && (
          <div className={styles.stickySaveBar} role="region" aria-label={t.publish}>
            {dirty && showChanges && pendingChanges.length > 0 && (
              <div className={styles.changesDrawer} style={{ flex: "1 0 100%", margin: 0 }}>
                <div className={styles.changesDrawerHead}>
                  <strong>{uiLang === "en" ? "Unsaved changes:" : "التعديلات غير المحفوظة:"}</strong>
                </div>
                <ul>
                  {pendingChanges.map((item, idx) => (
                    <li key={`${idx}-${item}`}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className={styles.stickySaveText}>
              <span className={styles.stickySaveDot} aria-hidden="true" />
              {error ? (
                <span className={styles.error} role="alert">{error}</span>
              ) : (
                <span>{uploads > 0 ? t.uploadingMsg : t.dirtyMsg}</span>
              )}
            </div>
            <div className={styles.fieldActions}>
              {dirty && pendingChanges.length > 0 && (
                <button
                  type="button"
                  className={styles.outline}
                  onClick={() => setShowChanges((v) => !v)}
                >
                  {showChanges
                    ? (uiLang === "en" ? "Hide changes" : "إخفاء التعديلات")
                    : (uiLang === "en" ? `View changes (${pendingChanges.length})` : `عرض التعديلات (${pendingChanges.length})`)}
                </button>
              )}
              <button
                type="button"
                className={styles.outline}
                disabled={publishing || uploads > 0}
                onClick={() => {
                  setContent(saved);
                  setShowChanges(false);
                  setStatus("");
                  setError("");
                }}
              >
                {uiLang === "en" ? "Discard Changes" : "تراجع عن التعديلات"}
              </button>
              <button
                type="button"
                className={styles.primary}
                disabled={!dirty || publishing || uploads > 0}
                onClick={publish}
              >
                {publishing ? t.publishing : t.publish}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
