"use client";

import { useId, useState, type ChangeEvent, type MouseEvent, type ReactNode } from "react";
import { CheckIcon, GlobeIcon } from "@/components/ui/ArrowIcon";
import { maxUploadBytes, mediaPresets, type MediaPreset } from "@/data/cms-options";
import { languageNames, type Locale } from "@/i18n/config";
import type { LocalizedText } from "@/types/cms";
import { uploadPreviewImage } from "@/services/admin.service";
import styles from "./admin.module.css";

export function Field({ label, labelAction, value, onChange, multiline, dir, type = "text", hint, maxLength }: {
  label: string; labelAction?: ReactNode; value: string; onChange: (value: string) => void; multiline?: boolean;
  dir?: "ltr" | "rtl" | "auto"; type?: "text" | "email" | "url"; hint?: string; maxLength?: number;
}) {
  const id = useId();
  const countLabel = maxLength ? `${value.length}/${maxLength}` : "";
  const footerText = hint && countLabel ? `${hint} · ${countLabel}` : hint || countLabel;
  const labels = { "aria-labelledby": id, "aria-describedby": footerText ? id + "-hint" : undefined };
  return (
    <label className={styles.field}>
      <span className={styles.fieldLabelRow}>
        <span id={id}>{label}</span>
        {labelAction}
      </span>
      {multiline ? <textarea {...labels} rows={3} maxLength={maxLength} dir={dir ?? "auto"} value={value} onChange={(event) => onChange(event.target.value)} />
        : <input {...labels} type={type} maxLength={maxLength} dir={dir ?? "auto"} value={value} onChange={(event) => onChange(event.target.value)} />}
      {footerText && <small id={id + "-hint"}>{footerText}</small>}
    </label>
  );
}

function formatProviderTag(provider?: string): string {
  if (provider === "gemini") return "Gemini";
  if (provider === "google") return "Google";
  if (provider === "mymemory") return "MyMemory";
  if (provider === "mixed") return "AI + Fallback";
  return "";
}

export function TranslateIconButton({
  text,
  locale,
  onTranslated,
}: {
  text: string;
  locale: Locale;
  onTranslated: (translations: Record<string, string>) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<"idle" | "done" | "error">("idle");
  const [statusNote, setStatusNote] = useState("");
  const src = text.trim();
  if (!src) return null;

  async function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setStatus("idle");
    setStatusNote("");
    try {
      const targetLocales = (Object.keys(languageNames) as Locale[]).filter((l) => l !== locale);
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceLocale: locale, targetLocales, texts: [src] }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        provider?: string;
        translations?: Record<string, Record<string, string>>;
      };
      if (!res.ok) {
        setStatus("error");
        setStatusNote(data.error || (locale === "ar" ? "تعذّر الترجمة" : "Failed"));
        setTimeout(() => setStatus("idle"), 4000);
        return;
      }
      const mapped: Record<string, string> = {};
      for (const tl of targetLocales) {
        const translated = data.translations?.[tl]?.[src];
        if (translated) mapped[tl] = translated;
      }
      if (Object.keys(mapped).length === 0) {
        setStatus("error");
        setStatusNote(locale === "ar" ? "لم تعد ترجمة" : "No translation");
        setTimeout(() => setStatus("idle"), 3500);
        return;
      }
      onTranslated(mapped);
      setStatus("done");
      setStatusNote(formatProviderTag(data.provider));
      setTimeout(() => setStatus("idle"), 2400);
    } catch {
      setStatus("error");
      setStatusNote(locale === "ar" ? "خطأ اتصال" : "Network error");
      setTimeout(() => setStatus("idle"), 3500);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className={styles.fieldTranslateWrap}>
      <button
        type="button"
        className={styles.fieldTranslateBtn}
        data-state={status}
        disabled={busy}
        title={
          status === "error"
            ? statusNote
            : (locale === "ar" ? "ترجمة هذا الحقل لباقي اللغات (يستبدل القديم)" : "Translate this field to all other languages")
        }
        onClick={handleClick}
      >
        {busy ? "…" : status === "done" ? <CheckIcon /> : status === "error" ? "!" : <GlobeIcon />}
      </button>
      {status === "done" && statusNote && <span className={styles.fieldTranslateOk}>{statusNote}</span>}
      {status === "error" && statusNote && <span className={styles.fieldTranslateErr} role="alert" title={statusNote}>{statusNote}</span>}
    </span>
  );
}

