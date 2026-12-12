"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { localeLabels, type Locale } from "@/i18n/config";
import { SiteCredit } from "@/components/layout/SiteCredit";
import styles from "./SiteHeader.module.css";

export function MobileMenu({ children, locale }: { children: ReactNode; locale: Locale }) {
  const labels = localeLabels[locale];
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const sidebar = useRef<HTMLDialogElement>(null);
  const skipFocusReturn = useRef(false);
  const closeTimer = useRef<number | null>(null);
  const panelId = useId();

  function clearCloseTimer() {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }

  function closeDrawer(restoreFocus: boolean) {
    clearCloseTimer();
    skipFocusReturn.current = !restoreFocus;
    if (sidebar.current?.open) {
      sidebar.current.close();
    }
  }

  useEffect(() => {
    const mobileViewport = window.matchMedia("(max-width: 767px)");
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (!event.matches) closeDrawer(false);
    }

    mobileViewport.addEventListener("change", closeOnDesktop);
    return () => {
      mobileViewport.removeEventListener("change", closeOnDesktop);
      clearCloseTimer();
    };
  }, []);

  useEffect(() => {
    closeDrawer(false);
  }, [pathname]);

  return (
    <div className={styles.mobileMenu}>
      <button
        ref={button}
        type="button"
        className={styles.menuToggle}
        aria-label={labels.menu}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          clearCloseTimer();
          skipFocusReturn.current = false;
          sidebar.current?.showModal();
          setOpen(true);
        }}
      >
        <span className={styles.menuIcon} aria-hidden="true" />
      </button>
      <dialog
        ref={sidebar}
        id={panelId}
        className={styles.sidebar}
        aria-label={labels.sidebar}
        onClose={() => {
          clearCloseTimer();
          setOpen(false);
          const shouldRestoreFocus = !skipFocusReturn.current;
          skipFocusReturn.current = false;
          if (shouldRestoreFocus) {
            button.current?.focus();
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeDrawer(true);
            return;
          }
          // Defer closing after link taps so iOS Safari commits navigation before hiding the dialog.
          if (event.target instanceof Element && event.target.closest("a[href]")) {
            clearCloseTimer();
            skipFocusReturn.current = true;
            closeTimer.current = window.setTimeout(() => {
              closeDrawer(false);
            }, 180);
          }
        }}
      >
        <div className={styles.sidebarContent}>
          <button
            type="button"
            className={styles.closeMenu}
            aria-label={labels.close}
            onClick={() => closeDrawer(true)}
          >
            <span className={styles.closeIcon} aria-hidden="true" />
          </button>
          {children}
          <SiteCredit locale={locale} className={styles.sidebarCredit} />
        </div>
      </dialog>
    </div>
  );
}
