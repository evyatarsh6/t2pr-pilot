import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { ProductsModule } from './products/products.module.js';
import { WishlistsModule } from './wishlists/wishlists.module.js';

@Module({
  imports: [ProductsModule, WishlistsModule],
  controllers: [HealthController],
})
export class AppModule {}
