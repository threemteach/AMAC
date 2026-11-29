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
      <main className={styles.login} lang="ar" dir="rtl">
        <div className={styles.loginPanel}>
          <Image src="/images/amac-logo.svg" alt="AMAC Group" width={145} height={64} unoptimized />
          <p>جاري التحقق من الجلسة…</p>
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
        <Image src="/images/farm.png" alt="" fill sizes="50vw" priority />
      </div>
      <section className={styles.loginPanel}>
        <Image src="/images/amac-logo.svg" alt="AMAC Group" width={145} height={64} unoptimized />
        <h1>إدارة محتوى AMAC</h1>
        <AdminLogin onSignIn={loadSessionAndContent} />
      </section>
    </main>
  );
}
