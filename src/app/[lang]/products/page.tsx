import { notFound } from "next/navigation";
import { getCatalogMetadata } from "@/config/metadata";
import { allAdditionalLocales } from "@/i18n/config";
import { ProductsPage } from "@/pages-ui/ProductsPage";

async function getLocale(params: PageProps<"/[lang]/products">["params"]) {
  const { lang } = await params;
  const locale = allAdditionalLocales.find((candidate) => candidate === lang);
  if (!locale) notFound();
  return locale;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/products">) {
  return getCatalogMetadata(await getLocale(params));
}

export default async function Page({ params, searchParams }: PageProps<"/[lang]/products">) {
  const [locale, filters] = await Promise.all([getLocale(params), searchParams]);
  return <ProductsPage locale={locale} category={filters.category} />;
}
