import { unlink } from "node:fs/promises";
import { join } from "node:path";
import type { MediaPreset } from "@/data/cms-options";
import type { CmsContent } from "@/types/cms";

export const SAFE_MEDIA_FILENAME_RE = /^[a-f0-9]{64}\.webp$/;

export const PRESET_FOLDERS: Record<MediaPreset, string> = {
  product: "products",
  article: "articles",
  certificate: "certificates",
};

const ALLOWED_FOLDERS = new Set<string>(Object.values(PRESET_FOLDERS));

export function getPresetFolder(preset: MediaPreset): string {
  return PRESET_FOLDERS[preset] ?? "products";
}

export function isAllowedMediaFolder(folder: string): boolean {
  return ALLOWED_FOLDERS.has(folder);
}

/**
 * Resolves the filesystem directory for uploaded media.
 * Uses UPLOAD_DIR on Hostinger (e.g. outside the Git deploy folder so redeploys don't wipe uploads),
 * and defaults to `<project>/storage/uploads` locally.
 */
export function getUploadDir(): string {
  const configured = process.env.UPLOAD_DIR?.trim();
  return configured || join(process.cwd(), "storage", "uploads");
}

/**
 * Resolves a `/api/media/...` URL to a safe disk path inside `getUploadDir()`, or returns null.
 */
export function parseMediaUrlPath(url: string): string | null {
  if (!url.startsWith("/api/media/")) return null;
  const rel = url.slice("/api/media/".length);
  const segments = rel.split("/");
  if (segments.length === 1 && SAFE_MEDIA_FILENAME_RE.test(segments[0])) {
    return join(getUploadDir(), segments[0]);
  }
  if (
    segments.length === 2 &&
    isAllowedMediaFolder(segments[0]) &&
    SAFE_MEDIA_FILENAME_RE.test(segments[1])
  ) {
    return join(getUploadDir(), segments[0], segments[1]);
  }
  return null;
}

export async function deleteMediaFile(url: string): Promise<void> {
  const filePath = parseMediaUrlPath(url);
  if (!filePath) return;
  try {
    await unlink(filePath);
  } catch (error: unknown) {
    if ((error as NodeJS.ErrnoException)?.code !== "ENOENT") {
      console.error("[media-storage] Failed to delete file:", filePath, error);
    }
  }
}

export function collectMediaUrls(content: Pick<CmsContent, "products" | "articles" | "certificates">): Set<string> {
  const urls = new Set<string>();
  const add = (value?: string) => {
    if (value && value.startsWith("/api/media/")) urls.add(value);
  };
  for (const product of content.products) {
    add(product.image);
    add(product.featuredImage);
    for (const url of product.gallery ?? []) add(url);
    for (const cut of product.cuts) add(cut.image);
  }
  for (const article of content.articles) {
    add(article.image);
  }
  for (const cert of content.certificates) {
    add(cert.image);
  }
  return urls;
}
