import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCatalogMetadata } from "@/config/metadata";
import { allAdditionalLocales, categoryIds, productPath, type Category } from "@/i18n/config";
import { ProductsPage } from "@/pages-ui/ProductsPage";
import { fetchCatalog } from "@/services/products.service";

export function generateStaticParams() {
  return allAdditionalLocales.flatMap((lang) => categoryIds.map((category) => ({ lang, category })));
}

async function getRoute(params: PageProps<"/[lang]/products/[category]">["params"]) {
  const { lang, category } = await params;
  const locale = allAdditionalLocales.find((candidate) => candidate === lang);
  if (!locale) notFound();
  return { locale, category };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/products/[category]">): Promise<Metadata> {
  const { locale, category } = await getRoute(params);
  const active = categoryIds.find((c) => c === category);
  if (active) return getCatalogMetadata(locale, active);
  return { title: "AMAC Group" };
}

export default async function Page({ params }: PageProps<"/[lang]/products/[category]">) {
  const { locale, category } = await getRoute(params);
  const active: Category | undefined = categoryIds.find((c) => c === category);
  if (active) return <ProductsPage locale={locale} category={active} />;

  const legacyProduct = fetchCatalog(locale).products.find((p) => p.id === category);
  if (legacyProduct) redirect(productPath(locale, legacyProduct.id, legacyProduct.category));

  notFound();
}