export function LocalizedField({ locale, value, onChange, ...props }: Omit<Parameters<typeof Field>[0], "value" | "onChange" | "labelAction"> & {
  locale: Locale; value?: LocalizedText; onChange: (next: LocalizedText) => void;
}) {
  return (
    <Field
      {...props}
      dir={locale === "ar" ? "rtl" : "ltr"}
      value={value?.[locale] ?? ""}
      onChange={(next) => onChange({ ...value, [locale]: next })}
      labelAction={(
        <TranslateIconButton
          text={value?.[locale] ?? ""}
          locale={locale}
          onTranslated={(mapped) => onChange({ ...(value ?? {}), ...mapped })}
        />
      )}
    />
  );
}

export function SelectField({ label, value, onChange, children }: {
  label: string; value: string; onChange: (value: string) => void; children: ReactNode;
}) {
  const id = useId();
  return <label className={styles.field}><span id={id}>{label}</span>
    <select aria-labelledby={id} value={value} onChange={(event) => onChange(event.target.value)}>{children}</select>
  </label>;
}

export function CheckField({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return <label className={styles.check}><input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />{label}</label>;
}

export function ImageField({ label, value, preset, onChange, onBusy, optional }: {
  label: string; value: string; preset: MediaPreset; onChange: (value: string) => void;
  onBusy: (change: number) => void; optional?: boolean;
}) {
  const [state, setState] = useState({ busy: false, error: "", info: "" });
  const size = mediaPresets[preset];
  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > maxUploadBytes) {
      setState({ busy: false, error: "حد الرفع 8 MB.", info: "" });
      return;
    }
    setState({ busy: true, error: "", info: "" });
    onBusy(1);
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("preset", preset);
      const response = await fetch("/api/admin/upload", { method: "POST", body: form });
      if (response.ok) {
        const data = await response.json();
        onChange(data.src);
        setState({ busy: false, error: "", info: `${data.width} × ${data.height} px · ${Math.ceil(data.bytes / 1024)} KB · WebP` });
      } else if (response.status === 404) {
        const src = await uploadPreviewImage(file);
        onChange(src);
        setState({ busy: false, error: "", info: `${Math.ceil(file.size / 1024)} KB · Preview` });
      } else {
        const data = await response.json().catch(() => ({}));
        throw new Error(typeof data?.error === "string" ? data.error : "تعذّر رفع الصورة إلى السيرفر.");
      }
    } catch (error) {
      setState({ busy: false, error: error instanceof Error ? error.message : "الرفع فشل.", info: "" });
    } finally {
      onBusy(-1);
    }
  }
  async function removeImage() {
    if (!value || state.busy) return;
    setState({ busy: true, error: "", info: "" });
    onBusy(1);
    try {
      if (value.startsWith("/api/media/")) {
        const response = await fetch("/api/admin/upload", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: value }),
        });
        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.error || "تعذّر حذف الصورة.");
        }
      }
      onChange("");
      setState({ busy: false, error: "", info: "" });
    } catch (error) {
      setState({ busy: false, error: error instanceof Error ? error.message : "تعذّر حذف الصورة.", info: "" });
    } finally {
      onBusy(-1);
    }
  }
  return (
    <div className={styles.mediaField}>
      <div className={styles.mediaPreview}>
        {value ? <img src={value} alt={label} /> : <span>لم تُضَف صورة</span>}
      </div>
      <div className={styles.mediaInfo}>
        <strong>{label}</strong>
        <small>المقاس الموصى به <bdi>{size.width} × {size.height} px</bdi></small>
        <small>الحد الأدنى <bdi>{size.minWidth} × {size.minHeight} px</bdi> · PNG / JPEG / WebP · حتى 8 MB</small>
        {size.transparent && <small>استخدم خلفية شفافة لو الصورة محتاجة دمج مع لون البطاقة.</small>}
        <div className={styles.fieldActions}>
          <label className={styles.outline}>{state.busy ? "جاري التنفيذ…" : "اختيار صورة"}
            <input className={styles.visuallyHidden} type="file" accept="image/png,image/jpeg,image/webp" disabled={state.busy}
              aria-label={label} onChange={choose} />
          </label>
          {value && (
            <button type="button" className={styles.textButton} disabled={state.busy} onClick={removeImage}>
              {optional ? "إزالة" : "حذف الصورة"}
            </button>
          )}
        </div>
        {state.info && <small dir="ltr" role="status">{state.info}</small>}
        {state.error && <small role="alert" className={styles.error}>{state.error}</small>}
      </div>
    </div>
  );
}
