import { z } from "zod";
import { copyFields } from "@/data/cms-options";
import { categoryIds } from "@/types/catalog";
import { languageNames } from "@/i18n/config";

const localeKeys = Object.keys(languageNames) as (keyof typeof languageNames)[];
const localeKeySet = new Set<string>(localeKeys);

function stripUnsupportedLocaleKeys(value: unknown): unknown {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  const clean: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (localeKeySet.has(key)) clean[key] = entry;
  }
  return clean;
}

const localeRecord = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess(stripUnsupportedLocaleKeys, z.partialRecord(z.enum(localeKeys), schema));

const text = z.string().trim().max(12000);
const short = z.string().trim().max(240);
const required = short.min(1);
const localized = localeRecord(text);
const translatedName = localized.refine((value) => Boolean(value.en), "An English title is required.");
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(75);
const image = z.union([
  z.literal(""),
  z.string().regex(/^\/(?:[\w-]+\/)*[\w.-]+\.(?:webp|png|jpe?g|avif|svg)$/i).refine((path) => !path.split("/").includes("..")),
  z.string().regex(/^\/(?:api\/)?media\/(?:(?:products|articles|certificates)\/)?[a-f0-9]{64}\.webp$/),
  z.string().startsWith("blob:"),
  z.string().startsWith("data:image/"),
]);
const email = z.union([z.literal(""), z.email().max(254)]);
const url = z.union([z.literal(""), z.url({ protocol: /^https?$/ }).max(1024)]);
const hex = z.union([z.literal(""), z.string().regex(/^#[a-f0-9]{6}$/i)]);
const tags = z.array(required).max(35);
const sections = z.array(z.tuple([required, text.min(1)])).max(25);
const articleTextSection = z.tuple([short, text]);
const articleBlock = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), heading: short, body: text }),
  z.object({ type: z.literal("image"), image, caption: short.optional(), alt: short.optional() }),
  z.object({
    type: z.literal("split"),
    heading: short,
    body: text,
    image,
    alt: short.optional(),
    mediaSide: z.enum(["left", "right"]).optional(),
  }),
]);
export type ArticleBlock = z.infer<typeof articleBlock>;
export type ArticleSectionEntry = [string, string] | ArticleBlock;

export function normalizeArticleBlock(entry: ArticleSectionEntry): ArticleBlock {
  if (Array.isArray(entry)) {
    return { type: "text", heading: entry[0] ?? "", body: entry[1] ?? "" };
  }
  return entry;
}

export function isArticleBlockComplete(entry: ArticleSectionEntry): boolean {
  const block = normalizeArticleBlock(entry);
  if (block.type === "text") return Boolean(block.body.trim());
  if (block.type === "image") return Boolean(block.image);
  return Boolean(block.image && block.body.trim());
}

const articleSections = z.array(z.union([articleTextSection, articleBlock])).max(40);

const product = z.object({
  slug, category: z.enum(categoryIds), published: z.boolean(), featured: z.boolean(), title: translatedName,
  description: localized, featuredDescription: localized,
  image, featuredImage: image, gallery: z.array(image).max(12).optional(), palette: z.tuple([hex, hex, hex, hex, hex]),
  sizes: z.array(z.number().positive().max(10000)).max(35),
  cuts: z.array(z.object({ id: slug, label: translatedName, image, illustrative: z.boolean() })).min(1).max(30),
  botanicalName: short, origin: localized, packaging: localized, availability: localized,
  packWeight: localized.optional(),
  packagingType: localized.optional(),
  packagingOptions: localized.optional(),
  qualityStandards: localized.optional(),
  storageConditions: localized.optional(),
  specRows: z.array(z.object({ id: required, label: localized, value: localized })).max(30).optional(),
  exportImportance: localized.optional(),
  nutritionBasis: localized.optional(),
  nutritionNote: localized.optional(),
  nutritionRows: z.array(z.object({
    id: required,
    label: localized,
    amount: localized,
    dailyValue: localized.optional(),
  })).max(30).optional(),
  attributes: z.array(z.object({
    id: slug, label: translatedName,
    values: z.array(z.object({ id: slug, label: translatedName })).min(1).max(20),
  }).refine((value) => new Set(value.values.map(({ id }) => id)).size === value.values.length, {
    path: ["values"], message: "Filter value IDs must be unique.",
  })).max(12),
  seoTitle: localized, seoDescription: localized,
}).refine((value) => !!value.image || !value.published, { path: ["image"], message: "Published products need an image." })
  .refine((value) => new Set(value.attributes.map(({ id }) => id)).size === value.attributes.length, {
    path: ["attributes"], message: "Filter IDs must be unique per product.",
  })
  .refine((value) => new Set(value.cuts.map((cut) => cut.id)).size === value.cuts.length, { path: ["cuts"], message: "Cut IDs must be unique." });

const article = z.object({
  slug, category: z.enum(["season", "product", "company"]), published: z.boolean(),
  title: localized, summary: localized, image, imageAlt: localized,
  body: localeRecord(articleSections),
  seoTitle: localized, seoDescription: localized,
}).refine((value) => !value.published || (!!value.image && !!value.title.en && value.body.en?.length && value.body.en.every(isArticleBlockComplete)), {
  path: ["body"], message: "Published articles need a cover, title and complete sections in English.",
});

export const cmsSchema = z.object({
  revision: z.number().int().nonnegative(),
  media: z.object({ hero: image, story: image, fruits: image, vegetables: image, factory: image }),
  certificates: z.array(z.object({ name: required, image: image.refine(Boolean, "Choose an image."), shape: z.enum(["seal", "wordmark"]) })).max(30),
  contacts: z.object({
    general: email, export: email, business: email,
    social: z.object({
      Facebook: z.object({ url, email }),
      Instagram: z.object({ url, email }),
      TikTok: z.object({ url, email }).optional(),
      LinkedIn: z.object({ url, email }),
    }),
  }),
  copy: z.partialRecord(z.enum(Object.keys(copyFields) as (keyof typeof copyFields)[]), localized),
  blocks: z.object({
    aboutValues: localeRecord(sections.length(4)),
    aboutSteps: localeRecord(sections.length(5)),
    journeySteps: localeRecord(sections.length(4)),
    shippingMethods: localeRecord(sections.length(3)),
  }),
  seo: z.object({ title: localized, description: localized, keywords: localized }),
  products: z.array(product).max(200),
  articles: z.array(article).max(200),
}).superRefine((content, context) => {
  for (const section of ["products", "articles"] as const) {
    const slugs = content[section].map((entry) => entry.slug);
    if (new Set(slugs).size !== slugs.length) {
      context.addIssue({ code: "custom", path: [section], message: "Page URLs must be unique." });
    }
  }
});

export type CmsContent = z.infer<typeof cmsSchema>;
export type CmsProduct = CmsContent["products"][number];
export type CmsArticle = CmsContent["articles"][number];
export type LocalizedText = z.infer<typeof localized>;
