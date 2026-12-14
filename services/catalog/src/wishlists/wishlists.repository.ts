import { Injectable } from '@nestjs/common';

/** In-memory store of product ids per lower case email, in the order they were added. */
@Injectable()
export class WishlistsRepository {
  private readonly wishlists = new Map<string, string[]>();

  findByEmail(email: string): string[] {
    return [...(this.wishlists.get(email) ?? [])];
  }

  save(email: string, productIds: readonly string[]): void {
    this.wishlists.set(email, [...productIds]);
  }
}
