import { notFound } from "next/navigation";
import { getProductMetadata } from "@/config/metadata";
import { getCatalog } from "@/data/catalog";
import { categoryIds } from "@/i18n/config";
import { ProductDetailsPage } from "@/pages-ui/ProductDetailsPage";

export function generateStaticParams() {
  return getCatalog("en").products.map((product) => ({
    category: product.category,
    product: product.id,
  }));
}

async function getRoute(params: PageProps<"/products/[category]/[product]">["params"]) {
  const { category, product } = await params;
  const activeCategory = categoryIds.find((c) => c === category);
  if (!activeCategory) notFound();
  return { category: activeCategory, id: product };
}

export async function generateMetadata({ params }: PageProps<"/products/[category]/[product]">) {
  const { id } = await getRoute(params);
  return getProductMetadata("en", id);
}

export default async function Page({ params }: PageProps<"/products/[category]/[product]">) {
  const route = await getRoute(params);
  return <ProductDetailsPage locale="en" {...route} />;
}
