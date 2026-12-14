import { Body, Controller, Get, Param, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { UpstreamClient } from '../upstream/upstream.client.js';

/** The public part of the catalog: reading products and their reviews, and posting a review. Creating products and changing stock stay internal. */
@Controller('products')
export class CatalogRoutesController {
  constructor(private readonly upstream: UpstreamClient) {}

  @Get()
  async list(@Res({ passthrough: true }) res: Response) {
    const reply = await this.upstream.send('catalog', 'GET', ['products']);
    res.status(reply.status);
    return reply.body;
  }

  @Get(':id')
  async get(@Param('id') id: string, @Res({ passthrough: true }) res: Response) {
    const reply = await this.upstream.send('catalog', 'GET', ['products', id]);
    res.status(reply.status);
    return reply.body;
  }

  @Get(':id/reviews')
  async listReviews(@Param('id') id: string, @Res({ passthrough: true }) res: Response) {
    const reply = await this.upstream.send('catalog', 'GET', ['products', id, 'reviews']);
    res.status(reply.status);
    return reply.body;
  }

  @Post(':id/reviews')
  async addReview(@Param('id') id: string, @Body() body: unknown, @Res({ passthrough: true }) res: Response) {
    const reply = await this.upstream.send('catalog', 'POST', ['products', id, 'reviews'], { body });
    res.status(reply.status);
    return reply.body;
  }
}
