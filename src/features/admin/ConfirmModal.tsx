"use client";

import { useEffect, useRef } from "react";
import type { AdminUiLang } from "./admin-i18n";
import styles from "./admin.module.css";

export function ConfirmModal({
  open,
  title,
  message,
  uiLang,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  uiLang: AdminUiLang;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      className={styles.confirmDialog}
      aria-labelledby="confirm-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className={styles.confirmBody}>
        <div className={styles.confirmIcon} aria-hidden="true">!</div>
        <h3 id="confirm-dialog-title">{title}</h3>
        <p>{message}</p>
        <div className={styles.confirmActions}>
          <button type="button" className={styles.outline} onClick={onCancel}>
            {uiLang === "en" ? "Cancel" : "إلغاء"}
          </button>
          <button type="button" className={styles.dangerSolid} onClick={onConfirm}>
            {uiLang === "en" ? "Yes, Delete" : "نعم، حذف"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
