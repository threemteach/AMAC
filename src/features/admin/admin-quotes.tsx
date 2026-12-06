"use client";

import { useRef, useState } from "react";
import type { ClientQuote, QuoteStatus } from "@/types/quote";
import { adminUiCopy, type AdminUiLang } from "./admin-i18n";
import { SearchIcon } from "./admin-icons";
import { ConfirmModal } from "./ConfirmModal";
import styles from "./admin.module.css";

function csvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

function parseQuoteDetails(details: string, fallbackProduct: string): { products: string[]; message: string } {
  const trimmed = details.trim();
  if (!trimmed) {
    return { products: fallbackProduct ? [fallbackProduct] : [], message: "" };
  }

  const lines = trimmed.split(/\r?\n/);
  const products: string[] = [];
  const rest: string[] = [];
  let inProductsBlock = false;

  for (const line of lines) {
    const clean = line.trim();
    if (/^(Selected products|Requested products|المنتجات المختارة|المنتجات المطلوبة|Produits sélectionnés|Ausgewählte Produkte|Prodotti selezionati|Выбранные товары|Productos seleccionados):$/i.test(clean)) {
      inProductsBlock = true;
      continue;
    }
    if (inProductsBlock && /^\d+\.\s+/.test(clean)) {
      products.push(clean.replace(/^\d+\.\s+/, ""));
      continue;
    }
    if (inProductsBlock && clean === "") {
      inProductsBlock = false;
      continue;
    }
    inProductsBlock = false;
    rest.push(line);
  }

  return {
    products: products.length > 0 ? products : (fallbackProduct ? [fallbackProduct] : []),
    message: rest.join("\n").trim(),
  };
}

