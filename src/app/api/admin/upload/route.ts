import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { maxUploadBytes, mediaPresets, type MediaPreset } from "@/data/cms-options";
import { getSessionAdmin } from "@/lib/auth";
import { invalidateCmsCache, loadCmsFromDb } from "@/lib/cms-server";
import { deleteMediaFile, getPresetFolder, getUploadDir } from "@/lib/media-storage";
import { prisma } from "@/lib/prisma";

const ALLOWED_UPLOAD_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]);
const ALLOWED_SHARP_FORMATS = new Set(["jpeg", "png", "webp", "avif", "gif"]);

export async function POST(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const form = await request.formData();
    const file = form.get("file");
    const presetKey = (form.get("preset") as MediaPreset) || "product";
    const preset = mediaPresets[presetKey] || mediaPresets.product;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }
    if (file.type && !ALLOWED_UPLOAD_TYPES.has(file.type.toLowerCase())) {
      return NextResponse.json({ error: "Unsupported image format." }, { status: 400 });
    }
    if (file.size === 0 || file.size > maxUploadBytes) {
      return NextResponse.json({ error: "Image must be between 1 byte and 8 MB." }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    let srcMeta: { format?: string };
    try {
      srcMeta = await sharp(inputBuffer).metadata();
    } catch {
      return NextResponse.json({ error: "Invalid or corrupted image file." }, { status: 400 });
    }
    if (!srcMeta.format || !ALLOWED_SHARP_FORMATS.has(srcMeta.format)) {
      return NextResponse.json({ error: "Unsupported image format." }, { status: 400 });
    }

    const outputBuffer = await sharp(inputBuffer)
      .rotate()
      .resize(preset.width, preset.height, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 95, alphaQuality: 100, smartSubsample: true })
      .toBuffer();

    const hash = createHash("sha256").update(outputBuffer).digest("hex");
    const filename = `${hash}.webp`;
    const folder = getPresetFolder(presetKey);
    const uploadDir = join(getUploadDir(), folder);
    await mkdir(uploadDir, { recursive: true });
    await writeFile(join(uploadDir, filename), outputBuffer);

    const meta = await sharp(outputBuffer).metadata();
    return NextResponse.json({
      src: `/api/media/${folder}/${filename}`,
      width: meta.width || preset.width,
      height: meta.height || preset.height,
      bytes: outputBuffer.byteLength,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Failed to process uploaded image." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as { url?: string };
    const url = body.url?.trim() || "";
    if (!url) {
      return NextResponse.json({ error: "Image URL is required." }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.product.updateMany({ where: { image: url }, data: { image: "" } });
      await tx.product.updateMany({ where: { featuredImage: url }, data: { featuredImage: "" } });
      await tx.journalArticle.updateMany({ where: { image: url }, data: { image: "" } });
      await tx.certificate.updateMany({ where: { image: url }, data: { image: "" } });

      const products = await tx.product.findMany({ select: { id: true, cutsJson: true, translationsJson: true } });
      for (const product of products) {
        const cuts = Array.isArray(product.cutsJson) ? (product.cutsJson as Array<Record<string, unknown>>) : [];
        const hasCutMatch = cuts.some((cut) => cut?.image === url);
        const translations = (product.translationsJson || {}) as Record<string, unknown>;
        const gallery = Array.isArray(translations.gallery) ? (translations.gallery as string[]) : [];
        const hasGalleryMatch = gallery.includes(url);

        if (hasCutMatch || hasGalleryMatch) {
          await tx.product.update({
            where: { id: product.id },
            data: {
              ...(hasCutMatch
                ? { cutsJson: cuts.map((cut) => (cut?.image === url ? { ...cut, image: "" } : cut)) as any }
                : {}),
              ...(hasGalleryMatch
                ? { translationsJson: { ...translations, gallery: gallery.filter((g) => g !== url) } as any }
                : {}),
            },
          });
        }
      }
    });

    await deleteMediaFile(url);
    invalidateCmsCache();
    await loadCmsFromDb();
    revalidatePath("/", "layout");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete image error:", error);
    return NextResponse.json({ error: "Failed to delete image." }, { status: 500 });
  }
}
