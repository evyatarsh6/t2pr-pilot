import type { Product } from '@t2pr/shared';

/** Keeps the products whose name contains `search`, ignoring case. No search (or an empty one) keeps all. */
export function filterProductsByName(products: Product[], search: string | undefined): Product[] {
  if (!search) return products;
  const needle = search.toLowerCase();
  return products.filter((product) => product.name.toLowerCase().includes(needle));
}
