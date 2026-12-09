import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import type { CreateOrderInput } from '@t2pr/shared';
import { createOrderSchema } from '@t2pr/shared';
import { z } from 'zod';
import { ZodValidationPipe } from '../zod-validation.pipe.js';
import { OrdersService } from './orders.service.js';

const listOrdersQuerySchema = z.object({ email: z.email().optional() });

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  list(@Query(new ZodValidationPipe(listOrdersQuerySchema)) query: z.infer<typeof listOrdersQuerySchema>) {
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
