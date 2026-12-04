import { seoCopy } from "@/data/seo";
import type { CmsProduct } from "@/types/cms";
import type { Locale } from "@/types/locale";

type Fact = { id: string; name: string; value: string };

function plainText(text?: string) {
  return text?.replace(/\s+/gu, " ").trim() ?? "";
}

function shortExcerpt(text: string, limit: number) {
  if (text.length <= limit) return text;
  const space = text.lastIndexOf(" ", limit - 1);
  return text.slice(0, space > 0 ? space : limit - 1) + "…";
}

function fact(id: string, name: string | undefined, value: string | undefined): Fact[] {
  const label = plainText(name);
  const detail = plainText(value);
  return label && /[\p{L}\p{N}]/u.test(detail) ? [{ id, name: label, value: detail }] : [];
}

const genericFormats = /^(standard|estándar|стандарт(?:ный)?|قياسي(?:ة)?|عادي(?:ة)?)$/iu;
const iqf = /\bIQF\b/i;

export function getProductSearchFacts(locale: Locale, entry?: CmsProduct): Fact[] {
  if (!entry) return [];
  const labels = seoCopy[locale].productLabels;
  const formats = [...new Set(entry.cuts.map((cut) => plainText(cut.label[locale]))
    .filter((label) => label && !genericFormats.test(label)))];
  const standardRows = [
    ...fact("pack-weight", labels.weight, entry.packWeight?.[locale]),
    ...fact("packaging-type", labels.packing, entry.packagingType?.[locale] || entry.packaging?.[locale]),
  ];
  const specRows = entry.specRows?.flatMap((row) => fact(row.id, row.label[locale], row.value[locale])) ?? standardRows;
  const packing = fact("packaging-options", labels.packing, entry.packagingOptions?.[locale]);
  return [
    ...fact("formats", labels.formats, new Intl.ListFormat(locale).format(formats)),
    ...packing,
    ...specRows,
  ];
}

export function getProductSearchCopy(locale: Locale, name: string, entry?: CmsProduct) {
  const copy = seoCopy[locale];
  const body = plainText(entry?.description[locale]);
  const productName = iqf.test(body) && !iqf.test(name) ? name + " (IQF)" : name;
  const [fallbackTitle, intro, keyword] = copy.product(productName);
  const title = entry?.seoTitle[locale]?.trim() || fallbackTitle;
  const customDescription = entry?.seoDescription[locale]?.trim();
  if (customDescription) return { title, description: customDescription, keyword };

  const details: string[] = [];
  for (const fact of getProductSearchFacts(locale, entry)) {
    if (fact.id === "origin") continue;
    const detail = fact.name + ": " + fact.value.replace(/[.!?。؟]+$/u, "") + ".";
    if ([intro, ...details, detail].join(" ").length <= 160) details.push(detail);
    if (details.length === 2) break;
  }
  const summary = details.length
    ? [intro, ...details].join(" ")
    : intro + " " + (body || copy.productLabels.quote);
  return { title, description: shortExcerpt(summary, 160), keyword };
}
