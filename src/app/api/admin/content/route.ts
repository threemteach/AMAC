import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { invalidateCmsCache, loadCmsFromDb } from "@/lib/cms-server";
import { prisma } from "@/lib/prisma";
import type { CmsContent } from "@/types/cms";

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
    const body = (await request.json()) as CmsContent;

    await prisma.$transaction(async (tx) => {
      await tx.product.deleteMany();
      for (const item of body.products) {
        await tx.product.create({
          data: {
            slug: item.slug,
            category: item.category,
            published: item.published,
            featured: item.featured,
            image: item.image,
            featuredImage: item.featuredImage,
            botanicalName: item.botanicalName,
            paletteJson: item.palette,
            aliasesJson: item.aliases,
            sizesJson: item.sizes,
            cutsJson: item.cuts,
            attributesJson: item.attributes,
            translationsJson: {
              title: item.title,
              description: item.description,
              featuredDescription: item.featuredDescription,
              origin: item.origin,
              packaging: item.packaging,
              availability: item.availability,
              packWeight: item.packWeight ?? {},
              packagingType: item.packagingType ?? {},
              packagingOptions: item.packagingOptions ?? {},
              qualityStandards: item.qualityStandards ?? {},
              storageConditions: item.storageConditions ?? {},
              seoTitle: item.seoTitle,
              seoDescription: item.seoDescription,
            },
          },
        });
      }

      await tx.journalArticle.deleteMany();
      for (const item of body.articles) {
        await tx.journalArticle.create({
          data: {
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
          },
        });
      }

      await tx.certificate.deleteMany();
      for (let i = 0; i < body.certificates.length; i++) {
        const cert = body.certificates[i];
        await tx.certificate.create({
          data: {
            name: cert.name || `Certificate ${i + 1}`,
            image: cert.image,
            shape: cert.shape,
            sortOrder: i,
          },
        });
      }
    });

    invalidateCmsCache();
    await loadCmsFromDb();
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, revision: (body.revision || 0) + 1 });
  } catch (error) {
    console.error("Save content error:", error);
    return NextResponse.json({ error: "Failed to save content to MySQL." }, { status: 500 });
  }
}
