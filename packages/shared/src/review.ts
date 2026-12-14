import { z } from 'zod';
import type { ProductRating } from './product.js';

/** Body of POST /products/:id/reviews. */
export const createReviewSchema = z.object({
  author: z.string().trim().min(1).max(60),
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().max(500).optional(),
});
export type CreateReviewInput = z.infer<typeof createReviewSchema>;

export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number;
  text?: string;
  createdAt: string;
}

/** Average of the ratings rounded to one decimal, with their count; { average: 0, count: 0 } for none. */
export function summarizeRatings(ratings: readonly number[]): ProductRating {
  if (ratings.length === 0) return { average: 0, count: 0 };
  const sum = ratings.reduce((total, r) => total + r, 0);
  return { average: Math.round((sum / ratings.length) * 10) / 10, count: ratings.length };
}

/** Text the product list shows: "4.3 ★ (12)", or "No reviews yet" when there is no review. */
export function formatRating(rating: ProductRating): string {
  if (rating.count === 0) return 'No reviews yet';
  return `${rating.average.toFixed(1)} ★ (${rating.count})`;
}
