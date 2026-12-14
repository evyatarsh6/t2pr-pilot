import { Body, Controller, Delete, Get, HttpCode, Param, Post } from '@nestjs/common';
import type { AddWishlistItemInput } from '@t2pr/shared';
import { addWishlistItemSchema, wishlistEmailSchema } from '@t2pr/shared';
import { ZodValidationPipe } from '../zod-validation.pipe.js';
import { WishlistsService } from './wishlists.service.js';

const emailPipe = new ZodValidationPipe(wishlistEmailSchema);

@Controller('wishlists')
export class WishlistsController {
  constructor(private readonly wishlists: WishlistsService) {}

  @Get(':email')
  get(@Param('email', emailPipe) email: string) {
    return this.wishlists.get(email);
  }

  @Post(':email/items')
  @HttpCode(200)
  add(
    @Param('email', emailPipe) email: string,
    @Body(new ZodValidationPipe(addWishlistItemSchema)) body: AddWishlistItemInput,
  ) {
    return this.wishlists.add(email, body.productId);
  }

  @Delete(':email/items/:productId')
  remove(@Param('email', emailPipe) email: string, @Param('productId') productId: string) {
    return this.wishlists.remove(email, productId);
  }
}
