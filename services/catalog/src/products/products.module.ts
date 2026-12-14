import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller.js';
import { ProductsRepository } from './products.repository.js';
import { ProductsService } from './products.service.js';
import { ReviewsRepository } from './reviews.repository.js';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, ProductsRepository, ReviewsRepository],
})
export class ProductsModule {}
