import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { invalidateCmsCache, loadCmsFromDb } from "@/lib/cms-server";
import { collectMediaUrls, deleteMediaFile } from "@/lib/media-storage";
import { prisma } from "@/lib/prisma";
import { cmsSchema, type CmsContent } from "@/types/cms";

export async function GET() {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const content = await loadCmsFromDb();
  return NextResponse.json({ content });
}

export async function PUT(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const rawBody = await request.json();
    const parsed = cmsSchema.safeParse(rawBody);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const path = issue?.path?.length ? `${issue.path.join(".")}: ` : "";
      return NextResponse.json(
        { error: `${path}${issue?.message || "Invalid content payload."}` },
        { status: 400 },
      );
    }
    const body = parsed.data as CmsContent;

    const [prevProducts, prevArticles, prevCerts] = await Promise.all([
      prisma.product.findMany({ select: { image: true, featuredImage: true, cutsJson: true, translationsJson: true } }),
      prisma.journalArticle.findMany({ select: { image: true } }),
      prisma.certificate.findMany({ select: { image: true } }),
    ]);

    const previousUrls = new Set<string>();
    const trackUrl = (value?: string) => {
      if (value && value.startsWith("/api/media/")) previousUrls.add(value);
    };
    for (const p of prevProducts) {
      trackUrl(p.image);
      trackUrl(p.featuredImage);
      const cuts = Array.isArray(p.cutsJson) ? (p.cutsJson as Array<{ image?: string }>) : [];
      for (const c of cuts) trackUrl(c?.image);
      const t = (p.translationsJson || {}) as { gallery?: unknown };
      if (Array.isArray(t.gallery)) {
        for (const g of t.gallery) if (typeof g === "string") trackUrl(g);
      }
    }
    for (const a of prevArticles) trackUrl(a.image);
    for (const c of prevCerts) trackUrl(c.image);

    await prisma.$transaction(async (tx) => {
      await tx.product.deleteMany();
      if (body.products.length > 0) {
        await tx.product.createMany({
          data: body.products.map((item, i) => ({
            slug: item.slug,
            category: item.category,
            published: item.published,
            featured: item.featured,
            image: item.image,
            featuredImage: item.featuredImage,
            botanicalName: item.botanicalName,
            paletteJson: item.palette,
            aliasesJson: [],
            sizesJson: item.sizes,
            cutsJson: item.cuts,
            attributesJson: item.attributes,
            translationsJson: {
              sortOrder: i,
              title: item.title,
              description: item.description,
              featuredDescription: item.featuredDescription,
              gallery: item.gallery ?? [],
              origin: item.origin,
              packaging: item.packaging,
              availability: item.availability,
              packWeight: item.packWeight ?? {},
              packagingType: item.packagingType ?? {},
              packagingOptions: item.packagingOptions ?? {},
              qualityStandards: item.qualityStandards ?? {},
              storageConditions: item.storageConditions ?? {},
              specRows: item.specRows,
              exportImportance: item.exportImportance ?? {},
              nutritionBasis: item.nutritionBasis ?? {},
              nutritionNote: item.nutritionNote ?? {},
              nutritionRows: item.nutritionRows ?? [],
              seoTitle: item.seoTitle,
              seoDescription: item.seoDescription,
            },
          })),
        });
      }

      await tx.journalArticle.deleteMany();
      if (body.articles.length > 0) {
        await tx.journalArticle.createMany({
          data: body.articles.map((item) => ({
            slug: item.slug,
            category: item.category,
            published: item.published,
            image: item.image,
            translationsJson: {
              title: item.title,
              summary: item.summary,
              imageAlt: item.imageAlt,
              body: item.body,
              seoTitle: item.seoTitle,
              seoDescription: item.seoDescription,
            },
          })),
        });
      }

      await tx.certificate.deleteMany();
      if (body.certificates.length > 0) {
        await tx.certificate.createMany({
          data: body.certificates.map((cert, i) => ({
            name: cert.name || `Certificate ${i + 1}`,
            image: cert.image,
            shape: cert.shape,
            sortOrder: i,
          })),
        });
      }
    }, { maxWait: 10000, timeout: 25000 });

    const nextUrls = collectMediaUrls(body);
    for (const oldUrl of previousUrls) {
      if (!nextUrls.has(oldUrl)) {
        await deleteMediaFile(oldUrl);
      }
    }

    invalidateCmsCache();
    await loadCmsFromDb();
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, revision: (body.revision || 0) + 1 });
  } catch (error) {
    console.error("Save content error:", error);
    const detail = process.env.NODE_ENV !== "production" && error instanceof Error ? ` (${error.message})` : "";
    return NextResponse.json({ error: `Failed to save content to MySQL.${detail}` }, { status: 500 });
  }
}
