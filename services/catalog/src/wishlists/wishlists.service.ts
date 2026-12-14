import { Injectable, NotFoundException } from '@nestjs/common';
import type { Wishlist } from '@t2pr/shared';
import { ProductsService } from '../products/products.service.js';
import { notInWishlistMessage, withItem, withoutItem } from './wishlist-items.js';
import { WishlistsRepository } from './wishlists.repository.js';

@Injectable()
export class WishlistsService {
  constructor(
    private readonly repo: WishlistsRepository,
    private readonly products: ProductsService,
  ) {}

  get(email: string): Wishlist {
    return { email, items: this.repo.findByEmail(email).map((id) => this.products.get(id)) };
  }

  add(email: string, productId: string): Wishlist {
    this.products.get(productId);
    this.repo.save(email, withItem(this.repo.findByEmail(email), productId));
    return this.get(email);
  }

  remove(email: string, productId: string): Wishlist {
    const ids = this.repo.findByEmail(email);
    if (!ids.includes(productId)) throw new NotFoundException(notInWishlistMessage(email, productId));
    this.repo.save(email, withoutItem(ids, productId));
    return this.get(email);
  }
}
