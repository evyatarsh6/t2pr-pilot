/** Adds a product id once; a product already in the list leaves it as it was. */
export function withItem(productIds: readonly string[], productId: string): string[] {
  return productIds.includes(productId) ? [...productIds] : [...productIds, productId];
}

export function withoutItem(productIds: readonly string[], productId: string): string[] {
  return productIds.filter((id) => id !== productId);
}

export function notInWishlistMessage(email: string, productId: string): string {
  return `Product ${productId} is not in the wishlist of ${email}`;
}
