import type { CmsContent } from "@/types/cms";

const STORAGE_KEY = "amac_admin_preview_cms";

/**
 * Frontend Preview Mode service for the Admin Dashboard.
 * Saves changes in browser localStorage and previews images using data URLs
 * until the Node.js + Hostinger MySQL backend is connected.
 */
export function loadPreviewCms(defaults: CmsContent): CmsContent {
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return JSON.parse(raw) as CmsContent;
  } catch {
    return defaults;
  }
}

export async function publishPreviewCms(content: CmsContent): Promise<{ revision: number }> {
  const nextRevision = content.revision + 1;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...content, revision: nextRevision }));
  }
  return { revision: nextRevision };
}

export async function uploadPreviewImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("تعذّرت قراءة الصورة."));
    reader.readAsDataURL(file);
  });
}
