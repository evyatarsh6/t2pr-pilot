import { wishlistEmailSchema, type Product } from '@t2pr/shared';

/** The email as the wishlist stores it (lower case), or null while the input is not a valid email. */
export function wishlistEmail(input: string): string | null {
  const parsed = wishlistEmailSchema.safeParse(input);
  return parsed.success ? parsed.data : null;
}

/** A product can be saved once a wishlist is loaded for a valid email and the product is not in it yet. */
export function canSaveProduct(email: string | null, saved: readonly Product[] | null, productId: string): boolean {
  return email !== null && saved !== null && !saved.some((p) => p.id === productId);
}

export type WishlistAction = 'load' | 'save' | 'remove';

const ACTION_LABELS: Record<WishlistAction, string> = {
  load: 'Could not load the saved products',
  save: 'Save failed',
  remove: 'Remove failed',
};

export function wishlistErrorMessage(action: WishlistAction, error: Error): string {
  return `${ACTION_LABELS[action]}: ${error.message}`;
}
