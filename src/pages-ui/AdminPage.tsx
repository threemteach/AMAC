"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AdminDashboard } from "@/features/admin/admin-dashboard";
import { AdminLogin } from "@/features/admin/admin-login";
import styles from "@/features/admin/admin.module.css";
import type { CmsContent } from "@/types/cms";

export function AdminPage({ initial }: { initial: CmsContent }) {
  const [checking, setChecking] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [content, setContent] = useState<CmsContent>(initial);

  async function loadSessionAndContent() {
    setChecking(true);
    try {
      const meRes = await fetch("/api/auth/me");
      if (!meRes.ok) {
        setSignedIn(false);
        return;
      }
      setSignedIn(true);
      const contentRes = await fetch("/api/admin/content");
      if (contentRes.ok) {
        const data = await contentRes.json();
        if (data.content) setContent(data.content);
      }
    } catch {
      setSignedIn(false);
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    loadSessionAndContent();
  }, []);

  if (checking) {
    return (
      <main className={styles.loginChecking} lang="ar" dir="rtl">
        <div className={styles.loginCheckingCard}>
          <div className={styles.loginLogoPill}>
            <Image src="/images/amac-logo.svg" alt="AMAC Group" width={128} height={56} unoptimized />
          </div>
          <h1 className={styles.loginCheckingTitle}>إدارة محتوى AMAC</h1>
          <div className={styles.loginStatusRow}>
            <span className={styles.loginSpinner} aria-hidden="true" />
            <p>جاري التحقق من الجلسة…</p>
          </div>
        </div>
      </main>
    );
  }

  if (signedIn) {
    return <AdminDashboard initial={content} onSignOut={() => setSignedIn(false)} />;
  }

  return (
    <main className={styles.login} lang="ar" dir="rtl">
      <div className={styles.loginArt} aria-hidden="true">
        <Image src="/images/hero-desktop.jpg" alt="" fill sizes="50vw" priority />
        <div className={styles.loginArtOverlay}>
          <Image src="/images/amac-logo.svg" alt="" width={150} height={66} unoptimized />
          <p className={styles.loginArtEyebrow}>AMAC GROUP</p>
          <p className={styles.loginArtTagline}>منصة إدارة المحتوى، المنتجات، وطلبات التصدير</p>
        </div>
      </div>
      <section className={styles.loginPanel}>
        <div className={styles.loginCard}>
          <div className={styles.loginCardHead}>
            <div className={styles.loginLogoPill}>
              <Image src="/images/amac-logo.svg" alt="AMAC Group" width={124} height={55} unoptimized />
            </div>
            <h1>إدارة محتوى AMAC</h1>
            <p className={styles.loginSubtitle}>سجّل الدخول للمتابعة إلى لوحة التحكم</p>
          </div>
          <AdminLogin onSignIn={loadSessionAndContent} />
        </div>
      </section>
    </main>
  );
}
