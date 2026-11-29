"use client";

import { useState } from "react";
import type { ClientQuote, QuoteStatus } from "@/types/quote";
import { adminUiCopy, type AdminUiLang } from "./admin-i18n";
import { ConfirmModal } from "./ConfirmModal";
import styles from "./admin.module.css";

export function QuotesManager({
  quotes,
  uiLang,
  onStatusChange,
  onNotesSave,
  onDelete,
}: {
  quotes: ClientQuote[];
  uiLang: AdminUiLang;
  onStatusChange: (id: string, status: QuoteStatus) => void;
  onNotesSave: (id: string, notes: string) => void;
  onDelete: (id: string) => void;
}) {
  const t = adminUiCopy[uiLang].quotes;
  const [filter, setFilter] = useState<QuoteStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(quotes[0]?.id ?? null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});

  const q = search.trim().toLowerCase();
  const visible = quotes.filter((item) => {
    const matchesStatus = filter === "all" || item.status === filter;
    const matchesSearch =
      !q ||
      [item.reference, item.name, item.company, item.email, item.country, item.product].some((field) =>
        field.toLowerCase().includes(q),
      );
    return matchesStatus && matchesSearch;
  });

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
          <input
            type="search"
            className={styles.searchBox}
            placeholder={t.search}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {visible.length === 0 ? (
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
                  return (
                    <tr key={item.id} className={isOpen ? styles.quoteRowActive : undefined}>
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
                            </div>
                            {item.details && <p className={styles.quoteDetails}>{item.details}</p>}
                            <div className={styles.quoteNotes}>
                              <input
                                type="text"
                                placeholder={t.notesPlaceholder}
                                value={noteValue}
                                onChange={(event) => setDraftNotes({ ...draftNotes, [item.id]: event.target.value })}
                              />
                              <button
                                type="button"
                                className={styles.primary}
                                onClick={() => onNotesSave(item.id, noteValue)}
                              >
                                {t.saveNotes}
                              </button>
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
