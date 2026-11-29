import { getCatalog } from "@/data/catalog";
import { getProductDetails } from "@/data/product-details";
import type { Locale, ProductId } from "@/i18n/config";

export function fetchCatalog(locale: Locale) {
  // Replace with fetch('/api/products?lang=' + locale) when Node.js + Hostinger MySQL is connected.
  return getCatalog(locale);
}

export function fetchProductDetails(locale: Locale, id: ProductId) {
  // Replace with fetch(`/api/products/${id}?lang=${locale}`) when backend is connected.
  return getProductDetails(locale, id);
}
