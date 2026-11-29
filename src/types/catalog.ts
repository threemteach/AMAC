export const categoryIds = ["fruits", "vegetables"] as const;
export type Category = (typeof categoryIds)[number];

export const productIds = ["strawberries", "broccoli", "mango", "green-beans"] as const;
export type ProductId = string;

export const journalIds = ["farm-to-freezer", "iqf", "export-partner"] as const;
export type JournalArticle = string;

export const enquiryKinds = ["general", "export", "product"] as const;
export type EnquiryKind = (typeof enquiryKinds)[number];

export type SiteView = "home" | "about" | "contact" | "products" | "journal" | "product" | "article";
