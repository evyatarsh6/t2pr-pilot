import { z } from 'zod';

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
