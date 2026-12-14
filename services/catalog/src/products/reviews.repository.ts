import { Injectable } from '@nestjs/common';
import type { Review } from '@t2pr/shared';

/** In-memory review store, like ProductsRepository: no database. */
@Injectable()
export class ReviewsRepository {
  private readonly reviews: Review[] = [];
  private nextId = 1;

  /** Reviews of one product, newest first (insertion order reversed, so equal timestamps still sort right). */
  findByProduct(productId: string): Review[] {
    return this.reviews.filter((r) => r.productId === productId).reverse();
  }

  insert(data: Omit<Review, 'id' | 'createdAt'>): Review {
    const review: Review = { id: `r-${this.nextId++}`, ...data, createdAt: new Date().toISOString() };
    this.reviews.push(review);
    return review;
  }
}
