import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import type { AdjustStockInput, CreateProductInput, ListProductsQuery } from '@t2pr/shared';
import { adjustStockSchema, createProductSchema, listProductsQuerySchema } from '@t2pr/shared';
import { ZodValidationPipe } from '../zod-validation.pipe.js';
import { ProductsService } from './products.service.js';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(@Query(new ZodValidationPipe(listProductsQuerySchema)) query: ListProductsQuery) {
    return this.products.list(query.search);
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
}
