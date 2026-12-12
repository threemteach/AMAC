"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { localeLabels, type Locale } from "@/i18n/config";
import { SiteCredit } from "@/components/layout/SiteCredit";
import styles from "./SiteHeader.module.css";

export function MobileMenu({ children, locale }: { children: ReactNode; locale: Locale }) {
  const labels = localeLabels[locale];
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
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
    setOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => button.current?.focus());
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
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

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
          setOpen(true);
        }}
      >
        <span className={styles.menuIcon} aria-hidden="true" />
      </button>
      {open &&
        createPortal(
          <>
            <div
              className={styles.sidebarBackdrop}
              aria-hidden="true"
              onClick={() => closeDrawer(true)}
            />
            <aside
              id={panelId}
              role="dialog"
              aria-modal="true"
              aria-label={labels.sidebar}
              data-open="true"
              className={styles.sidebar}
              onClick={(event) => {
                if (event.target instanceof Element && event.target.closest("a[href]")) {
                  clearCloseTimer();
                  closeTimer.current = window.setTimeout(() => {
                    closeDrawer(false);
                  }, 200);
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
            </aside>
          </>,
          document.body,
        )}
    </div>
  );
}
