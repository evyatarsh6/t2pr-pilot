/** Path of the catalog's product list; passes `search` on when the caller gave one as a single string. */
export function productListPath(search: unknown): string {
  return typeof search === 'string' ? `/products?search=${encodeURIComponent(search)}` : '/products';
}
