import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { getUploadDir, isAllowedMediaFolder, SAFE_MEDIA_FILENAME_RE } from "@/lib/media-storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const segments = (await context.params).path;
  let filePath: string;

  if (segments.length === 1 && SAFE_MEDIA_FILENAME_RE.test(segments[0])) {
    filePath = join(getUploadDir(), segments[0]);
  } else if (
    segments.length === 2 &&
    isAllowedMediaFolder(segments[0]) &&
    SAFE_MEDIA_FILENAME_RE.test(segments[1])
  ) {
    filePath = join(getUploadDir(), segments[0], segments[1]);
  } else {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const buffer = await readFile(filePath);

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error: unknown) {
    if ((error as NodeJS.ErrnoException)?.code === "ENOENT") {
      if (process.env.NODE_ENV !== "production") {
        const remote = await fetch(`https://amacgroup-eg.com/api/media/${segments.join("/")}`).catch(() => null);
        if (remote?.ok) {
          return new Response(remote.body, {
            status: 200,
            headers: {
              "Content-Type": remote.headers.get("Content-Type") || "image/webp",
              "Cache-Control": "public, max-age=3600",
            },
          });
        }
      }
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    console.error("[media GET] Error:", error);
    return NextResponse.json({ error: "Failed to load image" }, { status: 500 });
  }
}
