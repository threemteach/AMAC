import { getCatalogMetadata } from "@/config/metadata";
import { ProductsPage } from "@/pages-ui/ProductsPage";

export function generateMetadata() {
  return getCatalogMetadata("en");
}

export default async function Page({ searchParams }: PageProps<"/products">) {
  return <ProductsPage locale="en" category={(await searchParams).category} />;
}
