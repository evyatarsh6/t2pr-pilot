import { Injectable } from '@nestjs/common';

/** In-memory store, like the products. Key: lower-case email, value: product ids in insertion order. */
@Injectable()
export class WishlistsRepository {
  private readonly lists = new Map<string, string[]>();

  productIds(email: string): string[] {
    return [...(this.lists.get(email) ?? [])];
  }

  save(email: string, productIds: string[]): void {
    this.lists.set(email, productIds);
  }
}
