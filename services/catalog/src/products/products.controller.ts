import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import type { AdjustStockInput, CreateProductInput, CreateReviewInput } from '@t2pr/shared';
import { adjustStockSchema, createProductSchema, createReviewSchema } from '@t2pr/shared';
import { ZodValidationPipe } from '../zod-validation.pipe.js';
import { ProductsService } from './products.service.js';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list() {
    return this.products.list();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.products.get(id);
  }

  @Post()
  create(@Body(new ZodValidationPipe(createProductSchema)) body: CreateProductInput) {
    return this.products.create(body);
  }

  @Patch(':id/stock')
  adjustStock(@Param('id') id: string, @Body(new ZodValidationPipe(adjustStockSchema)) body: AdjustStockInput) {
    return this.products.adjustStock(id, body.delta);
  }

  @Get(':id/reviews')
  listReviews(@Param('id') id: string) {
    return this.products.listReviews(id);
  }

  @Post(':id/reviews')
  addReview(@Param('id') id: string, @Body(new ZodValidationPipe(createReviewSchema)) body: CreateReviewInput) {
    return this.products.addReview(id, body);
  }
}
