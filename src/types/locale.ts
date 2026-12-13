export const additionalLocales = ["fr", "de", "it", "ru", "zh"] as const;
export type AdditionalLocale = (typeof additionalLocales)[number];
export const allAdditionalLocales = ["ar", ...additionalLocales] as const;
export type Locale = "en" | "ar" | AdditionalLocale;
