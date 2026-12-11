import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import type { CreateOrderInput, ListOrdersQuery } from '@t2pr/shared';
import { createOrderSchema, listOrdersQuerySchema } from '@t2pr/shared';
import { ZodValidationPipe } from '../zod-validation.pipe.js';
import { OrdersService } from './orders.service.js';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  list(@Query(new ZodValidationPipe(listOrdersQuerySchema)) query: ListOrdersQuery) {
    return this.orders.list(query.email);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.orders.get(id);
  }

  @Post()
  place(@Body(new ZodValidationPipe(createOrderSchema)) body: CreateOrderInput) {
    return this.orders.place(body);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  cancel(@Param('id') id: string) {
    return this.orders.cancel(id);
  }
}
