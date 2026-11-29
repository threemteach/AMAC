import { notFound } from "next/navigation";
import { getProductMetadata } from "@/config/metadata";
import { getCatalog } from "@/data/catalog";
import { allAdditionalLocales, categoryIds } from "@/i18n/config";
import { ProductDetailsPage } from "@/pages-ui/ProductDetailsPage";

export function generateStaticParams() {
  const products = getCatalog("en").products;
  return allAdditionalLocales.flatMap((lang) =>
    products.map((product) => ({ lang, category: product.category, product: product.id })),
  );
}

async function getRoute(params: PageProps<"/[lang]/products/[category]/[product]">["params"]) {
  const { lang, category, product } = await params;
  const locale = allAdditionalLocales.find((candidate) => candidate === lang);
  const activeCategory = categoryIds.find((c) => c === category);
  if (!locale || !activeCategory) notFound();
  return { locale, category: activeCategory, id: product };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/products/[category]/[product]">) {
  const { locale, id } = await getRoute(params);
  return getProductMetadata(locale, id);
}

export default async function Page({ params }: PageProps<"/[lang]/products/[category]/[product]">) {
  const route = await getRoute(params);
  return <ProductDetailsPage {...route} />;
}
