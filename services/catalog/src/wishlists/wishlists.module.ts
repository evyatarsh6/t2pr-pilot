import { Module } from '@nestjs/common';
import { ProductsModule } from '../products/products.module.js';
import { WishlistsController } from './wishlists.controller.js';
import { WishlistsRepository } from './wishlists.repository.js';
import { WishlistsService } from './wishlists.service.js';

@Module({
  imports: [ProductsModule],
  controllers: [WishlistsController],
  providers: [WishlistsService, WishlistsRepository],
})
export class WishlistsModule {}
