import { join } from "node:path";
import type { MediaPreset } from "@/data/cms-options";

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
