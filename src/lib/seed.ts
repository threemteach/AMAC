import { getCmsDefaults } from "@/data/cms-defaults";
import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function ensureInitialData() {
  const adminCount = await prisma.adminUser.count();
  const isFirstRun = adminCount === 0;
  if (isFirstRun) {
    const email = (process.env.ADMIN_EMAIL || "admin@amacgroup-eg.com").toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD || "AmacAdmin@2026!";
    await prisma.adminUser.create({
      data: {
        email,
        name: "AMAC Administrator",
        passwordHash: hashPassword(password),
        role: "admin",
      },
    });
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
