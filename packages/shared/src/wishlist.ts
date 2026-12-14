import { z } from 'zod';
import type { Product } from './product.js';

/** The :email route parameter of the wishlist routes. Emails are compared case-insensitively, so it is stored lower case. */
export const wishlistEmailSchema = z.email().transform((email) => email.toLowerCase());

/** Body of POST /wishlists/:email/items. */
export const addWishlistItemSchema = z.object({
  productId: z.string().min(1),
});
export type AddWishlistItemInput = z.infer<typeof addWishlistItemSchema>;

export interface Wishlist {
  email: string;
  items: Product[];
}
