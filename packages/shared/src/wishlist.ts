import { z } from 'zod';
import type { Product } from './product.js';

/** The email a wishlist is kept for. Validated with z.email() and stored in lower case, so emails compare case-insensitively. */
export const wishlistEmailSchema = z.email().transform((email) => email.toLowerCase());

/** Body of POST /wishlists/:email/items. */
export const addWishlistItemSchema = z.object({
  productId: z.string().min(1),
});
export type AddWishlistItemInput = z.infer<typeof addWishlistItemSchema>;

/** Answer of every wishlist route. */
export interface Wishlist {
  email: string;
  items: Product[];
}