export function QuotesManager({
  quotes,
  loading = false,
  uiLang,
  onRefresh,
  onStatusChange,
  onNotesSave,
  onDelete,
}: {
  quotes: ClientQuote[];
  loading?: boolean;
  uiLang: AdminUiLang;
  onRefresh?: () => void;
  onStatusChange: (id: string, status: QuoteStatus) => void;
  onNotesSave: (id: string, notes: string) => Promise<void> | void;
  onDelete: (id: string) => void;
}) {
  const t = adminUiCopy[uiLang].quotes;
  const [filter, setFilter] = useState<QuoteStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const detailPaneRef = useRef<HTMLDivElement>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const q = search.trim().toLowerCase();
  const visible = quotes.filter((item) => {
    const matchesStatus = filter === "all" || item.status === filter;
    const matchesSearch =
      !q ||
      [
        item.reference,
        item.name,
        item.company,
        item.email,
        item.country,
        item.product,
        item.volume,
        item.details,
        item.notes ?? "",
      ].some((field) => field.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  const activeItem = selectedId ? (visible.find((item) => item.id === selectedId) ?? null) : null;

  function exportCsv() {
    const headers = ["Reference", "Status", "Date", "Client", "Company", "Email", "Country", "Product", "Volume", "Details", "Internal Notes"];
    const rows = visible.map((item) =>
      [
        item.reference,
        item.status,
        new Date(item.createdAt).toISOString(),
        item.name,
        item.company,
        item.email,
        item.country,
        item.product,
        item.volume,
        item.details,
        item.notes ?? "",
      ]
        .map(csvCell)
        .join(","),
    );
    const csv = "\uFEFF" + [headers.map(csvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `amac-quotes-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function copySummary(item: ClientQuote) {
    const summary = [
      `Ref: ${item.reference}`,
      `Client: ${item.name}`,
      item.company ? `Company: ${item.company}` : "",
      `Email: ${item.email}`,
      item.country ? `Country: ${item.country}` : "",
      item.product ? `Product: ${item.product}` : "",
      item.volume ? `Volume: ${item.volume}` : "",
      item.details ? `Details: ${item.details}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 2000);
    } catch {
      // Clipboard unavailable in restricted context
    }
  }

  async function handleSaveNotes(id: string, noteValue: string) {
    setSavingNoteId(id);
    setSavedNoteId(null);
    try {
      await onNotesSave(id, noteValue);
      setSavedNoteId(id);
      setTimeout(() => setSavedNoteId((curr) => (curr === id ? null : curr)), 2500);
    } finally {
      setSavingNoteId(null);
    }
  }

  const parsedActive = activeItem ? parseQuoteDetails(activeItem.details, activeItem.product) : null;
  const noteValue = activeItem ? (draftNotes[activeItem.id] ?? activeItem.notes ?? "") : "";
  const noteDirty = activeItem ? noteValue !== (activeItem.notes ?? "") : false;
  const replyHref = activeItem
    ? `mailto:${encodeURIComponent(activeItem.email)}?subject=${encodeURIComponent(`Re: ${activeItem.reference} — ${activeItem.product || "AMAC Group"}`)}&body=${encodeURIComponent(`Dear ${activeItem.name},\n\nThank you for contacting AMAC Group regarding ${activeItem.product || "your enquiry"} (Ref: ${activeItem.reference}).\n\n`)}`
    : "";

  return (
    <div className={styles.sections}>
      <ConfirmModal
        open={Boolean(pendingDelete)}
        uiLang={uiLang}
        title={uiLang === "en" ? "Delete Client Quote" : "حذف طلب عرض السعر"}
        message={t.confirmDelete}
        onConfirm={() => {
          if (pendingDelete) onDelete(pendingDelete);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
      <section className={styles.panel}>
        <div className={styles.quotesToolbar}>
          <div className={styles.filterPills}>
            {(["all", "new", "contacted", "closed"] as const).map((status) => (
              <button
                key={status}
                type="button"
                className={styles.outline}
                aria-pressed={filter === status}
                onClick={() => setFilter(status)}
              >
                {t[status]} (
                {status === "all" ? quotes.length : quotes.filter((item) => item.status === status).length})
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
            {onRefresh && (
              <button type="button" className={styles.outline} onClick={onRefresh} disabled={loading}>
                {loading ? t.refreshing : t.refresh}
              </button>
            )}
            <button type="button" className={styles.outline} onClick={exportCsv} disabled={visible.length === 0}>
              {t.exportCsv}
            </button>
          </div>
        </div>

        {loading && quotes.length === 0 ? (
          <p className={styles.empty}>{t.loading}</p>
        ) : visible.length === 0 ? (
          <p className={styles.empty}>{t.empty}</p>
        ) : (
          <div className={styles.quotesSplit}>
            <div className={styles.quotesListPane} role="listbox" aria-label={uiLang === "en" ? "Client requests" : "قائمة الطلبات"}>
              {visible.map((item) => {
                const isSelected = activeItem?.id === item.id;
                const parsed = parseQuoteDetails(item.details, item.product);
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`${styles.quoteListCard} ${isSelected ? styles.quoteListCardActive : ""} ${item.status === "new" ? styles.quoteListCardNew : ""}`}
                    onClick={() => {
                      setSelectedId(item.id);
                      if (typeof window !== "undefined" && window.innerWidth <= 960) {
                        requestAnimationFrame(() => {
                          detailPaneRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                        });
                      }
                    }}
                  >
                    <div className={styles.quoteListTop}>
                      <span className={styles.quoteRef} dir="ltr">{item.reference}</span>
                      <span className={styles.quoteStatusPill} data-status={item.status}>
                        {t[item.status]}
                      </span>
                    </div>
                    <strong className={styles.quoteListTitle}>{item.company || item.name}</strong>
                    <div className={styles.quoteListSub}>
                      <span>{item.name}</span>
                      {item.country && <span>· {item.country}</span>}
                    </div>
                    <div className={styles.quoteListFooter}>
                      <span className={styles.quoteListProduct}>
                        {parsed.products.length > 1
                          ? `${parsed.products[0]} (+${parsed.products.length - 1})`
                          : (parsed.products[0] || "—")}
                      </span>
                      <span className={styles.quoteDate} dir="ltr">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {activeItem && parsedActive ? (
              <div ref={detailPaneRef} className={styles.quoteDetailPane}>
                <div className={styles.quoteDetailHeader}>
                  <div>
                    <div className={styles.quoteDetailTitleRow}>
                      <span className={styles.quoteRef} dir="ltr">{activeItem.reference}</span>
                      <span className={styles.quoteStatusPill} data-status={activeItem.status}>
                        {t[activeItem.status]}
                      </span>
                    </div>
                    <h3 className={styles.quoteDetailHeading}>{activeItem.company || activeItem.name}</h3>
                    <p className={styles.quoteDetailSub} dir="ltr">
                      {new Date(activeItem.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className={styles.quoteDetailHeaderActions}>
                    <select
                      aria-label={activeItem.reference}
                      value={activeItem.status}
                      onChange={(event) => onStatusChange(activeItem.id, event.target.value as QuoteStatus)}
                      className={styles.statusSelect}
                      data-status={activeItem.status}
                    >
                      <option value="new">{t.new}</option>
                      <option value="contacted">{t.contacted}</option>
                      <option value="closed">{t.closed}</option>
                    </select>
                    <button
                      type="button"
                      className={styles.danger}
                      onClick={() => setPendingDelete(activeItem.id)}
                    >
                      {t.delete}
                    </button>
                  </div>
                </div>

                <div className={styles.quoteInfoGrid}>
                  <div className={styles.quoteInfoCard}>
                    <span>{t.client}</span>
                    <strong>{activeItem.name}</strong>
                  </div>
                  <div className={styles.quoteInfoCard}>
                    <span>{t.company}</span>
                    <strong>{activeItem.company || "—"}</strong>
                  </div>
                  <div className={styles.quoteInfoCard}>
                    <span>{t.email}</span>
                    <a href={`mailto:${activeItem.email}`} dir="ltr">{activeItem.email}</a>
                  </div>
                  <div className={styles.quoteInfoCard}>
                    <span>{t.country}</span>
                    <strong>{activeItem.country || "—"}</strong>
                  </div>
                </div>

                <div className={styles.quoteSectionBox}>
                  <h4>{t.product} ({parsedActive.products.length})</h4>
                  {parsedActive.products.length > 0 ? (
                    <ol className={styles.quoteProductList}>
                      {parsedActive.products.map((prod, idx) => (
                        <li key={`${idx}-${prod}`}>{prod}</li>
                      ))}
                    </ol>
                  ) : (
                    <p className={styles.quoteMuted}>—</p>
                  )}
                  {activeItem.volume && (
                    <p className={styles.quoteVolumeLine}>
                      <span>{t.volume}:</span> <strong>{activeItem.volume}</strong>
                    </p>
                  )}
                </div>

                {parsedActive.message && (
                  <div className={styles.quoteSectionBox}>
                    <h4>{t.details}</h4>
                    <p className={styles.quoteMessageText}>{parsedActive.message}</p>
                  </div>
                )}

                <div className={styles.quoteQuickActions}>
                  <a className={styles.primary} href={replyHref}>{t.replyEmail}</a>
                  <button type="button" className={styles.outline} onClick={() => copySummary(activeItem)}>
                    {copiedId === activeItem.id ? t.copied : t.copySummary}
                  </button>
                  {activeItem.status === "new" && (
                    <button type="button" className={styles.outline} onClick={() => onStatusChange(activeItem.id, "contacted")}>
                      {t.markContacted}
                    </button>
                  )}
                  {activeItem.status !== "closed" ? (
                    <button type="button" className={styles.outline} onClick={() => onStatusChange(activeItem.id, "closed")}>
                      {t.markClosed}
                    </button>
                  ) : (
                    <button type="button" className={styles.outline} onClick={() => onStatusChange(activeItem.id, "new")}>
                      {t.reopen}
                    </button>
                  )}
                </div>

                <div className={styles.quoteSectionBox}>
                  <h4>{t.notes}</h4>
                  <div className={styles.quoteNotes}>
                    <textarea
                      rows={3}
                      placeholder={t.notesPlaceholder}
                      value={noteValue}
                      onChange={(event) => setDraftNotes({ ...draftNotes, [activeItem.id]: event.target.value })}
                    />
                    <div className={styles.quoteNotesActions}>
                      <button
                        type="button"
                        className={styles.primary}
                        disabled={!noteDirty || savingNoteId === activeItem.id}
                        onClick={() => handleSaveNotes(activeItem.id, noteValue)}
                      >
                        {savingNoteId === activeItem.id ? "..." : t.saveNotes}
                      </button>
                      {savedNoteId === activeItem.id && <span className={styles.noteSavedTag}>{t.noteSaved}</span>}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className={styles.quoteDetailEmpty}>
                <p>{uiLang === "en" ? "Select a request from the list to view its details." : "اختر طلباً من القائمة لعرض تفاصيله الكاملة."}</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
