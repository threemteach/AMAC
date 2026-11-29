import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCatalogMetadata } from "@/config/metadata";
import { categoryIds, productPath, type Category } from "@/i18n/config";
import { ProductsPage } from "@/pages-ui/ProductsPage";
import { fetchCatalog } from "@/services/products.service";

export function generateStaticParams() {
  return categoryIds.map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps<"/products/[category]">): Promise<Metadata> {
  const { category } = await params;
  const active = categoryIds.find((c) => c === category);
  if (active) return getCatalogMetadata("en", active);
  return { title: "AMAC Group" };
}

export default async function Page({ params }: PageProps<"/products/[category]">) {
  const { category } = await params;
  const active: Category | undefined = categoryIds.find((c) => c === category);
  if (active) return <ProductsPage locale="en" category={active} />;

  const legacyProduct = fetchCatalog("en").products.find((p) => p.id === category);
  if (legacyProduct) redirect(productPath("en", legacyProduct.id, legacyProduct.category));

  notFound();
}
