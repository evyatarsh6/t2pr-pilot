import { Controller, Get, Param, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { UpstreamClient } from '../upstream/upstream.client.js';

/** The public, read-only part of the catalog. Creating products and changing stock stay internal. */
@Controller('products')
export class CatalogRoutesController {
  constructor(private readonly upstream: UpstreamClient) {}

  @Get()
  async list(@Query('search') search: unknown, @Res({ passthrough: true }) res: Response) {
    const params = new URLSearchParams();
    for (const value of Array.isArray(search) ? search : [search]) {
      if (value !== undefined) params.append('search', String(value));
    }
    const qs = params.toString();
    const reply = await this.upstream.forward('catalog', 'GET', qs ? `/products?${qs}` : '/products');
    res.status(reply.status);
    return reply.body;
  }

  @Get(':id')
  async get(@Param('id') id: string, @Res({ passthrough: true }) res: Response) {
    const reply = await this.upstream.forward('catalog', 'GET', `/products/${encodeURIComponent(id)}`);
    res.status(reply.status);
    return reply.body;
  }
}
