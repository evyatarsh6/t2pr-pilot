import { Injectable, NotFoundException } from '@nestjs/common';
import type { Wishlist } from '@t2pr/shared';
import { ProductsService } from '../products/products.service.js';
import { WishlistsRepository } from './wishlists.repository.js';

@Injectable()
export class WishlistsService {
  constructor(
    private readonly repo: WishlistsRepository,
    private readonly products: ProductsService,
  ) {}

  get(email: string): Wishlist {
    return { email, items: this.repo.productIds(email).map((id) => this.products.get(id)) };
  }

  add(email: string, productId: string): Wishlist {
    this.products.get(productId);
    const ids = this.repo.productIds(email);
    if (!ids.includes(productId)) this.repo.save(email, [...ids, productId]);
    return this.get(email);
  }

  remove(email: string, productId: string): Wishlist {
    const ids = this.repo.productIds(email);
    if (!ids.includes(productId)) throw new NotFoundException(`Product ${productId} is not in the wishlist`);
    this.repo.save(email, ids.filter((id) => id !== productId));
    return this.get(email);
  }
}
