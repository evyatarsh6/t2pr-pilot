import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { CreateProductInput, CreateReviewInput, Product, ProductWithRating, Review } from '@t2pr/shared';
import { createProductSchema, summarizeRatings } from '@t2pr/shared';
import { ProductsRepository } from './products.repository.js';
import { ReviewsRepository } from './reviews.repository.js';

@Injectable()
export class ProductsService {
  constructor(
    private readonly repo: ProductsRepository,
    private readonly reviews: ReviewsRepository,
  ) {}

  list(): ProductWithRating[] {
    return this.repo.findAll().map((p) => this.withRating(p));
  }

  get(id: string): ProductWithRating {
    return this.withRating(this.findOrThrow(id));
  }

  private findOrThrow(id: string): Product {
    const product = this.repo.findById(id);
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return product;
  }

  private withRating(product: Product): ProductWithRating {
    return { ...product, rating: summarizeRatings(this.reviews.findByProductId(product.id).map((r) => r.rating)) };
  }

  create(input: CreateProductInput): Product {
    return this.repo.insert(createProductSchema.parse(input));
  }

  /** Changes stock by `delta`. Stock never goes below zero: such a change is refused with 409. */
  adjustStock(id: string, delta: number): Product {
    const product = this.findOrThrow(id);
    const stock = product.stock + delta;
    if (stock < 0) {
      throw new ConflictException(`Not enough stock for ${id}: ${product.stock} left, ${-delta} requested`);
    }
    return this.repo.save({ ...product, stock });
  }

  /** Stores a review of an existing product; 404 for an unknown product. */
  addReview(productId: string, input: CreateReviewInput): Review {
    this.findOrThrow(productId);
    return this.reviews.insert({ productId, ...input });
  }

  /** The product's reviews, newest first; 404 for an unknown product. */
  listReviews(productId: string): Review[] {
    this.findOrThrow(productId);
    return this.reviews.findByProductId(productId);
  }
}
