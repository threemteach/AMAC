import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { maxUploadBytes, mediaPresets, type MediaPreset } from "@/data/cms-options";
import { getSessionAdmin } from "@/lib/auth";
import { getPresetFolder, getUploadDir } from "@/lib/media-storage";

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
    if (file.size > maxUploadBytes) {
      return NextResponse.json({ error: "File exceeds 8 MB limit." }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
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
