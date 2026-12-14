import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { CreateProductInput, CreateReviewInput, Product, ProductRating, RatedProduct, Review } from '@t2pr/shared';
import { createProductSchema } from '@t2pr/shared';
import { ProductsRepository } from './products.repository.js';
import { ReviewsRepository } from './reviews.repository.js';

@Injectable()
export class ProductsService {
  constructor(
    private readonly repo: ProductsRepository,
    private readonly reviews: ReviewsRepository,
  ) {}

  list(): Product[] {
    return this.repo.findAll();
  }

  get(id: string): Product {
    const product = this.repo.findById(id);
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return product;
  }

  create(input: CreateProductInput): Product {
    return this.repo.insert(createProductSchema.parse(input));
  }

  /** Changes stock by `delta`. Stock never goes below zero: such a change is refused with 409. */
  adjustStock(id: string, delta: number): Product {
    const product = this.get(id);
    const stock = product.stock + delta;
    if (stock < 0) {
      throw new ConflictException(`Not enough stock for ${id}: ${product.stock} left, ${-delta} requested`);
    }
    return this.repo.save({ ...product, stock });
  }

  listRated(): RatedProduct[] {
    return this.list().map((p) => this.withRating(p));
  }

  getRated(id: string): RatedProduct {
    return this.withRating(this.get(id));
  }

  /** Stores a review; 404 (via get) for an unknown product. */
  addReview(id: string, input: CreateReviewInput): Review {
    this.get(id);
    return this.reviews.insert({ productId: id, ...input });
  }

  listReviews(id: string): Review[] {
    this.get(id);
    return this.reviews.findByProduct(id);
  }

  private withRating(product: Product): RatedProduct {
    const ratings = this.reviews.findByProduct(product.id).map((r) => r.rating);
    const count = ratings.length;
    const rating: ProductRating =
      count === 0
        ? { average: 0, count: 0 }
        : { average: Math.round((ratings.reduce((a, b) => a + b, 0) / count) * 10) / 10, count };
    return { ...product, rating };
  }
}
