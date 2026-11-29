import type { CmsContent, LocalizedText } from "@/types/cms";
import type { Locale } from "@/types/locale";

/**
 * Frontend content service layer.
 * Reads the server-side MySQL CMS cache populated by ensureCmsLoaded().
 */
export function getCms(): CmsContent | null {
  return (globalThis as { __amacCmsCache?: CmsContent | null }).__amacCmsCache ?? null;
}

export function contentText(value: LocalizedText | undefined, locale: Locale, fallback = "") {
  return value?.[locale] || fallback || value?.en || "";
}

export function lines(value: string) {
  return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

export function enquiryRecipient(kind: "general" | "export" | "product") {
  const contacts = getCms()?.contacts;
  if (contacts) return (kind === "general" ? contacts.general : contacts.export) || undefined;
  return kind === "general"
    ? process.env.AMAC_GENERAL_EMAIL?.trim()
    : process.env.AMAC_EXPORT_EMAIL?.trim();
}
