import { getCmsDefaults } from "@/data/cms-defaults";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

let syncedAdminEnv = false;

export async function ensureInitialData() {
  const adminCount = await prisma.adminUser.count();
  const isFirstRun = adminCount === 0;
  const email = (process.env.ADMIN_EMAIL || "admin@amacgroup-eg.com").toLowerCase().trim();
  const envPassword = process.env.ADMIN_PASSWORD?.trim();

  if (isFirstRun) {
    if (envPassword) {
      await prisma.adminUser.create({
        data: {
          email,
          name: "AMAC Administrator",
          passwordHash: hashPassword(envPassword),
          role: "admin",
        },
      });
      syncedAdminEnv = true;
    } else {
      console.warn("[seed] ADMIN_PASSWORD is not set; skipping initial admin user creation.");
    }
  } else if (!syncedAdminEnv && envPassword) {
    const existing = await prisma.adminUser.findUnique({ where: { email } }) ?? await prisma.adminUser.findFirst();
    if (existing && !verifyPassword(envPassword, existing.passwordHash)) {
      await prisma.adminUser.update({
        where: { id: existing.id },
        data: { passwordHash: hashPassword(envPassword) },
      });
    }
    syncedAdminEnv = true;
  }

  // Only seed starter demo content on first database initialization so intentionally deleted items stay deleted.
  if (!isFirstRun) return;

  const defaults = getCmsDefaults();

  const productCount = await prisma.product.count();
  if (productCount === 0) {
    for (const item of defaults.products) {
      await prisma.product.create({
        data: {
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
  }

  const articleCount = await prisma.journalArticle.count();
  if (articleCount === 0) {
    for (const item of defaults.articles) {
      await prisma.journalArticle.create({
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
  }

  const certCount = await prisma.certificate.count();
  if (certCount === 0) {
    for (let i = 0; i < defaults.certificates.length; i++) {
      const cert = defaults.certificates[i];
      await prisma.certificate.create({
        data: {
          name: cert.name,
          image: cert.image,
          shape: cert.shape,
          sortOrder: i,
        },
      });
    }
  }
}
