"use client";

import { useState, type FormEvent } from "react";
import { EyeIcon } from "./admin-icons";
import styles from "./admin.module.css";

export function AdminLogin({ onSignIn }: { onSignIn: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "بيانات الدخول غير صحيحة.");
        return;
      }
      onSignIn();
    } catch {
      setError("تعذّر الاتصال بالسيرفر.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={styles.loginForm} onSubmit={signIn}>
      <label className={styles.field}>البريد الإلكتروني
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          dir="ltr"
        />
      </label>
      <label className={styles.field}>كلمة المرور
        <div className={styles.passwordWrap}>
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            dir="ltr"
          />
          <button
            type="button"
            className={styles.passwordToggle}
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            aria-pressed={showPassword}
            title={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
          >
            <EyeIcon open={showPassword} />
          </button>
        </div>
      </label>
      <button className={`${styles.primary} ${styles.loginSubmit}`} disabled={busy} type="submit">
        {busy ? "جاري تسجيل الدخول…" : "دخول"}
      </button>
      {error && <p className={styles.loginError} role="alert">{error}</p>}
    </form>
  );
}
