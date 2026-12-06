"use client";

import { useState } from "react";
import type { ClientQuote, QuoteStatus } from "@/types/quote";
import { adminUiCopy, type AdminUiLang } from "./admin-i18n";
import { SearchIcon } from "./admin-icons";
import { ConfirmModal } from "./ConfirmModal";
import styles from "./admin.module.css";

function csvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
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
  const [expandedId, setExpandedId] = useState<string | null>(quotes[0]?.id ?? null);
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
          <div className={styles.quotesTableWrap}>
            <table className={styles.quotesTable}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>{t.company} / {t.client}</th>
                  <th>{t.product}</th>
                  <th>{t.country}</th>
                  <th>{uiLang === "en" ? "Status" : "الحالة"}</th>
                  <th>{uiLang === "en" ? "Date" : "التاريخ"}</th>
                  <th>{uiLang === "en" ? "Actions" : "إجراءات"}</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => {
                  const isOpen = expandedId === item.id;
                  const noteValue = draftNotes[item.id] ?? item.notes ?? "";
                  const noteDirty = noteValue !== (item.notes ?? "");
                  const replyHref = `mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(`Re: ${item.reference} — ${item.product || "AMAC Group"}`)}&body=${encodeURIComponent(`Dear ${item.name},\n\nThank you for contacting AMAC Group regarding ${item.product || "your enquiry"} (Ref: ${item.reference}).\n\n`)}`;
                  const rowClasses = [
                    isOpen ? styles.quoteRowActive : "",
                    item.status === "new" ? styles.quoteRowNew : "",
                  ].filter(Boolean).join(" ");

                  return (
                    <tr key={item.id} className={rowClasses || undefined}>
                      <td colSpan={7} className={styles.quoteRowCell}>
                        <div className={styles.quoteRowGrid} onClick={() => setExpandedId(isOpen ? null : item.id)}>
                          <div>
                            <span className={styles.quoteRef} dir="ltr">{item.reference}</span>
                          </div>
                          <div>
                            <strong>{item.company || item.name}</strong>
                            <small className={styles.quoteSub}>{item.name}</small>
                          </div>
                          <div>
                            <strong>{item.product || "—"}</strong>
                            {item.volume && <small className={styles.quoteSub}>{item.volume}</small>}
                          </div>
                          <div>{item.country || "—"}</div>
                          <div onClick={(event) => event.stopPropagation()}>
                            <select
                              aria-label={item.reference}
                              value={item.status}
                              onChange={(event) => onStatusChange(item.id, event.target.value as QuoteStatus)}
                              className={styles.statusSelect}
                              data-status={item.status}
                            >
                              <option value="new">{t.new}</option>
                              <option value="contacted">{t.contacted}</option>
                              <option value="closed">{t.closed}</option>
                            </select>
                          </div>
                          <div dir="ltr" className={styles.quoteDate}>
                            {new Date(item.createdAt).toLocaleDateString()}
                          </div>
                          <div className={styles.fieldActions} onClick={(event) => event.stopPropagation()}>
                            <button
                              type="button"
                              className={styles.outline}
                              onClick={() => setExpandedId(isOpen ? null : item.id)}
                            >
                              {isOpen ? (uiLang === "en" ? "Hide" : "إخفاء") : (uiLang === "en" ? "View" : "عرض")}
                            </button>
                            <button
                              type="button"
                              className={styles.danger}
                              onClick={() => setPendingDelete(item.id)}
                            >
                              {t.delete}
                            </button>
                          </div>
                        </div>

                        {isOpen && (
                          <div className={styles.quoteDrawer}>
                            <div className={styles.quoteMeta}>
                              <div><span>{t.client}:</span> <strong>{item.name}</strong></div>
                              <div><span>{t.company}:</span> <strong>{item.company || "—"}</strong></div>
                              <div><span>{t.email}:</span> <a href={`mailto:${item.email}`} dir="ltr">{item.email}</a></div>
                              <div><span>{t.country}:</span> <strong>{item.country || "—"}</strong></div>
                              <div><span>{t.product}:</span> <strong>{item.product || "—"}</strong></div>
                              <div><span>{t.volume}:</span> <strong>{item.volume || "—"}</strong></div>
                              <div><span>{t.submittedAt}:</span> <strong dir="ltr">{new Date(item.createdAt).toLocaleString()}</strong></div>
                            </div>
                            {item.details && <p className={styles.quoteDetails}>{item.details}</p>}
                            <div className={styles.quoteQuickActions}>
                              <a className={styles.primary} href={replyHref}>{t.replyEmail}</a>
                              <button type="button" className={styles.outline} onClick={() => copySummary(item)}>
                                {copiedId === item.id ? t.copied : t.copySummary}
                              </button>
                              {item.status === "new" && (
                                <button type="button" className={styles.outline} onClick={() => onStatusChange(item.id, "contacted")}>
                                  {t.markContacted}
                                </button>
                              )}
                              {item.status !== "closed" ? (
                                <button type="button" className={styles.outline} onClick={() => onStatusChange(item.id, "closed")}>
                                  {t.markClosed}
                                </button>
                              ) : (
                                <button type="button" className={styles.outline} onClick={() => onStatusChange(item.id, "new")}>
                                  {t.reopen}
                                </button>
                              )}
                            </div>
                            <div className={styles.quoteNotes}>
                              <textarea
                                rows={2}
                                placeholder={t.notesPlaceholder}
                                value={noteValue}
                                onChange={(event) => setDraftNotes({ ...draftNotes, [item.id]: event.target.value })}
                              />
                              <div className={styles.quoteNotesActions}>
                                <button
                                  type="button"
                                  className={styles.primary}
                                  disabled={!noteDirty || savingNoteId === item.id}
                                  onClick={() => handleSaveNotes(item.id, noteValue)}
                                >
                                  {savingNoteId === item.id ? "..." : t.saveNotes}
                                </button>
                                {savedNoteId === item.id && <span className={styles.noteSavedTag}>{t.noteSaved}</span>}
                              </div>
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
