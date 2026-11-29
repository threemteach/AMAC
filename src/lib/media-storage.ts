import { join } from "node:path";

export const SAFE_MEDIA_FILENAME_RE = /^[a-f0-9]{64}\.webp$/;

/**
 * Resolves the filesystem directory for uploaded media.
 * Uses UPLOAD_DIR on Hostinger (e.g. outside the Git deploy folder so redeploys don't wipe uploads),
 * and defaults to `<project>/storage/uploads` locally.
 */
export function getUploadDir(): string {
  const configured = process.env.UPLOAD_DIR?.trim();
  return configured || join(process.cwd(), "storage", "uploads");
}
