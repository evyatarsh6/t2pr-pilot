import { Body, Controller, Delete, Get, Param, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { UpstreamClient } from '../upstream/upstream.client.js';

/** Wishlist routes, passed to the catalog as they are; the catalog validates the email and the body. */
@Controller('wishlists')
export class WishlistRoutesController {
  constructor(private readonly upstream: UpstreamClient) {}

  @Get(':email')
  async get(@Param('email') email: string, @Res({ passthrough: true }) res: Response) {
    const reply = await this.upstream.send('catalog', 'GET', ['wishlists', email]);
    res.status(reply.status);
    return reply.body;
  }

  @Post(':email/items')
  async add(@Param('email') email: string, @Body() body: unknown, @Res({ passthrough: true }) res: Response) {
    const reply = await this.upstream.send('catalog', 'POST', ['wishlists', email, 'items'], { body });
    res.status(reply.status);
    return reply.body;
  }

  @Delete(':email/items/:productId')
  async remove(
    @Param('email') email: string,
    @Param('productId') productId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const reply = await this.upstream.send('catalog', 'DELETE', ['wishlists', email, 'items', productId]);
    res.status(reply.status);
    return reply.body;
  }
}
